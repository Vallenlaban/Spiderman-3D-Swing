/**
 * Spider-Man NYC - Authentic Manhattan Game HUD
 * Real-time Speedometer, Altitude Gauge, Web Tether Status, Combo Multiplier, and Quick Action Bar.
 */
import React from "react";
import { PlayerStats, TimeOfDay } from "../types/game";
import {
  Gauge,
  Mountain,
  Zap,
  RotateCcw,
  HelpCircle,
  Settings,
  Volume2,
  VolumeX,
  Music,
  Crosshair,
  Sparkles,
  MousePointer,
  Compass,
  Trophy,
  Building2,
  Film,
} from "lucide-react";

interface GameHUDProps {
  stats: PlayerStats;
  fps: number;
  isPointerLocked: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  timeOfDay: TimeOfDay;
  onRequestPointerLock: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onCycleTimeOfDay: () => void;
  onResetPosition: () => void;
  onShootWeb?: () => void;
  onAirTrick?: () => void;
  onTriggerCutscene?: () => void;
  onSkipCutscene?: () => void;
  onOpenControls: () => void;
  onOpenSettings: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  stats,
  fps,
  isPointerLocked,
  soundEnabled,
  musicEnabled,
  timeOfDay,
  onRequestPointerLock,
  onToggleSound,
  onToggleMusic,
  onCycleTimeOfDay,
  onResetPosition,
  onShootWeb,
  onAirTrick,
  onTriggerCutscene,
  onSkipCutscene,
  onOpenControls,
  onOpenSettings,
}) => {
  const [showControlsPrompt, setShowControlsPrompt] =
    React.useState<boolean>(true);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setShowControlsPrompt(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const speedPercentage = Math.min(
    100,
    Math.round((stats.speedKmh / 180) * 100),
  );

  const timeLabels: Record<string, string> = {
    manhattan_day: "MANHATTAN DAY",
    manhattan_sunset: "HUDSON SUNSET",
    manhattan_night: "NYC MIDNIGHT",
    manhattan_overcast: "OVERCAST NOIR",
    vice_sunset: "HUDSON SUNSET",
    neon_night: "NYC MIDNIGHT",
    miami_noon: "MANHATTAN DAY",
    golden_dusk: "GOLDEN HOUR",
  };

  if (stats.isCutsceneActive) {
    return (
      <div
        id="game-hud-cutscene"
        className="pointer-events-none absolute inset-0 select-none overflow-hidden text-white font-sans"
      >
        <div className="absolute top-0 left-0 right-0 h-16 md:h-20 bg-black flex items-center justify-between px-6 z-40 border-b border-red-950/40">
          <div className="flex items-center gap-3">
            <div className="px-2.5 py-1 rounded bg-red-600/30 border border-red-500/60 text-red-300 font-mono text-[11px] font-black tracking-widest uppercase animate-pulse">
              ● CINEMATIC LIVE
            </div>
            <div>
              <div className="text-sm md:text-base font-black italic tracking-wider text-transparent bg-clip-text bg-linear-to-r from-white via-amber-200 to-red-400">
                SPIDER-MAN: NO WAY HOME
              </div>
              <div className="text-[11px] font-mono text-gray-400 uppercase tracking-wide">
                3 SPIDER-MAN SWING •{" "}
                {stats.cutsceneShotName || "ACROBATIC FORMATION"}
              </div>
            </div>
          </div>

          {onSkipCutscene && (
            <button
              id="hud-skip-cutscene-btn"
              onClick={onSkipCutscene}
              className="pointer-events-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-linear-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white font-black text-xs border border-red-400/80 shadow-[0_0_20px_rgba(214,24,46,0.6)] transition-all active:scale-95 cursor-pointer"
            >
              <span>SKIP CUTSCENE (ESC / SPACE)</span>
            </button>
          )}
        </div>

        <div className="absolute top-16 md:top-20 left-0 right-0 h-1 bg-black/60 z-40">
          <div
            className="h-full bg-linear-to-r from-red-600 via-amber-400 to-blue-500 transition-all duration-100"
            style={{ width: `${(stats.cutsceneProgress || 0) * 100}%` }}
          />
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-16 md:h-20 bg-black flex items-center justify-between px-6 z-40 border-t border-red-950/40">
          <div className="flex items-center gap-4 text-xs font-mono text-gray-400">
            <span className="text-red-400 font-bold">
              PETER PARKER (CLASSIC)
            </span>
            <span>•</span>
            <span className="text-amber-400 font-bold">MILES MORALES</span>
            <span>•</span>
            <span className="text-yellow-400 font-bold">IRON SPIDER</span>
          </div>

          <div className="text-[11px] font-mono text-gray-500 italic">
            CINEMATIC SYMPHONIC ORCHESTRA SOUNDTRACK
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id="game-hud-container"
      className="pointer-events-none absolute inset-0 select-none overflow-hidden text-white font-sans"
    >
      {stats.isNearBeacon && onTriggerCutscene && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 animate-bounce pointer-events-auto">
          <button
            onClick={onTriggerCutscene}
            className="flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-linear-to-r from-amber-600 via-red-600 to-purple-700 hover:from-amber-500 hover:to-purple-600 text-white font-black text-xs md:text-sm border-2 border-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.8)] transition-all active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-5 h-5 text-yellow-200 animate-spin" />
            <span>🌟 ICONIC: 3 SPIDER-MAN SWING (NO WAY HOME) - PRESS [T]</span>
          </button>
        </div>
      )}

      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-auto">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-2xl bg-linear-to-tr from-[#d6182e] via-[#9e0e20] to-[#1a4478] p-0.5 shadow-[0_4px_20px_rgba(214,24,46,0.5)]">
              <div className="w-full h-full bg-[#0d141e] rounded-[14px] flex items-center justify-center">
                <span className="text-xl font-black text-[#ff3344] drop-shadow-[0_0_8px_rgba(255,51,68,0.8)]">
                  🕷️
                </span>
              </div>
            </div>
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-black italic tracking-wider leading-none text-transparent bg-clip-text bg-linear-to-r from-[#ffffff] via-[#e2e8f0] to-[#d6182e] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              SPIDER-MAN: NEW YORK
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/40">
                MANHATTAN 3D
              </span>
              <span className="text-[10px] font-mono text-gray-400">
                FPS: <span className="text-emerald-400 font-bold">{fps}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="hud-pointerlock-btn"
            onClick={onRequestPointerLock}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border shadow-lg ${
              isPointerLocked
                ? "bg-emerald-600/30 text-emerald-300 border-emerald-500/50 hover:bg-emerald-600/40"
                : "bg-red-600/30 text-red-200 border-red-500/50 hover:bg-red-600/40 animate-pulse"
            }`}
            title="Click to lock the mouse (360° Camera Mode)"
          >
            <MousePointer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {isPointerLocked ? "MOUSE LOCKED" : "LOCK MOUSE"}
            </span>
          </button>

          <button
            id="hud-time-cycle-btn"
            onClick={onCycleTimeOfDay}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#141d2b]/80 hover:bg-[#1f2d42] border border-[#2b3a4f] text-gray-200 transition-all shadow-md"
            title="Change Time (Day / Sunset / Night / Overcast)"
          >
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">
              {timeLabels[timeOfDay] || "MANHATTAN"}
            </span>
          </button>

          {onTriggerCutscene && (
            <button
              id="hud-cutscene-top-btn"
              onClick={onTriggerCutscene}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-red-600 hover:bg-red-500 text-white border border-red-300 shadow-[0_0_15px_rgba(220,38,38,0.6)] transition-all active:scale-95 cursor-pointer"
              title="Play the 3 Spider-Man cinematic cutscene (T key)"
            >
              <Film className="w-3.5 h-3.5 text-amber-200" />
              <span className="hidden sm:inline">3 SPIDER-MAN (T)</span>
            </button>
          )}

          <button
            id="hud-sound-toggle-btn"
            onClick={onToggleSound}
            className={`p-2 rounded-xl border text-xs transition-all shadow-md ${
              soundEnabled
                ? "bg-[#141d2b]/80 border-[#2b3a4f] text-gray-200 hover:bg-[#1f2d42]"
                : "bg-red-950/40 border-red-800/60 text-red-400"
            }`}
            title="Sound Effects (SFX)"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          <button
            id="hud-music-toggle-btn"
            onClick={onToggleMusic}
            className={`p-2 rounded-xl border text-xs transition-all shadow-md ${
              musicEnabled
                ? "bg-red-600/30 border-red-500/50 text-red-300 hover:bg-red-600/40"
                : "bg-[#141d2b]/80 border-[#2b3a4f] text-gray-400 hover:text-gray-200"
            }`}
            title="Soundtrack Orchestral"
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            id="hud-controls-modal-btn"
            onClick={onOpenControls}
            className="p-2 rounded-xl bg-[#141d2b]/80 hover:bg-[#1f2d42] border border-[#2b3a4f] text-gray-200 transition-all shadow-md"
            title="Control Guide (Keys)"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            id="hud-settings-modal-btn"
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-[#141d2b]/80 hover:bg-[#1f2d42] border border-[#2b3a4f] text-gray-200 transition-all shadow-md"
            title="Game Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {stats.targetAnchor && stats.targetAnchor.valid ? (
          <div className="relative flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border border-red-400/60 flex items-center justify-center shadow-[0_0_10px_rgba(214,24,46,0.4)]">
              <Crosshair className="w-4 h-4 text-red-400/80" />
            </div>
          </div>
        ) : (
          <div className="w-2 h-2 rounded-full bg-white/40 border border-white/60 shadow-sm" />
        )}
      </div>

      <div className="absolute top-20 right-4 flex flex-col items-end gap-2 pointer-events-none">
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-[#0d141e]/85 border border-[#233145] shadow-lg backdrop-blur-md">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">
            SCORE
          </span>
          <span className="text-base font-black font-mono text-amber-300">
            {stats.score.toLocaleString()}
          </span>
        </div>

        {stats.combo > 0 && (
          <div className="flex flex-col items-end animate-bounce">
            <div className="px-4 py-2 rounded-2xl bg-linear-to-r from-red-600/90 to-amber-600/90 border border-amber-400/60 shadow-[0_0_20px_rgba(214,24,46,0.6)] backdrop-blur-md">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-yellow-200 animate-spin" />
                <span className="text-sm font-black italic tracking-wider text-white">
                  COMBO x{stats.combo}
                </span>
              </div>
              {stats.activeTrick && (
                <div className="text-[11px] font-extrabold text-yellow-200 mt-0.5 uppercase tracking-wider">
                  {stats.activeTrick.name}
                </div>
              )}
            </div>
            <div className="w-24 h-1.5 bg-black/60 rounded-full mt-1 overflow-hidden border border-white/20">
              <div
                className="h-full bg-linear-to-r from-yellow-400 to-red-500 transition-all duration-100"
                style={{
                  width: `${Math.min(100, (stats.comboTimer / 3.5) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="absolute bottom-4 left-4 flex flex-col gap-3 pointer-events-auto">
        <div className="flex items-center gap-3 p-3.5 rounded-3xl bg-[#0d141e]/90 border border-[#233145] shadow-2xl backdrop-blur-md min-w-52.5">
          <div className="relative w-12 h-12 flex items-center justify-center rounded-2xl bg-[#141e2d] border border-[#2b3c54]">
            <Gauge className="w-6 h-6 text-red-400" />
            <div
              className="absolute inset-0 rounded-2xl border-2 border-red-500 transition-all"
              style={{ opacity: speedPercentage / 100 }}
            />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black font-mono tracking-tight text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]">
                {Math.round(stats.speedKmh)}
              </span>
              <span className="text-xs font-bold text-gray-400 uppercase">
                KM/H
              </span>
            </div>
            <div className="w-28 h-2 bg-[#141e2d] rounded-full overflow-hidden mt-1 border border-[#2a384c]">
              <div
                className="h-full bg-linear-to-r from-blue-500 via-red-500 to-amber-400 transition-all duration-75"
                style={{ width: `${speedPercentage}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#0d141e]/85 border border-[#233145] shadow-lg backdrop-blur-md">
            <Mountain className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-[11px] text-gray-400 font-bold uppercase">
              ALT:
            </span>
            <span className="text-xs font-mono font-bold text-blue-200">
              {Math.round(stats.altitudeMeters)} M
            </span>
          </div>

          <div className="px-3 py-1.5 rounded-2xl bg-[#0d141e]/85 border border-[#233145] shadow-lg backdrop-blur-md flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-red-400" />
            <span className="text-[11px] font-black uppercase text-red-300">
              {stats.state.replace("_", " ")}
            </span>
          </div>

          <div
            className={`px-3 py-1.5 rounded-2xl border shadow-lg backdrop-blur-md flex items-center gap-1.5 transition-all ${
              stats.isSlingshotReady
                ? "bg-red-950/60 border-red-500/70 text-amber-300 shadow-[0_0_15px_rgba(239,68,68,0.4)] animate-pulse"
                : "bg-[#0d141e]/85 border-[#233145] text-gray-400"
            }`}
          >
            <Zap
              className={`w-3.5 h-3.5 ${stats.isSlingshotReady ? "text-yellow-300" : "text-gray-500"}`}
            />
            <span className="text-[11px] font-black tracking-wide">
              {stats.isSlingshotReady ? (
                <span>
                  SLINGSHOT:{" "}
                  <span className="text-white font-bold">READY (E / X)</span>
                </span>
              ) : (
                <span>
                  SLINGSHOT:{" "}
                  <span className="text-amber-400 font-mono font-bold">
                    {Math.ceil(stats.slingshotCooldown || 0)}s
                  </span>
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 right-4 flex items-center gap-2 pointer-events-auto">
        <button
          id="hud-reset-pos-btn"
          onClick={onResetPosition}
          className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-[#141d2b]/90 hover:bg-[#1f2d42] text-gray-200 hover:text-white font-bold text-xs border border-[#2b3a4f] shadow-lg transition-all active:scale-95 cursor-pointer"
          title="Respawn / Reset Spider-Man position (R key)"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>RESPAWN (R)</span>
        </button>
      </div>

      {showControlsPrompt && (
        <div
          id="hud-controls-prompt"
          className="absolute bottom-4 left-1/2 -translate-x-1/2 hidden lg:flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#0d141e]/90 border border-[#233145] shadow-2xl backdrop-blur-md text-[11px] font-medium text-gray-300 pointer-events-none transition-all duration-700 animate-in fade-in slide-in-from-bottom-2"
        >
          <span className="flex items-center gap-1 text-white font-bold">
            <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[10px]">
              SPACE / LEFT CLICK
            </kbd>
            <span>Swing</span>
          </span>
          <span className="text-gray-500">•</span>
          <span className="flex items-center gap-1 text-amber-300 font-bold">
            <kbd className="px-1.5 py-0.5 rounded bg-red-950/80 border border-red-500 font-mono text-[10px] text-amber-200">
              E / X
            </kbd>
            <span className="text-amber-300">4-Web Slingshot 🚀</span>
          </span>
          <span className="text-gray-500">•</span>
          <span className="flex items-center gap-1 text-white font-bold">
            <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[10px]">
              F / C
            </kbd>
            <span className="text-red-300">Shoot Web 🕸️</span>
          </span>
          <span className="text-gray-500">•</span>
          <span className="flex items-center gap-1 text-white font-bold">
            <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[10px]">
              SHIFT
            </kbd>
            <span>Dive</span>
          </span>
          <span className="text-gray-500">•</span>
          <span className="flex items-center gap-1 text-white font-bold">
            <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[10px]">
              Q
            </kbd>
            <span>Air Trick</span>
          </span>
          <span className="text-gray-500">•</span>
          <span className="flex items-center gap-1 text-amber-300 font-bold">
            <kbd className="px-1.5 py-0.5 rounded bg-[#2a1b36] border border-amber-500/50 font-mono text-[10px] text-amber-200">
              T
            </kbd>
            <span>Cutscene 3 Spider-Man 🎬</span>
          </span>
        </div>
      )}
    </div>
  );
};
