import React, { useRef, useState, useSyncExternalStore } from 'react';
import { X, Search, Scroll } from 'lucide-react';
import type { SceneHotspot, HeroAttributes, HotspotStatus } from '../types';
import { getWorld } from '../worlds';
import { canInspectHotspot, isHotspotVisible } from '../engine/hotspotAvailability';
import { isCodexEntryUnlocked } from '../data/codexData';
import { ATTRIBUTE_NAMES } from './tags';
import { SoundManager } from './SoundManager';
import { useGameStore } from '../store/gameStore';
import { getSceneArtUrl, subscribeToSceneArtManifest } from '../services/sceneArtManifest';
import './exploration.css';

interface HotspotsViewProps {
  hotspots: SceneHotspot[];
  hotspotsStatus: Record<string, HotspotStatus>;
  attributes: HeroAttributes;
  onInspectHotspot: (hotspot: SceneHotspot) => void;
  onClose: () => void;
}

export const HotspotsView: React.FC<HotspotsViewProps> = ({
  hotspots,
  hotspotsStatus,
  attributes,
  onInspectHotspot,
  onClose,
}) => {
  const { state, worldId, openCodexWithEntry } = useGameStore();
  const world = getWorld(worldId);
  const artUrl = useSyncExternalStore(subscribeToSceneArtManifest,
    () => getSceneArtUrl(world.scenes[state.currentSceneId], world));
  // Only bespoke prints have coordinates registered to the artwork. A preset
  // backdrop is decorative; it should not be magnified as evidence.
  const [unavailable, setUnavailable] = useState('');
  const [aspect, setAspect] = useState(1.6);
  const hasPlate = artUrl.startsWith('/scenes/') && artUrl !== unavailable;
  const details = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const select = (id: string) => {
    SoundManager.playClick();
    setSelectedId(id);
    if (details.current) details.current.scrollTop = 0;
  };
  const visible = hotspots.filter(spot => isHotspotVisible(spot, state));
  const selectedHotspot = visible.find(spot => spot.id === selectedId);
  const status = selectedHotspot && hotspotsStatus[selectedHotspot.id];
  const found = status === 'found';
  const failed = status === 'failed';
  const check = selectedHotspot?.check;
  const modifier = check ? Math.floor(((attributes[check.attribute] ?? 10) - 10) / 2) : 0;
  const die = selectedHotspot && state.choiceRolls?.[state.currentSceneId + '::spot:' + selectedHotspot.id];
  const linkedEntry = found && selectedHotspot && world.codex?.find(entry =>
    (selectedHotspot.codexId ? entry.id === selectedHotspot.codexId
      : !!selectedHotspot.rewardFlag && entry.unlockFlag === selectedHotspot.rewardFlag)
    && isCodexEntryUnlocked(entry, state)
  );

  return (
    <div role="dialog" aria-modal="true" aria-label="Осмотр места" className="fixed inset-0 z-40 flex flex-col justify-between animate-fadeIn loom-explore" data-plate={hasPlate}>
      {/* Top Header Bar: Obsidian panel with tarnished brass border */}
      <div className="pointer-events-auto p-3 sm:p-4 flex items-center justify-between bg-[#121016]/90 backdrop-blur-md border-b border-[#4A3A22]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rotate-45 bg-[#B8924A]" />
          <h3 className="text-xs sm:text-sm font-heading font-bold uppercase tracking-wider text-[#E6DCC3]">
            Осмотр места
          </h3>
        </div>
        <button
          data-action="close-explorer"
          aria-label="Вернуться к диалогу"
          onClick={onClose}
          className="grid place-items-center w-11 h-11 bg-[#1A1720] border border-[#4A3A22] hover:border-[#8A6B3A] text-[#A89E88] hover:text-[#E6DCC3] transition"
          title="Вернуться к диалогу"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Keep the complete plate and its markers in the same coordinate
          system, regardless of viewport crop, rotation or placard height. */}
      <div className="relative flex-1 pointer-events-auto overflow-hidden loom-explore-stage">
        <div
          className={hasPlate ? 'loom-explore-plate' : 'contents'}
          style={hasPlate ? { aspectRatio: aspect, width: 'min(100%, ' + (aspect * 100) + 'cqh)' } : undefined}
        >
        {hasPlate && (
          <img
            src={artUrl}
            draggable={false}
            alt=""
            onLoad={e => setAspect(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
            onError={() => setUnavailable(artUrl)}
          />
        )}
        {visible.map((h) => {
          const status = hotspotsStatus[h.id] || 'uninspected';
          const isSelected = selectedHotspot?.id === h.id;

          return (
            <div
              key={h.id}
              style={{
                left: `${h.position.x}%`,
                top: `${h.position.y}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group"
            >
              <button
                onClick={() => select(h.id)}
                data-hotspot-id={h.id}
                aria-label={h.name}
                aria-pressed={isSelected}
                className={`relative before:absolute before:-inset-3.5 w-4 h-4 rounded-full flex items-center justify-center transition-all duration-300 ${
                  status === 'found'
                    ? 'border border-[#C9A55C] bg-[#B8924A]/30'
                    : status === 'failed'
                    ? 'border border-[#4A3A22] bg-[#1A1720]'
                    : 'border-2 border-[#C9A55C] bg-[#E0B25A]/20 hotspot-ring hover:scale-125'
                } ${isSelected ? 'ring-2 ring-[#C9A55C] scale-125' : ''}`}
                title={h.name}
              >
                {/* Inner concentric ring or center dot */}
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    status === 'found'
                      ? 'bg-[#C9A55C]'
                      : status === 'failed'
                      ? 'bg-[#6E6657]'
                      : 'bg-[#B8924A]'
                  }`}
                />
              </button>

              {/* Hover label card */}
              <div className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-30">
                <span className="px-2 py-0.5 bg-[#121016]/95 border border-[#8A6B3A] text-[10px] font-heading uppercase text-[#B8924A] shadow-lg">
                  {h.name}
                </span>
              </div>
            </div>
          );
        })}
        </div>
      </div>

      {/* Bottom Detail Card (Obsidian & Brass Placard) */}
      <div ref={details} className="loom-explore-info pointer-events-auto p-2 sm:p-4 max-w-2xl mx-auto w-full max-h-[58dvh] overflow-y-auto overscroll-contain">
        <div className="brass-panel p-4 shadow-2xl backdrop-blur-xl">
          {selectedHotspot ? (
            <div className="loom-explore-text space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-[#E6DCC3] font-heading tracking-wide">
                    {selectedHotspot.name}
                  </h4>
                  <p className="text-base text-[#DBD1BD] font-prose mt-1 leading-relaxed" aria-live="polite">
                    {found ? selectedHotspot.foundText
                      : failed ? selectedHotspot.failText || 'Ничего не удалось разглядеть.'
                      : selectedHotspot.description}
                  </p>
                </div>
                <span className="text-[10px] font-heading px-2 py-0.5 uppercase tracking-wider border border-[#4A3A22] bg-[#1A1720] text-[#B8924A]">
                  {found ? 'Найдено' : failed ? 'Неудача' : 'Можно осмотреть'}
                </span>
              </div>

              {check && (
                <div className="p-2 bg-[#121016] border border-[#4A3A22] text-xs font-heading text-[#CDBF9F] flex flex-wrap gap-1 items-center justify-between">
                  <span>{ATTRIBUTE_NAMES[check.attribute].ru} · {found || failed ? 'Проверка завершена' : 'Одна попытка'}</span>
                  <span className="text-[#E8CF8A] font-bold">
                    {(found || failed) && die ? die : 'd20'} {modifier >= 0 ? '+' : '−'} {Math.abs(modifier)}
                    {(found || failed) && die ? ' = ' + (die + modifier) : ''} · КС {check.dc}
                  </span>
                </div>
              )}

              <div className="pt-2 flex flex-wrap justify-end gap-2 border-t border-[#4A3A22]">
                {linkedEntry && (
                  <button
                    type="button"
                    onClick={() => {
                      openCodexWithEntry(linkedEntry.id);
                      onClose();
                    }}
                    className="min-h-11 px-3 py-1.5 bg-[#1A1720] border border-[#8A6B3A] hover:border-[#C9A55C] text-[#E8CF8A] hover:text-[#FFF1C5] font-heading font-bold text-xs uppercase tracking-wider transition flex items-center gap-1.5 active:translate-y-px cursor-pointer"
                  >
                    <Scroll className="w-3.5 h-3.5 text-[#C9A55C]" />
                    <span>В Кодексе</span>
                  </button>
                )}
                <button
                  data-action="inspect"
                  onClick={() => onInspectHotspot(selectedHotspot)}
                  disabled={!canInspectHotspot(selectedHotspot, state)}
                  className="min-h-11 px-4 py-1.5 bg-[#1A1720] border border-[#8A6B3A] hover:border-[#C9A55C] disabled:opacity-50 text-[#C9A55C] font-heading font-bold text-xs uppercase tracking-wider transition flex items-center gap-1.5 active:translate-y-px"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>
                    {found ? 'Уже осмотрено' : failed ? 'Повторить нельзя' : 'Осмотреть'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-2 text-base font-prose text-[#CDBF9F] italic">
              {hasPlate ? 'Выберите кольцо на рисунке или название в списке. Решить, проводить ли осмотр, можно после описания.'
                : 'Выберите светящееся кольцо. Сначала вы увидите описание, затем решите, осматривать ли место.'}
            </div>
          )}
          {hasPlate && (
            <ul className="loom-explore-index" aria-label="Места на рисунке">
              {visible.map(h => (
                <li key={h.id}>
                  <button
                    type="button"
                    aria-pressed={selectedId === h.id}
                    onClick={() => select(h.id)}
                  >
                    {h.name}
                    {hotspotsStatus[h.id] === 'found' && <span>Найдено</span>}
                    {hotspotsStatus[h.id] === 'failed' && <span>Неудача</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {hasPlate && selectedHotspot && (
          <div className="loom-explore-lens" aria-hidden="true">
            <img src={artUrl} alt="" draggable={false}
              style={{ transform: 'translate(-' + selectedHotspot.position.x + '%, -' + selectedHotspot.position.y + '%)' }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
