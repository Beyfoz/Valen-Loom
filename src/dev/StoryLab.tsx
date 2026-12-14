import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Network, Route, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { WORLD_LIST, WORLDS } from '../worlds';
import type { WorldModule } from '../types';
import { advance, chapter, parseRun, play, serialize, slotKey, start, type LabAction, type Run } from './model';
import { filterScenes, filters, graphData, type Filter } from './graph';
import { ScenePreview } from './ScenePreview';
import { StoryGraph } from './StoryGraph';
import { Inspector } from './Inspector';
import { Slots, Trace, TraceControls } from './Trace';
import { useRoutes } from './useRoutes';
import './lab.css';

const query = new URLSearchParams(location.search);
const firstWorld = query.get('world') || '';
const messageOf = (e: unknown) => e instanceof Error ? e.message : 'Операция недоступна';

function restore(world: WorldModule) {
  try {
    const raw = sessionStorage.getItem(slotKey(world.id, 'session'));
    if (raw) return { run:parseRun(raw, world), message:'Восстановлен тестовый сеанс вкладки' };
    return { run:start(world), message:'' };
  } catch (e) {
    return { run:start(world), message:'Не восстановлен тестовый сеанс: ' + messageOf(e) };
  }
}

function setURL(worldId: string, sceneId: string) {
  const url = new URL(location.href);
  url.searchParams.set('world', worldId);
  url.searchParams.set('scene', sceneId);
  history.replaceState(null, '', url);
}

