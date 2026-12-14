import { useState } from 'react';
import { isCodexEntryUnlocked } from '../data/codexData';
import type { GameSaveState, Quest, WorldModule } from '../types';
import { ATTRIBUTE_NAMES } from '../ui/tags';
import { availableSteps } from '../../scripts/storyTraversal';
import { catalog, statLimits, type LabAction } from './model';

const statuses = { active: 'Активно', failed: 'Провалено', completed: 'Завершено' };
const fields = {
  health: 'Здоровье', sanity: 'Рассудок', relationship: 'Доверие',
  strength: ATTRIBUTE_NAMES.strength.ru, intellect: ATTRIBUTE_NAMES.intellect.ru,
  perception: ATTRIBUTE_NAMES.perception.ru, charisma: ATTRIBUTE_NAMES.charisma.ru,
};
const tabs = ['Герой', 'Флаги', 'Предметы', 'Задания', 'Кодекс', 'Финалы'] as const;

export function Inspector({world, state, execute, select}: {
  world: WorldModule;
  state: GameSaveState;
  execute: (action: LabAction) => void;
  select: (sceneId: string) => void;
}) {
  const [tab, setTab] = useState<typeof tabs[number]>('Герой');
  const [term, setTerm] = useState('');
  const [onlyKnown, setOnlyKnown] = useState(false);
  const { flags, items } = catalog(world);
  const limits = statLimits(state);
  const availableItems = tab === 'Предметы' ? availableSteps(world, state).filter(s => s.kind === 'item') : [];
  const matches = (label: string, known: boolean) => (!onlyKnown || known) && label.toLowerCase().includes(term.trim().toLowerCase());

  function questRow(q: Quest, sub?: Quest['subQuests'][number]) {
    const label = sub?.text || q.title;
    return <label className="lab-quest" key={sub?.id || q.id}><span>{label}</span>
      <select aria-label={'Статус: ' + label} value={sub?.status || q.status} onChange={e =>
        execute({ kind:'quest', id:q.id, subId:sub?.id, value:e.currentTarget.value as Quest['status'] })}>
        {Object.entries(statuses).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>;
  }
  return <section className="lab-inspector">
    <h3>Состояние сеанса</h3>
    <code>{state.currentSceneId}</code>
    <p className="lab-muted">Данные текущего шага. Правка вручную пометит этот сеанс как искусственный.</p>
    <nav className="lab-segments" aria-label="Инспектор">
      {tabs.map(name => <button key={name} aria-pressed={tab === name} onClick={() => {
        setTab(name); setTerm(''); setOnlyKnown(false);
      }}>{name}</button>)}
    </nav>
    {tab !== 'Герой' && tab !== 'Задания' && <>
      <input type="search" value={term} onChange={e => setTerm(e.target.value)} aria-label={'Найти: ' + tab} placeholder="Фильтр по названию или ID" />
      <label className="lab-inline"><input type="checkbox" checked={onlyKnown} onChange={() => setOnlyKnown(!onlyKnown)} /> Только активные</label>
    </>}
    {tab === 'Герой' && <>
      {(Object.keys(fields) as (keyof typeof fields)[]).map(id => {
        const value = id === 'relationship' ? state.companionRelationship :
          id === 'health' || id === 'sanity' ? state.stats[id] : state.attributes[id];
        const [min, max] = limits[id];
        return <label key={id} className="lab-stat">
          <span>{fields[id]}<small> {min}…{max}</small></span>
          <input type="number" aria-label={fields[id]} min={min} max={max} step="1" defaultValue={value}
            key={value} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
            onBlur={e => {
              const next = e.currentTarget.valueAsNumber;
              if (value !== next) {
                execute({kind:'stat', id, value:next});
                e.currentTarget.value = String(value);
              }
            }}/>
        </label>;
      })}
      <p className="lab-muted">Enter или выход из поля применяет значение.</p>
      <h4>Осмотр</h4>
      {!Object.keys(state.hotspotsStatus).length && <p className="lab-muted">Пока нет действий</p>}
      {Object.entries(state.hotspotsStatus).map(([id, status]) => <p key={id}><code>{id}</code> · {({
        found:'находка получена', failed:'проверка провалена', inspected:'осмотрено', uninspected:'не осмотрено',
      })[status]}</p>)}
      <h4>Кадры галереи</h4>
      <p>{state.unlockedCGs.join(', ') || 'Нет открытых кадров'}</p>
      <details><summary>Зафиксированные броски d20</summary><pre>{JSON.stringify(state.choiceRolls ?? {}, null, 2)}</pre></details>
    </>}
    {tab === 'Флаги' && <div className="lab-stack">
      {flags.filter(id => matches(id, !!state.flags[id])).map(id => <label key={id} className="lab-check">
        <input type="checkbox" checked={!!state.flags[id]} onChange={e => execute({kind:'flag', id, value:e.currentTarget.checked})}/>
        <code>{id}</code>
      </label>)}
    </div>}
    {tab === 'Предметы' && <div className="lab-stack">
      {Array.from(items, ([id, item]) => {
        const own = state.inventory.find(i => i.id === id);
        if (!matches(item.name + ' ' + id, !!own)) return null;
        const use = availableItems.find(s => s.id === id);
        return <div key={id} className="lab-object">
          <label className="lab-check">
            <input type="checkbox" checked={!!own} onChange={e => execute({kind:'inventory', id, value:e.currentTarget.checked})}/>
            <span>{item.name}{own && ' × ' + own.quantity}{own?.charges !== undefined && ' · заряды: ' + own.charges}</span>
          </label>
          <code>{id}</code>
          {item.effectSummary && <p>{item.effectSummary}</p>}
          {use && <button onClick={() => execute(use)}>Применить предмет</button>}
        </div>;
      })}
    </div>}
    {tab === 'Задания' && state.quests.map(q => <article key={q.id}>
      {questRow(q)}
      <p>{q.objective}</p>
      {q.subQuests.map(sub => questRow(q, sub))}
      <p className="lab-muted">{q.journalEntry}</p>
    </article>)}
    {tab === 'Кодекс' && <div className="lab-stack">{world.codex?.map(entry => {
      const known = isCodexEntryUnlocked(entry, state);
      if (!matches(entry.title + ' ' + entry.id, known)) return null;
      return <details key={entry.id}>
        <summary>{known ? 'Открыто' : 'Скрыто'} · {entry.title}</summary>
        <p>{entry.content}</p>
        <code>{entry.id}</code>
        <p>Открытие: достаточно любого условия ниже.</p>
        {entry.isStarter && <p>Со старта</p>}
        {[entry.unlockFlag, ...(entry.anyUnlockFlags ?? [])].map(flag => flag &&
          <p key={flag}>Флаг: <code>{flag}</code> {state.flags[flag] ? '✓' : 'нет'}</p>)}
        {entry.afterScenes?.map(scene => <p key={scene}>После выхода:
          <button className="lab-link" onClick={() => select(scene)}>{scene}</button>
        </p>)}
      </details>;
    })}</div>}
    {tab === 'Финалы' && <div className="lab-stack">{Object.values(world.scenes).filter(s => s.isEnding).map(s => {
      const known = state.unlockedEndings.includes(s.id);
      if (!matches(s.id + ' ' + (s.endingTitle || s.location), known)) return null;
      return <button className="lab-ending" key={s.id} onClick={() => select(s.id)}>
        <small>{known ? 'Открыто' : 'Закрыто'}</small>{s.endingTitle || s.location}
      </button>;
    })}</div>}
  </section>;
}
