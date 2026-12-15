import { useEffect, useState } from 'react';
import { ArrowRight, Check, Dices, LockKeyhole, X } from 'lucide-react';
import { canMakeChoice } from '../engine/gameEngine';
import { canInspectHotspot } from '../engine/hotspotAvailability';
import { getReactivePageBlock, getScenePages, splitTextIntoSentences, type ReactivePageBlock } from '../engine/pages';
import { getPageArt } from '../data/pageArt';
import { passesCheck, resolveSkillChoice } from '../engine/skillCheck';
import { getSceneArtUrl, initSceneArtManifest } from '../services/sceneArtManifest';
import { ATTRIBUTE_NAMES } from '../ui/tags';
import type { ChoiceCondition, ChoiceEffect, GameSaveState, SceneNode, SkillCheck, WorldModule } from '../types';
import { availableSteps, type Step } from '../../scripts/storyTraversal';

function Effect({ value }: { value?: ChoiceEffect }) {
  if (!value) return null;
  const delta = (name: string, n?: number) => n ? name + ' ' + (n > 0 ? '+' : '') + n : '';
  const summary = [
    delta('Здоровье', value.healthDelta), delta('Рассудок', value.sanityDelta),
    delta('Доверие', value.relationshipDelta),
    ...(value.flagsSet ?? []).map(f => '+' + f), ...(value.flagsUnset ?? []).map(f => '−' + f),
    ...(value.itemsAdded ?? []).map(i => '+' + i.name), ...(value.itemsRemoved ?? []).map(id => '−' + id),
    value.questUpdate && (value.questUpdate.subQuestId || value.questUpdate.questId) + ' → ' + value.questUpdate.status,
    value.questUpdate?.newJournal, value.screenShake && 'Встряска экрана',
    value.notification, value.companionToast,
  ].filter(Boolean);
  return summary.length ? <p>{summary.join(' · ')}</p> : null;
}

function MissingConditions({ rule, state }: { rule: ChoiceCondition; state: GameSaveState }) {
  const has = (id: string) => state.inventory.some(i => i.id === id && i.quantity > 0);
  const items = [rule.hasItem, ...(rule.hasItemsAll ?? [])].filter(id => id && !has(id));
  const missing = rule.requiredFlags?.filter(id => !state.flags[id]);
  const conflicts = rule.forbiddenFlags?.filter(id => state.flags[id]);
  const any = rule.anyFlags?.some(id => state.flags[id]) ? [] : rule.anyFlags;
  const labels = [
    items.length && 'Нет предмета: ' + items.join(', '),
    missing?.length && 'Нет флага: ' + missing.join(', '),
    conflicts?.length && 'Мешает флаг: ' + conflicts.join(', '),
    any?.length && 'Нужен любой из флагов: ' + any.join(', '),
    rule.minHealth !== undefined && state.stats.health < rule.minHealth && 'Здоровье: ' + state.stats.health + ' < ' + rule.minHealth,
    rule.minSanity !== undefined && state.stats.sanity < rule.minSanity && 'Рассудок: ' + state.stats.sanity + ' < ' + rule.minSanity,
    rule.minRelationship !== undefined && state.companionRelationship < rule.minRelationship &&
      'Доверие: ' + state.companionRelationship + ' < ' + rule.minRelationship,
  ].filter(Boolean);
  return labels.length ? <ul className="lab-why">{labels.map((line, i) => <li key={i}>{line}</li>)}</ul> : null;
}

