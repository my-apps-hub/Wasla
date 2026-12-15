import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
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
import { GoogleLogoIcon, FAST_EASE } from './ui/SharedUI';

interface SignupViewProps {
  onBackToLanding: () => void;
  onOpenLogin: () => void;
  onAuthSuccess: (user: AuthUser) => void;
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
}: SignupViewProps) {
  const { dir, isRTL } = useLanguage();
  const [storeName, setStoreName] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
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
      setErrorMsg('Please enter your store name (at least 2 characters).');
      return;
    }
    if (!checks.validName) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!checks.validEmail) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!checks.validLength) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (!isFirebaseConfigured) {
      setErrorMsg('Authentication service is not configured.');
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
        setInfoMsg(`We sent a 6-digit verification code to ${sent.maskedEmail}.`);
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
      setErrorMsg('Please enter the 6-digit verification code.');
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
      className="w-full min-h-full flex flex-col justify-center px-5 py-6 sm:px-7 lg:px-10 bg-white"
    >
      <div className="w-full max-w-[390px] mx-auto my-auto">
        {/* Centered Wasla Brand Mark */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: FAST_EASE }}
          className="flex justify-center mb-3.5"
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
                      ? 'التحقق برمز البريد'
                      : 'Email Code Verification'
                    : isRTL
                    ? 'التحقق بالمصادقة الثنائية'
                    : '2FA Authenticator Check'}
                </span>
              </div>

              <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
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
              <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-[#1552CC] font-medium text-center">
                {infoMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="signup-otp-code"
                className="block text-xs font-medium text-slate-700 mb-1.5 ps-2"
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
                  <span>{isRTL ? 'جاري التحقق...' : 'Verifying...'}</span>
                </>
              ) : (
                <>
                  <span>{isRTL ? 'تحقق ومتابعة' : 'Verify & Continue'}</span>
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
                {isRTL ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="text-center mb-4">
              <h1 className="font-display text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
                {isRTL ? (
                  <>
                    أنشئ حساب <span className="text-[#1D63ED]">متجرك</span>
                  </>
                ) : (
                  <>
                    Create an <span className="text-[#1D63ED]">account</span>
                  </>
                )}
              </h1>
            </div>

            <form onSubmit={handleSignupSubmit} className="space-y-2.5">
              <div>
                <label
                  htmlFor="signup-store"
                  className="block text-xs font-medium text-slate-700 mb-1 ps-2"
                >
                  {isRTL ? 'اسم المتجر' : 'Store Name'}
                </label>
                <div className="relative">
                  <Store className="w-4 h-4 text-slate-600 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signup-store"
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder={isRTL ? 'مثال: متجر النيل للقهوة' : 'Nile Roastery & Home'}
                    className="w-full ps-11 pe-4 py-2 text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-full text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-medium text-slate-700 mb-1 ps-2"
                >
                  {isRTL ? 'الاسم الكامل' : 'Full Name'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-600 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isRTL ? 'كريم المصري' : 'Karim El-Masry'}
                    className="w-full ps-11 pe-4 py-2 text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-full text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-medium text-slate-700 mb-1 ps-2"
                >
                  {isRTL ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-600 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signup-email"
                    type="email"
                    dir="ltr"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="founder@yourstore.eg"
                    className="w-full ps-11 pe-4 py-2 text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-full text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-medium text-slate-700 mb-1 ps-2"
                >
                  {isRTL ? 'كلمة المرور' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-600 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isRTL ? '8 أحرف على الأقل' : 'Min 8 characters'}
                    className="w-full ps-11 pe-11 py-2 text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-full text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute end-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="mt-1.5 px-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1 ${
                      checks.validStore ? 'text-emerald-800 font-medium' : 'text-slate-600'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {isRTL ? 'المتجر' : 'Store'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      checks.validEmail ? 'text-emerald-800 font-medium' : 'text-slate-600'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {isRTL ? 'البريد' : 'Email'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      checks.validLength ? 'text-emerald-800 font-medium' : 'text-slate-600'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {isRTL ? '8+ أحرف' : '8+ chars'}
                  </span>
                </div>
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="pt-1.5">
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                  disabled={isSubmitting !== null}
                  className="w-full py-2.5 px-5 rounded-full bg-[#1D63ED] hover:bg-[#1552CC] text-white font-semibold text-sm shadow-md shadow-[#1D63ED]/25 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-75"
                >
                  {isSubmitting === 'signup' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{isRTL ? 'جاري الإنشاء...' : 'Creating...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{isRTL ? 'إنشاء الحساب' : 'Sign up'}</span>
                      <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                    </>
                  )}
                </motion.button>
              </div>

              <div className="relative py-1 flex items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 text-[11px] font-medium text-slate-600">
                  {isRTL ? 'أو' : 'or'}
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                disabled={isSubmitting !== null}
                onClick={handleGoogleSignup}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer disabled:opacity-70"
              >
                {isSubmitting === 'google' ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#1D63ED]" />
                ) : (
                  <GoogleLogoIcon className="w-4 h-4" />
                )}
                <span>{isRTL ? 'التسجيل عبر Google' : 'Sign up with Google'}</span>
              </motion.button>

              <p className="text-center text-xs text-slate-600 pt-1">
                {isRTL ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="font-semibold text-[#1D63ED] hover:text-[#1552CC] hover:underline cursor-pointer"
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
