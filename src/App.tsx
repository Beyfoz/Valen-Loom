import React, { useState, useEffect } from 'react';
import { useGameStore } from './store/gameStore';
import { SoundManager } from './ui/SoundManager';
import { getWorld } from './worlds';
import { HUD } from './ui/HUD';
import { DialogueBox } from './ui/DialogueBox';
import { Toasts } from './ui/Toasts';
import { InstallationProvider } from './ui/PWAInstallButton';
import { ChapterTitleCard } from './ui/ChapterTitleCard';
import { BackgroundCrossfade } from './ui/BackgroundCrossfade';

import { ErrorBoundary } from './ui/ErrorBoundary';
import { CodexModal } from './ui/CodexModal';
import { Drawers } from './ui/Drawers';
import { WorldSelect } from './ui/WorldSelect';
import { HotspotsView } from './ui/HotspotsView';
import { DiceRollModal } from './ui/DiceRollModal';
import { CGModal } from './ui/CGModal';
import { ItemInspectModal } from './ui/ItemInspectModal';
import { BacklogModal } from './ui/BacklogModal';
import { EndingsModal } from './ui/EndingsModal';
import { GalleryModal } from './ui/GalleryModal';
import { ChapterChronicleModal } from './ui/ChapterChronicleModal';
import {
  initSceneArtManifest,
  getSceneArtUrl,
  preloadReadySceneArts,
  subscribeToSceneArtManifest,
} from './services/sceneArtManifest';