function ActionButtons({ steps, state, check, execute, live, label }: {
  steps: Step[];
  state: GameSaveState;
  check?: Pick<SkillCheck, 'attribute' | 'dc'>;
  execute: (step: Step) => void;
  live: boolean;
  label: string;
}) {
  if (!live || !steps.length) return null;
  if (!check) return <button onClick={() => execute(steps[0])}>{label}<ArrowRight size={14}/></button>;
  return <div className="lab-inline">
    <small>Задать исход:</small>
    {([true, false] as const).map(ok => {
      const step = steps.find(s => s.roll && passesCheck(check, state.attributes, s.roll) === ok);
      return <button key={String(ok)} disabled={!step}
        title={step ? 'Зафиксировать этот результат' : 'Недостижимо с текущим модификатором или сохранённым броском'}
        onClick={() => step && execute(step)}>
        {ok ? <Check size={15}/> : <X size={15}/>} {ok ? 'Успех' : 'Провал'} {step && '· ' + step.roll}
      </button>;
    })}
  </div>;
}

function CheckLabel({ check }: { check: Pick<SkillCheck, 'attribute' | 'dc'> }) {
  return <small className="lab-inline"><Dices size={16}/> d20 · {ATTRIBUTE_NAMES[check.attribute].ru} · КС {check.dc}</small>;
}

function reactiveBlockLabel(block: ReactivePageBlock): string {
  switch (block.kind) {
    case 'requiredFlag': return 'Не выставлен флаг: ' + block.id;
    case 'forbiddenFlag': return 'Уже выставлен флаг: ' + block.id;
    case 'item': return 'Нет предмета: ' + block.id;
    case 'anyFlag': return 'Нужен хотя бы один флаг: ' + block.ids.join(', ');
    case 'minRelationship': return `Доверие ${block.actual}; нужно не меньше ${block.target}`;
    case 'maxRelationship': return `Доверие ${block.actual}; нужно не больше ${block.target}`;
  }
}

