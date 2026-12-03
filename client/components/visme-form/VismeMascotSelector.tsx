'use client';

import { useState } from 'react';
import { Volume2, VolumeX, Bot, Sparkles, Flame } from 'lucide-react';
import { MascotType } from './VismeCharacter';
import { vismeSound } from './SoundFx';

interface VismeMascotSelectorProps {
  selectedMascot: MascotType;
  onSelectMascot: (m: MascotType) => void;
  className?: string;
}

export default function VismeMascotSelector({
  selectedMascot,
  onSelectMascot,
  className = '',
}: VismeMascotSelectorProps) {
  const [soundOn, setSoundOn] = useState(vismeSound.enabled);

  const toggleSound = () => {
    vismeSound.enabled = !soundOn;
    setSoundOn(!soundOn);
    if (!soundOn) {
      vismeSound.playFocus();
    }
  };

  const mascots: { id: MascotType; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'nova', label: 'Nova Bot', icon: <Bot className="w-3.5 h-3.5" />, color: 'from-indigo-500 to-cyan-500' },
    { id: 'puff', label: 'Puff Yeti', icon: <Sparkles className="w-3.5 h-3.5" />, color: 'from-purple-500 to-pink-500' },
    { id: 'sparky', label: 'Sparky Fox', icon: <Flame className="w-3.5 h-3.5" />, color: 'from-amber-500 to-rose-500' },
  ];

  return (
    <div className={`flex items-center justify-between gap-2 p-1.5 rounded-2xl bg-slate-900/60 border border-white/5 backdrop-blur-md ${className}`}>
      {/* Mascot switcher pills */}
      <div className="flex items-center gap-1">
        {mascots.map((m) => {
          const isActive = selectedMascot === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onSelectMascot(m.id);
                vismeSound.playPeek(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? `bg-gradient-to-r ${m.color} text-white shadow-md shadow-indigo-500/20 scale-105`
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              {m.icon}
              <span className="hidden sm:inline">{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Sound FX Toggle */}
      <button
        type="button"
        onClick={toggleSound}
        className={`p-1.5 rounded-xl text-xs transition-colors border ${
          soundOn
            ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
            : 'bg-white/5 text-slate-500 border-transparent hover:text-slate-300'
        }`}
        title={soundOn ? 'Interactive Sound FX On (click to mute)' : 'Sound Muted (click to enable)'}
      >
        {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
      </button>
    </div>
  );
}
