import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookMarked, Images, Settings2, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { getWorld, WORLD_LIST } from '../worlds';
import { loadSaveSlot } from '../engine/gameEngine';
import { SoundManager } from './SoundManager';
import { GalleryModal } from './GalleryModal';
import { OfflineIndicator } from './PWAInstallButton';

interface WorldSelectProps {
  onClose?: () => void;
  isInitialScreen?: boolean;
}

const COVERS: Record<string, { name: string; genre: string; intro: string; alt: string }> = {
  vaelen: {
    name: 'Велен',
    genre: 'Готическое фэнтези',
    intro: 'Под Волноломом ты проспал триста лет. И всё же узнаёшь этот стук. Так тебя будил старший брат.',
    alt: 'Над лодкой в морском гроте видны башни Велена и два факела у затвора.',
  },
  vespera: {
    name: 'Веспера',
    genre: 'Часовой детектив',
    intro: 'Часовщик найден мёртвым. Сейф открыт, золото на месте. Что могло понадобиться убийце в мастерской Вейна?',
    alt: 'В монокле Джулиана отражается тёплое окно. Над мокрой мостовой и медными куполами плывёт дирижабль.',
  },
  astral: {
    name: 'Острова',
    genre: 'Небесная одиссея',
    intro: 'В крыле Серебряного Ястреба погасла первая звезда. Пока горят остальные шесть, у «Алкиона» есть путь к Маяку.',
    alt: 'Двухмачтовый «Алкион» у парящих террас. В звёздном крыле одно место пустое.',
  },
};

// A small typesetter’s device, separate from the illustrated world plates.
function BinderyMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 52 62" width="46" height="55" fill="none" stroke="currentColor">
      <path d="M26 2 47 30 26 60 5 30Z M26 10 41 30 26 52 11 30Z" strokeWidth="1.1" />
      <path d="M3 19h12M37 19h12M7 19l19 28 19-28M26 1v60M19 30h14" strokeWidth="1.7" />
      <path d="M26 20q0 10 8 10-8 0-8 10 0-10-8-10 8 0 8-10" fill="currentColor" />
    </svg>
  );
}

