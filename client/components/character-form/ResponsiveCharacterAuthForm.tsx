'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  Search,
  Shield,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Bot,
  Zap,
  ArrowRight
} from 'lucide-react';
import LeaningCharacterStage, { CharacterModel } from './LeaningCharacterStage';
import VismeConfetti from '@/components/visme-form/Confetti';
import { vismeSound } from '@/components/visme-form/SoundFx';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/hooks/useAuth';

// Validation Schema for Login
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

// Validation Schema for Register
const registerSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

interface ResponsiveCharacterAuthFormProps {
  mode: 'login' | 'register';
  onSwitchToVismeMode?: () => void;
}

export default function ResponsiveCharacterAuthForm({
  mode,
  onSwitchToVismeMode,
}: ResponsiveCharacterAuthFormProps) {
  const router = useRouter();
  const { checkAuth } = useAuth();
  const [characterModel, setCharacterModel] = useState<CharacterModel>('advisor');
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [focusField, setFocusField] = useState<
    'none' | 'name' | 'firstName' | 'lastName' | 'email' | 'password' | 'role' | 'submit'
  >('none');

  // Stages of pulling the card to the middle: 'idle' | 'pulling' | 'arriving' | 'instructing'
  const [pullStage, setPullStage] = useState<'idle' | 'pulling' | 'arriving' | 'instructing'>('pulling');

  const triggerBringAnimation = useCallback(() => {
    setPullStage('pulling');
    vismeSound.playPull();

    // After 1100ms, smoothly slide the card into the center of the screen
    const timer1 = setTimeout(() => {
      setPullStage('arriving');
    }, 1100);

    // After 1800ms, snap firmly in place with sound and show instruction
    const timer2 = setTimeout(() => {
      setPullStage('instructing');
      vismeSound.playSnap();
    }, 1800);

    // After 5200ms, settle into normal idle interactive state
    const timer3 = setTimeout(() => {
      setPullStage('idle');
    }, 5200);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  // Trigger pulling animation on initial mount
  useEffect(() => {
    const cleanup = triggerBringAnimation();
    return cleanup;
  }, [triggerBringAnimation]);

  // React Hook Form
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '' },
  });

  const isSubmitting = mode === 'login' ? loginForm.formState.isSubmitting : registerForm.formState.isSubmitting;
  const errors = mode === 'login' ? loginForm.formState.errors : registerForm.formState.errors;

  const handleTogglePassword = () => {
    const nextState = !showPassword;
    setShowPassword(nextState);
    vismeSound.playPeek(nextState);
  };

  // Demo autofill for Login
  const handleDemoFill = (email: string) => {
    loginForm.setValue('email', email);
    loginForm.setValue('password', 'password123');
    vismeSound.playFocus();
    setFocusField('none');
  };

  // Form submission handlers
  const handleLoginSubmit = async (data: LoginFormValues) => {
    setServerError(null);
    setFocusField('submit');
    try {
      const result = await apiFetch<{ user: { id: string; email: string; role: string } }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      setIsSuccess(true);
      vismeSound.playSuccess();
      await checkAuth();

      const role = result.user.role;
      setTimeout(() => {
        if (role === 'ADMIN') router.push('/admin');
        else if (role === 'ORGANIZER') router.push('/organizer');
        else router.push('/student');
      }, 1200);
    } catch (err) {
      setFocusField('none');
      vismeSound.playError();
      setServerError(err instanceof Error ? err.message : 'Invalid credentials. Please try again.');
    }
  };

  const handleRegisterSubmit = async (data: RegisterFormValues) => {
    setServerError(null);
    setFocusField('submit');
    try {
      const fullName = `${data.firstName.trim()} ${data.lastName.trim()}`;
      await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: fullName,
          email: data.email,
          password: data.password,
        }),
      });

      setIsSuccess(true);
      vismeSound.playSuccess();
      await checkAuth();

      setTimeout(() => {
        router.push('/student');
      }, 1400);
    } catch (err) {
      setFocusField('none');
      vismeSound.playError();
      setServerError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    }
  };

  const isPulling = pullStage === 'pulling';
  const isPointing = pullStage === 'instructing';

  const hasFormError = Boolean(
    serverError ||
    (mode === 'login'
      ? (errors as any).email || (errors as any).password
      : (errors as any).firstName || (errors as any).lastName || (errors as any).email || (errors as any).password)
  );

  return (
    <main className="w-full min-h-[92vh] flex flex-col items-center justify-center bg-[#0d3980] text-white py-8 sm:py-12 px-4 sm:px-6 relative overflow-x-hidden selection:bg-cyan-400 selection:text-slate-950">
      <VismeConfetti trigger={isSuccess} />

      {/* Unified Royal Blue Background Canvas with depth */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_35%,_#1754af_0%,_#0d3980_58%,_#072454_100%)] -z-10" />

      {/* Top Controls Bar: Character Picker, Replay Pull, & Mascot Toggle */}
      <div className="w-full max-w-4xl flex flex-wrap items-center justify-between gap-3 mb-6 z-20 text-xs">
        
        {/* Character switch button */}
        <div className="flex items-center gap-1.5 bg-black/25 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
          <span className="text-white/70 font-medium">3D Character:</span>
          <button
            type="button"
            onClick={() => setCharacterModel('advisor')}
            className={`px-2.5 py-0.5 rounded-full font-bold transition-all ${
              characterModel === 'advisor'
                ? 'bg-cyan-400 text-slate-950 shadow-sm shadow-cyan-400/50'
                : 'text-white/80 hover:text-white'
            }`}
          >
            Alex (Advisor)
          </button>
          <button
            type="button"
            onClick={() => setCharacterModel('student')}
            className={`px-2.5 py-0.5 rounded-full font-bold transition-all ${
              characterModel === 'student'
                ? 'bg-cyan-400 text-slate-950 shadow-sm shadow-cyan-400/50'
                : 'text-white/80 hover:text-white'
            }`}
          >
            Maya (Student)
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Replay bringing the input boxes into the middle */}
          <button
            type="button"
            onClick={triggerBringAnimation}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white/90 font-semibold transition-all hover:scale-105"
            title="Watch character haul the email & password boxes into the center"
          >
            <RotateCcw className={`w-3.5 h-3.5 text-cyan-300 ${isPulling ? 'animate-spin' : ''}`} />
            <span>Replay Bring Boxes</span>
          </button>

          {/* Toggle to mascot view if wanted */}
          {onSwitchToVismeMode && (
            <button
              type="button"
              onClick={onSwitchToVismeMode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white/90 font-medium transition-all"
            >
              <Bot className="w-3.5 h-3.5 text-cyan-300" />
              <span>Mascot View</span>
            </button>
          )}
        </div>
      </div>

      {/* Header Section (Centered matching reference screenshot) */}
      <div className="text-center max-w-xl mb-6 sm:mb-8 z-10">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-white mb-2 font-serif sm:font-sans">
          {mode === 'login' ? 'Consulting Intake Form' : 'Student & Consultant Intake Form'}
        </h1>
        <p className="text-xs sm:text-sm text-cyan-100/85 leading-relaxed font-normal">
          Once you complete the form, you&apos;ll receive a confirmation email detailing the next steps.
        </p>
      </div>

      {/* MAIN RESPONSIVE CONTAINER: Character + Input Boxes */}
      <div className="w-full max-w-4xl relative z-10 flex flex-col md:flex-row items-center md:items-end justify-center gap-2 md:gap-6">
        
        {/* Glowing Tow Energy Beam connecting Character to Input Card while Pulling */}
        {isPulling && (
          <div className="hidden md:block pointer-events-none absolute inset-0 z-30 overflow-visible">
            <svg className="w-full h-full overflow-visible" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="charLaserRope" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="50%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#818cf8" />
                </linearGradient>
                <filter id="charLaserGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>
              <g className="animate-pulse">
                {/* Thick glow beam */}
                <path
                  d="M 280 270 Q 360 250 420 280"
                  stroke="url(#charLaserRope)"
                  strokeWidth="8"
                  strokeOpacity="0.5"
                  fill="none"
                  filter="url(#charLaserGlow)"
                />
                {/* Dashed core beam */}
                <path
                  d="M 280 270 Q 360 250 420 280"
                  stroke="#ffffff"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="6 4"
                  fill="none"
                />
                {/* Clamp Anchor on Card */}
                <circle cx="420" cy="280" r="5" fill="#22d3ee" filter="url(#charLaserGlow)" />
              </g>
            </svg>
          </div>
        )}

        {/* 1. LEFT: 3D CHARACTER (Stands & Leans directly against the inputs) */}
        <div className={`shrink-0 flex justify-center items-end transition-transform duration-500 z-20 ${
          isPulling ? 'scale-105' : ''
        }`}>
          <LeaningCharacterStage
            model={characterModel}
            focusField={focusField}
            isPasswordRevealed={showPassword}
            isSubmitting={isSubmitting}
            isSuccess={isSuccess}
            hasError={hasFormError}
            isPulling={isPulling}
            isPointing={isPointing}
            onModelChange={(m) => setCharacterModel(m)}
          />
        </div>

        {/* 2. RIGHT: INPUT BOXES CARD (BROUGHT FROM LEFT TO THE MIDDLE OF SCREEN) */}
        <div
          className={`w-full max-w-md shrink-0 transition-all duration-700 relative z-10 ${
            isPulling
              ? '-translate-x-16 sm:-translate-x-32 md:-translate-x-44 rotate-[-3deg] scale-95 opacity-85'
              : pullStage === 'arriving'
              ? 'translate-x-0 rotate-0 scale-100 opacity-100 ease-[cubic-bezier(0.34,1.56,0.64,1)]'
              : 'translate-x-0 rotate-0 scale-100 opacity-100'
          }`}
        >
          {/* Latch Clamp Visual when pulling into the middle */}
          {isPulling && (
            <div className="absolute -left-3 top-8 flex items-center gap-1 px-3 py-1 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-lg shadow-cyan-400/50 animate-bounce z-30">
              <Zap className="w-3.5 h-3.5 fill-current" /> Hauling in
            </div>
          )}

          {/* Banner message after arriving */}
          {isPointing && (
            <div className="mb-3 p-3 rounded-2xl bg-cyan-400/20 border border-cyan-400/50 text-cyan-100 text-xs font-bold flex items-center gap-2 animate-pulse shadow-lg shadow-cyan-500/20">
              <span className="text-base">👉</span>
              <span>All set! Please fill in your details below!</span>
            </div>
          )}

          {/* Server Error Alert */}
          {serverError && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-200 text-xs flex items-center gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' ? (
            <form onSubmit={loginForm.handleSubmit(handleLoginSubmit)} className="space-y-4">
              
              {/* Email Field */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs sm:text-sm font-semibold text-white mb-1.5 flex items-center justify-between"
                >
                  <span>Email *</span>
                  {isPointing && (
                    <span className="text-[11px] text-cyan-300 font-bold animate-pulse">
                      Start Here 👇
                    </span>
                  )}
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="e.g. yourname@domain.com"
                  {...loginForm.register('email')}
                  onFocus={() => {
                    setFocusField('email');
                    vismeSound.playFocus();
                  }}
                  onBlur={() => setFocusField('none')}
                  onChange={(e) => {
                    loginForm.register('email').onChange(e);
                    vismeSound.playType(e.target.value.length);
                  }}
                  className={`w-full bg-white text-slate-900 placeholder-slate-400 rounded-xl px-4 py-3 sm:py-3.5 text-sm shadow-md transition-all font-medium focus:outline-none ${
                    isPointing
                      ? 'ring-4 ring-cyan-400/40'
                      : 'focus:ring-2 focus:ring-cyan-400'
                  }`}
                />
                {loginForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-rose-300 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {loginForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-xs sm:text-sm font-semibold text-white"
                  >
                    Password *
                  </label>
                  <span className="text-[11px] text-cyan-200/90 font-medium">
                    {showPassword ? '👀 Visible' : '🔒 Hidden'}
                  </span>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    {...loginForm.register('password')}
                    onFocus={() => {
                      setFocusField('password');
                      vismeSound.playPeek(false);
                    }}
                    onBlur={() => setFocusField('none')}
                    onChange={(e) => {
                      loginForm.register('password').onChange(e);
                      vismeSound.playType(e.target.value.length);
                    }}
                    className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-xl pl-4 pr-11 py-3 sm:py-3.5 text-sm shadow-md transition-all font-medium focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={handleTogglePassword}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-800 transition-colors p-1"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4 text-cyan-600" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-rose-300 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {loginForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              {/* Turquoise / Teal SUBMIT Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3.5 sm:py-4 px-6 rounded-xl bg-[#00c5b5] hover:bg-[#00d8c6] active:bg-[#00b3a4] text-slate-950 font-black text-sm tracking-widest uppercase shadow-xl shadow-cyan-500/25 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-slate-950" />
                    <span>VERIFYING...</span>
                  </>
                ) : (
                  <span>SUBMIT</span>
                )}
              </button>

              {/* Demo Quick-Fill Buttons */}
              <div className="pt-2">
                <span className="text-[11px] font-medium text-cyan-200/70 block mb-1.5 text-center">
                  Quick Demo Autofill:
                </span>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemoFill('student@example.com')}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] text-white border border-white/15 transition-all"
                  >
                    🎓 Student
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoFill('organizer@example.com')}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] text-cyan-200 border border-cyan-400/30 transition-all"
                  >
                    🏆 Club Lead
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoFill('admin@example.com')}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] text-amber-200 border border-amber-400/30 transition-all"
                  >
                    🛡️ Admin
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* REGISTER (SIGN UP) FORM */
            <form onSubmit={registerForm.handleSubmit(handleRegisterSubmit)} className="space-y-3.5">
              
              {/* Your Full Name * (Split into First Name & Last Name exactly as in reference screenshot) */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white mb-1.5">
                  Your Full Name *
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <input
                      id="firstName"
                      type="text"
                      placeholder="First Name"
                      {...registerForm.register('firstName')}
                      onFocus={() => {
                        setFocusField('firstName');
                        vismeSound.playFocus();
                      }}
                      onBlur={() => setFocusField('none')}
                      onChange={(e) => {
                        registerForm.register('firstName').onChange(e);
                        vismeSound.playType(e.target.value.length);
                      }}
                      className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-xl px-4 py-3 sm:py-3.5 text-sm shadow-md transition-all font-medium focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                    {registerForm.formState.errors.firstName && (
                      <p className="mt-1 text-[11px] text-rose-300">
                        {registerForm.formState.errors.firstName.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <input
                      id="lastName"
                      type="text"
                      placeholder="Last Name"
                      {...registerForm.register('lastName')}
                      onFocus={() => {
                        setFocusField('lastName');
                        vismeSound.playFocus();
                      }}
                      onBlur={() => setFocusField('none')}
                      onChange={(e) => {
                        registerForm.register('lastName').onChange(e);
                        vismeSound.playType(e.target.value.length);
                      }}
                      className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-xl px-4 py-3 sm:py-3.5 text-sm shadow-md transition-all font-medium focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                    {registerForm.formState.errors.lastName && (
                      <p className="mt-1 text-[11px] text-rose-300">
                        {registerForm.formState.errors.lastName.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Email * */}
              <div>
                <label
                  htmlFor="register-email"
                  className="block text-xs sm:text-sm font-semibold text-white mb-1.5"
                >
                  Email *
                </label>
                <input
                  id="register-email"
                  type="email"
                  placeholder="e.g. yourname@domain.com"
                  {...registerForm.register('email')}
                  onFocus={() => {
                    setFocusField('email');
                    vismeSound.playFocus();
                  }}
                  onBlur={() => setFocusField('none')}
                  onChange={(e) => {
                    registerForm.register('email').onChange(e);
                    vismeSound.playType(e.target.value.length);
                  }}
                  className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-xl px-4 py-3 sm:py-3.5 text-sm shadow-md transition-all font-medium focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
                {registerForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-rose-300 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {registerForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              {/* Password * */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="register-password"
                    className="block text-xs sm:text-sm font-semibold text-white"
                  >
                    Password *
                  </label>
                  <span className="text-[11px] text-cyan-200/90 font-medium">
                    {showPassword ? '👀 Visible' : '🔒 Min 8 chars'}
                  </span>
                </div>
                <div className="relative">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a secure password"
                    {...registerForm.register('password')}
                    onFocus={() => {
                      setFocusField('password');
                      vismeSound.playPeek(false);
                    }}
                    onBlur={() => setFocusField('none')}
                    onChange={(e) => {
                      registerForm.register('password').onChange(e);
                      vismeSound.playType(e.target.value.length);
                    }}
                    className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-xl pl-4 pr-11 py-3 sm:py-3.5 text-sm shadow-md transition-all font-medium focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={handleTogglePassword}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-800 transition-colors p-1"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4 text-cyan-600" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {registerForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-rose-300 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {registerForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              {/* Teal SUBMIT Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3.5 sm:py-4 px-6 rounded-xl bg-[#00c5b5] hover:bg-[#00d8c6] active:bg-[#00b3a4] text-slate-950 font-black text-sm tracking-widest uppercase shadow-xl shadow-cyan-500/25 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-slate-950" />
                    <span>CREATING ACCOUNT...</span>
                  </>
                ) : (
                  <span>SUBMIT</span>
                )}
              </button>
            </form>
          )}

          {/* Privacy Footnote with Search/Shield Icon */}
          <div className="mt-4 flex items-center justify-center gap-2 text-[11px] sm:text-xs text-cyan-200/80 text-center font-normal">
            <Search className="w-3.5 h-3.5 shrink-0 opacity-80" />
            <span>Your personal insight is protected and held under strict privacy terms.</span>
          </div>

          {/* Switch link between Login and Register */}
          <div className="mt-5 text-center text-xs text-white/80">
            {mode === 'login' ? (
              <p>
                Need to create an account?{' '}
                <Link
                  href="/register"
                  className="font-bold text-cyan-300 hover:text-cyan-200 underline underline-offset-2 ml-1"
                >
                  Register here
                </Link>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-bold text-cyan-300 hover:text-cyan-200 underline underline-offset-2 ml-1"
                >
                  Sign in here
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
