/**
 * Spider-Man NYC - Settings & Graphics Configuration Modal
 */
import React from "react";
import { GameSettings, TimeOfDay, SuitType } from "../types/game";
import {
  Settings,
  Volume2,
  VolumeX,
  Music,
  Sun,
  Moon,
  Sunset,
  Cloud,
  Eye,
  Sliders,
  Check,
  Shield,
} from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const suits: {
    id: SuitType;
    label: string;
    tag: string;
    desc: string;
    color: string;
  }[] = [
    {
      id: "miles_morales",
      label: "Miles Morales",
      tag: "Into The Spider-Verse",
      desc: "Matte black suit with a graffiti red spider logo and sneakers",
      color: "from-red-600 to-black",
    },
    {
      id: "classic",
      label: "Classic Suit",
      tag: "Peter Parker",
      desc: "Original bright red and blue suit with a classic spiderweb pattern",
      color: "from-red-600 to-blue-700",
    },
    {
      id: "symbiote",
      label: "Symbiote Suit",
      tag: "Alien Organism",
      desc: "Glossy black suit with a large white spider logo",
      color: "from-slate-900 to-black",
    },
    {
      id: "spider_2099",
      label: "Spider-Man 2099",
      tag: "Nueva York",
      desc: "Futuristic nanotechnology suit in dark blue with glowing neon red accents",
      color: "from-blue-900 to-red-600",
    },
    {
      id: "iron_spider",
      label: "Iron Spider",
      tag: "Stark Nanotech",
      desc: "Metallic maroon armored suit with shimmering gold accents",
      color: "from-red-700 to-amber-500",
    },
  ];

  const timePresets: {
    id: TimeOfDay;
    label: string;
    icon: React.ReactNode;
    desc: string;
  }[] = [
    {
      id: "manhattan_sunset",
      label: "Sunflower Sunset",
      icon: <Sunset className="w-4 h-4 text-orange-400" />,
      desc: "Warm golden sunset light, a coral-violet sky, and signature Miles Morales drifting leaves",
    },
    {
      id: "manhattan_day",
      label: "Manhattan Day",
      icon: <Sun className="w-4 h-4 text-amber-400" />,
      desc: "Natural New York City lighting with a bright blue sky",
    },
    {
      id: "manhattan_night",
      label: "NYC Midnight",
      icon: <Moon className="w-4 h-4 text-blue-400" />,
      desc: "New York City at night with glowing building windows and street lights",
    },
    {
      id: "manhattan_overcast",
      label: "Overcast Noir",
      icon: <Cloud className="w-4 h-4 text-gray-400" />,
      desc: "A signature cinematic, misty overcast Manhattan atmosphere",
    },
  ];

  return (
    <div
      id="settings-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="settings-modal-card"
        className="w-full max-w-xl bg-[#0e1622] border-2 border-[#26374d] rounded-3xl p-6 shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1f2c3d] pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-linear-to-tr from-red-600 to-red-800 shadow-[0_0_15px_rgba(214,24,46,0.5)]">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black italic tracking-wide text-white">
                SETTINGS & GRAPHICS
              </h2>
              <p className="text-xs text-gray-400 font-medium">
                Spider-Man suits, sunset atmosphere, and controls
              </p>
            </div>
          </div>
          <button
            id="close-settings-btn"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer"
          >
            CLOSE
          </button>
        </div>

        <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
          {/* Suit Selection */}
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <Shield className="w-4 h-4 text-red-400" />
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300">
                SPIDER-MAN SUIT SELECTION
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {suits.map((suit) => {
                const isSelected =
                  (settings.suitType || "miles_morales") === suit.id;
                return (
                  <button
                    key={suit.id}
                    onClick={() => onUpdateSettings({ suitType: suit.id })}
                    className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? "bg-[#1a293c] border-red-500 shadow-[0_0_15px_rgba(214,24,46,0.35)] ring-1 ring-red-500"
                        : "bg-[#121b28] border-[#223145] hover:bg-[#162334] text-gray-400"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <div className="flex items-center gap-2 font-bold text-sm text-white">
                        <div
                          className={`w-3.5 h-3.5 rounded-full bg-linear-to-tr ${suit.color} border border-white/20`}
                        />
                        <span>{suit.label}</span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-red-400" />}
                    </div>
                    <div className="text-[10px] uppercase font-bold text-red-400 tracking-wider mb-1">
                      {suit.tag}
                    </div>
                    <p className="text-[11px] text-gray-400 leading-snug">
                      {suit.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time of Day Presets */}
          <div className="border-t border-[#1f2c3d] pt-4">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-2.5">
              MANHATTAN TIME & ATMOSPHERE
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {timePresets.map((preset) => {
                const isSelected = settings.timeOfDay === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => onUpdateSettings({ timeOfDay: preset.id })}
                    className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? "bg-[#182638] border-red-500 shadow-[0_0_15px_rgba(214,24,46,0.3)]"
                        : "bg-[#121b28] border-[#223145] hover:bg-[#162334] text-gray-400"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <div className="flex items-center gap-2 font-bold text-sm text-white">
                        {preset.icon}
                        <span>{preset.label}</span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-red-400" />}
                    </div>
                    <p className="text-[11px] text-gray-400 leading-snug">
                      {preset.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Audio Controls */}
          <div className="border-t border-[#1f2c3d] pt-4">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-2.5">
              AUDIO SETTINGS
            </label>
            <div className="grid grid-cols-2 gap-3">
              {/* Sound SFX */}
              <button
                onClick={() =>
                  onUpdateSettings({ soundEnabled: !settings.soundEnabled })
                }
                className={`p-3 rounded-2xl border flex items-center gap-3 transition-all cursor-pointer ${
                  settings.soundEnabled
                    ? "bg-[#182638] border-[#2e425c] text-white"
                    : "bg-[#121b28] border-[#223145] text-gray-500"
                }`}
              >
                <div
                  className={`p-2 rounded-xl ${settings.soundEnabled ? "bg-red-600/30 text-red-300" : "bg-gray-800"}`}
                >
                  {settings.soundEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold">Sound Effects (SFX)</div>
                  <div className="text-[10px] text-gray-400">
                    {settings.soundEnabled ? "On" : "Off"}
                  </div>
                </div>
              </button>

              {/* Music */}
              <button
                onClick={() =>
                  onUpdateSettings({ musicEnabled: !settings.musicEnabled })
                }
                className={`p-3 rounded-2xl border flex items-center gap-3 transition-all cursor-pointer ${
                  settings.musicEnabled
                    ? "bg-[#182638] border-[#2e425c] text-white"
                    : "bg-[#121b28] border-[#223145] text-gray-500"
                }`}
              >
                <div
                  className={`p-2 rounded-xl ${settings.musicEnabled ? "bg-red-600/30 text-red-300" : "bg-gray-800"}`}
                >
                  <Music className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold">Soundtrack</div>
                  <div className="text-[10px] text-gray-400">
                    {settings.musicEnabled ? "On" : "Off"}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Graphics & Visual FX */}
          <div className="border-t border-[#1f2c3d] pt-4">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-2.5">
              VISUAL EFFECTS & CAMERA
            </label>
            <div className="space-y-2">
              {/* Dynamic FOV */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#121b28] border border-[#223145]">
                <div className="flex items-center gap-2.5">
                  <Eye className="w-4 h-4 text-blue-400" />
                  <div>
                    <div className="text-xs font-bold text-white">
                      Dynamic FOV (Speed Sensation)
                    </div>
                    <div className="text-[10px] text-gray-400">
                      Camera widens during fast swings
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.fovDynamic}
                  onChange={(e) =>
                    onUpdateSettings({ fovDynamic: e.target.checked })
                  }
                  className="w-4 h-4 accent-red-500 rounded cursor-pointer"
                />
              </div>

              {/* Speed Lines */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#121b28] border border-[#223145]">
                <div className="flex items-center gap-2.5">
                  <Sliders className="w-4 h-4 text-amber-400" />
                  <div>
                    <div className="text-xs font-bold text-white">
                      Speed Line Effects (Wind Lines)
                    </div>
                    <div className="text-[10px] text-gray-400">
                      Aerodynamic lines at high speed
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.speedLines}
                  onChange={(e) =>
                    onUpdateSettings({ speedLines: e.target.checked })
                  }
                  className="w-4 h-4 accent-red-500 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Mouse Sensitivity Slider */}
          <div className="border-t border-[#1f2c3d] pt-4">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300">
                MOUSE SENSITIVITY
              </label>
              <span className="text-xs font-mono font-bold text-red-400">
                {Math.round(settings.mouseSensitivity * 10000)}
              </span>
            </div>
            <input
              type="range"
              min="0.001"
              max="0.006"
              step="0.0002"
              value={settings.mouseSensitivity}
              onChange={(e) =>
                onUpdateSettings({
                  mouseSensitivity: parseFloat(e.target.value),
                })
              }
              className="w-full accent-red-500 cursor-pointer h-2 bg-[#1b2636] rounded-lg"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
