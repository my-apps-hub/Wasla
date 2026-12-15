import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  TrendingUp,
  Truck,
  CheckCircle2,
  AlertCircle,
  MailCheck,
  KeyRound,
  Store,
  Mail,
  Lock,
} from 'lucide-react';
import {
  getMultiFactorResolver,
  MultiFactorError,
  MultiFactorInfo,
  MultiFactorResolver,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  TotpMultiFactorGenerator,
  User,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import {
  getEmailOtpStatus,
  hasPasswordProvider,
  sendEmailOtpCode,
  verifyEmailOtpCode,
} from '../lib/authSecurity';
import {
  ensureUserProfile,
  getLocalOnboarding,
  UserProfileResult,
} from '../lib/orderService';
import { AuthUser } from '../types';
import { DEMO_STORE_USER } from '../data/demoData';
import { useLanguage } from '../i18n/LanguageContext';
import { GoogleLogoIcon, FAST_EASE, BidiText, formatEGP } from './ui/SharedUI';

interface LoginScreenProps {
  onBackToLanding: () => void;
  onOpenSignup: () => void;
  onLoginSuccess: (user: AuthUser) => void;
}

type LoginChallengeState =
  | {
      type: 'totp';
      resolver: MultiFactorResolver;
      hint: MultiFactorInfo;
    }
  | {
      type: 'email-otp';
      authPayload: AuthUser;
      challengeToken: string;
      maskedEmail: string;
    }
  | null;

function formatSignInError(err: unknown, isRTL: boolean): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return isRTL
        ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة. حاول مرة أخرى أو استخدم المتجر التجريبي.'
        : 'Invalid email or password. Try again, sign up for a new account, or use Demo Store.';
    case 'auth/invalid-email':
      return isRTL ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return isRTL
        ? 'محاولات كثيرة متتالية. يرجى الانتظار قليلاً والمحاولة مجدداً.'
        : 'Too many failed attempts. Please wait a moment or try Demo Store.';
    case 'auth/popup-closed-by-user':
      return isRTL
        ? 'تم إغلاق نافذة تسجيل الدخول بجوجل قبل إتمام العملية.'
        : 'Google sign-in popup was closed before finishing.';
    case 'auth/popup-blocked':
      return isRTL
        ? 'حظر المتصفح نافذة جوجل. اسمح بالنوافذ المنبثقة أو سجل بالبريد الإلكتروني.'
        : 'Browser blocked the Google sign-in popup. Allow popups or use email login.';
    case 'auth/unauthorized-domain':
      return isRTL
        ? 'تسجيل الدخول بجوجل غير مفعّل لهذا النطاق حالياً. استخدم البريد وكلمة المرور أو المتجر التجريبي.'
        : 'Google sign-in is not authorized on this domain yet. Use email & password or Demo Store.';
    case 'auth/invalid-verification-code':
      return isRTL
        ? 'رمز التحقق المكون من 6 أرقام غير صحيح.'
        : 'Invalid 6-digit verification code. Please check your authenticator app and try again.';
    default:
      return err instanceof Error
        ? err.message
        : isRTL
        ? 'تعذر تسجيل الدخول. يرجى التحقق من البيانات.'
        : 'Unable to sign in. Please check your credentials.';
  }
}