export default function App() {
  const {
    worldId,
    state,
    currentArtUrl,
    sceneResetCounter,
    isArtLoading,
    artFailedNotice,
    screenShake,
    showWorldSelect,
    setShowWorldSelect,
    showHotspots,
    setShowHotspots,
    inspectHotspot,
    activeSkillCheck,
    completeSkillCheck,
    cancelSkillCheck,
    activeCG,
    setActiveCG,
    inspectedItemDetail,
    setInspectedItemDetail,
    showBacklog,
    setShowBacklog,
    showEndings,
    setShowEndings,
    showGallery,
    setShowGallery,
    showCodex,
    setShowCodex,
    showChapterChronicle,
    setShowChapterChronicle,
    useItem,
    isChapterStart,
    activeDrawer,
    closeDrawer,
    isAnyModalOpen,
  } = useGameStore();

  const world = getWorld(worldId);
  const currentScene = world.scenes[state.currentSceneId];

  useEffect(() => {
    const updateAmbience = () => {
      if (document.hidden || showWorldSelect) SoundManager.stopAmbient();
      else if (navigator.userActivation?.hasBeenActive) SoundManager.startAmbient(worldId);
    };
    updateAmbience();
    document.addEventListener('visibilitychange', updateAmbience);
    window.addEventListener('pointerdown', updateAmbience, { once: true });
    window.addEventListener('keydown', updateAmbience, { once: true });
    return () => {
      document.removeEventListener('visibilitychange', updateAmbience);
      window.removeEventListener('pointerdown', updateAmbience);
      window.removeEventListener('keydown', updateAmbience);
    };
  }, [worldId, showWorldSelect]);

  // 1. Load manifest once on startup and sync current scene art whenever manifest updates
  useEffect(() => {
    const syncActiveSceneArt = () => {
      const store = useGameStore.getState();
      const activeWorld = getWorld(store.worldId);
      const activeScene = activeWorld.scenes[store.state.currentSceneId];
      const artUrl = getSceneArtUrl(activeScene, activeWorld);
      if (artUrl && artUrl !== store.currentArtUrl) {
        useGameStore.setState({ currentArtUrl: artUrl });
      }
    };

    initSceneArtManifest().then(syncActiveSceneArt);
    const unsubscribe = subscribeToSceneArtManifest(syncActiveSceneArt);
    return unsubscribe;
  }, []);

  // 2. Preload ready neighboring scenes, but leave ending art until a choice
  // actually opens that ending. The offline worker still caches the full book.
  useEffect(() => {
    preloadReadySceneArts(world, currentScene);
  }, [currentScene, world]);

  useEffect(() => {
    const handleGlobalEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;

      if (inspectedItemDetail) {
        e.preventDefault();
        setInspectedItemDetail(null);
        return;
      }
      if (activeSkillCheck) {
        e.preventDefault();
        cancelSkillCheck();
        return;
      }
      if (activeCG) {
        e.preventDefault();
        setActiveCG(null);
        return;
      }
      if (showCodex) {
        e.preventDefault();
        setShowCodex(false);
        return;
      }
      if (showChapterChronicle) {
        e.preventDefault();
        setShowChapterChronicle(false);
        return;
      }
      if (showGallery) {
        e.preventDefault();
        setShowGallery(false);
        return;
      }
      if (showBacklog) {
        e.preventDefault();
        setShowBacklog(false);
        return;
      }
      if (showEndings) {
        e.preventDefault();
        setShowEndings(false);
        return;
      }
      if (showHotspots) {
        e.preventDefault();
        setShowHotspots(false);
        return;
      }
      if (activeDrawer !== 'none') {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (showWorldSelect && !isChapterStart) {
        e.preventDefault();
        setShowWorldSelect(false);
      }
    };

    window.addEventListener('keydown', handleGlobalEsc);
    return () => window.removeEventListener('keydown', handleGlobalEsc);
  }, [
    inspectedItemDetail,
    activeSkillCheck,
    activeCG,
    showCodex,
    showChapterChronicle,
    showGallery,
    showBacklog,
    showEndings,
    showHotspots,
    showWorldSelect,
    isChapterStart,
    activeDrawer,
    closeDrawer,
    isAnyModalOpen,
    cancelSkillCheck,
    setActiveCG,
    setInspectedItemDetail,
    setShowCodex,
    setShowChapterChronicle,
    setShowGallery,
    setShowBacklog,
    setShowEndings,
    setShowHotspots,
    setShowWorldSelect,
  ]);

  return (
    <div
      data-world={worldId}
      className={`loom-stage relative w-screen h-screen overflow-hidden bg-[#0D0B0E] text-[#EFE6CF] select-none ${
        screenShake ? 'animate-shake' : ''
      }`}
      style={{
        fontFamily: 'var(--font-prose)',
      }}
    >
      {/* The fallback canvas is mounted by BackgroundCrossfade only on failure. */}
      <div className={showHotspots ? 'contents loom-overlook' : 'contents'} inert={isAnyModalOpen()}>
        <BackgroundCrossfade
          key={worldId}
          currentUrl={currentArtUrl}
          worldTitle={world.title}
          isArtLoading={isArtLoading}
          artFailedNotice={artFailedNotice}
        />

        {/* LAYER 4: Dynamic Top HUD Bar (HP, Sanity, Chapter Title, Actions) */}
        <HUD />

        {/* LAYER 5: Classic Visual Novel Bottom Dialogue Plate */}
        <DialogueBox key={sceneResetCounter} />

        {/* LAYER 6: Pop-up Notifications (Damage, Loot, Quests) */}
        <Toasts />
      </div>

      {/* Offcanvas Side Drawers (Inventory, Quests, Worlds, Oracle, Saves, Settings) */}
      <InstallationProvider>
        {activeDrawer !== 'none' && (
          <ErrorBoundary onClose={closeDrawer}>
            <Drawers />
          </ErrorBoundary>
        )}
      </InstallationProvider>

      {/* MODAL 1: Unified World Select Screen (A3) */}
      {showWorldSelect && (
        <ErrorBoundary onClose={() => setShowWorldSelect(false)}>
          <WorldSelect isInitialScreen={isChapterStart} onClose={() => setShowWorldSelect(false)} />
        </ErrorBoundary>
      )}

      {/* MODAL 2: "Осмотреться" Hotspots Mode (B2) */}
      {showHotspots && currentScene && (
        <ErrorBoundary onClose={() => setShowHotspots(false)}>
          <HotspotsView
            hotspots={currentScene.hotspots || []}
            hotspotsStatus={state.hotspotsStatus || {}}
            attributes={state.attributes}
            onInspectHotspot={inspectHotspot}
            onClose={() => setShowHotspots(false)}
          />
        </ErrorBoundary>
      )}

      {/* MODAL 3: d20 Dice Skill Check (B3) */}
      {activeSkillCheck && (
        <ErrorBoundary
          title="Сбой броска кубика"
          description="Закройте окно и выберите действие ещё раз. Результат броска сохранён."
          onClose={cancelSkillCheck}
        >
          <DiceRollModal
            check={activeSkillCheck}
            attributes={state.attributes}
            onComplete={completeSkillCheck}
          />
        </ErrorBoundary>
      )}

      {/* MODAL 4: Fullscreen CG Illustration (B4) */}
      {activeCG && (
        <ErrorBoundary onClose={() => setActiveCG(null)}>
          <CGModal cg={activeCG} onClose={() => setActiveCG(null)} />
        </ErrorBoundary>
      )}

      {/* MODAL 5: Item Detail Inspection (A2) */}
      {inspectedItemDetail && (
        <ErrorBoundary onClose={() => setInspectedItemDetail(null)}>
          <ItemInspectModal
            item={inspectedItemDetail}
            isApplicableHere={inspectedItemDetail.usable}
            onUse={(id: string) => useItem(id)}
            onClose={() => setInspectedItemDetail(null)}
          />
        </ErrorBoundary>
      )}

      {/* MODAL 6: Backlog History (B6) */}
      {showBacklog && (
        <ErrorBoundary onClose={() => setShowBacklog(false)}>
          <BacklogModal
            entries={state.chronicleLog || []}
            onClose={() => setShowBacklog(false)}
          />
        </ErrorBoundary>
      )}

      {/* MODAL 7: Endings Replayability List (B7) */}
      {showEndings && (
        <ErrorBoundary onClose={() => setShowEndings(false)}>
          <EndingsModal
            world={world}
            unlockedEndings={state.unlockedEndings || []}
            onClose={() => setShowEndings(false)}
          />
        </ErrorBoundary>
      )}

      {/* MODAL 8: CG Gallery (B4) */}
      {showGallery && (
        <ErrorBoundary onClose={() => setShowGallery(false)}>
          <GalleryModal
            world={world}
            unlockedCGs={state.unlockedCGs || []}
            unlockedEndings={state.unlockedEndings || []}
            onClose={() => setShowGallery(false)}
          />
        </ErrorBoundary>
      )}

      {/* MODAL 9: World Codex (B4) */}
      {showCodex && (
        <ErrorBoundary onClose={() => setShowCodex(false)}>
          <CodexModal
            world={world}
            flags={state.flags || {}}
            onClose={() => setShowCodex(false)}
          />
        </ErrorBoundary>
      )}

      {/* MODAL 10: Chapter Chronicle & Rollback */}
      {showChapterChronicle && world.chapters && world.chapters.length > 0 && (
        <ErrorBoundary onClose={() => setShowChapterChronicle(false)}>
          <ChapterChronicleModal
            world={world}
            state={state}
            onClose={() => setShowChapterChronicle(false)}
          />
        </ErrorBoundary>
      )}

      {/* OVERLAY: Cinematic Chapter Title Card (B5) */}
      {!showWorldSelect && <ChapterTitleCard scene={currentScene} world={world} />}
    </div>
  );
}
