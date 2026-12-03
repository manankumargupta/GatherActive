'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Sparkles, MessageSquare, Shield, CheckCircle2, ArrowRight } from 'lucide-react';

export type CharacterModel = 'advisor' | 'student';

interface LeaningCharacterStageProps {
  model?: CharacterModel;
  focusField?: 'none' | 'name' | 'firstName' | 'lastName' | 'email' | 'password' | 'role' | 'submit';
  isPasswordRevealed?: boolean;
  isSubmitting?: boolean;
  isSuccess?: boolean;
  hasError?: boolean;
  isPulling?: boolean;
  isPointing?: boolean;
  customMessage?: string;
  onModelChange?: (model: CharacterModel) => void;
  className?: string;
}

export default function LeaningCharacterStage({
  model = 'advisor',
  focusField = 'none',
  isPasswordRevealed = false,
  isSubmitting = false,
  isSuccess = false,
  hasError = false,
  isPulling = false,
  isPointing = false,
  customMessage,
  onModelChange,
  className = '',
}: LeaningCharacterStageProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Dynamic speech bubble message based on form state and pulling action
  let message = customMessage;
  if (!message) {
    if (isSuccess) {
      message = '🎉 Access granted! Welcome to GatherActive!';
    } else if (isPulling) {
      message = '💪 Heave-ho! Bringing your input boxes to the middle! 🚚💨';
    } else if (isPointing) {
      message = '👉 All set! Enter your email & password right here!';
    } else if (isSubmitting) {
      message = '⚡ Checking credentials and minting pass...';
    } else if (hasError) {
      message = '🤔 Hmm, please double check the highlighted fields.';
    } else if (focusField === 'password') {
      message = isPasswordRevealed
        ? '👀 Peeking at your secret pass key!'
        : '🤫 Keeping your password safe and confidential.';
    } else if (focusField === 'email') {
      message = '✉️ Enter your campus or organizational email!';
    } else if (focusField === 'firstName' || focusField === 'name') {
      message = '👋 Nice to meet you! What is your name?';
    } else if (focusField === 'lastName') {
      message = '✍️ And your last name to complete your profile.';
    } else if (focusField === 'submit') {
      message = '🚀 Ready to submit! Click whenever you are set.';
    } else if (isHovered) {
      message = 'Hey there! Ready to jump into the action? 🌟';
    } else {
      message = model === 'advisor'
        ? 'Welcome! Complete the form to get started.'
        : 'Hey! Join GatherActive and connect with campus clubs!';
    }
  }

  // Use the clean transparent PNG cutout images (Zero box/border mismatch!)
  const imageSrc = model === 'advisor' 
    ? '/images/character_leaning_clean.png' 
    : '/images/character_student_clean.png';

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      {/* Dynamic Speech Bubble */}
      <div className="relative mb-2 sm:mb-4 z-20 transition-all duration-300">
        <div
          className={`px-3.5 sm:px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold shadow-2xl backdrop-blur-md flex items-center gap-2 border transition-all ${
            hasError
              ? 'bg-rose-500/95 text-white border-rose-300 animate-bounce'
              : isSuccess
              ? 'bg-emerald-500/95 text-white border-emerald-300 scale-105'
              : isPulling
              ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-bold scale-105'
              : 'bg-white/95 text-slate-900 border-white shadow-cyan-500/20'
          }`}
          style={{
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 0 15px rgba(20, 184, 166, 0.3)',
          }}
        >
          {isSuccess ? (
            <CheckCircle2 className="w-4 h-4 text-white animate-spin" />
          ) : isSubmitting ? (
            <Sparkles className="w-4 h-4 text-cyan-500 animate-spin" />
          ) : isPulling ? (
            <Sparkles className="w-4 h-4 text-slate-950 animate-bounce" />
          ) : (
            <MessageSquare className="w-4 h-4 text-cyan-600" />
          )}
          <span>{message}</span>
        </div>

        {/* Speech bubble pointer downwards */}
        <div
          className={`w-3 h-3 rotate-45 mx-auto -mt-1.5 border-r border-b ${
            hasError
              ? 'bg-rose-500/95 border-rose-300'
              : isSuccess
              ? 'bg-emerald-500/95 border-emerald-300'
              : isPulling
              ? 'bg-cyan-500 border-cyan-300'
              : 'bg-white/95 border-white'
          }`}
        />
      </div>

      {/* 3D Character Interactive Stage with continuous motion */}
      <div
        className={`relative group cursor-pointer transition-all duration-500 ${
          isPulling
            ? 'animate-character-pull'
            : 'animate-character-idle'
        }`}
        title="Interactive 3D Mascot"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Subtle ambient cyan glow behind transparent character */}
        <div className="absolute inset-0 bg-cyan-400/15 rounded-full blur-3xl -z-10 group-hover:bg-cyan-400/25 transition-all duration-500" />

        {/* 3D Character Transparent Image */}
        <div className="relative w-44 sm:w-56 md:w-60 lg:w-64 h-[320px] sm:h-[420px] md:h-[470px] lg:h-[510px] overflow-visible">
          <Image
            src={imageSrc}
            alt="3D Leaning Character Mascot"
            fill
            sizes="(max-width: 640px) 180px, (max-width: 768px) 230px, 270px"
            priority
            className={`object-contain object-bottom transition-all duration-300 ${
              isPulling ? '-rotate-3 scale-105' : 'group-hover:scale-[1.03]'
            }`}
            style={{
              filter: isSubmitting 
                ? 'brightness(1.08) drop-shadow(0 0 18px rgba(34, 211, 238, 0.45))' 
                : isSuccess
                ? 'brightness(1.05) drop-shadow(0 0 20px rgba(52, 211, 153, 0.5))'
                : 'drop-shadow(0 20px 30px rgba(0, 0, 0, 0.45))',
            }}
          />

          {/* Dynamic grounding shadow under shoes that scales as character bobs */}
          <div className="absolute bottom-2 left-1/3 -translate-x-1/2 w-28 sm:w-36 h-4 bg-black/40 rounded-full blur-md -z-10 animate-character-shadow" />
        </div>

        {/* Character switcher pill */}
        {onModelChange && (
          <div className="mt-2 flex items-center justify-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => onModelChange('advisor')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
                model === 'advisor'
                  ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/30'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              👔 Alex (Advisor)
            </button>
            <button
              type="button"
              onClick={() => onModelChange('student')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
                model === 'student'
                  ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/30'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              🎒 Maya (Student)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
