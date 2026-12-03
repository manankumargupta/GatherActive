'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  UserPlus, 
  User, 
  Mail, 
  Lock, 
  Sparkles, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  ArrowRight,
  ChevronLeft,
  SlidersHorizontal,
  ShieldCheck
} from 'lucide-react';
import { registerSchema, RegisterFormValues } from '@/lib/schemas/auth';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/hooks/useAuth';
import VismeCharacter, { MascotType } from '@/components/visme-form/VismeCharacter';
import VismeMascotSelector from '@/components/visme-form/VismeMascotSelector';
import VismeConfetti from '@/components/visme-form/Confetti';
import VismeProgressBar from '@/components/visme-form/VismeProgressBar';
import { vismeSound } from '@/components/visme-form/SoundFx';
import ResponsiveCharacterAuthForm from '@/components/character-form/ResponsiveCharacterAuthForm';

export default function RegisterPage() {
  const router = useRouter();
  const { checkAuth } = useAuth();
  const [viewMode, setViewMode] = useState<'character' | 'mascot'>('character');
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedMascot, setSelectedMascot] = useState<MascotType>('puff');
  const [focusField, setFocusField] = useState<'none' | 'name' | 'email' | 'password' | 'role' | 'submit'>('none');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isStepMode, setIsStepMode] = useState(true);
  const [activeStep, setActiveStep] = useState(1); // 1 = Name, 2 = Email, 3 = Password

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const nameVal = watch('name') || '';
  const emailVal = watch('email') || '';
  const passwordVal = watch('password') || '';

  // Calculate password strength
  let passwordStrength = 0;
  if (passwordVal.length >= 8) passwordStrength += 1;
  if (/[0-9]/.test(passwordVal)) passwordStrength += 1;
  if (/[^A-Za-z0-9]/.test(passwordVal) || /[A-Z]/.test(passwordVal)) passwordStrength += 1;

  const handleTogglePassword = () => {
    const nextState = !showPassword;
    setShowPassword(nextState);
    vismeSound.playPeek(nextState);
  };

  const handleNextStep = async () => {
    let isValid = false;
    if (activeStep === 1) {
      isValid = await trigger('name');
      if (isValid) {
        setActiveStep(2);
        setFocusField('email');
        vismeSound.playFocus();
      }
    } else if (activeStep === 2) {
      isValid = await trigger('email');
      if (isValid) {
        setActiveStep(3);
        setFocusField('password');
        vismeSound.playPeek(false);
      }
    }

    if (!isValid) {
      vismeSound.playError();
    }
  };

  const handlePrevStep = () => {
    if (activeStep === 3) {
      setActiveStep(2);
      setFocusField('email');
      vismeSound.playFocus();
    } else if (activeStep === 2) {
      setActiveStep(1);
      setFocusField('name');
      vismeSound.playFocus();
    }
  };

  async function onSubmit(data: RegisterFormValues) {
    setServerError(null);
    setFocusField('submit');
    try {
      await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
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
      setServerError(err instanceof Error ? err.message : 'Registration failed');
    }
  }

  // Active input length for mascot tracking
  let currentLength = 0;
  if (focusField === 'name') currentLength = nameVal.length;
  else if (focusField === 'email') currentLength = emailVal.length;
  else if (focusField === 'password') currentLength = passwordVal.length;

  if (viewMode === 'character') {
    return (
      <ResponsiveCharacterAuthForm
        mode="register"
        onSwitchToVismeMode={() => setViewMode('mascot')}
      />
    );
  }

  return (
    <main className="min-h-[88vh] flex items-center justify-center px-4 sm:px-6 py-8 relative">
      <VismeConfetti trigger={isSuccess} />

      <div className="w-full max-w-4xl">
        {/* Top Controls Bar: Mascot Picker & Mode Toggle */}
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

            <button
              type="button"
              onClick={() => setIsStepMode(!isStepMode)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-purple-400" />
              <span>{isStepMode ? 'Switch to Compact View' : 'Visme Conversational Flow'}</span>
            </button>
          </div>
        </div>

        {/* Visme Interactive Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* LEFT: Visme Animated Mascot Stage */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center text-center p-6 rounded-3xl glass-card border border-white/10 relative overflow-hidden">
            {/* Background Cyber Ambient Rings */}
            <div className="absolute -top-12 -left-12 w-48 h-48 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-pink-600/15 rounded-full blur-3xl pointer-events-none" />

            <div className="mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-purple-500/15 text-purple-300 border border-purple-500/25">
                <Sparkles className="w-3 h-3" /> Visme Form Companion
              </span>
            </div>

            {/* The Animated Reactive Mascot */}
            <VismeCharacter
              mascot={selectedMascot}
              focusField={focusField}
              isPasswordRevealed={showPassword}
              inputLength={currentLength}
              isSubmitting={isSubmitting}
              isSuccess={isSuccess}
              hasError={Boolean(serverError || errors.name || errors.email || errors.password)}
              className="my-3"
            />

            <h2 className="text-xl font-black text-white mt-2 tracking-tight">
              {isSuccess ? 'Account Minted!' : 'Build Your Campus Pass'}
            </h2>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              Join clubs, assemble your squad, and scan in at campus events.
            </p>
          </div>

          {/* RIGHT: Visme Interactive Form Card */}
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl relative">
            {/* Glow Header */}
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-600/30">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  Create Student Account
                </h1>
              </div>
              <p className="text-xs text-slate-400">
                Step into GatherActive and unlock real-time campus event passes.
              </p>
            </div>

            {/* Visme Step-by-Step Progress Bar */}
            {isStepMode && (
              <VismeProgressBar
                currentStep={activeStep}
                totalSteps={3}
                stepLabels={['Your Name', 'Campus Email', 'Security Key']}
                onStepClick={(s) => {
                  if (s < activeStep) {
                    setActiveStep(s);
                    setFocusField(s === 1 ? 'name' : s === 2 ? 'email' : 'password');
                  }
                }}
              />
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              
              {/* STEP 1: FULL NAME */}
              {(!isStepMode || activeStep === 1) && (
                <div className="transition-all duration-300">
                  <label htmlFor="name" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Full Name / Handle
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="name"
                      type="text"
                      placeholder="e.g. Alex Rivera"
                      {...register('name')}
                      onFocus={() => {
                        setFocusField('name');
                        vismeSound.playFocus();
                      }}
                      onBlur={() => setFocusField('none')}
                      onChange={(e) => {
                        register('name').onChange(e);
                        vismeSound.playType(e.target.value.length);
                      }}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    />
                  </div>
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.name.message}
                    </p>
                  )}

                  {isStepMode && (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="w-full mt-4 py-2.5 px-4 rounded-xl gradient-button text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2"
                    >
                      <span>Continue to Campus Email</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}

              {/* STEP 2: EMAIL */}
              {(!isStepMode || activeStep === 2) && (
                <div className="transition-all duration-300">
                  <label htmlFor="email" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    College Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="email"
                      type="email"
                      placeholder="alex@campus.edu"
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
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.email.message}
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
                        type="button"
                        onClick={handleNextStep}
                        className="flex-1 py-2.5 px-4 rounded-xl gradient-button text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2"
                      >
                        <span>Continue to Security</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: PASSWORD */}
              {(!isStepMode || activeStep === 3) && (
                <div className="transition-all duration-300">
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="password" className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Master Password
                    </label>
                    <span className="text-[11px] text-purple-400 font-medium flex items-center gap-1">
                      {showPassword ? '👀 Mascot is Peeking!' : '🙈 Mascot Covered Eyes'}
                    </span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Min. 8 characters"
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
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={handleTogglePassword}
                      className="p-1 text-slate-400 hover:text-white absolute right-3 top-1/2 -translate-y-1/2 rounded-md hover:bg-white/5 transition-colors"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4 text-purple-400" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Strength Bar */}
                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-purple-400" /> Security Rating:
                      </span>
                      <span className={`font-semibold ${
                        passwordStrength === 3 ? 'text-emerald-400' : passwordStrength === 2 ? 'text-amber-400' : 'text-slate-500'
                      }`}>
                        {passwordStrength === 3 ? 'Shielded & Strong 💪' : passwordStrength === 2 ? 'Moderate' : 'Min. 8 chars needed'}
                      </span>
                    </div>
                    {/* Visual 3-segment bar */}
                    <div className="grid grid-cols-3 gap-1.5 h-1.5">
                      <div className={`rounded-full transition-all duration-300 ${passwordVal.length >= 8 ? 'bg-amber-400' : 'bg-slate-800'}`} />
                      <div className={`rounded-full transition-all duration-300 ${passwordStrength >= 2 ? 'bg-indigo-400' : 'bg-slate-800'}`} />
                      <div className={`rounded-full transition-all duration-300 ${passwordStrength >= 3 ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-slate-800'}`} />
                    </div>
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
                        className="flex-1 py-2.5 px-4 rounded-xl gradient-button text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>{isSubmitting ? 'Minting Pass...' : 'Complete & Launch Pass'}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Server Error Alert */}
              {serverError && (
                <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* Submit Button for All-in-One Mode */}
              {!isStepMode && (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl gradient-button text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 disabled:opacity-50 transition-all mt-4"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{isSubmitting ? 'Creating Student Pass...' : 'Create Account'}</span>
                </button>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Switch Link */}
        <p className="text-center text-xs text-slate-400 mt-6">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
            Log in with your mascot here
          </Link>
        </p>
      </div>
    </main>
  );
}