export function LoginFormPanel({
  onBackToLanding,
  onOpenSignup,
  onLoginSuccess,
}: LoginScreenProps) {
  const { lang, dir, isRTL } = useLanguage();
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccessMsg, setResetSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState<
    'login' | 'demo' | 'google' | 'verify-code' | 'resend-code' | 'reset-password' | null
  >(null);
  const [challenge, setChallenge] = useState<LoginChallengeState>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const enterDemoStore = () => {
    setErrorMsg('');
    setIsSubmitting('demo');
    setTimeout(() => {
      setIsSubmitting(null);
      onLoginSuccess(DEMO_STORE_USER);
    }, 280);
  };

  const completeVerifiedSignIn = async (user: User, fallbackEmail?: string) => {
    let profile: UserProfileResult = {
      name: user.displayName || fallbackEmail?.split('@')[0] || 'Merchant',
      storeName: 'Wasla Storefront',
      phone: '',
      onboardingCompleted: false,
      email2faEnabled: false,
    };

    if (user.emailVerified) {
      profile = await ensureUserProfile({
        uid: user.uid,
        name: profile.name,
        email: user.email || fallbackEmail || '',
        storeName: profile.storeName,
      });
    }

    const localOnb = getLocalOnboarding(user.uid);
    const isCompleted =
      (profile.onboardingCompleted && profile.phone.trim().length >= 4) ||
      Boolean(localOnb?.onboardingCompleted && localOnb.phone.trim().length >= 4);
    const passwordLinked = hasPasswordProvider(user);

    const authPayload: AuthUser = {
      uid: user.uid,
      name: profile.name,
      email: user.email || fallbackEmail || '',
      role: 'Merchant Owner',
      storeName: localOnb?.storeName || profile.storeName,
      phone: profile.phone || localOnb?.phone || '',
      needsOnboarding: !isCompleted || !passwordLinked,
      hasPassword: passwordLinked,
      email2faEnabled: profile.email2faEnabled,
      avatar: user.photoURL || undefined,
      isDemo: false,
      emailVerified: user.emailVerified,
    };

    if (profile.email2faEnabled) {
      const otpStatus = await getEmailOtpStatus();
      if (!otpStatus.emailDeliveryConfigured) {
        await signOut(auth).catch(() => {});
        throw new Error(
          isRTL
            ? 'التحقق الثنائي عبر البريد مفعل، لكن خدمة إرسال البريد غير متوفرة حالياً.'
            : 'Email 2FA is enabled on this account, but server email delivery is unavailable right now.'
        );
      }
      const sent = await sendEmailOtpCode();
      setVerificationCode('');
      setChallenge({
        type: 'email-otp',
        authPayload,
        challengeToken: sent.challengeToken,
        maskedEmail: sent.maskedEmail,
      });
      setInfoMsg(
        isRTL
          ? `تم إرسال رمز تحقق من 6 أرقام إلى ${sent.maskedEmail}.`
          : `A 6-digit verification code was sent to ${sent.maskedEmail}.`
      );
      return;
    }

    onLoginSuccess(authPayload);
  };

  const handleAuthException = (err: unknown): boolean => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code === 'auth/multi-factor-auth-required') {
      try {
        const resolver = getMultiFactorResolver(auth, err as MultiFactorError);
        const hint =
          resolver.hints.find(
            (h) => h.factorId === TotpMultiFactorGenerator.FACTOR_ID
          ) || resolver.hints[0];
        if (hint) {
          setVerificationCode('');
          setInfoMsg('');
          setChallenge({ type: 'totp', resolver, hint });
          return true;
        }
      } catch (mfaErr) {
        setErrorMsg(formatSignInError(mfaErr, isRTL));
        return true;
      }
    }
    setErrorMsg(formatSignInError(err, isRTL));
    return false;
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setInfoMsg('');
    if (!isFirebaseConfigured) {
      setErrorMsg(
        isRTL
          ? 'تسجيل الدخول بجوجل غير مفعّل.'
          : 'Google authentication is not configured.'
      );
      return;
    }

    setIsSubmitting('google');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await completeVerifiedSignIn(result.user);
    } catch (err) {
      handleAuthException(err);
    } finally {
      setIsSubmitting(null);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const cleanEmail = loginEmail.trim().toLowerCase();
    if (!cleanEmail || !loginPassword) {
      setErrorMsg(
        isRTL
          ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور.'
          : 'Please enter your email and password.'
      );
      return;
    }

    if (cleanEmail === DEMO_STORE_USER.email) {
      enterDemoStore();
      return;
    }

    if (!isFirebaseConfigured) {
      setErrorMsg(
        isRTL
          ? 'مصادقة الحساب غير متوفرة حالياً. يمكنك تجربة المتجر التجريبي.'
          : 'Account authentication is unavailable. Try Demo Store.'
      );
      return;
    }

    setIsSubmitting('login');
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, loginPassword);
      await completeVerifiedSignIn(cred.user, cleanEmail);
    } catch (err) {
      handleAuthException(err);
    } finally {
      setIsSubmitting(null);
    }
  };

  const handlePasswordResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setResetSuccessMsg('');

    const cleanEmail = resetEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg(
        isRTL ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.'
      );
      return;
    }

    if (cleanEmail === DEMO_STORE_USER.email) {
      setErrorMsg(
        isRTL
          ? 'الحساب التجريبي لا يدعم إعادة تعيين كلمة المرور. يمكنك الدخول بنقرة واحدة.'
          : 'The sample Demo Store account does not support password reset. Use Demo Store login directly.'
      );
      return;
    }

    if (!isFirebaseConfigured) {
      setErrorMsg(
        isRTL
          ? 'خدمة إعادة تعيين كلمة المرور غير متاحة لأن إعدادات Firebase غير مكتملة.'
          : 'Password reset email cannot be sent because Firebase Authentication is not configured.'
      );
      return;
    }

    setIsSubmitting('reset-password');
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setResetSuccessMsg(
        isRTL
          ? `تم إرسال رابط إعادة تعيين كلمة المرور إلى ${cleanEmail} إذا كان مسجلاً لدينا.`
          : `Password reset instructions sent to ${cleanEmail} if an account exists.`
      );
    } catch (err) {
      setErrorMsg(formatSignInError(err, isRTL));
    } finally {
      setIsSubmitting(null);
    }
  };

  const handleVerifyChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge) return;
    setErrorMsg('');

    const code = verificationCode.trim();
    if (!/^\d{6}$/.test(code)) {
      setErrorMsg(
        isRTL
          ? 'يرجى إدخال الرمز المكون من 6 أرقام.'
          : 'Please enter the 6-digit verification code.'
      );
      return;
    }

    setIsSubmitting('verify-code');
    try {
      if (challenge.type === 'totp') {
        const assertion = TotpMultiFactorGenerator.assertionForSignIn(
          challenge.hint.uid,
          code
        );
        const cred = await challenge.resolver.resolveSignIn(assertion);
        setChallenge(null);
        await completeVerifiedSignIn(cred.user);
      } else {
        await verifyEmailOtpCode(challenge.challengeToken, code);
        if (challenge.authPayload.uid) {
          sessionStorage.setItem(
            `wasla_email_otp_ok_${challenge.authPayload.uid}`,
            '1'
          );
        }
        const payload = challenge.authPayload;
        setChallenge(null);
        onLoginSuccess(payload);
      }
    } catch (err) {
      setErrorMsg(formatSignInError(err, isRTL));
    } finally {
      setIsSubmitting(null);
    }
  };

  const handleResendEmailOtp = async () => {
    if (challenge?.type !== 'email-otp') return;
    setErrorMsg('');
    setInfoMsg('');
    setIsSubmitting('resend-code');
    try {
      const sent = await sendEmailOtpCode();
      setChallenge({
        ...challenge,
        challengeToken: sent.challengeToken,
        maskedEmail: sent.maskedEmail,
      });
      setInfoMsg(
        isRTL
          ? `تم إرسال رمز جديد إلى ${sent.maskedEmail}.`
          : `A new 6-digit code was sent to ${sent.maskedEmail}.`
      );
    } catch (err) {
      setErrorMsg(formatSignInError(err, isRTL));
    } finally {
      setIsSubmitting(null);
    }
  };

  const handleCancelChallenge = async () => {
    setChallenge(null);
    setVerificationCode('');
    setErrorMsg('');
    setInfoMsg('');
    await signOut(auth).catch(() => {});
  };

  return (
    <div
      dir={dir}
      className="w-full min-h-full flex flex-col justify-center px-5 py-6 sm:px-7 lg:px-10 bg-white"
    >
      <div className="w-full max-w-[390px] mx-auto my-auto">
        {/* Centered Wasla Brand Mark */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: FAST_EASE }}
          className="flex justify-center mb-4"
        >
          <button
            type="button"
            onClick={onBackToLanding}
            title={isRTL ? 'العودة للرئيسية' : 'Back to home'}
            className="w-10 h-10 rounded-2xl bg-[#1D63ED] text-white flex items-center justify-center shadow-md shadow-[#1D63ED]/25 hover:bg-[#1552CC] transition-colors cursor-pointer"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M4.5 6.5L8.75 17.5L12 9.5L15.25 17.5L19.5 6.5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="19.5" cy="6.5" r="1.5" fill="currentColor" />
            </svg>
          </button>
        </motion.div>

        {challenge ? (
          <form onSubmit={handleVerifyChallenge} className="space-y-4">
            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#1552CC] border border-blue-200/70 text-xs font-semibold mb-3">
                {challenge.type === 'email-otp' ? (
                  <MailCheck className="w-3.5 h-3.5" />
                ) : (
                  <KeyRound className="w-3.5 h-3.5" />
                )}
                <span>
                  {challenge.type === 'email-otp'
                    ? isRTL
                      ? 'التحقق برمز البريد (2FA)'
                      : 'Email Verification (2FA)'
                    : isRTL
                    ? 'تطبيق المصادقة (2FA)'
                    : 'Authenticator App (2FA)'}
                </span>
              </div>

              <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                {challenge.type === 'email-otp'
                  ? isRTL
                    ? 'تحقق من رمز البريد الإلكتروني'
                    : 'Verify your email code'
                  : isRTL
                  ? 'التحقق بخطوتين'
                  : 'Two-factor check'}
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {challenge.type === 'email-otp'
                  ? isRTL
                    ? `أدخل الرمز المكون من 6 أرقام المرسل إلى ${challenge.maskedEmail}.`
                    : `Enter the 6-digit code sent to ${challenge.maskedEmail}.`
                  : isRTL
                  ? `افتح ${challenge.hint.displayName || 'تطبيق المصادقة'} وأدخل الرمز الحالي.`
                  : `Enter the 6-digit code from ${challenge.hint.displayName || 'your authenticator app'}.`}
              </p>
            </div>

            {infoMsg && (
              <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-[#1552CC] font-medium text-center">
                {infoMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="login-2fa-code"
                className="block text-xs font-medium text-slate-700 mb-1.5 ps-2"
              >
                {isRTL ? 'رمز الأمان (6 أرقام)' : '6-Digit Security Code'}
              </label>
              <input
                id="login-2fa-code"
                type="text"
                dir="ltr"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={verificationCode}
                onChange={(e) =>
                  setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="000000"
                className="w-full px-5 py-3 text-center text-lg font-mono tracking-[0.35em] bg-slate-50/70 focus:bg-white border border-slate-200 rounded-full text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting !== null}
              className="w-full py-3 px-5 rounded-full bg-[#1D63ED] hover:bg-[#1552CC] text-white font-semibold text-sm shadow-md shadow-[#1D63ED]/25 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-75"
            >
              {isSubmitting === 'verify-code' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isRTL ? 'جاري التحقق...' : 'Verifying code...'}</span>
                </>
              ) : (
                <>
                  <span>{isRTL ? 'تحقق وسجّل الدخول' : 'Verify & Sign In'}</span>
                  <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                </>
              )}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs px-1">
              {challenge.type === 'email-otp' ? (
                <button
                  type="button"
                  disabled={isSubmitting !== null}
                  onClick={handleResendEmailOtp}
                  className="font-semibold text-[#1D63ED] hover:text-[#1552CC] cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting === 'resend-code'
                    ? isRTL
                      ? 'جاري الإرسال...'
                      : 'Sending...'
                    : isRTL
                    ? 'إعادة إرسال الرمز'
                    : 'Resend 6-digit code'}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={handleCancelChallenge}
                className="font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                {isRTL ? 'إلغاء والعودة' : 'Cancel & go back'}
              </button>
            </div>
          </form>
        ) : forgotPasswordMode ? (
          <form onSubmit={handlePasswordResetSubmit} className="space-y-4">
            <div className="text-center">
              <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                {isRTL ? 'إعادة تعيين كلمة المرور' : 'Reset your password'}
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {isRTL
                  ? 'أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة التعيين.'
                  : 'Enter your email and we will send password reset instructions via Firebase Authentication.'}
              </p>
            </div>

            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs font-medium text-slate-700 mb-1.5 ps-2"
              >
                {isRTL ? 'البريد الإلكتروني' : 'Email'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-600 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reset-email"
                  type="email"
                  dir="ltr"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="merchant@yourstore.eg"
                  className="w-full ps-11 pe-4 py-2.5 text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-full text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {resetSuccessMsg && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{resetSuccessMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting !== null}
              className="w-full py-3 px-5 rounded-full bg-[#1D63ED] hover:bg-[#1552CC] text-white font-semibold text-sm shadow-md shadow-[#1D63ED]/25 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-75"
            >
              {isSubmitting === 'reset-password' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isRTL ? 'جاري الإرسال...' : 'Sending reset link...'}</span>
                </>
              ) : (
                <>
                  <span>{isRTL ? 'إرسال رابط إعادة التعيين' : 'Send reset link'}</span>
                  <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                </>
              )}
            </button>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setForgotPasswordMode(false);
                  setErrorMsg('');
                  setResetSuccessMsg('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1D63ED] cursor-pointer"
              >
                <ArrowLeft className={`w-3.5 h-3.5 ${isRTL ? 'rotate-180' : ''}`} />
                <span>{isRTL ? 'العودة لتسجيل الدخول' : 'Back to sign in'}</span>
              </button>
            </div>
          </form>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: FAST_EASE }}
              className="text-center mb-5"
            >
              <h1 className="font-display text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight leading-snug">
                {isRTL ? (
                  <>
                    أهلاً بك،{' '}
                    <span className="block sm:inline">
                      مرحباً في <span className="text-[#1D63ED]">وصلة</span>
                    </span>
                  </>
                ) : (
                  <>
                    Hello there,
                    <span className="block">
                      Welcome to <span className="text-[#1D63ED]">Wasla</span>
                    </span>
                  </>
                )}
              </h1>
            </motion.div>

            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.05, ease: FAST_EASE }}
              >
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-slate-700 mb-1.5 ps-2"
                >
                  {isRTL ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-600 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    dir="ltr"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="merchant@yourstore.eg"
                    className="w-full ps-11 pe-4 py-2.5 text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-full text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1, ease: FAST_EASE }}
              >
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-slate-700 mb-1.5 ps-2"
                >
                  {isRTL ? 'كلمة المرور' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-600 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder={isRTL ? 'أدخل كلمة المرور' : 'Enter your password'}
                    className="w-full ps-11 pe-11 py-2.5 text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-full text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    className="absolute end-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </motion.div>

              <div className="flex items-center justify-between px-1 pt-0.5 text-xs">
                <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-[#1D63ED] focus:ring-[#1D63ED]"
                  />
                  <span>{isRTL ? 'تذكرني' : 'Remember me'}</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setResetSuccessMsg('');
                    setResetEmail(loginEmail);
                    setForgotPasswordMode(true);
                  }}
                  className="font-medium text-[#1D63ED] hover:text-[#1552CC] hover:underline transition-colors cursor-pointer"
                >
                  {isRTL ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.15, ease: FAST_EASE }}
                className="pt-1"
              >
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                  disabled={isSubmitting !== null}
                  className="w-full py-3 px-5 rounded-full bg-[#1D63ED] hover:bg-[#1552CC] text-white font-semibold text-sm shadow-md shadow-[#1D63ED]/25 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-75"
                >
                  {isSubmitting === 'login' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{isRTL ? 'جاري تسجيل الدخول...' : 'Signing in...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{isRTL ? 'تسجيل الدخول' : 'Sign In'}</span>
                      <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                    </>
                  )}
                </motion.button>
              </motion.div>

              <div className="relative py-1.5 flex items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 text-[11px] font-medium text-slate-600">
                  {isRTL ? 'أو' : 'or'}
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              {/* Compact Quick Access Pills: Google & Demo Store */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isSubmitting !== null}
                  onClick={handleGoogleSignIn}
                  className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer disabled:opacity-70"
                >
                  {isSubmitting === 'google' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#1D63ED]" />
                  ) : (
                    <GoogleLogoIcon className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate">{isRTL ? 'حساب Google' : 'Google'}</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isSubmitting !== null}
                  onClick={enterDemoStore}
                  title={`${DEMO_STORE_USER.email} (${isRTL ? 'بيانات نموذجية' : 'Sample Data'})`}
                  className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-full bg-blue-50/90 hover:bg-blue-100/80 border border-[#1D63ED]/25 text-xs font-semibold text-[#1552CC] transition-colors cursor-pointer disabled:opacity-70"
                >
                  {isSubmitting === 'demo' ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Store className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate">
                    {isRTL ? 'المتجر التجريبي' : 'Demo Store'}
                  </span>
                </motion.button>
              </div>

              {/* Strictly single Sign Up link on the login screen */}
              <p className="text-center text-xs text-slate-600 pt-2">
                {isRTL ? 'ليس لديك حساب؟ ' : "Don't have an account? "}
                <button
                  type="button"
                  onClick={onOpenSignup}
                  className="font-semibold text-[#1D63ED] hover:text-[#1552CC] hover:underline cursor-pointer"
                >
                  {isRTL ? 'أنشئ حساباً' : 'Sign up'}
                </button>
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export function LoginScreen(props: LoginScreenProps) {
  const { lang, isRTL } = useLanguage();
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.32, ease: FAST_EASE }}
      className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC]"
    >
      <div className="lg:col-span-5 xl:col-span-5 border-b lg:border-b-0 lg:border-e border-[#E2E8F0]">
        <LoginFormPanel {...props} />
      </div>
      <div className="lg:col-span-7 xl:col-span-7 relative overflow-hidden bg-gradient-to-br from-[#1D63ED] via-[#1346B5] to-[#0F172A] p-8 sm:p-12 lg:p-16 flex flex-col justify-between min-h-[480px]">
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-medium tracking-wide text-blue-100/90 mb-3">
            Order &amp; Fulfillment Command Center
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-[1.15] text-balance">
            Every order, live shop drop, and EGP settlement in one view.
          </h2>
        </div>
        <div className="relative z-10 my-10 flex flex-col items-center justify-center">
          <div className="w-full max-w-sm bg-white/95 backdrop-blur-md rounded-2xl p-5 shadow-2xl border border-white/60">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-600">Store Order Overview</p>
                <p className="font-display text-2xl font-bold text-slate-900 mt-0.5 tabular-nums">
                  {isRTL ? 'المتجر التجريبي' : 'Demo Store'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200/70">
                <TrendingUp className="w-3.5 h-3.5" />
                Live
              </span>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span>Cloud Firestore &amp; Demo Ready</span>
              <span className="font-mono font-medium text-slate-700">{formatEGP(440, lang)}</span>
            </div>
          </div>
          <div className="mt-4 bg-white rounded-xl px-4 py-3 shadow-xl border border-white/80 flex items-center gap-3">
            <Truck className="w-4 h-4 text-indigo-700" />
            <BidiText className="font-mono text-xs font-semibold text-slate-900">#WSL-4082</BidiText>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
        </div>
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 text-xs text-blue-100/90 border-t border-white/15 pt-5">
          <span>Cairo · Alexandria · Giza · Mansoura</span>
          <span className="font-mono">Currency: {lang === 'ar' ? 'ج.م' : 'EGP'}</span>
        </div>
      </div>
    </motion.div>
  );
}
