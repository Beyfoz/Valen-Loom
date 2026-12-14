import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Scroll, Search, X } from 'lucide-react';
import type { CodexCategory, WorldModule } from '../types';
import { getDefaultWorldCodex, isCodexEntryUnlocked } from '../data/codexData';
import { useGameStore } from '../store/gameStore';
import { SoundManager } from './SoundManager';

interface CodexModalProps {
  world: WorldModule;
  flags: Record<string, boolean>;
  onClose: () => void;
}

const CATEGORIES: ('Все' | CodexCategory)[] = [
  'Все', 'Лор', 'Персонажи', 'Локации', 'Фракции', 'Документы', 'Секреты',
];

export const CodexModal: React.FC<CodexModalProps> = ({ world, onClose }) => {
  const { selectedCodexEntryId, state, markCodexEntryRead } = useGameStore();
  const [category, setCategory] = useState<'Все' | CodexCategory>('Все');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(selectedCodexEntryId || '');
  const reader = useRef<HTMLElement>(null);

  const entries = world.codex?.length ? world.codex : getDefaultWorldCodex(world.id);
  const readIds = useMemo(() => new Set(state.readCodexEntryIds || []), [state.readCodexEntryIds]);
  // Resolve evidence BEFORE searching or selecting. A hit on a sealed title or
  // hint, even without the article text, would reveal the next chapter.
  const readable = useMemo(() => entries.filter(entry => isCodexEntryUnlocked(entry, state)), [entries, state]);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return readable.filter(entry =>
      (category === 'Все' || category === entry.category)
      && (!term || entry.title.toLowerCase().includes(term) || entry.content.toLowerCase().includes(term))
    );
  }, [readable, category, query]);
  const selected = filtered.find(entry => entry.id === selectedId) ?? filtered[0];

  useEffect(() => {
    setCategory('Все');
    setQuery('');
    setSelectedId(selectedCodexEntryId || '');
  }, [world.id, selectedCodexEntryId]);

  useEffect(() => {
    if (selected && !readIds.has(selected.id)) markCodexEntryRead(selected.id);
  }, [selected, readIds, markCodexEntryRead]);

  useEffect(() => {
    if (reader.current) reader.current.scrollTop = 0;
    if (selected) document.getElementById('codex-item-' + selected.id)?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (!filtered.length || event.target instanceof HTMLInputElement) return;
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const index = filtered.findIndex(entry => entry.id === selected?.id);
      SoundManager.playClick();
      setSelectedId(filtered[(index + direction + filtered.length) % filtered.length].id);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filtered, selected, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn" onClick={onClose}>
      <section
        role="dialog" aria-modal="true" aria-label="Кодекс мира" onClick={e => e.stopPropagation()}
        className="w-full max-w-4xl h-[94dvh] sm:h-[90dvh] rounded-xl bg-[#0F0C14] border border-[#8A6B3A]/60 flex flex-col shadow-2xl overflow-hidden text-left"
      >
        <header className="px-3 py-2 sm:px-5 border-b border-[#3A2E1D] flex items-center gap-3 bg-[#0B090E]/90">
          <Scroll className="hidden sm:block w-6 h-6 text-[#E8CF8A]" />
          <div className="flex-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="font-heading text-base sm:text-lg font-bold text-[#EDE3CB]">Кодекс мира · {world.title}</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs bg-[#261A0C] text-[#E8CF8A] border border-[#C9A55C]/70">
              Открыто {readable.length} из {entries.length}
            </span>
          </div>
          <button autoFocus onClick={onClose} aria-label="Закрыть Кодекс" title="Закрыть Кодекс (Esc)"
            className="p-3 rounded-full hover:bg-white/10 text-[#CDBF9F] hover:text-[#EDE3CB] transition">
            <X className="w-5 h-5" />
          </button>
        </header>
        <div className="p-2 sm:px-4 bg-[#0E0B12]/80 border-b border-[#3A2E1D] flex flex-col sm:flex-row gap-2">
          <div className="flex flex-1 items-center gap-1.5 overflow-x-auto">
            {CATEGORIES.map(cat => {
              const all = cat === 'Все' ? entries : entries.filter(e => e.category === cat);
              if (!all.length) return null;
              const known = cat === 'Все' ? readable : readable.filter(e => e.category === cat);
              return (
                <button key={cat} aria-pressed={category === cat} onClick={() => { SoundManager.playClick(); setCategory(cat); }}
                  className={`min-h-10 px-2.5 rounded-sm border text-xs font-heading flex items-center gap-1.5 whitespace-nowrap ${category === cat
                    ? 'bg-[#2A1F13] text-[#FFF1C5] border-[#C9A55C]'
                    : 'bg-[#14101A] text-[#CDBF9F] hover:text-[#FFF1C5] border-[#3A2E1D]'}`}>
                  {known.some(e => !readIds.has(e.id)) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E5484D]" title="Есть непрочитанные записи" />
                  )}
                  {cat} <span className="text-[11px] tabular-nums">{known.length}/{all.length}</span>
                </button>
              );
            })}
          </div>
          <label className="relative sm:w-48 shrink-0">
            <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#BAAC93]" />
            <input type="search" aria-label="Поиск по открытым записям" value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Поиск по записям…"
              className="w-full min-h-10 pl-8 pr-3 bg-[#0A080E] border border-[#4A3923] rounded-sm text-base sm:text-sm text-[#EDE3CB] placeholder-[#BAAC93] focus:border-[#C9A55C]" />
          </label>
        </div>

        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {filtered.length ? (
            <nav aria-label="Открытые записи" className="w-full md:w-72 shrink-0 max-h-[22dvh] md:max-h-full overflow-y-auto overscroll-contain p-2 space-y-1.5 border-r border-[#3A2E1D] bg-[#0A080E]/70">
              {filtered.map(entry => (
                <button key={entry.id} id={'codex-item-' + entry.id} aria-pressed={entry.id === selected?.id}
                  onClick={() => { SoundManager.playClick(); setSelectedId(entry.id); }}
                  className={`w-full text-left p-2.5 rounded-sm border transition flex items-center gap-2 ${entry.id === selected?.id
                    ? 'bg-[#2A1F13] border-[#C9A55C] text-[#FFF1C5] shadow-md'
                    : 'bg-[#120F18]/80 hover:bg-[#1A1622] border-[#3A2E1D] text-[#EDE3CB] hover:border-[#8A6B3A]'}`}>
                  <BookOpen className="w-4 h-4 shrink-0 text-[#BAAC93]" />
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-heading font-semibold">{entry.title}</span>
                    <span className="block text-[10px] font-heading uppercase tracking-wider text-[#BAAC93] mt-0.5">{entry.category}</span>
                  </span>
                  {readIds.has(entry.id) ? <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A55C] shrink-0" />
                    : <span className="w-2 h-2 rounded-full bg-[#E5484D] shrink-0" title="Непрочитанная запись" />}
                </button>
              ))}
            </nav>
          ) : null}
          <article ref={reader} aria-live="polite" className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 bg-gradient-to-br from-[#0D0B12]/80 to-[#07050A]/95">
            {selected ? (
              <div key={selected.id} className="space-y-4 max-w-2xl animate-fadeIn">
                <div className="pb-3 border-b border-[#3A2E1D]">
                  <span className="text-xs font-heading uppercase tracking-wider text-[#E8CF8A]">{selected.category}</span>
                  <h3 className="mt-1 text-xl sm:text-2xl font-bold font-heading text-[#EDE3CB]">{selected.title}</h3>
                </div>
                <p className={`leading-relaxed whitespace-pre-line text-[#EDE3CB] text-lg sm:text-xl ${selected.category === 'Документы'
                  ? 'font-script bg-[#121016]/80 p-4 border border-[#8A6B3A]/40 rounded-sm shadow-inner'
                  : 'font-prose'}`}>{selected.content}</p>
              </div>
            ) : (
              <p className="text-center text-[#CDBF9F] text-base font-prose">
                {query.trim() ? 'В открытых записях совпадений нет.' : 'Здесь появятся записи по мере открытий.'}
              </p>
            )}
          </article>
        </div>
        <footer className="hidden md:flex px-4 py-2 border-t border-[#3A2E1D] text-xs font-prose text-[#BAAC93] justify-between">
          <span>↑ ↓ · Листать записи</span><span>Esc · Закрыть</span>
        </footer>
      </section>
    </div>
  );
};

export default CodexModal;