export function ScenePreview({ world, state, live, execute, select, reactiveOpen, setReactiveOpen }: {
  world: WorldModule;
  state: GameSaveState;
  live: boolean;
  execute: (step: Step) => void;
  select: (id: string) => void;
  reactiveOpen: boolean;
  setReactiveOpen: (open: boolean) => void;
}) {
  const scene: SceneNode = world.scenes[state.currentSceneId];
  const pages = getScenePages(scene, state).flatMap(page =>
    splitTextIntoSentences(page.text).map(text => ({
      ...page, text, shot: getPageArt(scene.id, page.sourceKey, text),
    }))
  );
  const steps = availableSteps(world, state);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState('');
  useEffect(() => { void initSceneArtManifest().then(() => setLoaded(true)); }, []);
  const art = loaded ? getSceneArtUrl(scene, world) : world.coverImage;
  return <div className="lab-preview">
    {failed !== art && art.startsWith('/') && !art.startsWith('//')
      ? <img className="lab-art" alt={scene.location} src={art} onError={() => setFailed(art)} />
      : <p>Локальная иллюстрация не загрузилась</p>}
    <div className="lab-prose">
      {pages.map((page, i) => <div key={scene.id + '/' + page.sourceKey + '/' + i}>
        {page.shot ? (
          page.shot.src === pages[i - 1]?.shot?.src
            ? <small>Кадр продолжается · {page.sourceKey}</small>
            : <details className="lab-cut" data-beat={page.sourceKey}>
                <summary>Кадр · {page.sourceKey} · {page.shot.reveal === 'page' ? 'с начала страницы' : 'после слов «' + page.shot.cue + '»'}</summary>
                <img loading="lazy" src={page.shot.src} alt={page.shot.alt} />
                <small>{page.shot.alt}</small>
              </details>
        ) : pages[i - 1]?.shot && <small>Возврат к общему плану · {page.sourceKey}</small>}
        <p>
          {page.speaker && page.rawText.trim().startsWith('[') && <strong>{page.speaker.name} · </strong>}
          {page.text}
        </p>
      </div>)}
      {scene.endingEpilogue && <p>{scene.endingEpilogue}</p>}
    </div>
    {!!scene.reactivePages?.length && <details open={reactiveOpen} onToggle={event => {
      if (event.currentTarget.open !== reactiveOpen) setReactiveOpen(event.currentTarget.open);
    }}>
      <summary>Условные реплики · {scene.reactivePages.length}</summary>
      {scene.reactivePages.map(({text, ...rule}, i) => {
        const block = getReactivePageBlock({ text, ...rule }, state);
        return <div key={i} data-reactive-page={i}>
          <p><b>{block ? 'Скрыто' : 'Показано'}</b> {text}</p>
          {block && <p className="lab-warn">{reactiveBlockLabel(block)}</p>}
          <details><summary>Условие целиком</summary><pre>{JSON.stringify(rule, null, 2)}</pre></details>
        </div>;
      })}
    </details>}
    {scene.isEnding && <h3>Финал · {scene.endingTitle || scene.location}</h3>}
    {!scene.isEnding && !steps.some(s => s.kind === 'choice') && <p className="lab-warn">
      Нет доступного выбора. Проверьте осмотр, предметы и условия.
    </p>}
    {!!scene.hotspots?.length && <h3 tabIndex={-1}>Осмотр</h3>}
    {scene.hotspots?.map(spot => {
      const options = steps.filter(s => s.kind === 'hotspot' && s.id === spot.id);
      const status = state.hotspotsStatus[spot.id];
      return <article key={spot.id}>
        <h4>{spot.name}</h4>
        {!canInspectHotspot(spot, state) && <p className="lab-warn">
          {status === 'found' ? 'Уже найдено' : status === 'failed' ? 'Проверка уже провалена' :
            'Требуется: ' + [spot.requiredFlag, spot.requiredItem].filter(Boolean).join(' · ')}
        </p>}
        {spot.check && <CheckLabel check={spot.check}/>}
        <ActionButtons steps={options} check={spot.check} execute={execute} state={state} live={live} label="Осмотреть" />
        <details><summary>Условия и находки</summary><pre>{JSON.stringify(spot, null, 2)}</pre></details>
      </article>;
    })}
    {!!scene.choices.length && <h3 tabIndex={-1}>Варианты выбора</h3>}
    {scene.choices.map((choice, i) => {
      const options = steps.filter(s => s.kind === 'choice' && s.id === choice.id);
      const allowed = canMakeChoice(choice, state, world);
      const outcomes = choice.skillCheck
        ? [{ label: 'Успех', choice: resolveSkillChoice(choice, true) }, { label: 'Провал', choice: resolveSkillChoice(choice, false) }]
        : [{ label: 'Дальше', choice }];
      return <article key={choice.id} data-choice={choice.id}>
        <h4>{i+1}. {choice.text}</h4>
        {choice.skillCheck && <CheckLabel check={choice.skillCheck}/>}
        {!allowed.allowed && <p className="lab-warn"><LockKeyhole size={15}/> {allowed.reason} {choice.hideIfLocked ? ' · скрыто у игрока' : ''}</p>}
        {!allowed.allowed && choice.condition && <MissingConditions rule={choice.condition} state={state}/>}
        {allowed.allowed && !options.length && <p className="lab-warn">Нет допустимого перехода</p>}
        <ActionButtons steps={options} state={state} check={choice.skillCheck} execute={execute} live={live} label="Выбрать" />
        {outcomes.map(({ label, choice: resolved }) => <div key={label} className="lab-outcome">
          <button className="lab-link" title="Посмотреть узел" disabled={!world.scenes[resolved.targetSceneId]}
              onClick={() => select(resolved.targetSceneId)}>{label} → {resolved.targetSceneId}</button>
          <Effect value={resolved.effect} />
        </div>)}
        {options.some(s => !outcomes.some(o => o.choice.targetSceneId === s.to)) && <p className="lab-warn">
          С учётом ресурсов: {options.map(s => s.to).join(' / ')}
        </p>}
        {choice.condition && <details open={!allowed.allowed}>
          <summary>Условия</summary><pre>{JSON.stringify(choice.condition, null, 2)}</pre>
        </details>}
      </article>;
    })}
  </div>;
}
