import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowLeft, Languages, Menu, X } from 'lucide-react';
import { AuthUser, ScreenRoute } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { FAST_EASE, WaslaLogo } from './ui/SharedUI';
import { KineticTextReveal, ScrollProgressRail } from './landing/MotionPrimitives';
import { HeroWorkspaceStage } from './landing/HeroWorkspaceStage';
import { StickyStorySection } from './landing/StickyStorySection';
import { FeatureShowcaseSection } from './landing/FeatureShowcaseSection';

interface LandingScreenProps {
  authenticatedUser?: AuthUser | null;
  onOpenLogin: () => void;
  onOpenSignup: () => void;
  onResumeDashboard?: () => void;
  onEnterWorkspace: (targetScreen: ScreenRoute, orderId?: string) => void;
}

export function LandingScreen({
  authenticatedUser,
  onOpenLogin,
  onOpenSignup,
  onResumeDashboard,
  onEnterWorkspace,
}: LandingScreenProps) {
  const { lang, isRTL, toggleLang } = useLanguage();
  const prefersReduced = useReducedMotion();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const DirectionalArrow = isRTL ? ArrowLeft : ArrowRight;

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    if (id === 'home') {
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const navLinks = [
    { id: 'home', label: isRTL ? 'الرئيسية' : 'Home' },
    { id: 'features', label: isRTL ? 'المميزات' : 'Features' },
    { id: 'how-it-works', label: isRTL ? 'كيف يعمل' : 'How It Works' },
    { id: 'about', label: isRTL ? 'لماذا وصلة' : 'Why Wasla' },
  ];

  return (
    <motion.div
      dir={isRTL ? 'rtl' : 'ltr'}
      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: FAST_EASE }}
      className="min-h-screen bg-[#F8FAFC] text-slate-900 overflow-x-clip"
    >
      {/* Navigation Bar — Clean 3-zone Top Bar + Scroll Progress Rail */}
      <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63ED] rounded-lg"
          >
            <WaslaLogo size="md" />
          </button>

          {/* Zone 2: Single-Line Navigation Links */}
          <nav
            aria-label={isRTL ? 'التنقل الرئيسي' : 'Primary navigation'}
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="hover:text-[#1D63ED] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#1D63ED]"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Language Switcher + Auth Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={isRTL ? 'Switch to English' : 'التبديل إلى العربية'}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Languages className="w-3.5 h-3.5 text-slate-600" />
              <span>{lang === 'en' ? 'العربية' : 'EN'}</span>
            </button>

            {authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard ? (
              <>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isRTL ? 'تبديل الحساب' : 'Login'}
                </button>
                <button
                  type="button"
                  onClick={onResumeDashboard}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#1D63ED] hover:bg-[#1552CC] shadow-sm shadow-[#1D63ED]/20 transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                >
                  <span>{isRTL ? 'لوحة التحكم' : 'Dashboard'}</span>
                  <DirectionalArrow className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isRTL ? 'تسجيل الدخول' : 'Login'}
                </button>
                <button
                  type="button"
                  onClick={onOpenSignup}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#1D63ED] hover:bg-[#1552CC] shadow-sm shadow-[#1D63ED]/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isRTL ? 'ابدأ الآن' : 'Get Started'}
                </button>
              </>
            )}
          </div>

          {/* Mobile Compact Controls */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={isRTL ? 'Switch to English' : 'التبديل إلى العربية'}
              className="px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 cursor-pointer whitespace-nowrap"
            >
              {lang === 'en' ? 'AR' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={isRTL ? 'القائمة' : 'Toggle menu'}
              className="p-2 rounded-xl border border-[#E2E8F0] text-slate-700 bg-white cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Hairline Scroll Progress Rail */}
        <ScrollProgressRail isRTL={isRTL} />

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: 0.18, ease: FAST_EASE }}
              className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-3 overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-2 text-sm font-medium text-slate-700">
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className="px-3 py-2.5 rounded-lg bg-[#F8FAFC] text-start hover:text-[#1D63ED] cursor-pointer"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onOpenLogin();
                  }}
                  className="flex-1 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  {isRTL ? 'تسجيل الدخول' : 'Login'}
                </button>
                <button
                  type="button"
                    onClick={() => {
                    setMobileNavOpen(false);
                    if (authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard) {
                      onResumeDashboard();
                    } else {
                      onOpenSignup();
                    }
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#1D63ED] text-white text-sm font-semibold cursor-pointer"
                >
                  {authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard
                    ? isRTL
                      ? 'لوحة التحكم'
                      : 'Dashboard'
                    : isRTL
                      ? 'ابدأ الآن'
                      : 'Get Started'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Section 1: Spatial Hero Section (#home) */}
      <section id="home" className="relative overflow-hidden">
        {/* Subtle Spatial Architectural Canvas Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.45]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(226,232,240,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(226,232,240,0.6) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            maskImage:
              'radial-gradient(ellipse 85% 75% at 50% 25%, #000 35%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 85% 75% at 50% 25%, #000 35%, transparent 100%)',
          }}
        />
        <motion.div
          aria-hidden="true"
          animate={
            prefersReduced
              ? undefined
              : { scale: [1, 1.08, 1], opacity: [0.45, 0.85, 0.45] }
          }
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-28 right-1/4 w-[28rem] h-[28rem] rounded-full bg-[radial-gradient(circle,rgba(29,99,237,0.14)_0%,transparent_70%)]"
        />

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20 pb-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-5 space-y-6">
              <p className="text-xs font-semibold tracking-wide text-[#1D63ED]">
                {isRTL
                  ? 'منصة إدارة متاجر السوشيال ميديا · إنستغرام · فيسبوك · واتساب'
                  : 'For Instagram, Facebook & WhatsApp Sellers'}
              </p>

              <KineticTextReveal
                key={`hero-headline-${lang}`}
                as="h1"
                text={
                  isRTL
                    ? 'تجارتك الإلكترونية، متصلة في مكان واحد.'
                    : 'Your Online Business, All Connected.'
                }
                className="font-display text-3xl sm:text-4xl lg:text-[3.15rem] font-bold text-slate-900 tracking-tight leading-[1.12] text-balance"
              />

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.16, ease: FAST_EASE }}
                className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl"
              >
                {isRTL
                  ? 'أدر طلباتك وعملاءك ومنتجاتك من مكان واحد. اقضِ وقتاً أقل في التنظيم ووقتاً أكبر في تنمية متجرك.'
                  : 'Manage your orders, customers, and products from one place. Spend less time organizing your business and more time growing it.'}
              </motion.p>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.22, ease: FAST_EASE }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <motion.button
                  type="button"
                  whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.15, ease: FAST_EASE }}
                  onClick={onOpenSignup}
                  className="px-6 py-3 rounded-xl bg-[#1D63ED] hover:bg-[#1552CC] text-white text-sm font-semibold shadow-sm shadow-[#1D63ED]/25 inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{isRTL ? 'ابدأ الآن' : 'Get Started'}</span>
                  <DirectionalArrow className="w-4 h-4" />
                </motion.button>

                <button
                  type="button"
                  onClick={() => onEnterWorkspace('dashboard')}
                  className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-[#E2E8F0] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isRTL ? 'جرّب العرض التفاعلي' : 'Try the live demo'}
                </button>
              </motion.div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.28 }}
                className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600"
              >
                {authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard && (
                  <button
                    type="button"
                    onClick={onResumeDashboard}
                    className="font-semibold text-[#1D63ED] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>
                      {isRTL
                        ? `متابعة إلى لوحة تحكم ${authenticatedUser.storeName}`
                        : `Open ${authenticatedUser.storeName} Dashboard`}
                    </span>
                    <DirectionalArrow className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="font-medium text-slate-600 hover:text-[#1D63ED] transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>
                    {isRTL ? 'استكشف المميزات' : 'Explore features'}
                  </span>
                  <DirectionalArrow className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            </div>

            {/* Interactive Spatial Workspace Visual */}
            <div className="lg:col-span-7">
              <HeroWorkspaceStage
                isRTL={isRTL}
                onEnterWorkspace={onEnterWorkspace}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sections 2 & 3: The Problem (#about) & Our Solution */}
      <StickyStorySection isRTL={isRTL} />

      {/* Sections 4, 5, 6 & 7: Core Features (#features), How It Works (#how-it-works), Why Wasla, CTA */}
      <FeatureShowcaseSection
        isRTL={isRTL}
        authenticatedUser={authenticatedUser}
        onOpenSignup={onOpenSignup}
        onOpenLogin={onOpenLogin}
        onResumeDashboard={onResumeDashboard}
      />

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-100">
            <div className="md:col-span-5 space-y-3">
              <WaslaLogo size="md" />
              <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
                {isRTL
                  ? 'أعمالك متصلة في مكان واحد — منصة متكاملة للتجار الصغار عبر إنستغرام وفيسبوك وواتساب.'
                  : 'Your Business, All Connected — built for small online sellers managing orders, customers, and inventory.'}
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <p className="text-xs font-semibold text-slate-600">
                {isRTL ? 'الأقسام' : 'Navigation'}
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                {navLinks.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(link.id)}
                      className="hover:text-[#1D63ED] cursor-pointer"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <p className="text-xs font-semibold text-slate-600">
                {isRTL ? 'الحساب والتجربة' : 'Account'}
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={onOpenSignup}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    {isRTL ? 'إنشاء حساب متجر (ابدأ الآن)' : 'Get Started (Create Store)'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    {isRTL ? 'تسجيل الدخول' : 'Login'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('dashboard')}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    {isRTL ? 'جرّب العرض التفاعلي' : 'Try the live demo'}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
            <span>
              {isRTL
                ? '© 2026 وصلة (Wasla). جميع الحقوق محفوظة.'
                : '© 2026 Wasla. All rights reserved.'}
            </span>
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-[#1D63ED] cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'العربية (RTL)' : 'English (LTR)'}</span>
            </button>
          </div>
        </div>
      </footer>
    </motion.div>
  );
}
