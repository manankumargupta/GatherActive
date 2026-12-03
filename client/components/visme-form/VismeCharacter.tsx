'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Heart } from 'lucide-react';
import { vismeSound } from './SoundFx';

export type MascotType = 'nova' | 'puff' | 'sparky';

export interface VismeCharacterProps {
  mascot?: MascotType;
  focusField?: 'none' | 'name' | 'email' | 'password' | 'role' | 'submit';
  isPasswordRevealed?: boolean;
  inputLength?: number;
  isSubmitting?: boolean;
  isSuccess?: boolean;
  hasError?: boolean;
  isPulling?: boolean;
  isPointing?: boolean;
  customMessage?: string;
  onMascotClick?: () => void;
  className?: string;
}

export default function VismeCharacter({
  mascot = 'nova',
  focusField = 'none',
  isPasswordRevealed = false,
  inputLength = 0,
  isSubmitting = false,
  isSuccess = false,
  hasError = false,
  isPulling = false,
  isPointing = false,
  customMessage,
  onMascotClick,
  className = '',
}: VismeCharacterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const [isTickled, setIsTickled] = useState(false);

  // Mouse tracking for idle gaze
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (focusField !== 'none' || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = (e.clientX - centerX) / (window.innerWidth / 2);
      const dy = (e.clientY - centerY) / (window.innerHeight / 2);
      setMouseOffset({
        x: Math.max(-1, Math.min(1, dx)) * 5,
        y: Math.max(-1, Math.min(1, dy)) * 4,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [focusField]);

  // Periodic natural blink
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      if (focusField === 'password' && !isPasswordRevealed) return;
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 160);
    }, 3800 + Math.random() * 2000);

    return () => clearInterval(blinkInterval);
  }, [focusField, isPasswordRevealed]);

  // Click mascot fun interaction
  const handleMascotClick = () => {
    setIsTickled(true);
    vismeSound.playGiggle();
    setTimeout(() => setIsTickled(false), 900);
    if (onMascotClick) onMascotClick();
  };

  // Dynamic eye position calculation
  let eyeDx = mouseOffset.x;
  let eyeDy = mouseOffset.y;

  if (focusField === 'email' || focusField === 'name') {
    // Look down and track typing progression across the input box
    eyeDy = 6;
    const progressOffset = Math.min(inputLength, 25) / 25; // 0 to 1
    eyeDx = -4 + progressOffset * 8; // sweeps left to right
  } else if (focusField === 'password') {
    eyeDy = 4;
    eyeDx = 0;
  } else if (focusField === 'submit') {
    eyeDy = -2;
    eyeDx = 0;
  }

  // Derive dynamic speech message
  let displayMessage = customMessage;
  if (!displayMessage) {
    if (isTickled) {
      displayMessage = 'Hehe, that tickles! 😄';
    } else if (isPulling) {
      displayMessage = 'Hrrngh! Heave-ho! Bringing your login station in! 🚚⚡';
    } else if (isPointing) {
      displayMessage = 'All set! Please fill in your campus details below! 👇';
    } else if (isSuccess) {
      displayMessage = 'WOOHOO! Welcome aboard! 🎉🚀';
    } else if (isSubmitting) {
      displayMessage = 'Verifying your campus pass... ⚡';
    } else if (hasError) {
      displayMessage = 'Oops! Please double-check that field 🤔';
    } else if (focusField === 'password' && isPasswordRevealed) {
      displayMessage = 'Ooh! Peeking through my fingers! 👀';
    } else if (focusField === 'password') {
      displayMessage = "Shhh! I'm covering my eyes! 🙈";
    } else if (focusField === 'email') {
      displayMessage = inputLength > 5 ? 'Looking sharp! Validating domain... 🎓' : 'Type your campus email! ✉️';
    } else if (focusField === 'name') {
      displayMessage = 'What should everyone call you? 👋';
    } else if (focusField === 'role') {
      displayMessage = 'Are you a Student, Leader, or Admin? 🏆';
    } else {
      displayMessage = 'Ready to squad up at GatherActive? ✨';
    }
  }

  const isCoveringEyes = focusField === 'password';

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col items-center select-none ${className}`}
    >
      {/* Dynamic Visme Speech Bubble */}
      <div
        className={`mb-3 px-3.5 py-2 rounded-2xl text-xs font-semibold backdrop-blur-md transition-all duration-300 transform shadow-xl flex items-center gap-1.5 border ${
          hasError
            ? 'bg-rose-500/20 text-rose-200 border-rose-500/40 animate-bounce'
            : isSuccess
            ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50 scale-105'
            : isCoveringEyes
            ? 'bg-purple-900/40 text-purple-200 border-purple-400/30'
            : 'bg-slate-900/80 text-slate-200 border-indigo-500/30'
        }`}
        style={{
          boxShadow: hasError
            ? '0 8px 24px -4px rgba(244,63,94,0.3)'
            : isSuccess
            ? '0 8px 24px -4px rgba(52,211,153,0.35)'
            : '0 8px 24px -4px rgba(99,102,241,0.25)',
        }}
      >
        {isSuccess ? (
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
        ) : isTickled ? (
          <Heart className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
        ) : null}
        <span>{displayMessage}</span>

        {/* Speech Bubble Arrow Pointer */}
        <div
          className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 border-r border-b ${
            hasError
              ? 'bg-rose-950/80 border-rose-500/40'
              : isSuccess
              ? 'bg-emerald-950/80 border-emerald-400/50'
              : isCoveringEyes
              ? 'bg-purple-950/80 border-purple-400/30'
              : 'bg-slate-900 border-indigo-500/30'
          }`}
        />
      </div>

      {/* Mascot Interactive Stage */}
      <div
        onClick={handleMascotClick}
        className={`relative cursor-pointer transition-transform duration-300 ${
          isTickled ? 'scale-110 rotate-3' : isSubmitting ? 'scale-105 animate-pulse' : 'hover:scale-105'
        }`}
        title="Click to interact with mascot!"
      >
        {/* Glow Halo behind Mascot */}
        <div
          className={`absolute inset-0 rounded-full blur-2xl transition-all duration-500 -z-10 ${
            mascot === 'nova'
              ? 'bg-indigo-500/25'
              : mascot === 'puff'
              ? 'bg-purple-500/30'
              : 'bg-amber-500/25'
          } ${isSuccess ? 'bg-emerald-400/50 scale-125' : ''}`}
        />

        {/* MASCOT SVG RENDERING */}
        {mascot === 'nova' && (
          <NovaBotSvg
            eyeDx={eyeDx}
            eyeDy={eyeDy}
            isBlinking={isBlinking}
            isCoveringEyes={isCoveringEyes}
            isPasswordRevealed={isPasswordRevealed}
            isSuccess={isSuccess}
            hasError={hasError}
            isSubmitting={isSubmitting}
            isTickled={isTickled}
            isPulling={isPulling}
            isPointing={isPointing}
          />
        )}

        {mascot === 'puff' && (
          <PuffYetiSvg
            eyeDx={eyeDx}
            eyeDy={eyeDy}
            isBlinking={isBlinking}
            isCoveringEyes={isCoveringEyes}
            isPasswordRevealed={isPasswordRevealed}
            isSuccess={isSuccess}
            hasError={hasError}
            isSubmitting={isSubmitting}
            isTickled={isTickled}
            isPulling={isPulling}
            isPointing={isPointing}
          />
        )}

        {mascot === 'sparky' && (
          <SparkyFoxSvg
            eyeDx={eyeDx}
            eyeDy={eyeDy}
            isBlinking={isBlinking}
            isCoveringEyes={isCoveringEyes}
            isPasswordRevealed={isPasswordRevealed}
            isSuccess={isSuccess}
            hasError={hasError}
            isSubmitting={isSubmitting}
            isTickled={isTickled}
            isPulling={isPulling}
            isPointing={isPointing}
          />
        )}

        {/* Visme Floating Pedestal Base */}
        <div className="w-40 h-5 mx-auto -mt-2 relative flex items-center justify-center">
          {/* Outer glowing disc */}
          <div className="w-36 h-3 rounded-[100%] bg-indigo-500/20 blur-[3px]" />
          {/* Inner metallic rim */}
          <div className="absolute w-28 h-2 rounded-[100%] border border-indigo-400/40 bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
          {/* Center highlight point */}
          <div className="absolute w-6 h-1 rounded-full bg-cyan-400/70 blur-[1px]" />
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MASCOT 1: NOVA THE CYBER-BOT (Sleek Futuristic Companion)
// -------------------------------------------------------------
interface SvgProps {
  eyeDx: number;
  eyeDy: number;
  isBlinking: boolean;
  isCoveringEyes: boolean;
  isPasswordRevealed: boolean;
  isSuccess: boolean;
  hasError: boolean;
  isSubmitting: boolean;
  isTickled: boolean;
  isPulling?: boolean;
  isPointing?: boolean;
}