export const WorldSelect: React.FC<WorldSelectProps> = ({ onClose, isInitialScreen = false }) => {
  const { worldId, state, selectWorld, restartWorld, openDrawer, activeDrawer, showChapterChronicle, showEndings, showBacklog, showGallery } = useGameStore();
  const [picked, setPicked] = useState(worldId);
  const [panel, setPanel] = useState<'gallery' | 'saves' | 'restart' | null>(null);
  const [slots, setSlots] = useState(() => WORLD_LIST.map(w => loadSaveSlot(w.id)));
  const startButton = useRef<HTMLButtonElement>(null);
  const galleryButton = useRef<HTMLButtonElement>(null);
  const isCovered = activeDrawer !== 'none' || showChapterChronicle || showEndings || showBacklog || showGallery;
  const world = getWorld(picked);
  const cover = COVERS[world.id];
  const save = slots.find(s => s?.worldId === picked);
  const current = worldId === picked && !isInitialScreen;
  const progress = current ? state : save;

  useEffect(() => {
    const refresh = () => setSlots(WORLD_LIST.map(w => loadSaveSlot(w.id)));
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);

  useEffect(() => {
    if (isCovered) return;
    if (!panel) startButton.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Escape' && panel && panel !== 'gallery') {
        event.preventDefault();
        event.stopImmediatePropagation();
        setPanel(null);
      }
      if (panel || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      setPicked(id => {
        const next = (WORLD_LIST.findIndex(w => w.id === id) + direction + WORLD_LIST.length) % WORLD_LIST.length;
        return WORLD_LIST[next].id;
      });
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [isCovered, panel]);

  const enter = (id: string, restart: boolean = false) => {
    if (!isInitialScreen && id === worldId && !restart && onClose) {
      // Preserve position inside the current page; reloading the same slot would rewind it.
      onClose();
      return;
    }
    SoundManager.playClick();
    selectWorld(id);
    if (restart) restartWorld();
  };

  return (
    <div className="loom-catalogue" data-world={world.id} inert={isCovered}>
      <div className="loom-catalogue-plate">
        <picture key={world.id}>
          <source media="(max-width: 620px), (max-width: 960px) and (max-height: 480px)"
            srcSet={world.coverImage.replace('/images/', '/images/previews/')} />
          <img src={world.coverImage} alt={cover.alt} fetchPriority="high" />
        </picture>
      </div>
      <div className="loom-catalogue-inner" inert={!!panel}>
        <header className="loom-masthead">
          <div className="loom-imprint"><BinderyMark /><span lang="en">Vaelen Loom</span><OfflineIndicator /></div>
          <nav aria-label="Главное меню" className="loom-tools">
            <button type="button" aria-label="Сохранения" title="Сохранения" onClick={() => setPanel('saves')}>
              <BookMarked /><span>Сохранения</span>
            </button>
            <button ref={galleryButton} type="button" aria-label="Галерея" title="Галерея" onClick={() => setPanel('gallery')}>
              <Images /><span>Галерея</span>
            </button>
            <button type="button" aria-label="Настройки" title="Настройки" onClick={() => openDrawer('settings')}>
              <Settings2 /><span>Настройки</span>
            </button>
            {!isInitialScreen && onClose && (
              <button type="button" onClick={onClose} aria-label="Вернуться к игре" title="Вернуться к игре">
                <X />
              </button>
            )}
          </nav>
        </header>
        <main className="loom-title-page">
          <div aria-live="polite" aria-atomic="true" className="loom-title-copy" key={world.id}>
            <p className="loom-kicker">{cover.genre}</p>
            <h1>{world.title}</h1>
            <p className="loom-blurb">{cover.intro}</p>
          </div>
          <div className="loom-enter">
            <button type="button" data-action="start-world" ref={startButton} onClick={() => enter(picked)}>
              {progress ? 'Продолжить' : 'Новая игра'} <ArrowRight />
            </button>
            {progress && (
              <button type="button" className="loom-quiet" onClick={() => setPanel('restart')}>Начать заново</button>
            )}
          </div>
          {progress && <p className="loom-bookmark">{world.scenes[progress.currentSceneId]?.location}</p>}
        </main>
        <nav className="loom-spines" aria-label="Выбор мира">
          {WORLD_LIST.map((entry, i) => (
            <button
              key={entry.id}
              type="button"
              data-world-id={entry.id}
              aria-pressed={entry.id === world.id}
              aria-label={entry.title}
              onClick={() => setPicked(entry.id)}
            >
              <span className="loom-spine-index" aria-hidden="true">0{i + 1}</span>
              <span>{COVERS[entry.id].name}</span>
            </button>
          ))}
        </nav>
      </div>
      {panel === 'gallery' && (
        <GalleryModal
          world={world}
          visitedSceneIds={progress ? [...progress.history, progress.currentSceneId] : []}
          unlockedCGs={progress?.unlockedCGs || []}
          unlockedEndings={progress?.unlockedEndings || []}
          returnFocusRef={galleryButton}
          onClose={() => setPanel(null)}
        />
      )}
      {panel && panel !== 'gallery' && (
        <div className="loom-catalogue-overlay" onClick={() => setPanel(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="bookmarks-title" onClick={e => e.stopPropagation()}>
            <button type="button" autoFocus aria-label="Закрыть" className="loom-close" onClick={() => setPanel(null)}><X /></button>
            {panel === 'saves' ? (
              <>
                <h2 id="bookmarks-title">Сохранения</h2>
                {slots.some(Boolean) ? slots.map(s => s && (
                  <button type="button" className="loom-slot" key={s.worldId} onClick={() => enter(s.worldId)}>
                    <strong>{getWorld(s.worldId).title}</strong>
                    <span>{getWorld(s.worldId).scenes[s.currentSceneId]?.location}</span>
                    <ArrowRight />
                  </button>
                )) : <p>Пока нет сохранений. Когда начнёте игру, у каждой истории появится своя закладка.</p>}
                <button type="button" className="loom-quiet" onClick={() => { setPanel(null); openDrawer('saves'); }}>
                  Импорт и управление сохранениями
                </button>
              </>
            ) : (
              <>
                <h2 id="bookmarks-title">Начать заново?</h2>
                <p>Текущее прохождение «{world.title}» будет заменено. Открытые концовки и ключевые иллюстрации останутся.</p>
                <div className="loom-enter">
                  <button type="button" onClick={() => enter(picked, true)}>Начать заново</button>
                  <button type="button" className="loom-quiet" onClick={() => setPanel(null)}>Отмена</button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