function Lab({ world, switchWorld }: { world: WorldModule; switchWorld: (id: string) => void }) {
  const [initial] = useState(() => restore(world));
  const [run, setRun] = useState(initial.run);
  const [timeline, setTimeline] = useState(run.trace);
  const [notice, setNotice] = useState(initial.message);
  const { state, trace } = run;
  const [selected, setSelected] = useState(() => {
    const param = new URLSearchParams(location.search).get('scene');
    return param && Object.hasOwn(world.scenes, param) ? param : state.currentSceneId;
  });
  const scene = world.scenes[selected];
  const endingHint = scene.isEnding ? world.endingsList?.find(ending => ending.id === selected)?.hint : undefined;
  const live = selected === state.currentSceneId;
  const [panel, setPanel] = useState<'list'|'story'|'inspector'>('story');
  const [tab, setTab] = useState<'scene'|'graph'|'trace'>('scene');
  const [disclosures, setDisclosures] = useState<Record<string, boolean>>({});
  const [term, setTerm] = useState('');
  const [part, setPart] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const searchBox = useRef<HTMLInputElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const { routes, busy, message, search, traps, evidence } = useRoutes(world);
  const graph = useMemo(() => {
    const data = graphData(world, routes, evidence);
    for (const trap of traps) data.blocked.add(trap.scene);
    return data;
  }, [world, routes, traps, evidence]);
  const scenes = useMemo(() => filterScenes(graph, routes, term, part, filter), [graph, routes, term, part, filter]);
  const route = routes[selected];
  const unavailable = graph.unavailable.get(selected);
  const preview = useMemo(() => {
    if (live) return run;
    if (route) {
      try { return play(world, route); } catch { /* stale module after source edits */ }
    }
    return advance(start(world), { kind: 'jump', to: selected });
  }, [live, run, world, route, selected]);
  const facts = Object.keys(routes).length;
  const stepsCount = trace.length;
  const panelTitle = world.scenes[state.currentSceneId].location;
  const incoming = graph.edges.filter(edge => edge.to === selected);
  const outgoing = graph.edges.filter(edge => edge.source === selected);
  useEffect(() => {
    setURL(world.id, selected);
    if (tab !== 'graph') scroll.current?.scrollTo(0,0);
  }, [world.id, selected, tab]);
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.altKey || event.metaKey ||
        event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      event.preventDefault();
      setPanel('list');
      requestAnimationFrame(() => { searchBox.current?.focus(); searchBox.current?.select(); });
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  function select(id: string) {
    if (!Object.hasOwn(world.scenes, id)) return setNotice('Сцена не найдена: ' + id);
    setSelected(id);
    setPanel('story');
    if (tab === 'trace') setTab('scene');
    setNotice('');
  }
  function apply(next: Run, plan = next.trace, note = '') {
    let line = note;
    try { sessionStorage.setItem(slotKey(world.id, 'session'), serialize(next)); }
    catch { line = 'Шаг применён, но автосохранение недоступно. Экспортируйте JSON.'; }
    setRun(next);
    setTimeline(plan);
    setSelected(next.state.currentSceneId);
    setNotice(line);
  }
  function execute(action: LabAction) {
    try {
      const next = advance(run, action);
      apply(next);
      if (action.kind === 'jump' || state.currentSceneId !== next.state.currentSceneId) {
        setTab('scene');
        setPanel('story');
      }
    } catch (e) { setNotice(messageOf(e)); }
  }
  function move(cursor: number, plan = timeline) {
    try { apply(play(world, plan.slice(0, cursor)), plan); }
    catch (e) { setNotice(messageOf(e)); }
  }
  function launch(plan: LabAction[], cursor = plan.length) {
    try {
      const next = play(world, plan.slice(0, cursor));
      apply(next, plan, 'Маршрут воспроизведён от начала · шагов: ' + cursor);
      setTab('scene');
      setPanel('story');
    } catch (e) { setNotice(messageOf(e)); }
  }
  function reset() {
    apply(start(world), [], 'Тестовый сеанс начат заново. Слоты A, B и C сохранены.');
    setPanel('story'); setTab('scene');
    setTerm(''); setPart(''); setFilter('all');
  }

  return <div className="lab" data-world={world.id} data-panel={panel}>
    <header className="lab-header">
      <div className="lab-brand"><b>DEV</b><span>Пульт проверки</span></div>
      <select aria-label="Мир" value={world.id} onChange={e => switchWorld(e.target.value)}>
        {WORLD_LIST.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
      </select>
      <strong className={run.artificial ? 'lab-warn' : 'lab-ok'} data-testid="mode">
        {run.artificial ? 'Искусственное состояние' : 'Маршрут от начала'}
      </strong>
      <div className="lab-inline">
        <button onClick={reset}><RotateCcw size={15}/> Сброс</button>
        <a href={location.pathname} title="Обычная игра без переноса тестового состояния">К игре <ArrowRight size={14}/></a>
      </div>
    </header>
    <nav aria-label="Разделы пульта" className="lab-mobile lab-segments">
      <button aria-pressed={panel === 'list'} onClick={() => setPanel('list')}><Search size={16}/> Список</button>
      <button aria-pressed={panel === 'story'} onClick={() => setPanel('story')}><BookOpen size={16}/> Сцена</button>
      <button aria-pressed={panel === 'inspector'} onClick={() => setPanel('inspector')}><SlidersHorizontal size={16}/> Состояние</button>
    </nav>
    {notice && <div className="lab-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Убрать сообщение"><X size={15}/></button></div>}
    <div className="lab-layout">
      <aside className="lab-list">
        <h3>Навигатор · {scenes.length} / {graph.ordered.length}</h3>
        <input ref={searchBox} type="search" aria-label="Поиск сцены" placeholder="/ Сцена, ID или фраза" value={term} onChange={e => setTerm(e.target.value)} />
        <div className="lab-filters">
          <select aria-label="Глава" value={part} onChange={e => setPart(e.target.value)}>
            <option value="">Все главы</option>
            {Array.from(new Set(graph.ordered.map(chapter))).map(p => <option key={p}>{p}</option>)}
          </select>
          <select aria-label="Тип сцены" value={filter} onChange={e => setFilter(e.target.value as Filter)}>
            {Object.entries(filters).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
        <div className="lab-status" role="status">
          <b>Пути: {facts} / {graph.ordered.length}</b> · {message}
          {(term || part || filter !== 'all') &&
            <button className="lab-link" onClick={() => {setTerm(''); setPart(''); setFilter('all');}}>Сбросить фильтры</button>}
        </div>
        <div className="lab-scroll" role="navigation" aria-label="Сцены">
          {scenes.map(s => <button key={s.id} data-scene={s.id} aria-current={s.id === state.currentSceneId ? 'step' : undefined}
            aria-pressed={s.id === selected} onClick={() => select(s.id)}>
            <small>{chapter(s)} · {graph.blocked.has(s.id) ? 'Тупик' : graph.disconnected.has(s.id) ? 'Вне графа' :
              graph.unavailable.has(s.id) ? 'Недостижимо' : routes[s.id] ? routes[s.id].length + ' ш.' : busy ? 'Поиск…' : 'Нет пути в выборке'}</small>
            <span>{s.endingTitle || s.location}</span>
            <code>{s.id}</code>
          </button>)}
          {!scenes.length && <p>Совпадений нет.</p>}
        </div>
      </aside>

      <main className="lab-center">
        <nav className="lab-segments" aria-label="Проверка">
          <button aria-pressed={tab === 'scene'} onClick={() => setTab('scene')}><BookOpen size={15}/> Сцена</button>
          <button aria-pressed={tab === 'graph'} onClick={() => setTab('graph')}><Network size={15}/> Граф</button>
          <button aria-pressed={tab === 'trace'} onClick={() => setTab('trace')}><Route size={15}/> История и слоты</button>
        </nav>
        <div className="lab-detail" ref={scroll}>
          <div className="lab-heading">
            <small>{tab === 'trace' ? 'Текущий шаг' : scene.chapterTitle}</small>
            <h1>{tab === 'trace' ? panelTitle : scene.endingTitle || scene.location}</h1>
            <code>{tab === 'trace' ? state.currentSceneId : selected}</code>
          </div>
          {tab === 'scene' && endingHint && (
            <details>
              <summary>Условия финала · служебная подсказка</summary>
              <p>{endingHint}</p>
            </details>
          )}
          {tab === 'trace' ? <>
            <Slots world={world} run={run} restore={r => apply(r, r.trace, 'Тестовый сеанс загружен')} notify={setNotice}/>
            <h3>История переходов</h3>
            <p className="lab-muted">Выберите шаг, чтобы повторить путь до него. Новое действие заменит оставшуюся часть пути.</p>
            <Trace world={world} steps={timeline} cursor={stepsCount} move={move} />
          </> : <>
            {!live && <p className="lab-preview-label">
              {preview.artificial ? 'Искусственный предпросмотр с начальными данными' : 'Предпросмотр по найденному пути'} · сеанс ещё не изменён
              <button className="lab-link" onClick={() => select(state.currentSceneId)}>Назад к текущей</button>
            </p>}
            <div className="lab-inline lab-launch">
              {route && (!live || trace.length > 0) &&
                <button className="lab-primary" onClick={() => launch(route)}>Пройти от начала · шагов: {route.length}</button>}
              {!route && !unavailable &&
                <button disabled={busy} onClick={() => search(selected)}>{busy ? 'Ищу путь…' : 'Искать глубже'}</button>}
              {tab === 'scene' && !scene.isEnding && (
                <button onClick={() => {
                  const first = scroll.current?.querySelector<HTMLElement>('.lab-preview h3');
                  first?.focus({ preventScroll:true });
                  first?.scrollIntoView({ block:'start' });
                }}>К действиям ↓</button>
              )}
              {!live && <button title="Сохранить текущие флаги, предметы и характеристики; перейти без проверки пути"
                onClick={() => execute({ kind:'jump', to:selected })}>Напрямую · искусственно</button>}
            </div>
            {!route && !busy && <p className={unavailable ? 'lab-warn' : 'lab-muted'}>{unavailable ||
              'В пределах обхода путь не найден. Это не доказывает недостижимость.'}</p>}
            {traps.filter(t => t.scene === selected).map(t => <button key={t.kind} className="lab-warn" title={t.blocked.join(' · ')} onClick={() => launch(t.route)}>Повторить тупиковую ветку · {t.route.length} ш.</button>)}
            {tab === 'graph' && <StoryGraph graph={graph} scenes={scenes} selected={selected} current={state.currentSceneId} onSelect={select} routes={routes}/>}
            {tab === 'graph' && <details open>
              <summary>Переходы · входы {incoming.length}, выходы {outgoing.length}</summary>
              {[...incoming, ...outgoing].map((e, i) => <div key={i}>
                <button className="lab-link" onClick={() => select(e.source === selected ? e.to : e.source)}>
                  {e.source === selected ? '→ ' + e.to : '← ' + e.source}
                </button> {e.title} {e.conditional && ' · условие'}
              </div>)}
              <button onClick={() => setTab('scene')}>Текст, условия и эффекты</button>
            </details>}
            {route && route.length > 0 && <details key={'route:' + selected}>
              <summary>Путь из начала · {route.length} действий</summary>
              <p>Выберите шаг пути, чтобы воспроизвести его до этого места. Остальные шаги можно пройти кнопкой «Вперёд».</p>
              <Trace world={world} steps={route} cursor={-1} move={n => launch(route, n)} />
            </details>}
            {tab === 'scene' && <ScenePreview key={selected} world={world} state={preview.state} live={live}
              execute={execute} select={select} reactiveOpen={!!disclosures[selected]}
              setReactiveOpen={open => setDisclosures(saved => ({ ...saved, [selected]: open }))}/>}
          </>}
        </div>
        <div className="lab-footer">
          <TraceControls cursor={stepsCount} length={timeline.length} move={n => move(n)}/>
          <span title="Состояние сеанса: здоровье, рассудок, доверие">ОЗ {state.stats.health} · Рассудок {state.stats.sanity} · Доверие {state.companionRelationship}</span>
        </div>
      </main>
      <aside className="lab-side"><Inspector world={world} state={state} execute={execute} select={select}/></aside>
    </div>
  </div>;
}

export default function StoryLab() {
  const [worldId, setWorldId] = useState(Object.hasOwn(WORLDS, firstWorld) ? firstWorld : WORLD_LIST[0].id);
  useEffect(() => { document.title = 'DEV · Пульт проверки · Vaelen Loom'; }, []);
  return <Lab key={worldId} world={WORLDS[worldId]} switchWorld={id => {
    const url = new URL(location.href);
    url.searchParams.delete('scene');
    url.searchParams.set('world', id);
    history.replaceState(null, '', url);
    setWorldId(id);
  }} />;
}
