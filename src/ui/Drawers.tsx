import { useOptionalFeatures } from './useOptionalFeatures';
import { GAME_RELEASE } from '../gameRelease';
import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Backpack,
  Compass,
  Globe,
  Sparkles,
  Save,
  Settings,
  Send,
  Zap,
  CheckCircle2,
  Circle,
  XCircle,
  Download,
  Upload,
  RotateCcw,
  Sliders,
  AlertCircle,
  BookOpen,
  Volume2,
  VolumeX,
  Eye,
  Trophy,
  History,
  Image as ImageIcon,
  BookMarked,
  HelpCircle,
  Wrench,
} from 'lucide-react';
import { useGameStore, DrawerType } from '../store/gameStore';
import { getWorld } from '../worlds';
import { PWAInstallButton } from './PWAInstallButton';
import { OracleModelTier, Item } from '../types';
import { exportSaveAsJson, importSaveFromJson, loadBeforeRollbackSlot, getSaveIssue, getUnreadableSave, archiveUnreadableSave } from '../engine/gameEngine';
import { SoundManager } from './SoundManager';
import { InventoryView } from './InventoryModal';
import { ChoiceBadgeGuideList } from './ChoiceBadgeGuide';
import { artQueue } from '../ai/artQueue';
import { DevSceneStudio } from './DevSceneStudio';

function Pick<T extends string | number>({ label, value, setValue, choices }: {
  label: string;
  value: T;
  setValue: (next: T) => void;
  choices: [T, string][];
}) {
  return (
    <fieldset className="loom-pick">
      <legend>{label}</legend>
      <div>
        {choices.map(([key, text]) => (
          <button type="button" key={key} aria-pressed={value === key} onClick={() => setValue(key)}>{text}</button>
        ))}
      </div>
    </fieldset>
  );
}