function NovaBotSvg({
  eyeDx,
  eyeDy,
  isBlinking,
  isCoveringEyes,
  isPasswordRevealed,
  isSuccess,
  hasError,
  isSubmitting,
  isTickled,
  isPulling = false,
  isPointing = false,
}: SvgProps) {
  return (
    <svg width="180" height="180" viewBox="0 0 180 180" fill="none" className="overflow-visible">
      <defs>
        <linearGradient id="novaBody" x1="90" y1="20" x2="90" y2="160" gradientUnits="userSpaceOnUse">
          <stop stopColor="#312e81" />
          <stop offset="0.5" stopColor="#1e1b4b" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="novaVisor" x1="50" y1="65" x2="130" y2="95" gradientUnits="userSpaceOnUse">
          <stop stopColor="#020617" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="novaNeonGlow" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#38bdf8" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
        <filter id="novaGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Floating Bot Floating Bob Animation Group */}
      <g className="animate-float" style={{ transformOrigin: '90px 100px' }}>
        {/* Antenna */}
        <line x1="90" y1="36" x2="90" y2="18" stroke="#6366f1" strokeWidth="3" strokeLinecap="round" />
        {/* Antenna Bulb */}
        <circle
          cx="90"
          cy="15"
          r="6"
          fill={hasError ? '#f43f5e' : isSuccess ? '#34d399' : '#38bdf8'}
          filter="url(#novaGlow)"
          className={isSubmitting ? 'animate-ping' : ''}
        />

        {/* Head Shell */}
        <rect
          x="44"
          y="34"
          width="92"
          height="76"
          rx="24"
          fill="url(#novaBody)"
          stroke="#4f46e5"
          strokeWidth="2.5"
        />

        {/* Cyber Ear Pods */}
        <rect x="36" y="58" width="10" height="28" rx="5" fill="#4338ca" stroke="#6366f1" strokeWidth="1.5" />
        <rect x="134" y="58" width="10" height="28" rx="5" fill="#4338ca" stroke="#6366f1" strokeWidth="1.5" />

        {/* Visor Screen */}
        <rect
          x="54"
          y="52"
          width="72"
          height="40"
          rx="14"
          fill="url(#novaVisor)"
          stroke={hasError ? '#f43f5e' : isSuccess ? '#10b981' : '#38bdf8'}
          strokeWidth="1.5"
          strokeOpacity="0.7"
        />

        {/* Visor Glare line */}
        <path d="M 58 58 Q 90 56 122 58" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" />

        {/* EYES (When Not Covering Eyes) */}
        {!isCoveringEyes && !isBlinking && !isSuccess && !hasError && (
          <g transform={`translate(${eyeDx}, ${eyeDy})`} className="transition-transform duration-150">
            {/* Left Eye */}
            <circle cx="74" cy="72" r="7" fill="#38bdf8" filter="url(#novaGlow)" />
            <circle cx="76" cy="70" r="2.5" fill="#ffffff" />

            {/* Right Eye */}
            <circle cx="106" cy="72" r="7" fill="#38bdf8" filter="url(#novaGlow)" />
            <circle cx="108" cy="70" r="2.5" fill="#ffffff" />
          </g>
        )}

        {/* Blinking State */}
        {isBlinking && !isCoveringEyes && (
          <g>
            <line x1="68" y1="72" x2="80" y2="72" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
            <line x1="100" y1="72" x2="112" y2="72" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* Success Joyful Star Eyes */}
        {isSuccess && (
          <g>
            {/* Left Star Eye */}
            <path
              d="M 74 66 L 76 71 L 81 72 L 77 75 L 78 80 L 74 77 L 70 80 L 71 75 L 67 72 L 72 71 Z"
              fill="#34d399"
              filter="url(#novaGlow)"
            />
            {/* Right Star Eye */}
            <path
              d="M 106 66 L 108 71 L 113 72 L 109 75 L 110 80 L 106 77 L 102 80 L 103 75 L 99 72 L 104 71 Z"
              fill="#34d399"
              filter="url(#novaGlow)"
            />
          </g>
        )}

        {/* Error Confused Eyes */}
        {hasError && (
          <g>
            <path d="M 68 76 Q 74 68 80 76" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="106" cy="72" r="6" fill="#f43f5e" />
            {/* Sweat Drop */}
            <path d="M 130 50 Q 134 44 136 50 Q 138 54 133 55 Z" fill="#38bdf8" opacity="0.8" />
          </g>
        )}

        {/* LED Smile Mouth */}
        {isSuccess ? (
          <path d="M 76 96 Q 90 106 104 96" stroke="#34d399" strokeWidth="3" strokeLinecap="round" fill="none" />
        ) : hasError ? (
          <path d="M 80 100 Q 90 95 100 100" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        ) : isTickled ? (
          <path d="M 78 94 Q 90 108 102 94 Z" fill="#38bdf8" />
        ) : (
          <path d="M 80 97 Q 90 102 100 97" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" fill="none" />
        )}

        {/* Bot Torso & Chest Glow */}
        <path
          d="M 62 110 L 118 110 L 112 142 L 68 142 Z"
          fill="url(#novaBody)"
          stroke="#4f46e5"
          strokeWidth="2"
        />
        {/* Core Reactor Icon */}
        <circle cx="90" cy="126" r="6" fill="#38bdf8" filter="url(#novaGlow)" />

        {/* ARMS & HANDS WITH PEEKABOO / PULLING / POINTING ANIMATION */}
        {/* Pulling Pose: Gripping tow cable firmly */}
        {isPulling && (
          <g>
            <path d="M 58 116 Q 90 120 130 115" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" fill="none" />
            <path d="M 122 116 Q 142 120 150 114" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="150" cy="114" r="7" fill="#38bdf8" filter="url(#novaGlow)" />
            <line x1="142" y1="108" x2="158" y2="120" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {/* Pointing Pose: Right arm extended pointing to form */}
        {isPointing && (
          <g>
            {/* Left resting arm */}
            <path d="M 58 116 Q 42 126 50 142" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="50" cy="142" r="6" fill="#818cf8" />
            {/* Extended pointing right arm */}
            <path d="M 122 116 Q 146 110 162 108" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" fill="none" />
            <polygon points="160,103 172,108 160,113" fill="#38bdf8" filter="url(#novaGlow)" />
          </g>
        )}

        {/* Normal resting arms */}
        {!isCoveringEyes && !isSuccess && !isPulling && !isPointing && (
          <g>
            {/* Left Arm */}
            <path d="M 58 116 Q 42 126 50 142" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="50" cy="142" r="6" fill="#818cf8" />
            {/* Right Arm */}
            <path d="M 122 116 Q 138 126 130 142" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="130" cy="142" r="6" fill="#818cf8" />
          </g>
        )}

        {/* Celebratory Arms Up on Success */}
        {isSuccess && (
          <g className="animate-bounce">
            <path d="M 58 116 Q 36 90 42 70" stroke="#10b981" strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="42" cy="70" r="7" fill="#34d399" filter="url(#novaGlow)" />
            <path d="M 122 116 Q 144 90 138 70" stroke="#10b981" strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="138" cy="70" r="7" fill="#34d399" filter="url(#novaGlow)" />
          </g>
        )}

        {/* PEEKABOO: Hands Raised Covering Eyes */}
        {isCoveringEyes && (
          <g className="transition-all duration-300">
            {/* Left robotic arm raised over left eye */}
            <path d="M 58 116 Q 44 95 66 74" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" fill="none" />
            {/* Left Hand Pad over eye */}
            <rect
              x="62"
              y="62"
              width="24"
              height="20"
              rx="8"
              fill="#4f46e5"
              stroke="#818cf8"
              strokeWidth="2"
              transform="rotate(-8 74 72)"
            />

            {/* Right arm & hand (either fully covering or peeking!) */}
            {isPasswordRevealed ? (
              // PEAKING! Hand shifted lower, one big cheeky eye peeks through!
              <g>
                {/* One curious peeking eye revealed */}
                <circle cx="106" cy="72" r="8" fill="#38bdf8" filter="url(#novaGlow)" />
                <circle cx="108" cy="70" r="3" fill="#ffffff" />
                {/* Right arm lowered slightly */}
                <path d="M 122 116 Q 138 100 114 88" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" fill="none" />
                {/* Right hand tilted to peek */}
                <rect
                  x="104"
                  y="82"
                  width="24"
                  height="18"
                  rx="8"
                  fill="#4f46e5"
                  stroke="#818cf8"
                  strokeWidth="2"
                  transform="rotate(18 116 91)"
                />
              </g>
            ) : (
              // Fully Covering Right Eye
              <g>
                <path d="M 122 116 Q 136 95 114 74" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" fill="none" />
                <rect
                  x="94"
                  y="62"
                  width="24"
                  height="20"
                  rx="8"
                  fill="#4f46e5"
                  stroke="#818cf8"
                  strokeWidth="2"
                  transform="rotate(8 106 72)"
                />
              </g>
            )}
          </g>
        )}
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// MASCOT 2: PUFF THE COZY YETI / MONSTER (Visme Classic Paws)
// -------------------------------------------------------------
function PuffYetiSvg({
  eyeDx,
  eyeDy,
  isBlinking,
  isCoveringEyes,
  isPasswordRevealed,
  isSuccess,
  hasError,
  isSubmitting,
  isTickled,
  isPulling = false,
  isPointing = false,
}: SvgProps) {
  return (
    <svg width="180" height="180" viewBox="0 0 180 180" fill="none" className="overflow-visible">
      <defs>
        <linearGradient id="puffFur" x1="90" y1="25" x2="90" y2="160" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a855f7" />
          <stop offset="0.6" stopColor="#7e22ce" />
          <stop offset="1" stopColor="#581c87" />
        </linearGradient>
        <linearGradient id="puffBelly" x1="90" y1="100" x2="90" y2="150" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f3e8ff" />
          <stop offset="1" stopColor="#d8b4fe" />
        </linearGradient>
      </defs>

      <g className={isPulling ? '-rotate-12 translate-x-[-10px] transition-transform duration-300' : 'animate-float'} style={{ transformOrigin: '90px 100px' }}>
        {/* Cute Little Horns */}
        <path d="M 60 46 Q 52 26 68 28 Q 66 38 64 46" fill="#fbcfe8" stroke="#f472b6" strokeWidth="1.5" />
        <path d="M 120 46 Q 128 26 112 28 Q 114 38 116 46" fill="#fbcfe8" stroke="#f472b6" strokeWidth="1.5" />

        {/* Fluffy Yeti Body / Head */}
        <path
          d="M 90 35 C 50 35 42 65 42 95 C 42 135 60 152 90 152 C 120 152 138 135 138 95 C 138 65 130 35 90 35 Z"
          fill="url(#puffFur)"
        />

        {/* Belly Fur Patch */}
        <ellipse cx="90" cy="126" rx="28" ry="20" fill="url(#puffBelly)" opacity="0.9" />

        {/* Cute Blush Cheeks */}
        <ellipse cx="58" cy="88" rx="8" ry="5" fill="#f472b6" opacity="0.6" />
        <ellipse cx="122" cy="88" rx="8" ry="5" fill="#f472b6" opacity="0.6" />

        {/* EYES (When Not Covering Eyes) */}
        {!isCoveringEyes && !isBlinking && !isSuccess && (
          <g transform={`translate(${eyeDx}, ${eyeDy})`} className="transition-transform duration-150">
            {/* White Eye Sclera */}
            <ellipse cx="72" cy="74" rx="13" ry="15" fill="#ffffff" />
            <ellipse cx="108" cy="74" rx="13" ry="15" fill="#ffffff" />

            {/* Dark Pupils */}
            <circle cx="73" cy="74" r="7" fill="#1e1b4b" />
            <circle cx="107" cy="74" r="7" fill="#1e1b4b" />

            {/* Gloss Sparkles */}
            <circle cx="71" cy="71" r="3" fill="#ffffff" />
            <circle cx="105" cy="71" r="3" fill="#ffffff" />
            <circle cx="76" cy="77" r="1.5" fill="#ffffff" />
            <circle cx="110" cy="77" r="1.5" fill="#ffffff" />
          </g>
        )}

        {/* Blinking Cute Curved Lines */}
        {isBlinking && !isCoveringEyes && (
          <g>
            <path d="M 62 76 Q 72 84 82 76" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M 98 76 Q 108 84 118 76" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        )}

        {/* Success Happy Joy Eyes */}
        {isSuccess && (
          <g>
            <path d="M 62 76 Q 72 64 82 76" stroke="#fbcfe8" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M 98 76 Q 108 64 118 76" stroke="#fbcfe8" strokeWidth="4" strokeLinecap="round" fill="none" />
          </g>
        )}

        {/* Error Confused Sweat Drop */}
        {hasError && (
          <path d="M 136 60 Q 140 54 142 60 Q 144 64 139 65 Z" fill="#38bdf8" opacity="0.8" />
        )}

        {/* Submitting Energy Ring */}
        {isSubmitting && (
          <circle cx="90" cy="95" r="50" stroke="#c084fc" strokeWidth="2" strokeDasharray="6 6" className="animate-spin" opacity="0.5" />
        )}

        {/* Cute Snout / Mouth */}
        <ellipse cx="90" cy="85" rx="5" ry="3.5" fill="#3b0764" />
        {isSuccess || isTickled ? (
          <path d="M 83 91 Q 90 104 97 91 Z" fill="#ec4899" />
        ) : (
          <path d="M 84 92 Q 90 97 96 92" stroke="#3b0764" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        )}

        {/* PULLING POSTURE PAWS */}
        {isPulling && (
          <g>
            <ellipse cx="120" cy="110" rx="14" ry="12" fill="#7e22ce" stroke="#c084fc" strokeWidth="2" />
            <circle cx="120" cy="110" r="5" fill="#fbcfe8" />
            <ellipse cx="140" cy="106" rx="14" ry="12" fill="#7e22ce" stroke="#c084fc" strokeWidth="2" />
            <circle cx="140" cy="106" r="5" fill="#fbcfe8" />
          </g>
        )}

        {/* POINTING POSTURE PAWS */}
        {isPointing && (
          <g>
            <ellipse cx="56" cy="120" rx="12" ry="10" fill="#7e22ce" stroke="#a855f7" strokeWidth="2" />
            <circle cx="56" cy="120" r="4" fill="#fbcfe8" />
            {/* Extended pointing paw */}
            <path d="M 124 115 Q 146 108 160 106" stroke="#a855f7" strokeWidth="8" strokeLinecap="round" fill="none" />
            <polygon points="158,101 170,106 158,111" fill="#c084fc" />
          </g>
        )}

        {/* RESTING PAWS */}
        {!isCoveringEyes && !isSuccess && !isPulling && !isPointing && (
          <g>
            {/* Left Paw Resting on belly */}
            <ellipse cx="56" cy="120" rx="12" ry="10" fill="#7e22ce" stroke="#a855f7" strokeWidth="2" />
            <circle cx="56" cy="120" r="4" fill="#fbcfe8" />
            {/* Right Paw Resting on belly */}
            <ellipse cx="124" cy="120" rx="12" ry="10" fill="#7e22ce" stroke="#a855f7" strokeWidth="2" />
            <circle cx="124" cy="120" r="4" fill="#fbcfe8" />
          </g>
        )}

        {/* SUCCESS CELEBRATING PAWS */}
        {isSuccess && (
          <g className="animate-bounce">
            <ellipse cx="46" cy="62" rx="12" ry="10" fill="#7e22ce" stroke="#c084fc" strokeWidth="2" />
            <ellipse cx="134" cy="62" rx="12" ry="10" fill="#7e22ce" stroke="#c084fc" strokeWidth="2" />
          </g>
        )}

        {/* PEEKABOO PAWS COVERING EYES */}
        {isCoveringEyes && (
          <g className="transition-all duration-300">
            {/* Left Fluffy Paw firmly over left eye */}
            <g transform="translate(68, 74)">
              <ellipse cx="0" cy="0" rx="16" ry="13" fill="#6b21a8" stroke="#c084fc" strokeWidth="2" />
              {/* Paw pads */}
              <circle cx="0" cy="2" r="5" fill="#f472b6" />
              <circle cx="-6" cy="-4" r="2.5" fill="#f472b6" />
              <circle cx="0" cy="-6" r="2.5" fill="#f472b6" />
              <circle cx="6" cy="-4" r="2.5" fill="#f472b6" />
            </g>

            {/* Right Paw - covers or peeks */}
            {isPasswordRevealed ? (
              <g>
                {/* One curious eye peeking out! */}
                <ellipse cx="108" cy="74" rx="13" ry="15" fill="#ffffff" />
                <circle cx="107" cy="74" r="7" fill="#1e1b4b" />
                <circle cx="105" cy="71" r="3" fill="#ffffff" />

                {/* Right paw lowered and tilted aside */}
                <g transform="translate(122, 92) rotate(20)">
                  <ellipse cx="0" cy="0" rx="16" ry="13" fill="#6b21a8" stroke="#c084fc" strokeWidth="2" />
                  <circle cx="0" cy="2" r="5" fill="#f472b6" />
                  <circle cx="-6" cy="-4" r="2.5" fill="#f472b6" />
                  <circle cx="0" cy="-6" r="2.5" fill="#f472b6" />
                  <circle cx="6" cy="-4" r="2.5" fill="#f472b6" />
                </g>
              </g>
            ) : (
              /* Right paw fully covering right eye */
              <g transform="translate(112, 74)">
                <ellipse cx="0" cy="0" rx="16" ry="13" fill="#6b21a8" stroke="#c084fc" strokeWidth="2" />
                <circle cx="0" cy="2" r="5" fill="#f472b6" />
                <circle cx="-6" cy="-4" r="2.5" fill="#f472b6" />
                <circle cx="0" cy="-6" r="2.5" fill="#f472b6" />
                <circle cx="6" cy="-4" r="2.5" fill="#f472b6" />
              </g>
            )}
          </g>
        )}
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// MASCOT 3: SPARKY THE CAMPUS FOX (Athletic Campus Spirit)
// -------------------------------------------------------------
function SparkyFoxSvg({
  eyeDx,
  eyeDy,
  isBlinking,
  isCoveringEyes,
  isPasswordRevealed,
  isSuccess,
  hasError,
  isSubmitting,
  isTickled,
  isPulling = false,
  isPointing = false,
}: SvgProps) {
  return (
    <svg width="180" height="180" viewBox="0 0 180 180" fill="none" className="overflow-visible">
      <defs>
        <linearGradient id="foxFur" x1="90" y1="30" x2="90" y2="150" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f97316" />
          <stop offset="0.7" stopColor="#ea580c" />
          <stop offset="1" stopColor="#c2410c" />
        </linearGradient>
      </defs>

      <g className={isPulling ? '-rotate-12 translate-x-[-10px] transition-transform duration-300' : 'animate-float'} style={{ transformOrigin: '90px 100px' }}>
        {/* Pointy Fox Ears */}
        {/* Left Ear */}
        <path d="M 52 64 L 46 22 L 76 44 Z" fill="#ea580c" stroke="#c2410c" strokeWidth="2" />
        <path d="M 54 56 L 52 30 L 70 46 Z" fill="#ffedd5" />
        {/* Right Ear */}
        <path d="M 128 64 L 134 22 L 104 44 Z" fill="#ea580c" stroke="#c2410c" strokeWidth="2" />
        <path d="M 126 56 L 128 30 L 110 46 Z" fill="#ffedd5" />

        {/* Fox Head Base */}
        <path
          d="M 44 80 C 44 54 65 40 90 40 C 115 40 136 54 136 80 C 136 112 110 134 90 134 C 70 134 44 112 44 80 Z"
          fill="url(#foxFur)"
        />

        {/* White Fox Muzzle & Cheeks */}
        <path
          d="M 50 86 Q 70 78 90 92 Q 110 78 130 86 C 130 115 108 132 90 132 C 72 132 50 115 50 86 Z"
          fill="#fff7ed"
        />

        {/* Error Confused Sweat Drop */}
        {hasError && (
          <path d="M 134 50 Q 138 44 140 50 Q 142 54 137 55 Z" fill="#38bdf8" opacity="0.8" />
        )}

        {/* Submitting Glowing Ring */}
        {isSubmitting && (
          <circle cx="90" cy="85" r="48" stroke="#f97316" strokeWidth="2" strokeDasharray="5 5" className="animate-spin" opacity="0.5" />
        )}

        {/* Cute Black Snout Nose */}
        <polygon points="85,96 95,96 90,103" fill="#1c1917" />
        {/* Mouth */}
        {isSuccess || isTickled ? (
          <path d="M 85 105 Q 90 114 95 105 Z" fill="#f43f5e" />
        ) : (
          <path d="M 87 106 Q 90 109 93 106" stroke="#1c1917" strokeWidth="2" strokeLinecap="round" fill="none" />
        )}

        {/* EYES */}
        {!isCoveringEyes && !isBlinking && !isSuccess && (
          <g transform={`translate(${eyeDx}, ${eyeDy})`} className="transition-transform duration-150">
            {/* Almond Fox Eyes */}
            <ellipse cx="72" cy="74" rx="8" ry="10" fill="#1c1917" />
            <circle cx="70" cy="71" r="3" fill="#ffffff" />
            <ellipse cx="108" cy="74" rx="8" ry="10" fill="#1c1917" />
            <circle cx="106" cy="71" r="3" fill="#ffffff" />
          </g>
        )}

        {/* Blinking Eyes */}
        {isBlinking && !isCoveringEyes && (
          <g>
            <line x1="64" y1="74" x2="80" y2="74" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
            <line x1="100" y1="74" x2="116" y2="74" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* Success Joy Eyes */}
        {isSuccess && (
          <g>
            <path d="M 64 74 Q 72 64 80 74" stroke="#ea580c" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M 100 74 Q 108 64 116 74" stroke="#ea580c" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </g>
        )}

        {/* PULLING POSTURE PAWS */}
        {isPulling && (
          <g>
            <ellipse cx="120" cy="112" rx="12" ry="10" fill="#1c1917" stroke="#ea580c" strokeWidth="2" />
            <ellipse cx="140" cy="108" rx="12" ry="10" fill="#1c1917" stroke="#ea580c" strokeWidth="2" />
          </g>
        )}

        {/* POINTING POSTURE PAWS */}
        {isPointing && (
          <g>
            <ellipse cx="58" cy="128" rx="10" ry="8" fill="#1c1917" />
            {/* Extended pointing paw */}
            <path d="M 122 120 Q 144 112 160 110" stroke="#ea580c" strokeWidth="7" strokeLinecap="round" fill="none" />
            <polygon points="158,105 170,110 158,115" fill="#f97316" />
          </g>
        )}

        {/* Resting Paws */}
        {!isCoveringEyes && !isSuccess && !isPulling && !isPointing && (
          <g>
            <ellipse cx="58" cy="128" rx="10" ry="8" fill="#1c1917" />
            <ellipse cx="122" cy="128" rx="10" ry="8" fill="#1c1917" />
          </g>
        )}

        {/* Success Celebrating Paws */}
        {isSuccess && (
          <g className="animate-bounce">
            <ellipse cx="46" cy="68" rx="10" ry="8" fill="#1c1917" />
            <ellipse cx="134" cy="68" rx="10" ry="8" fill="#1c1917" />
          </g>
        )}

        {/* PEEKABOO: Paws Over Eyes */}
        {isCoveringEyes && (
          <g className="transition-all duration-300">
            {/* Left black fox paw covering left eye */}
            <ellipse cx="72" cy="74" rx="14" ry="11" fill="#1c1917" stroke="#ea580c" strokeWidth="2" />

            {/* Right paw peeking or covering */}
            {isPasswordRevealed ? (
              <g>
                <ellipse cx="108" cy="74" rx="8" ry="10" fill="#1c1917" />
                <circle cx="106" cy="71" r="3" fill="#ffffff" />
                {/* Lowered paw */}
                <ellipse cx="122" cy="90" rx="14" ry="11" fill="#1c1917" stroke="#ea580c" strokeWidth="2" />
              </g>
            ) : (
              <ellipse cx="108" cy="74" rx="14" ry="11" fill="#1c1917" stroke="#ea580c" strokeWidth="2" />
            )}
          </g>
        )}
      </g>
    </svg>
  );
}
