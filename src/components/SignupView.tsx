import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Store,
  AlertCircle,
  Truck,
  MailCheck,
  KeyRound,
  User,
  Mail,
  Lock,
} from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  getMultiFactorResolver,
  MultiFactorError,
  MultiFactorInfo,
  MultiFactorResolver,
  sendEmailVerification,
  signInWithPopup,
  signOut,
  TotpMultiFactorGenerator,
  updateProfile,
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
} from '../lib/orderService';
import { AuthUser } from '../types';
import { currencyUnit, useLanguage } from '../i18n/LanguageContext';
import { GoogleLogoIcon, FAST_EASE, WaslaLogo } from './ui/SharedUI';
import { Button } from './ui/Button';

interface SignupViewProps {
  onBackToLanding: () => void;
  onOpenLogin: () => void;
  onAuthSuccess: (user: AuthUser) => void;
  sharedEmail?: string;
  onSharedEmailChange?: (email: string) => void;
  firstFieldRef?: React.RefObject<HTMLInputElement | null>;
  headingRef?: React.RefObject<HTMLHeadingElement | null>;
}

type SignupChallengeState =
  | {
      type: 'email-otp';
      pendingUser: AuthUser;
      challengeToken: string;
      maskedEmail: string;
    }
  | {
      type: 'totp';
      resolver: MultiFactorResolver;
      hint: MultiFactorInfo;
    }
  | null;

function formatFirebaseAuthError(err: unknown, isRTL: boolean): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/email-already-in-use':
      return isRTL
        ? 'يوجد حساب مسجل بهذا البريد بالفعل. يرجى تسجيل الدخول.'
        : 'An account with this email already exists. Please sign in instead.';
    case 'auth/invalid-email':
      return isRTL
        ? 'يرجى إدخال بريد إلكتروني صحيح للمتجر.'
        : 'Please enter a valid merchant email address.';
    case 'auth/weak-password':
      return isRTL
        ? 'كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.'
        : 'Password must be at least 8 characters long.';
    case 'auth/popup-closed-by-user':
      return isRTL
        ? 'تم إغلاق نافذة التسجيل بجوجل قبل إتمام العملية.'
        : 'Google sign-up window was closed before completing authentication.';
    case 'auth/popup-blocked':
      return isRTL
        ? 'حظر المتصفح نافذة جوجل. اسمح بالنوافذ المنبثقة وحاول مرة أخرى.'
        : 'Browser blocked the Google sign-up popup. Please allow popups and try again.';
    case 'auth/unauthorized-domain':
      return isRTL
        ? 'التسجيل بجوجل غير مفعّل لهذا النطاق حالياً. استخدم البريد وكلمة المرور أو المتجر التجريبي.'
        : 'Google sign-up is not authorized on this domain yet. Use email & password or the Demo Store.';
    case 'auth/invalid-verification-code':
      return isRTL
        ? 'رمز التحقق المكون من 6 أرقام غير صحيح.'
        : 'Invalid 6-digit authenticator code. Please try again.';
    default:
      return err instanceof Error
        ? err.message
        : isRTL
        ? 'تعذر إنشاء حساب وصلة. يرجى المحاولة مرة أخرى.'
        : 'Unable to create your Wasla account. Please try again.';
  }
}