export const Drawers: React.FC = () => {
  const {
    activeDrawer,
    closeDrawer,
    state,
    worldId,
    useItem,
    modelTier,
    setModelTier,
    enableAtmosphere,
    setEnableAtmosphere,
    fontSize,
    setFontSize,
    typewriterSpeedMs,
    setTypewriterSpeedMs,
    oracleMessages,
    isOracleLoading,
    sendOracleMessage,
    loadStateFromSave,
    restartWorld,
    setShowWorldSelect,
    setShowBacklog,
    setShowEndings,
    setShowGallery,
    setShowChapterChronicle,
    loadBeforeRollback,
    setInspectedItemDetail,
    showChoiceBadgeHints,
    setShowChoiceBadgeHints,
    inventoryViewMode,
    setInventoryViewMode,
    choiceDisplayMode,
    setChoiceDisplayMode,
    notificationVerbosity,
    setNotificationVerbosity,
    aiArtEnabled,
    setAiArtEnabled,
    aiArtQuality,
    setAiArtQuality,
  } = useGameStore();

  const currentWorld = getWorld(worldId);

  const { online, devArt } = useOptionalFeatures();
  const isDevModeAllowed = import.meta.env.DEV && devArt;

  const [oracleInput, setOracleInput] = useState('');
  const [showSettingsBadgeList, setShowSettingsBadgeList] = useState(false);
  const [showDevTools, setShowDevTools] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'none' | 'restoreBackup' | 'restart'>('none');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sound settings state
  const [isMuted, setIsMuted] = useState(SoundManager.getMuted());
  const [volume, setVolume] = useState(SoundManager.getVolume());
  const [ambientVolume, setAmbientVolume] = useState(SoundManager.getAmbientVolume());

  useEffect(() => {
    setConfirmAction('none');
  }, [activeDrawer, worldId]);

  useEffect(() => {
    if (activeDrawer === 'oracle' && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [oracleMessages, activeDrawer, isOracleLoading]);

  // The app owns Escape so that nested dialogs close one level at a time.
  if (activeDrawer === 'none') return null;

  const handleSendOracle = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!online || !oracleInput.trim() || isOracleLoading) return;
    const text = oracleInput;
    setOracleInput('');
    await sendOracleMessage(text);
  };

  const handleUnreadableDownload = () => {
    const raw = getUnreadableSave(worldId);
    if (!raw) return;
    const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `vaelen_${worldId}_original.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const imported = importSaveFromJson(content);
      if (imported) {
        loadStateFromSave(imported);
      } else {
        useGameStore.setState((prev) => ({
          notifications: [
            ...prev.notifications,
            {
              id: `err_import_${Date.now()}`,
              type: 'damage',
              text: 'Не удалось импортировать файл сохранения: файл повреждён или версия не поддерживается.',
            },
          ],
        }));
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="loom-drawer fixed inset-0 z-45 flex justify-end bg-black/50 animate-fadeIn">
      {/* Click outside to close */}
      <div className="flex-1" onClick={closeDrawer} />

      {/* Drawer Panel */}
      <div role="dialog" aria-modal="true" aria-labelledby="loom-drawer-title" className="w-full max-w-lg h-full bg-[#121016] border-l border-[#8A6B3A]/40 shadow-2xl flex flex-col justify-between overflow-hidden">
        {/* Drawer Header */}
        <div id="loom-drawer-title" className="p-4 sm:p-5 border-b border-[#3A2E1D] flex items-center justify-between bg-[#0B0A0D]/90">
          <div className="flex items-center gap-2">
            {activeDrawer === 'inventory' && (
              <>
                <Backpack className="w-5 h-5 text-[#C9A55C]" />
                <h2 className="text-base font-heading text-[#EDE3CB] tracking-wide">
                  Инвентарь ({state.inventory.length})
                </h2>
              </>
            )}
            {activeDrawer === 'quests' && (
              <>
                <Compass className="w-5 h-5 text-[#C9A55C]" />
                <h2 className="text-base font-heading text-[#EDE3CB] tracking-wide">
                  Задачи и спутники
                </h2>
              </>
            )}
            {activeDrawer === 'oracle' && (
              <>
                <Sparkles className="w-5 h-5 text-purple-400" />
                <h2 className="text-base font-semibold font-display text-purple-100">
                  Оракул
                </h2>
              </>
            )}
            {activeDrawer === 'saves' && (
              <>
                <Save className="w-5 h-5 text-emerald-400" />
                <h2 className="text-base font-semibold font-display text-emerald-100">
                  Сохранения
                </h2>
              </>
            )}
            {activeDrawer === 'settings' && (
              <>
                <Settings className="w-5 h-5 text-slate-400" />
                <h2 className="text-base font-semibold font-display text-slate-100">
                  Настройки
                </h2>
              </>
            )}
          </div>

          <button
            autoFocus
            onClick={closeDrawer}
            aria-label="Закрыть"
            className="p-1.5 text-[#8A6B3A] hover:text-[#EDE3CB] hover:bg-[#1A1622] border border-transparent hover:border-[#3A2E1D] transition-colors cursor-pointer"
            title="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div
          className={`flex-1 min-h-0 ${
            activeDrawer === 'inventory'
              ? 'overflow-hidden flex flex-col p-3.5 sm:p-4'
              : 'overflow-y-auto p-4 sm:p-5 space-y-4'
          }`}
        >
          {/* 1. OVERHAULED INVENTORY DRAWER */}
          {activeDrawer === 'inventory' && (
            <InventoryView
              inventory={state.inventory}
              world={currentWorld}
              state={state}
              onUseItem={useItem}
              onInspectItem={setInspectedItemDetail}
              onClose={closeDrawer}
              isCompactDrawer={true}
            />
          )}

          {/* 2. QUESTS & COMPANION RELATIONSHIP & CHRONICLE DRAWER (B5) — GRIMOIRE REDESIGN */}
          {activeDrawer === 'quests' && (
            <div className="space-y-4">
              {/* Companion Relationship Plate — Grimoire Bond */}
              <div
                className="relative p-4 bg-[#0D0B0E]/95 border border-[#8A6B3A]/60 shadow-lg space-y-3"
                style={{
                  boxShadow: 'inset 0 0 0 1px #3A2E1D, 0 8px 24px rgba(0, 0, 0, 0.7)',
                }}
              >
                {/* Brass Corner Accents */}
                <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-[#8A6B3A] pointer-events-none" />
                <div className="absolute top-1 right-1 w-2 h-2 border-t border-r border-[#8A6B3A] pointer-events-none" />
                <div className="absolute bottom-1 left-1 w-2 h-2 border-b border-l border-[#8A6B3A] pointer-events-none" />
                <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-[#8A6B3A] pointer-events-none" />

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-heading uppercase tracking-widest text-[#8A6B3A]">
                      Обетные узы
                    </span>
                    <span className="text-[#3A2E1D]">✦</span>
                    <strong className="font-heading text-sm text-[#EDE3CB] tracking-wide">
                      {currentWorld.initialCompanion.name}
                    </strong>
                  </div>
                  <span className="font-heading font-medium text-[#C9A55C] text-sm">
                    {state.companionRelationship > 0 ? `+${state.companionRelationship}` : state.companionRelationship} / 10
                  </span>
                </div>

                {/* Monolithic Brass-Ichor Bond Bar */}
                <div className="w-full h-2.5 bg-[#0A090D] border border-[#8A6B3A]/40 overflow-hidden relative">
                  <div
                    className="h-full bg-gradient-to-r from-[#593D22] via-[#8A6B3A] to-[#C9A55C] border-t border-amber-200/25 transition-all duration-500 ease-out"
                    style={{
                      width: `${Math.max(5, ((state.companionRelationship + 10) / 20) * 100)}%`,
                    }}
                  />
                </div>

                <p className="text-[11px] font-prose italic text-[#BAAC93] leading-relaxed">
                  {state.companionRelationship >= 6
                    ? '«Нерасторжимый обет: спутник готов пасть за вас и открывает запретные тропы.»'
                    : state.companionRelationship >= 2
                    ? '«Взаимное доверие: спутник раскрывает тайные слабости скверны и шепчет предостережения.»'
                    : state.companionRelationship >= -2
                    ? '«Холодный союз: вынужденное перемирие перед лицом общей гибели.»'
                    : '«Яд сомнения: спутник ждёт ошибки и может отказать в руке помощи в роковой миг.»'}
                </p>
              </div>

              {/* Chronicle Button — Grimoire parchment */}
              <button
                type="button"
                onClick={() => setShowBacklog(true)}
                className="w-full p-2.5 bg-[#121016] hover:bg-[#1A1622] border border-[#3A2E1D] hover:border-[#8A6B3A] text-xs font-heading tracking-widest uppercase text-[#EDE3CB] transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <BookOpen className="w-4 h-4 text-[#C9A55C]" />
                <span>Летопись принятых решений</span>
              </button>

              {/* Quests Section Header */}
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[10px] font-heading uppercase tracking-widest text-[#8A6B3A]">
                  Скрижали испытаний ({state.quests.length})
                </span>
                <span className="h-px flex-1 bg-[#3A2E1D]" />
              </div>

              {/* Main Quests list */}
              {state.quests.map((quest) => (
                <div
                  key={quest.id}
                  className="relative p-4 bg-[#0D0B0E]/95 border border-[#3A2E1D] hover:border-[#8A6B3A]/70 transition-colors space-y-3 shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-heading text-[#EDE3CB] tracking-wide">
                        {quest.title}
                      </h3>
                      <p className="text-xs font-prose text-[#BAAC93] mt-1 leading-relaxed">
                        {quest.objective}
                      </p>
                    </div>

                    {/* Wax Seal Status Badge */}
                    <span
                      className={`text-[9px] font-heading uppercase tracking-widest px-2.5 py-1 border shrink-0 ${
                        quest.status === 'completed'
                          ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-300'
                          : quest.status === 'failed'
                          ? 'bg-rose-950/40 border-rose-500/60 text-rose-300'
                          : 'bg-[#1E1912] border-[#8A6B3A]/70 text-[#C9A55C]'
                      }`}
                    >
                      {quest.status === 'completed'
                        ? 'Свершено'
                        : quest.status === 'failed'
                        ? 'Утрачено'
                        : 'В чертогах'}
                    </span>
                  </div>

                  {/* Sub-objectives */}
                  <div className="space-y-2 pt-2.5 border-t border-[#3A2E1D]">
                    <span className="text-[10px] font-heading uppercase tracking-widest text-[#8A6B3A] block">
                      Ступени пути:
                    </span>
                    {quest.subQuests.map((sq) => (
                      <div key={sq.id} className="flex items-start gap-2.5 text-xs font-prose">
                        {sq.status === 'completed' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        ) : sq.status === 'failed' ? (
                          <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-[#8A6B3A] shrink-0 mt-0.5" />
                        )}
                        <span className={sq.status === 'completed' ? 'line-through text-[#7D7362]' : 'text-[#EDE3CB]'}>
                          {sq.text}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Journal Entry / Lore */}
                  {quest.journalEntry && (
                    <div className="p-3 bg-[#070608] border-l-2 border-[#8A6B3A] border-y border-r border-[#3A2E1D]/50 text-xs text-[#BAAC93] font-prose italic">
                      <span className="font-heading uppercase text-[9px] tracking-widest text-[#C9A55C] not-italic block mb-1">
                        Запись в походном фолианте:
                      </span>
                      «{quest.journalEntry}»
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 3. ORACLE DRAWER */}
          {activeDrawer === 'oracle' && !online && <p>Оракул сейчас недоступен. Продолжить историю можно без подключения.</p>}
          {activeDrawer === 'oracle' && online && (
            <div className="flex flex-col h-full space-y-3">
              <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                <span className="text-xs text-slate-300 font-medium">Модель Оракула:</span>
                <select
                  value={modelTier}
                  onChange={(e) => setModelTier(e.target.value as OracleModelTier)}
                  className="bg-black/60 border border-white/20 rounded-lg text-xs px-2 py-1 text-slate-200 font-mono focus:outline-none focus:border-purple-400"
                >
                  <option value="gemini-2.5-flash">Flash 2.5 (Сбалансированный)</option>
                  <option value="gemini-2.5-flash-lite">Flash-Lite (Быстрый шёпот)</option>
                  <option value="gemini-3.1-pro-preview">Pro (Глубокий лор)</option>
                </select>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-1 min-h-[16rem]">
                {oracleMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-xl text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'ml-6 bg-purple-600/30 border border-purple-500/40 text-purple-100'
                        : 'mr-6 bg-black/50 border border-white/10 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                      <span className="font-semibold text-purple-300">{msg.personaName}</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                ))}
                {isOracleLoading && (
                  <div className="p-3 mr-6 rounded-xl bg-black/50 border border-white/10 text-xs text-purple-300 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 animate-spin text-purple-400" />
                    <span>Оракул вглядывается в ткань реальности...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1 text-[11px]">
                <button
                  onClick={() => setOracleInput('Что скрывает это место?')}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition"
                >
                  О локации?
                </button>
                <button
                  onClick={() => setOracleInput('Как применить мои реликвии?')}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition"
                >
                  Совет по реликвиям
                </button>
                <button
                  onClick={() => setOracleInput('Дай осторожный намёк без спойлеров.')}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition"
                >
                  Намёк без спойлеров
                </button>
              </div>

              <form onSubmit={handleSendOracle} className="flex gap-2 pt-2 border-t border-white/10">
                <input
                  type="text"
                  value={oracleInput}
                  onChange={(e) => setOracleInput(e.target.value)}
                  placeholder="Задайте вопрос Оракулу..."
                  className="flex-1 bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-400"
                />
                <button
                  type="submit"
                  disabled={!oracleInput.trim() || isOracleLoading}
                  className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white transition shadow-md"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* 4. SAVES DRAWER */}
          {activeDrawer === 'saves' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400">
                Прогресс хранится в этом браузере. Чтобы перенести его, скачайте файл сохранения.
              </p>
              {getSaveIssue(worldId) && (
                <div role="status" className="border border-amber-700/60 p-3 text-sm text-amber-200">
                  {getSaveIssue(worldId) === 'invalid' ? (
                    <>
                      <p>Старое сохранение не удалось прочитать. Оригинал не перезаписан.</p>
                      <button type="button" className="mt-2 underline" onClick={handleUnreadableDownload}>
                        Скачать оригинал
                      </button>
                      <button type="button" className="mt-2 ml-3 underline" onClick={() => {
                        const saved = archiveUnreadableSave(state);
                        useGameStore.setState(prev => ({ notifications: [...prev.notifications, {
                          id: `save_recovery_${Date.now()}`,
                          type: saved ? 'info' : 'damage',
                          text: saved ? 'Оригинал в архиве браузера, текущая игра сохранена.' :
                            'Не удалось сохранить архив. Скачайте оригинал перед выходом.',
                        }] }));
                      }}>Архивировать и сохранить текущую игру</button>
                    </>
                  ) : getSaveIssue(worldId) === 'conflict' ? (
                    <p>Сохранение изменилось в другой вкладке. Эта вкладка его не перезапишет. Скачайте текущую игру, прежде чем обновлять страницу.</p>
                  ) : (
                    <p>Запись в браузере недоступна. Скачайте текущее сохранение перед выходом.</p>
                  )}
                </div>
              )}

              {/* Quick access to Chapter Chronicle */}
              {currentWorld.chapters && currentWorld.chapters.length > 0 && (
                <button
                  onClick={() => {
                    closeDrawer();
                    setShowChapterChronicle(true);
                  }}
                  className="w-full flex items-center justify-between p-3.5 rounded-xl bg-[#241D17] border border-[#8A6B3A]/40 text-[#EFE6CF] hover:bg-[#2F261E] hover:border-[#C9A55C]/70 transition shadow"
                >
                  <div className="flex items-center gap-3">
                    <BookMarked className="w-5 h-5 text-[#C9A55C]" />
                    <div className="text-left">
                      <span className="font-heading text-sm text-[#EFE6CF] block">Хроника и возврат к главам</span>
                      <span className="text-[11px] text-[#BAAC93]">
                        Зафиксировано снимков: {Object.keys(state.chapterSnapshots || {}).length} из {currentWorld.chapters.length}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-heading text-[#C9A55C]">Открыть ✦</span>
                </button>
              )}

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <h3 className="text-sm font-semibold text-slate-100 flex items-center justify-between">
                  <span>Слот: {currentWorld.title}</span>
                  <span className="text-xs font-mono text-emerald-400">Версия v3</span>
                </h3>
                <p className="text-xs text-slate-300">
                  Пройдено сцен: {state.history.length} · Найдено предметов: {state.inventory.length}
                </p>
                <p className="text-[11px] text-slate-500 font-mono">
                  Запись: {new Date(state.savedAt).toLocaleString('ru-RU')}
                </p>
              </div>

              {/* Backup before rollback slot if available */}
              {(() => {
                const backup = loadBeforeRollbackSlot(worldId);
                if (!backup) return null;
                return (
                  <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 flex items-center justify-between gap-3">
                    <div className="text-xs space-y-0.5 min-w-0">
                      <span className="font-semibold text-amber-200 block">Резервный слот «До отката»</span>
                      <span className="text-[11px] text-slate-400 block truncate">
                        {backup.chapterNumber} · {new Date(backup.savedAt).toLocaleString('ru-RU')}
                      </span>
                    </div>
                    {confirmAction === 'restoreBackup' ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            loadBeforeRollback();
                            setConfirmAction('none');
                            closeDrawer();
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-black text-xs font-semibold transition cursor-pointer"
                        >
                          Подтвердить
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmAction('none')}
                          className="px-2 py-1.5 rounded-lg bg-white/10 text-slate-300 text-xs transition cursor-pointer"
                        >
                          Отмена
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmAction('restoreBackup')}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-medium border border-amber-500/40 shrink-0 transition cursor-pointer"
                      >
                        Загрузить
                      </button>
                    )}
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => exportSaveAsJson(state)}
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-slate-200 transition"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  Экспорт (.json)
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-slate-200 transition"
                >
                  <Upload className="w-4 h-4 text-sky-400" />
                  Импорт (.json)
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleImportFile}
                />
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    setShowWorldSelect(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-xs font-heading font-medium transition cursor-pointer"
                >
                  <Globe className="w-4 h-4 text-amber-400" />
                  Выбрать другой мир (кампанию)
                </button>

                {confirmAction === 'restart' ? (
                  <div className="p-2.5 rounded-xl bg-rose-950/35 border border-rose-500/40 space-y-2">
                    <p className="text-xs text-rose-200 text-center">
                      Начать прохождение этого мира заново? Текущий прогресс будет стёрт.
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          restartWorld();
                          setConfirmAction('none');
                          closeDrawer();
                        }}
                        className="py-1.5 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition cursor-pointer"
                      >
                        Да, начать заново
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmAction('none')}
                        className="py-1.5 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium transition cursor-pointer"
                      >
                        Отмена
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmAction('restart')}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-medium transition cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Перезапустить текущую кампанию
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 5. SETTINGS DRAWER (A1, B1, B6, B7, B8) */}
          {activeDrawer === 'settings' && (
            <div className="loom-settings space-y-4">
              <PWAInstallButton />
              <p className="text-xs text-[#b8afa0]" data-game-release={GAME_RELEASE}>Vaelen Loom · Сборка {GAME_RELEASE}</p>

              <Pick label="Размер текста" value={fontSize} setValue={setFontSize}
                choices={[['sm', 'Мелкий'], ['base', 'Обычный'], ['lg', 'Крупный']]} />
              <section>
                <Pick label="Скорость текста" value={typewriterSpeedMs} setValue={setTypewriterSpeedMs}
                  choices={[[35, 'Медленно'], [20, 'Обычно'], [8, 'Быстро'], [0, 'Мгновенно']]} />
                <label className="loom-slider">
                  <input aria-label="Интервал между буквами" type="range" min="0" max="45" step="1"
                    value={typewriterSpeedMs} onChange={e => setTypewriterSpeedMs(Number(e.target.value))} />
                  <span>{typewriterSpeedMs} мс</span>
                </label>
                <small className="loom-motion-note">В системе включено уменьшение движения. Текст появится целиком.</small>
              </section>
              <Pick label="Когда показывать выбор" value={choiceDisplayMode} setValue={setChoiceDisplayMode}
                choices={[['manual', 'После нажатия'], ['auto', 'Сразу после текста']]} />
              <section>
                <Pick label="Уведомления" value={notificationVerbosity} setValue={setNotificationVerbosity}
                  choices={[['detailed', 'Подробно'], ['brief', 'Кратко'], ['important', 'Только важное']]} />
                <small>{notificationVerbosity === 'detailed' ? 'Предметы, задачи, записи Кодекса и заметки'
                  : notificationVerbosity === 'brief' ? 'Предметы, задачи и записи Кодекса' : 'Только полученные предметы'}</small>
              </section>
              <section>
                <label className="loom-check"><input type="checkbox" checked={showChoiceBadgeHints}
                  onChange={e => setShowChoiceBadgeHints(e.target.checked)} />Подсказки к значкам выбора</label>
                <button type="button" className="loom-help-toggle" aria-expanded={showSettingsBadgeList}
                  onClick={() => setShowSettingsBadgeList(!showSettingsBadgeList)}>
                  <HelpCircle size={17} />{showSettingsBadgeList ? 'Свернуть справочник' : 'Справочник значков'}
                </button>
                {showSettingsBadgeList && <ChoiceBadgeGuideList />}
              </section>
              <section>
                <label className="loom-check">
                  <input type="checkbox" checked={!isMuted} onChange={e => {
                    const muted = !e.target.checked;
                    SoundManager.setMuted(muted);
                    setIsMuted(muted);
                    setVolume(SoundManager.getVolume());
                    if (!muted) {
                      SoundManager.startAmbient(worldId);
                      SoundManager.playClick();
                    }
                  }} />Звук
                </label>
                {!isMuted && (
                  <div>
                  <label className="loom-slider">
                    <Volume2 size={18} /><span>Эффекты</span>
                    <input type="range" min="0" max="1" step="0.05" aria-label="Громкость эффектов"
                      value={volume} onChange={e => {
                        const next = Number(e.target.value);
                        SoundManager.setVolume(next);
                        setVolume(next);
                      }} />
                    <span>{Math.round(volume * 100)} %</span>
                  </label>
                  <label className="loom-slider">
                    <Volume2 size={18} /><span>Звуки мира</span>
                    <input type="range" min="0" max="1" step="0.05" aria-label="Громкость звуков мира"
                      value={ambientVolume} onChange={event => {
                        const next = Number(event.target.value);
                        SoundManager.setAmbientVolume(next);
                        setAmbientVolume(next);
                      }} />
                    <span>{Math.round(ambientVolume * 100)} %</span>
                  </label>
                  </div>
                )}
              </section>
              {online && (
                <section>
                  <h3>Дополнительные сетевые функции</h3>
                  <small>Эти функции используют лимит внешнего сервиса. Для прохождения они не нужны.</small>
                  <label className="loom-check"><input type="checkbox" checked={enableAtmosphere}
                    onChange={e => setEnableAtmosphere(e.target.checked)} />Ощущения в сценах</label>
                  <label className="loom-check"><input type="checkbox" checked={inventoryViewMode === 'new'}
                    onChange={e => setInventoryViewMode(e.target.checked ? 'new' : 'classic')} />Создавать иллюстрации предметов</label>
                  <label className="loom-check"><input type="checkbox" checked={aiArtEnabled}
                    onChange={e => setAiArtEnabled(e.target.checked)} />Рисовать недостающие кадры</label>
                  {aiArtEnabled && (
                    <>
                      <Pick label="Генерация" value={aiArtQuality} setValue={setAiArtQuality}
                        choices={[['fast', 'Быстрее'], ['quality', 'Детальнее']]} />
                      {artQueue.getLastErrorReason() && (
                        <button type="button" className="loom-help-toggle" onClick={() => {
                            artQueue.clearFailedKeys();
                            const currentScene = currentWorld.scenes[state.currentSceneId];
                            if (currentScene) {
                              const expectedWorldId = currentWorld.id;
                              const expectedSceneId = currentScene.id;
                              artQueue.invalidateAndRetry(currentWorld, currentScene, aiArtQuality, (url, isStub) => {
                                const cur = useGameStore.getState();
                                if (cur.worldId === expectedWorldId && cur.state.currentSceneId === expectedSceneId) {
                                  useGameStore.setState({
                                    currentArtUrl: url,
                                    isArtLoading: Boolean(isStub),
                                  });
                                }
                                if (!isStub && url) {
                                  useGameStore.getState().addSceneArtToGallery({
                                    id: `${expectedWorldId}_${expectedSceneId}`,
                                    worldId: expectedWorldId,
                                    sceneId: expectedSceneId,
                                    sceneTitle: currentScene.chapterTitle || currentScene.location,
                                    location: currentScene.location,
                                    url,
                                  });
                                }
                              });
                            }
                        }}>
                          <RotateCcw size={17} />Повторить запрос иллюстрации
                        </button>
                      )}
                    </>
                  )}
                </section>
              )}
              {isDevModeAllowed && (
                <section>
                  <button type="button" className="loom-help-toggle" aria-expanded={showDevTools} onClick={() => setShowDevTools(!showDevTools)}>
                    <Wrench size={17} />{showDevTools ? 'Закрыть мастерскую сцен' : 'Мастерская сцен'}
                  </button>
                  {showDevTools && <DevSceneStudio currentWorld={currentWorld} />}
                </section>
              )}

              {/* Extra Modals Triggers (B4, B7) */}
              <div className="loom-more-tools flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    setShowWorldSelect(true);
                  }}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-semibold text-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-amber-400" />
                  <span>Сменить мир</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowEndings(true)}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-semibold text-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>Все концовки</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowGallery(true)}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-semibold text-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
                  <span>Галерея</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
