/**
 * Spider-Man Vice City 3D Web-Swinging - Main Application Component
 */
import React, { useEffect, useRef, useState, useCallback } from "react";
import { GameEngine } from "./game/engine";
import { GameHUD } from "./components/GameHUD";
import { ControlsGuide } from "./components/ControlsGuide";
import { SettingsModal } from "./components/SettingsModal";
import { GameSettings, PlayerStats, TimeOfDay } from "./types/game";

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [stats, setStats] = useState<PlayerStats>({
    speedKmh: 0,
    altitudeMeters: 85,
    score: 0,
    combo: 0,
    comboTimer: 0,
    maxSpeedKmh: 0,
    highestAltitude: 85,
    swingsCount: 0,
    webLength: 0,
    isAttached: false,
    state: "falling",
    activeTrick: null,
    targetAnchor: null,
  });

  const [fps, setFps] = useState<number>(60);
  const [isPointerLocked, setIsPointerLocked] = useState<boolean>(false);
  const [isControlsOpen, setIsControlsOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const [settings, setSettings] = useState<GameSettings>({
    soundEnabled: true,
    musicEnabled: false,
    masterVolume: 0.8,
    fovDynamic: true,
    speedLines: true,
    mouseSensitivity: 0.0024,
    invertY: false,
    timeOfDay: "manhattan_day",
    suitType: "miles_morales",
    showFps: true,
    autoWebAssist: true,
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const engine = new GameEngine(containerRef.current);
    engineRef.current = engine;

    engine.onStatsUpdate = (newStats, currentFps) => {
      setStats(newStats);
      setFps(currentFps);
      setIsPointerLocked(engine.cameraCtrl.isPointerLocked);
    };

    engine.start();

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleUpdateSettings = useCallback(
    (newSettings: Partial<GameSettings>) => {
      setSettings((prev) => {
        const updated = { ...prev, ...newSettings };
        if (engineRef.current) {
          engineRef.current.updateSettings(updated);
        }
        return updated;
      });
    },
    [],
  );

  const handleRequestPointerLock = useCallback(() => {
    if (engineRef.current) {
      if (engineRef.current.cameraCtrl.isPointerLocked) {
        engineRef.current.exitPointerLock();
      } else {
        engineRef.current.requestPointerLock();
      }
    }
  }, []);

  const handleToggleSound = useCallback(() => {
    handleUpdateSettings({ soundEnabled: !settings.soundEnabled });
  }, [handleUpdateSettings, settings.soundEnabled]);

  const handleToggleMusic = useCallback(() => {
    handleUpdateSettings({ musicEnabled: !settings.musicEnabled });
  }, [handleUpdateSettings, settings.musicEnabled]);

  const handleCycleTimeOfDay = useCallback(() => {
    const times: TimeOfDay[] = [
      "manhattan_day",
      "manhattan_sunset",
      "manhattan_night",
      "manhattan_overcast",
    ];
    const nextIdx = (times.indexOf(settings.timeOfDay) + 1) % times.length;
    handleUpdateSettings({ timeOfDay: times[nextIdx] });
  }, [handleUpdateSettings, settings.timeOfDay]);

  const handleResetPosition = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.physics.resetToStartPosition();
    }
  }, []);

  const handleShootWeb = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.shootWeb();
    }
  }, []);

  const handleAirTrick = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.triggerAirTrick();
    }
  }, []);

  const handleTriggerCutscene = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.triggerCutscene();
    }
  }, []);

  const handleSkipCutscene = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.skipCutscene();
    }
  }, []);

  return (
    <div
      id="game-viewport-root"
      className="relative w-screen h-screen overflow-hidden bg-[#090314] select-none"
    >
      <div
        id="webgl-canvas-container"
        ref={containerRef}
        className="w-full h-full cursor-crosshair"
      />

      <GameHUD
        stats={stats}
        fps={fps}
        isPointerLocked={isPointerLocked}
        soundEnabled={settings.soundEnabled}
        musicEnabled={settings.musicEnabled}
        timeOfDay={settings.timeOfDay}
        onRequestPointerLock={handleRequestPointerLock}
        onToggleSound={handleToggleSound}
        onToggleMusic={handleToggleMusic}
        onCycleTimeOfDay={handleCycleTimeOfDay}
        onResetPosition={handleResetPosition}
        onShootWeb={handleShootWeb}
        onAirTrick={handleAirTrick}
        onTriggerCutscene={handleTriggerCutscene}
        onSkipCutscene={handleSkipCutscene}
        onOpenControls={() => setIsControlsOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <ControlsGuide
        isOpen={isControlsOpen}
        onClose={() => setIsControlsOpen(false)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />
    </div>
  );
}
