import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, LocateFixed } from 'lucide-react';
import type { SceneNode } from '../types';
import { chapter, type Routes } from './model';
import type { Edge, GraphData } from './graph';

const W = 214, H = 79, DX = W + 90, DY = H + 31, P = 34;
const colors = { choice: '#9e927c', pass: '#83d8c0', fail: '#f59378', item: '#b3b0ef', loss: '#d3848d' };
const nodeTitle = (scene: SceneNode) => scene.endingTitle || scene.location;

function layout(graph: GraphData, list: SceneNode[]) {
  const levels = new Map<number, SceneNode[]>();
  for (const scene of list) {
    const depth = graph.depth.get(scene.id) ?? Infinity;
    if (!levels.has(depth)) levels.set(depth, []);
    levels.get(depth)!.push(scene);
  }
  const rows = Math.max(1, ...Array.from(levels.values(), column => column.length));
  const nodes = new Map<string, { x: number; y: number; scene: SceneNode }>();
  Array.from(levels.values()).forEach((col, i) => {
    col.forEach((scene, j) => {
      nodes.set(scene.id, { x: i * DX + P, y: (j + (rows - col.length) / 2) * DY + P, scene });
    });
  });
  const edges = graph.edges.filter(edge => nodes.has(edge.source) && nodes.has(edge.to));
  return { nodes, edges, width: Math.max(1, levels.size) * DX + 2 * P - (DX - W), height: rows * DY + 2 * P };
}

function curve(edge: Edge, nodes: ReturnType<typeof layout>['nodes'], i: number) {
  const source = nodes.get(edge.source)!, target = nodes.get(edge.to)!;
  const x = source.x + W, y = source.y + H / 2 + (i % 5 - 2) * 4;
  const tx = target.x, ty = target.y + H / 2;
  if (tx > x) {
    const c = Math.max(25, (tx - x) * .5);
    return `M${x},${y} C${x + c},${y} ${tx - c},${ty} ${tx},${ty}`;
  }
  // Back edges and self loops stay outside the node boxes.
  const bend = Math.min(source.y, target.y) - 13 - i % 4 * 3;
  return `M${x},${y} Q${x + 25},${y} ${x + 25},${bend} H${tx - 23} Q${tx - 23},${ty} ${tx},${ty}`;
}

export function StoryGraph({ graph, scenes, selected, current, onSelect, routes }: {
  graph: GraphData;
  scenes: SceneNode[];
  selected: string;
  current: string;
  onSelect: (id: string) => void;
  routes: Routes;
}) {
  const [zoom, setZoom] = useState(0.85);
  const [near, setNear] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const data = useMemo(() => {
    if (!near) return layout(graph, scenes);
    const adjacent = new Set([selected]);
    graph.edges.forEach(edge => {
      if (edge.source === selected) adjacent.add(edge.to);
      if (edge.to === selected) adjacent.add(edge.source);
    });
    return layout(graph, graph.ordered.filter(s => adjacent.has(s.id)));
  }, [graph, scenes, near, selected]);

  useLayoutEffect(() => {
    const point = data.nodes.get(selected);
    const v = viewport.current;
    if (!v || !point) return;
    const center = () => {
      v.scrollLeft = (point.x + W/2) * zoom - v.clientWidth/2;
      v.scrollTop = (point.y + H/2) * zoom - v.clientHeight/2;
    };
    center();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(center);
    observer.observe(v);
    return () => observer.disconnect();
  }, [data, zoom, selected]);

  return <section className="lab-graph">
    <div className="lab-inline lab-tools">
      <button aria-pressed={near} onClick={() => setNear(!near)}>Только соседи</button>
      <button title="Текущая сцена" onClick={() => { setNear(true); onSelect(current); }}><LocateFixed size={17} /> Я здесь</button>
      <button aria-label="Уменьшить" onClick={() => setZoom(z => Math.max(.4, z - .15))}><Minus size={16} /></button>
      <button aria-label="Масштаб 100 %" onClick={() => setZoom(1)}>{Math.round(zoom*100)}%</button>
      <button aria-label="Увеличить" onClick={() => setZoom(z => Math.min(1.75, z + .15))}><Plus size={16} /></button>
    </div>
    <div className="lab-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Граф сцен. Перемещайтесь прокруткой или стрелками">
      {!data.nodes.size ? <p>Нет сцен. Сбросьте фильтры или включите «Только соседи».</p> :
      <div style={{width: data.width * zoom, height: data.height * zoom, overflow: 'hidden'}}>
        <div style={{ width:data.width, height:data.height, transform: `scale(${zoom})`, transformOrigin: '0 0', position:'relative' }}>
          <svg width={data.width} height={data.height} className="lab-edges" aria-hidden="true">
            <defs>{Object.entries(colors).map(([type, color]) => <marker key={type} id={'arrow-' + type} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" fill={color}/></marker>)}</defs>
            {data.edges.map((edge, i) => {
              const focus = edge.source === selected || edge.to === selected;
              return <path key={i} d={curve(edge, data.nodes, i)} fill="none" stroke={colors[edge.type]}
                strokeWidth={focus ? 2.4 : 1.4} strokeDasharray={edge.conditional ? '5 4' : undefined}
                opacity={focus ? 1 : .47} markerEnd={`url(#arrow-${edge.type})`}><title>{edge.title}</title></path>;
            })}
          </svg>
          {Array.from(data.nodes, ([id, { x, y, scene }]) =>
            <button type="button" className="lab-node" key={id} data-unavailable={graph.unavailable.has(id) || undefined} data-ending={scene.isEnding || undefined}
               aria-current={current === id ? 'step' : undefined} aria-pressed={id === selected}
               style={{left:x, top:y, width:W, height:H}} data-scene={id}
               title={scene.chapterTitle + ' · ' + nodeTitle(scene) + ' · ' + id}
               onClick={() => onSelect(id)}>
              <small>{current === id ? '● ' : ''}{chapter(scene)} · {graph.blocked.has(id) ? 'Тупик' :
                graph.disconnected.has(id) ? 'Вне графа' : graph.unavailable.has(id) ? 'Недостижимо' : routes[id] ? routes[id].length + ' ш.' : 'Путь не найден'}</small>
              <span>{nodeTitle(scene)}</span>
              <code>{id}</code>
            </button>
          )}
        </div>
      </div>}
    </div>
    <p className="lab-muted">● Текущая · пунктир: условие · <span style={{color:colors.pass}}>успех</span> / <span style={{color:colors.fail}}>провал</span> · медная рамка: конечная сцена, пунктирная рамка: недостижимая. Для поражений показаны найденные переходы. Выберите узел для разбора. Граф учитывает фильтры списка, кроме режима соседей.</p>
  </section>;
}
