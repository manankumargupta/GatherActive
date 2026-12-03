'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  LogIn, 
  Mail, 
  Lock, 
  Sparkles, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  Flame,
  ArrowRight,
  SlidersHorizontal,
  ChevronLeft,
  RotateCcw,
  Sparkle
} from 'lucide-react';
import { loginSchema, LoginFormValues } from '@/lib/schemas/auth';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/hooks/useAuth';
import VismeCharacter, { MascotType } from '@/components/visme-form/VismeCharacter';
import VismeMascotSelector from '@/components/visme-form/VismeMascotSelector';
import VismeConfetti from '@/components/visme-form/Confetti';
import VismeProgressBar from '@/components/visme-form/VismeProgressBar';
import VismePullRope from '@/components/visme-form/VismePullRope';
import { vismeSound } from '@/components/visme-form/SoundFx';
import ResponsiveCharacterAuthForm from '@/components/character-form/ResponsiveCharacterAuthForm';

export default function LoginPage() {
  const router = useRouter();
  const { checkAuth } = useAuth();
  const [viewMode, setViewMode] = useState<'character' | 'mascot'>('character');
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedMascot, setSelectedMascot] = useState<MascotType>('nova');
  const [focusField, setFocusField] = useState<'none' | 'name' | 'email' | 'password' | 'role' | 'submit'>('none');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isStepMode, setIsStepMode] = useState(false);
  const [activeStep, setActiveStep] = useState(1); // 1 = Email, 2 = Password

  // Pull Animation Stages: 'idle' | 'pulling' | 'arriving' | 'instructing'
  const [pullStage, setPullStage] = useState<'idle' | 'pulling' | 'arriving' | 'instructing'>('pulling');

  const triggerPullAnimation = useCallback(() => {
    setPullStage('pulling');
    vismeSound.playPull();

    // After 1000ms, start reeling the card in
    const timer1 = setTimeout(() => {
      setPullStage('arriving');
    }, 1000);

    // After 1750ms, snap into middle and instruct the user to fill details
    const timer2 = setTimeout(() => {
      setPullStage('instructing');
      vismeSound.playSnap();
    }, 1750);

    // After 5000ms, return to normal idle gaze
    const timer3 = setTimeout(() => {
      setPullStage('idle');
    }, 5000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  // Trigger the character pull on initial load
  useEffect(() => {
    const cleanup = triggerPullAnimation();
    return cleanup;
  }, [triggerPullAnimation]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const emailVal = watch('email') || '';
  const passwordVal = watch('password') || '';

  // Handle password reveal toggle with sound
  const handleTogglePassword = () => {
    const nextState = !showPassword;
    setShowPassword(nextState);
    vismeSound.playPeek(nextState);
  };

  async function onSubmit(data: LoginFormValues) {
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
  }

  function handleDemoFill(email: string) {
    setValue('email', email);
    setValue('password', 'password123');
    vismeSound.playFocus();
    setFocusField('none');
  }

  const handleNextStep = async () => {
    const isValid = await trigger('email');
    if (isValid) {
      setActiveStep(2);
      setFocusField('password');
      vismeSound.playPeek(false);
    } else {
      vismeSound.playError();
    }
  };

  const handlePrevStep = () => {
    setActiveStep(1);
    setFocusField('email');
    vismeSound.playFocus();
  };

  const isPulling = pullStage === 'pulling';
  const isPointing = pullStage === 'instructing';

  if (viewMode === 'character') {
    return (
      <ResponsiveCharacterAuthForm
        mode="login"
        onSwitchToVismeMode={() => setViewMode('mascot')}
      />
    );
  }

  return (
    <main className="min-h-[88vh] flex items-center justify-center px-4 sm:px-6 py-8 relative overflow-hidden">
      <VismeConfetti trigger={isSuccess} />

      <div className="w-full max-w-4xl relative">
        
        {/* Top Controls Bar: Mascot Picker, Replay Pull, & Mode Toggle */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
          <VismeMascotSelector
            selectedMascot={selectedMascot}
            onSelectMascot={(m) => setSelectedMascot(m)}
          />

          <div className="flex items-center gap-2">
            {/* Switch to 3D character form */}
            <button
              type="button"
              onClick={() => setViewMode('character')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-cyan-300 bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-500/30 transition-all hover:scale-105"
              title="Switch to 3D Character Intake Form"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>3D Character Form</span>
            </button>

            {/* Replay mascot pull button */}
            <button
              type="button"
              onClick={triggerPullAnimation}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-indigo-500/30 transition-all hover:scale-105"
              title="Watch character pull the login card to the middle of the screen"
            >
              <RotateCcw className={`w-3.5 h-3.5 text-cyan-400 ${isPulling ? 'animate-spin' : ''}`} />
              <span>Replay Mascot Pull</span>
            </button>

            {/* Step Mode Toggle */}
            <button
              type="button"
              onClick={() => setIsStepMode(!isStepMode)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400" />
              <span>{isStepMode ? 'All-in-One' : 'Visme Step Mode'}</span>
            </button>
          </div>
        </div>

        {/* Laser Tow Rope (Renders between Mascot and Card while pulling) */}
        <VismePullRope visible={isPulling} />

        {/* Visme Interactive Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative">
          
          {/* LEFT: Visme Animated Mascot Stage */}
          <div
            className={`lg:col-span-5 flex flex-col items-center justify-center text-center p-6 rounded-3xl glass-card border border-white/10 relative transition-all duration-500 ${
              isPulling ? 'scale-105' : ''
            }`}
          >
            {/* Background Cyber Ambient Rings */}
            <div className="absolute -top-12 -left-12 w-48 h-48 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

            <div className="mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                <Sparkles className="w-3 h-3" /> Visme Form Companion
              </span>
            </div>

            {/* The Animated Reactive Mascot with Pulling & Pointing support */}
            <VismeCharacter
              mascot={selectedMascot}
              focusField={focusField}
              isPasswordRevealed={showPassword}
              inputLength={focusField === 'password' ? passwordVal.length : emailVal.length}
              isSubmitting={isSubmitting}
              isSuccess={isSuccess}
              isPulling={isPulling}
              isPointing={isPointing}
              hasError={Boolean(serverError || errors.email || errors.password)}
              className="my-3"
            />

            <h2 className="text-xl font-black text-white mt-2 tracking-tight">
              {isSuccess
                ? 'Pass Granted!'
                : isPulling
                ? 'Pulling In Terminal...'
                : isPointing
                ? 'Fill In Your Details!'
                : 'Welcome Back, Legend!'}
            </h2>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              {isPulling
                ? 'Your mascot is hauling the login terminal right to the center of your screen!'
                : isPointing
                ? 'Mascot is waiting for your email & password to open the campus gates.'
                : 'Your animated companion shields your secret keys and verifies your squad.'}
            </p>
          </div>

          {/* RIGHT: Visme Interactive Form Card (PULLED TO THE MIDDLE OF SCREEN) */}
          <div
            className={`lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl relative transition-all ${
              isPulling
                ? 'translate-x-12 sm:translate-x-28 rotate-3 scale-95 opacity-90'
                : pullStage === 'arriving'
                ? 'translate-x-0 rotate-0 scale-100 duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]'
                : 'translate-x-0 rotate-0 scale-100 duration-300'
            }`}
          >
            {/* Latch Clamp Visual when pulling */}
            {isPulling && (
              <div className="absolute -left-3 top-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-lg shadow-cyan-500/50 animate-bounce">
                <Sparkle className="w-3 h-3 fill-current" /> Hauling in
              </div>
            )}

            {/* Instruction Banner when Mascot finished pulling card to middle */}
            {isPointing && (
              <div className="mb-4 p-3 rounded-2xl bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-cyan-500/20 border border-indigo-400/40 text-indigo-200 text-xs font-bold flex items-center gap-2 animate-pulse shadow-lg shadow-indigo-500/20">
                <span className="text-base">👉</span>
                <span>All set! Please fill in your campus details below to log in!</span>
              </div>
            )}

            {/* Glow Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
                    <Flame className="w-4 h-4 text-white" />
                  </div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                    Log in to GatherActive
                  </h1>
                </div>
                <p className="text-xs text-slate-400">
                  Access your campus passes, squads, and event dashboard.
                </p>
              </div>
            </div>

            {/* Step-by-Step Progress Bar (when step mode enabled) */}
            {isStepMode && (
              <VismeProgressBar
                currentStep={activeStep}
                totalSteps={2}
                stepLabels={['Campus Email', 'Secret Key']}
                onStepClick={(s) => {
                  setActiveStep(s);
                  setFocusField(s === 1 ? 'email' : 'password');
                }}
              />
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              
              {/* STEP 1: EMAIL (Visible if not step mode OR step 1) */}
              {(!isStepMode || activeStep === 1) && (
                <div className="transition-all duration-300">
                  <label htmlFor="email" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                    <span>Campus Email</span>
                    {isPointing && (
                      <span className="text-[11px] text-cyan-400 font-bold animate-pulse">
                        Start Here 👇
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="email"
                      type="email"
                      placeholder="student@college.edu"
                      {...register('email')}
                      onFocus={() => {
                        setFocusField('email');
                        vismeSound.playFocus();
                      }}
                      onBlur={() => setFocusField('none')}
                      onChange={(e) => {
                        register('email').onChange(e);
                        vismeSound.playType(e.target.value.length);
                      }}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border text-white placeholder-slate-500 text-sm focus:outline-none transition-all ${
                        isPointing
                          ? 'border-cyan-400 ring-4 ring-cyan-400/20'
                          : 'border-white/10 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.email.message}
                    </p>
                  )}

                  {isStepMode && (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="w-full mt-4 py-2.5 px-4 rounded-xl gradient-button text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
                    >
                      <span>Continue to Password</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}

              {/* STEP 2: PASSWORD (Visible if not step mode OR step 2) */}
              {(!isStepMode || activeStep === 2) && (
                <div className="transition-all duration-300">
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="password" className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Password
                    </label>
                    <span className="text-[11px] text-indigo-400 font-medium flex items-center gap-1">
                      {showPassword ? '👀 Character Peeking' : '🙈 Mascot Covering Eyes'}
                    </span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      {...register('password')}
                      onFocus={() => {
                        setFocusField('password');
                        vismeSound.playPeek(false);
                      }}
                      onBlur={() => setFocusField('none')}
                      onChange={(e) => {
                        register('password').onChange(e);
                        vismeSound.playType(e.target.value.length);
                      }}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={handleTogglePassword}
                      className="p-1 text-slate-400 hover:text-white absolute right-3 top-1/2 -translate-y-1/2 rounded-md hover:bg-white/5 transition-colors"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4 text-indigo-400" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.password.message}
                    </p>
                  )}

                  {isStepMode && (
                    <div className="flex gap-2 mt-4">
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold flex items-center gap-1 transition-colors border border-white/10"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 py-2.5 px-4 rounded-xl gradient-button text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>{isSubmitting ? 'Verifying...' : 'Launch Session'}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Server Error Alert */}
              {serverError && (
                <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-shake">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* Submit Button for All-in-One Mode */}
              {!isStepMode && (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl gradient-button text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50 transition-all mt-2"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isSubmitting ? 'Verifying with Mascot...' : 'Log in to Campus'}</span>
                </button>
              )}
            </form>

            {/* Demo account quick helper */}
            <div className="mt-6 pt-5 border-t border-white/5">
              <span className="text-[11px] font-semibold text-slate-400 block mb-2">
                ⚡ Quick Test Autofill:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleDemoFill('student@example.com')}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-slate-300 border border-white/5 transition-colors"
                >
                  🎓 Student
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoFill('organizer@example.com')}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-indigo-300 border border-indigo-500/20 transition-colors"
                >
                  🏆 Club Lead
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoFill('admin@example.com')}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-amber-300 border border-amber-500/20 transition-colors"
                >
                  🛡️ Admin
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Switch Link */}
        <p className="text-center text-xs text-slate-400 mt-6">
          Don&apos;t have a student account yet?{' '}
          <Link href="/register" className="font-bold text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
            Create an animated account here
          </Link>
        </p>
      </div>
    </main>
  );
}