import { useState } from 'react';
import { Download, Upload, Undo2, Redo2 } from 'lucide-react';
import type { WorldModule } from '../types';
import { actionName, isStep, MAX_BYTES, parseRun, serialize, slotKey, type LabAction, type Run } from './model';

export function Trace({ world, steps, cursor, move }: {
  world: WorldModule;
  steps: LabAction[];
  cursor: number;
  move: (point: number) => void;
}) {
  return <ol className="lab-trace">
    <li><button aria-current={cursor === 0 ? 'step' : undefined} onClick={() => move(0)}>
      <b>0</b><span>Начало · {world.startSceneId}</span>
    </button></li>
    {steps.map((step, i) => <li key={i}>
      <button aria-current={cursor === i+1 ? 'step' : undefined} onClick={() => move(i+1)}>
        <b>{i+1}</b>
        <span>
          {isStep(step) ? <code>{step.scene}{step.roll ? ' · d20: ' + step.roll : ''} → {step.to}</code> : <small>Вмешательство</small>}
          {actionName(world, step)}
        </span>
      </button>
    </li>)}
  </ol>;
}

export function TraceControls({ cursor, length, move }: {
  cursor: number; length: number; move: (cursor: number) => void;
}) {
  return <div className="lab-inline">
    <button aria-label="Шаг назад" disabled={!cursor} onClick={() => move(cursor-1)}><Undo2 size={16}/> Назад</button>
    <span>Шаг {cursor} / {length}</span>
    <button aria-label="Шаг вперёд" disabled={cursor >= length} onClick={() => move(cursor+1)}>Вперёд <Redo2 size={16}/></button>
  </div>;
}

export function Slots({ world, run, restore, notify }: {
  world: WorldModule;
  run: Run;
  restore: (loaded: Run) => void;
  notify: (message: string) => void;
}) {
  const [slot, setSlot] = useState<'A' | 'B' | 'C'>('A');
  const storageKey = slotKey(world.id, slot);
  function save() {
    try {
      localStorage.setItem(storageKey, serialize(run));
      notify('Сохранено в тестовом слоте ' + slot + ' · ' + run.state.currentSceneId);
    } catch { notify('Не удалось записать слот. Используйте экспорт JSON.'); }
  }
  function load() {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw === null) return notify('Слот пуст');
      restore(parseRun(raw, world));
    } catch (e) { notify(e instanceof Error ? e.message : 'Не удалось прочитать слот'); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([serialize(run)], { type:'application/json' }));
    const anchor = document.createElement('a');
    anchor.download = `test-${world.id}-${run.state.currentSceneId}.json`;
    anchor.href = url;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  async function upload(file?: File) {
    if (!file) return;
    if (file.size > MAX_BYTES) return notify('Размер файла должен быть не больше 256 КиБ');
    try { restore(parseRun(await file.text(), world)); }
    catch (e) { notify(e instanceof Error ? e.message : 'Импорт не удался'); }
  }
  return <section className="lab-slots">
    <h3>Тестовые слоты</h3>
    <p>Автосохранение действует только в этой вкладке. Для продолжения после закрытия сохраните шаг в одном из трёх слотов мира или скачайте JSON.</p>
    <div className="lab-inline">
      <select aria-label="Тестовый слот" value={slot} onChange={e => setSlot(e.target.value as typeof slot)}>
        {['A','B','C'].map(id => <option key={id} value={id}>Слот {id}</option>)}
      </select>
      <button onClick={save}>Записать</button><button onClick={load}>Загрузить</button>
    </div>
    <div className="lab-inline">
      <button onClick={download}><Download size={16}/> Экспорт JSON</button>
      <label className="lab-upload"><Upload size={16}/> Импорт JSON
        <input type="file" accept=".json,application/json" onChange={e => { void upload(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
    </div>
    <p className="lab-muted">Файл хранит не снимок игрока, а цепочку действий и ручных правок. Пульт проверяет её заново. Для загрузки выберите исходный мир.</p>
  </section>;
}
