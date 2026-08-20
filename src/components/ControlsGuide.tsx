/**
 * Spider-Man NYC - Interactive Controls Guide Overlay
 */
import React from "react";
import {
  Keyboard,
  Crosshair,
  Move,
  RotateCcw,
  Zap,
  Sparkles,
  MousePointer,
  Compass,
} from "lucide-react";

interface ControlsGuideProps {
  onClose?: () => void;
  isOpen: boolean;
}

export const ControlsGuide: React.FC<ControlsGuideProps> = ({
  onClose,
  isOpen,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="controls-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="controls-modal-card"
        className="w-full max-w-2xl bg-[#0e1622] border-2 border-[#26374d] rounded-3xl p-6 shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1f2c3d] pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-linear-to-tr from-red-600 to-red-800 shadow-[0_0_15px_rgba(214,24,46,0.5)]">
              <Keyboard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black italic tracking-wide text-white">
                SPIDER-MAN CONTROL GUIDE
              </h2>
              <p className="text-xs text-gray-400 font-medium">
                Web-swinging mechanics in New York City
              </p>
            </div>
          </div>
          <button
            id="close-controls-btn"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold text-white transition-all shadow-md active:scale-95"
          >
            CLOSE (ESC)
          </button>
        </div>

        {/* Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm max-h-[68vh] overflow-y-auto pr-1">
          {/* Epic 4-Web Slingshot Catapult */}
          <div className="p-3.5 rounded-2xl bg-linear-to-br from-[#2a1019] via-[#1a1226] to-[#111927] border-2 border-red-500 shadow-[0_0_20px_rgba(220,38,38,0.4)] space-y-1.5 md:col-span-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-black text-amber-300 text-sm">
                <span className="text-xl">🚀</span>
                <span>LEGENDARY MOVE: 4-WEB SLINGSHOT CATAPULT (E / X)</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-red-600/30 border border-red-400/60 text-red-300 font-mono text-[10px] font-bold">
                15-SECOND COOLDOWN
              </span>
            </div>
            <p className="text-xs text-gray-200 leading-relaxed">
              Press{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                E
              </kbd>{" "}
              or{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                X
              </kbd>{" "}
              between the skyscraper corridors! Spider-Man fires{" "}
              <strong>4 webs at once</strong> at the buildings on both sides,
              pulls his body back like an elastic bow catapult, then{" "}
              <strong>launches at supersonic speed (~250 km/h)</strong> across
              Manhattan with a <em>sonic boom shockwave</em> and glowing web
              filament particles. This move has a{" "}
              <strong>15-second cooldown</strong>.
            </p>
          </div>

          {/* Authentic Web Shooting */}
          <div className="p-3.5 rounded-2xl bg-linear-to-br from-[#1a1c2d] to-[#121b28] border border-red-500/50 shadow-[0_0_15px_rgba(214,24,46,0.2)] space-y-1.5 md:col-span-2">
            <div className="flex items-center gap-2 font-black text-red-400">
              <span className="text-lg">🕸️</span>
              <span>Web Shooting (Web-Shooting & 3D Web Trap)</span>
            </div>
            <p className="text-xs text-gray-200 leading-relaxed">
              Press{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                F
              </kbd>
              ,{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                C
              </kbd>
              , or{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                MIDDLE MOUSE CLICK
              </kbd>{" "}
              to fire a silk web projectile toward your aim. The web sticks to
              building facades or streets with an authentic 3D spiderweb pattern
              (*radial spokes & spiral rings*), and you can swing or *Web-Zip*
              to it!
            </p>
          </div>

          {/* Web Swinging */}
          <div className="p-3.5 rounded-2xl bg-[#121b28] border border-[#223145] space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-red-400">
              <Crosshair className="w-4 h-4" />
              <span>Web Swinging</span>
            </div>
            <p className="text-xs text-gray-300">
              Hold{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                SPACE
              </kbd>{" "}
              or{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                LEFT CLICK
              </kbd>{" "}
              when the reticle locks onto a building or web. Release at the top
              of the swing for a high launch (*Catapult Launch*).
            </p>
          </div>

          {/* Web-Zip */}
          <div className="p-3.5 rounded-2xl bg-[#121b28] border border-[#223145] space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-blue-400">
              <Zap className="w-4 h-4" />
              <span>Web-Zip (Point Launch)</span>
            </div>
            <p className="text-xs text-gray-300">
              Press{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                E
              </kbd>{" "}
              or{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                RIGHT CLICK
              </kbd>{" "}
              to zip quickly to a building target, rooftop edge, or previously
              fired web.
            </p>
          </div>

          {/* Movement & Steering */}
          <div className="p-3.5 rounded-2xl bg-[#121b28] border border-[#223145] space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-amber-400">
              <Move className="w-4 h-4" />
              <span>Swing Steering & Maneuvers (W A S D)</span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Use{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                W A S D
              </kbd>{" "}
              while swinging! Press{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                A
              </kbd>{" "}
              /{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                D
              </kbd>{" "}
              to turn and bank sharply left/right around buildings. Hold{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                W
              </kbd>{" "}
              to build speed and pull the web, or{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                S
              </kbd>{" "}
              to extend the web and dive closer to the streets.
            </p>
          </div>

          {/* Dive */}
          <div className="p-3.5 rounded-2xl bg-[#121b28] border border-[#223145] space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-emerald-400">
              <Compass className="w-4 h-4" />
              <span>Fast Dive</span>
            </div>
            <p className="text-xs text-gray-300">
              Hold{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                SHIFT
              </kbd>{" "}
              while high in the air to dive with double gravity and build
              lightning momentum.
            </p>
          </div>

          {/* Air Tricks */}
          <div className="p-3.5 rounded-2xl bg-[#121b28] border border-[#223145] space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-purple-400">
              <Sparkles className="w-4 h-4" />
              <span>Acrobatic Tricks & Combo (Q)</span>
            </div>
            <p className="text-xs text-gray-300">
              Press{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                Q
              </kbd>{" "}
              while airborne to perform a 360° spin and multiply your combo
              score.
            </p>
          </div>

          {/* Cinematic Cutscene: 3 Spider-Men No Way Home */}
          <div className="p-3.5 rounded-2xl bg-linear-to-br from-[#241228] to-[#141b2b] border border-purple-500/60 space-y-1.5 md:col-span-2">
            <div className="flex items-center gap-2 font-black text-amber-300">
              <span className="text-base">🎬</span>
              <span>
                Cinematic Cutscene: 3 Spider-Men Swinging (No Way Home) (T)
              </span>
            </div>
            <p className="text-xs text-gray-200">
              Press{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                T
              </kbd>{" "}
              or click the{" "}
              <span className="text-amber-300 font-bold">
                🎬 CUTSCENE (NO WAY HOME)
              </span>{" "}
              button in the HUD to watch 3 Spider-Men (Peter Parker, Miles
              Morales, and Iron Spider) swing together across New York
              skyscrapers with grand orchestral music and complete web sound
              effects! Press{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1b2636] border border-[#33455e] font-mono text-[11px] text-white">
                ESC
              </kbd>{" "}
              to skip the cutscene at any time.
            </p>
          </div>

          {/* Camera Look */}
          <div className="p-3.5 rounded-2xl bg-[#121b28] border border-[#223145] space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-cyan-400">
              <MousePointer className="w-4 h-4" />
              <span>360° Camera Control</span>
            </div>
            <p className="text-xs text-gray-300">
              Click the screen or the{" "}
              <span className="text-red-400 font-bold">LOCK MOUSE</span> button
              in the top HUD to lock the cursor and freely rotate the
              third-person camera.
            </p>
          </div>
        </div>

        {/* Pro-Tips Footer */}
        <div className="mt-4 p-3 rounded-2xl bg-[#141e2d] border border-[#26374d] text-xs text-gray-300 flex items-center gap-2">
          <RotateCcw className="w-4 h-4 text-red-400 shrink-0" />
          <span>
            <strong>Pro Tip:</strong> Release the{" "}
            <kbd className="px-1 py-0.5 bg-[#1f2b3b] rounded text-[10px]">
              SPACE
            </kbd>{" "}
            key just as Spider-Man starts rising to launch across New York
            rooftops!
          </span>
        </div>
      </div>
    </div>
  );
};