export function SignupFormPanel({
  onBackToLanding,
  onOpenLogin,
  onAuthSuccess,
  sharedEmail,
  onSharedEmailChange,
  firstFieldRef,
  headingRef,
}: SignupViewProps) {
  const { dir, isRTL } = useLanguage();
  const [storeName, setStoreName] = useState('');
  const [fullName, setFullName] = useState('');
  const [localEmail, setLocalEmail] = useState('');
  const email = sharedEmail !== undefined ? sharedEmail : localEmail;
  const setEmail = (value: string) => {
    setLocalEmail(value);
    onSharedEmailChange?.(value);
  };
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState<
    'signup' | 'google' | 'verify-code' | 'resend-code' | null
  >(null);
  const [challenge, setChallenge] = useState<SignupChallengeState>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const checks = useMemo(() => {
    const validStore = storeName.trim().length >= 2;
    const validName = fullName.trim().length >= 2;
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    const validLength = password.length >= 8;
    const hasNumberOrSymbol = /[\d!@#$%^&*(),.?":{}|<>_\-]/.test(password);
    return {
      validStore,
      validName,
      validEmail,
      validLength,
      hasNumberOrSymbol,
      canSubmit: validStore && validName && validEmail && validLength,
    };
  }, [storeName, fullName, email, password]);

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!checks.validStore) {
      setErrorMsg(
        isRTL
          ? 'يرجى إدخال اسم المتجر (حرفان على الأقل).'
          : 'Please enter your store name (at least 2 characters).'
      );
      return;
    }
    if (!checks.validName) {
      setErrorMsg(isRTL ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.');
      return;
    }
    if (!checks.validEmail) {
      setErrorMsg(isRTL ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      return;
    }
    if (!checks.validLength) {
      setErrorMsg(
        isRTL
          ? 'كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.'
          : 'Password must be at least 8 characters long.'
      );
      return;
    }
    if (!isFirebaseConfigured) {
      setErrorMsg(
        isRTL ? 'خدمة المصادقة غير مهيأة حالياً.' : 'Authentication service is not configured.'
      );
      return;
    }

    setIsSubmitting('signup');
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password
      );
      await updateProfile(cred.user, { displayName: fullName.trim() });

      let profile = {
        name: fullName.trim(),
        storeName: storeName.trim(),
        phone: '',
        onboardingCompleted: false,
        email2faEnabled: false,
      };

      if (cred.user.emailVerified) {
        profile = await ensureUserProfile({
          uid: cred.user.uid,
          name: profile.name,
          email: cred.user.email || email.trim().toLowerCase(),
          storeName: profile.storeName,
          phone: '',
          onboardingCompleted: false,
          preferCustomStore: true,
        });
      } else {
        await sendEmailVerification(cred.user).catch(() => {
          // Ignore verification email throttling
        });
      }

      const authPayload: AuthUser = {
        uid: cred.user.uid,
        name: profile.name,
        email: cred.user.email || email.trim().toLowerCase(),
        role: 'Merchant Owner',
        storeName: profile.storeName,
        phone: profile.phone,
        needsOnboarding: true,
        hasPassword: true,
        email2faEnabled: profile.email2faEnabled,
        isDemo: false,
        emailVerified: cred.user.emailVerified,
      };

      const otpStatus = await getEmailOtpStatus();
      if (otpStatus.emailDeliveryConfigured) {
        const sent = await sendEmailOtpCode();
        setVerificationCode('');
        setChallenge({
          type: 'email-otp',
          pendingUser: authPayload,
          challengeToken: sent.challengeToken,
          maskedEmail: sent.maskedEmail,
        });
        setInfoMsg(
          isRTL
            ? `أرسلنا رمز تحقق من 6 أرقام إلى ${sent.maskedEmail}.`
            : `We sent a 6-digit verification code to ${sent.maskedEmail}.`
        );
        return;
      }

      onAuthSuccess(authPayload);
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, isRTL));
    } finally {
      setIsSubmitting(null);
    }
  };

  const finishGoogleAuthUser = async (user: NonNullable<typeof auth.currentUser>) => {
    const customStore = storeName.trim();
    const profile = await ensureUserProfile({
      uid: user.uid,
      name: user.displayName || 'Merchant',
      email: user.email || '',
      storeName: customStore || 'Wasla Storefront',
      preferCustomStore: Boolean(customStore),
    });

    const localOnb = getLocalOnboarding(user.uid);
    const isCompleted =
      (profile.onboardingCompleted && profile.phone.trim().length >= 4) ||
      Boolean(localOnb?.onboardingCompleted && localOnb.phone.trim().length >= 4);
    const passwordLinked = hasPasswordProvider(user);

    onAuthSuccess({
      uid: user.uid,
      name: profile.name,
      email: user.email || '',
      role: 'Merchant Owner',
      storeName:
        localOnb?.storeName ||
        (customStore ? customStore : profile.storeName),
      phone: profile.phone || localOnb?.phone || '',
      needsOnboarding: !isCompleted || !passwordLinked,
      hasPassword: passwordLinked,
      email2faEnabled: profile.email2faEnabled,
      avatar: user.photoURL || undefined,
      isDemo: false,
      emailVerified: user.emailVerified,
    });
  };

  const handleGoogleSignup = async () => {
    setErrorMsg('');
    setInfoMsg('');
    if (!isFirebaseConfigured) {
      setErrorMsg('Google authentication is not configured.');
      return;
    }

    setIsSubmitting('google');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await finishGoogleAuthUser(result.user);
    } catch (err) {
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
            setChallenge({ type: 'totp', resolver, hint });
            return;
          }
        } catch (mfaErr) {
          setErrorMsg(formatFirebaseAuthError(mfaErr, isRTL));
          return;
        }
      }
      setErrorMsg(formatFirebaseAuthError(err, isRTL));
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
      if (challenge.type === 'email-otp') {
        await verifyEmailOtpCode(challenge.challengeToken, code);
        if (challenge.pendingUser.uid) {
          sessionStorage.setItem(`wasla_email_otp_ok_${challenge.pendingUser.uid}`, '1');
        }
        onAuthSuccess(challenge.pendingUser);
      } else {
        const assertion = TotpMultiFactorGenerator.assertionForSignIn(
          challenge.hint.uid,
          code
        );
        const cred = await challenge.resolver.resolveSignIn(assertion);
        await finishGoogleAuthUser(cred.user);
      }
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, isRTL));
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
      setErrorMsg(formatFirebaseAuthError(err, isRTL));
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
      className="w-full min-h-full flex flex-col justify-center px-5 py-4 md:py-5 sm:px-8 lg:px-10 bg-white"
    >
      <div className="w-full max-w-[388px] mx-auto my-auto">
        {/* Centered Wasla Brand Mark (desktop, compact mobile header already displays logo) */}
        <div className="hidden md:flex justify-center mb-2.5">
          <button
            type="button"
            onClick={onBackToLanding}
            title={isRTL ? 'العودة للرئيسية' : 'Back to home'}
            aria-label={isRTL ? 'العودة إلى الصفحة الرئيسية' : 'Back to landing page'}
            className="rounded-xl p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63ED] cursor-pointer"
          >
            <WaslaLogo size="sm" showText={false} />
          </button>
        </div>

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
                      ? 'التحقق برمز البريد'
                      : 'Email Code Verification'
                    : isRTL
                    ? 'التحقق بالمصادقة الثنائية'
                    : '2FA Authenticator Check'}
                </span>
              </div>

              <h1
                ref={headingRef}
                tabIndex={-1}
                className={`font-display text-2xl font-bold text-slate-900 ${
                  isRTL ? '' : 'tracking-tight'
                } focus:outline-none`}
              >
                {challenge.type === 'email-otp'
                  ? isRTL
                    ? 'أدخل رمز البريد المكون من 6 أرقام'
                    : 'Enter your 6-digit email code'
                  : isRTL
                  ? 'أدخل رمز تطبيق المصادقة'
                  : 'Enter your 6-digit authenticator code'}
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {challenge.type === 'email-otp'
                  ? isRTL
                    ? `أرسلنا رمز تحقق إلى ${challenge.maskedEmail} لتأكيد بريدك قبل إطلاق المتجر.`
                    : `We emailed a verification code to ${challenge.maskedEmail} to confirm your email.`
                  : isRTL
                  ? `أدخل الرمز المكون من 6 أرقام من ${challenge.hint.displayName || 'تطبيق المصادقة'}.`
                  : `Enter the 6-digit code from ${challenge.hint.displayName || 'your authenticator app'}.`}
              </p>
            </div>

            {infoMsg && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#1552CC] font-medium text-center">
                {infoMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="signup-otp-code"
                className="block text-xs font-medium text-slate-700 mb-1.5 ps-1"
              >
                {isRTL ? 'رمز من 6 أرقام' : '6-Digit Code'}
              </label>
              <input
                id="signup-otp-code"
                type="text"
                dir="ltr"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full px-4 py-3 text-center text-lg font-mono tracking-[0.35em] bg-slate-50/70 focus:bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
              />
            </div>

            {errorMsg && (
              <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting === 'verify-code'}
              disabled={isSubmitting !== null}
              slideArrowOnHover
              trailingIcon={<ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />}
              className="w-full"
            >
              {isSubmitting === 'verify-code'
                ? isRTL
                  ? 'جاري التحقق...'
                  : 'Verifying...'
                : isRTL
                ? 'تحقق ومتابعة'
                : 'Verify & Continue'}
            </Button>

            <div className="flex items-center justify-between pt-1 text-xs px-1">
              {challenge.type === 'email-otp' ? (
                <button
                  type="button"
                  disabled={isSubmitting !== null}
                  onClick={handleResendEmailOtp}
                  className="font-semibold text-[#1D63ED] hover:text-[#1552CC] cursor-pointer disabled:opacity-50 min-h-[44px] inline-flex items-center"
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
                className="font-medium text-slate-600 hover:text-slate-900 cursor-pointer min-h-[44px] inline-flex items-center"
              >
                {isRTL ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="text-center mb-2.5">
              <h1
                ref={headingRef}
                tabIndex={-1}
                className={`font-display text-[22px] sm:text-2xl font-bold text-slate-900 ${
                  isRTL ? 'leading-snug' : 'tracking-tight'
                } focus:outline-none`}
              >
                {isRTL ? (
                  <>
                    <span>أنشئ حساب </span>
                    <span className="text-[#1D63ED]">متجرك</span>
                  </>
                ) : (
                  <>
                    Create an <span className="text-[#1D63ED]">account</span>
                  </>
                )}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                {isRTL
                  ? 'ابدأ مساحة عمل نظيفة لمتجرك في أقل من دقيقة'
                  : 'Launch your clean Wasla workspace in under a minute'}
              </p>
            </div>

            <form onSubmit={handleSignupSubmit} className="space-y-2">
              <div>
                <label
                  htmlFor="signup-store"
                  className="block text-xs font-medium text-slate-700 mb-0.5 ps-1"
                >
                  {isRTL ? 'اسم المتجر' : 'Store Name'}
                </label>
                <div className="relative">
                  <Store className="w-4 h-4 text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={firstFieldRef}
                    id="signup-store"
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder={isRTL ? 'مثال: متجر النيل للقهوة' : 'Nile Roastery & Home'}
                    className="w-full ps-10 pe-4 py-1.5 min-h-[44px] md:min-h-[38px] text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-medium text-slate-700 mb-0.5 ps-1"
                >
                  {isRTL ? 'الاسم الكامل' : 'Full Name'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isRTL ? 'كريم المصري' : 'Karim El-Masry'}
                    className="w-full ps-10 pe-4 py-1.5 min-h-[44px] md:min-h-[38px] text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-medium text-slate-700 mb-0.5 ps-1"
                >
                  {isRTL ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signup-email"
                    type="email"
                    dir="ltr"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="founder@yourstore.eg"
                    className="w-full ps-10 pe-4 py-1.5 min-h-[44px] md:min-h-[38px] text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-medium text-slate-700 mb-0.5 ps-1"
                >
                  {isRTL ? 'كلمة المرور' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isRTL ? '8 أحرف على الأقل' : 'Min 8 characters'}
                    className="w-full ps-10 pe-12 py-1.5 min-h-[44px] md:min-h-[38px] text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      isRTL
                        ? showPassword
                          ? 'إخفاء كلمة المرور'
                          : 'إظهار كلمة المرور'
                        : showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                    className="absolute end-1 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="mt-1 px-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1 ${
                      checks.validStore ? 'text-emerald-800 font-medium' : 'text-slate-500'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {isRTL ? 'المتجر' : 'Store'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      checks.validEmail ? 'text-emerald-800 font-medium' : 'text-slate-500'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {isRTL ? 'البريد' : 'Email'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      checks.validLength ? 'text-emerald-800 font-medium' : 'text-slate-500'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {isRTL ? '8+ أحرف' : '8+ chars'}
                  </span>
                </div>
              </div>

              {errorMsg && (
                <div role="alert" className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="pt-0.5">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={isSubmitting === 'signup'}
                  disabled={isSubmitting !== null}
                  slideArrowOnHover
                  trailingIcon={<ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />}
                  className="w-full"
                >
                  {isSubmitting === 'signup'
                    ? isRTL
                      ? 'جاري الإنشاء...'
                      : 'Creating...'
                    : isRTL
                    ? 'إنشاء الحساب'
                    : 'Create account'}
                </Button>
              </div>

              <div className="relative py-0.5 flex items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 text-[11px] font-medium text-slate-500">
                  {isRTL ? 'أو' : 'or'}
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={isSubmitting === 'google'}
                disabled={isSubmitting !== null}
                onClick={handleGoogleSignup}
                icon={<GoogleLogoIcon className="w-4 h-4 shrink-0" />}
                className="w-full text-xs md:min-h-[38px]"
              >
                {isRTL ? 'التسجيل عبر Google' : 'Sign up with Google'}
              </Button>

              <p className="text-center text-xs text-slate-600">
                {isRTL ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="font-semibold text-[#1D63ED] hover:text-[#1552CC] hover:underline cursor-pointer inline-flex items-center min-h-[44px] sm:min-h-[28px] px-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63ED]"
                >
                  {isRTL ? 'تسجيل الدخول' : 'Login'}
                </button>
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export function SignupView(props: SignupViewProps) {
  const { lang } = useLanguage();
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.32, ease: FAST_EASE }}
      className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC]"
    >
      <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-e border-[#E2E8F0]">
        <SignupFormPanel {...props} />
      </div>

      <div className="lg:col-span-7 relative overflow-hidden bg-gradient-to-br from-[#1D63ED] via-[#1346B5] to-[#0F172A] p-8 sm:p-12 lg:p-16 flex flex-col justify-between min-h-[420px]">
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-medium tracking-wide text-blue-100/95 mb-3">
            Merchant Onboarding
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-[1.15] text-balance">
            Launch your store command center in under a minute.
          </h2>
          <p className="mt-4 text-sm text-blue-100/85 leading-relaxed max-w-md">
            Your new workspace automatically provisions live analytics, social live shop order capture, and a full order timeline.
          </p>
        </div>

        <div className="relative z-10 my-10 max-w-md">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl p-5 shadow-2xl border border-white/60 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-600">New Store Preview</p>
                <p className="font-display text-lg font-bold text-slate-900 mt-0.5 truncate">
                  Your Store Name
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-xs">
              <div>
                <p className="text-slate-600">Currency</p>
                <p className="font-mono font-semibold text-slate-900 mt-0.5">{currencyUnit(lang)}</p>
              </div>
              <div>
                <p className="text-slate-600">Live Shop</p>
                <p className="font-semibold text-emerald-800 mt-0.5">Included</p>
              </div>
              <div>
                <p className="text-slate-600">Cloud Sync</p>
                <p className="font-semibold text-[#1552CC] mt-0.5">Active</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 text-xs text-blue-100/90 border-t border-white/15 pt-5">
          <span>Cairo · Alexandria · Giza · Mansoura</span>
          <span className="font-mono">Currency: {currencyUnit(lang)}</span>
        </div>
      </div>
    </motion.div>
  );
}
