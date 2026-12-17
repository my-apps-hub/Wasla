import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowLeft, Languages, Menu, X } from 'lucide-react';
import { AuthUser, ScreenRoute } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { FAST_EASE, WaslaLogo } from './ui/SharedUI';
import { Button } from './ui/Button';
import { KineticTextReveal, ScrollProgressRail } from './landing/MotionPrimitives';
import { HeroWorkspaceStage } from './landing/HeroWorkspaceStage';
import { PlatformsBeamSection } from './landing/PlatformsBeamSection';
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
    { id: 'about', label: isRTL ? 'القنوات' : 'Channels' },
    { id: 'features', label: isRTL ? 'المميزات' : 'Features' },
    { id: 'how-it-works', label: isRTL ? 'كيف يعمل' : 'How It Works' },
    { id: 'why-wasla', label: isRTL ? 'لماذا وصلة' : 'Why Wasla' },
  ];

  return (
    <motion.div
      dir={isRTL ? 'rtl' : 'ltr'}
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
      transition={{ duration: prefersReduced ? 0.01 : 0.2, ease: FAST_EASE }}
      className="min-h-screen bg-[#F8FAFC] text-slate-900 overflow-x-clip"
    >
      {/* Navigation Bar — Clean 3-zone Top Bar + Scroll Progress Rail */}
      <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-6">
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
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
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
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLang}
              aria-label={isRTL ? 'Switch to English' : 'التبديل إلى العربية'}
              icon={<Languages className="w-3.5 h-3.5 text-slate-600" />}
            >
              {lang === 'en' ? 'العربية' : 'EN'}
            </Button>

            {authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard ? (
              <>
                <Button variant="ghost" size="sm" onClick={onOpenLogin}>
                  {isRTL ? 'تبديل الحساب' : 'Login'}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={onResumeDashboard}
                  trailingIcon={<DirectionalArrow className="w-4 h-4" />}
                >
                  {isRTL ? 'لوحة التحكم' : 'Dashboard'}
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={onOpenLogin}>
                  {isRTL ? 'تسجيل الدخول' : 'Login'}
                </Button>
                <Button variant="primary" size="sm" onClick={onOpenSignup}>
                  {isRTL ? 'ابدأ الآن' : 'Get Started'}
                </Button>
              </>
            )}
          </div>

          {/* Mobile Compact Controls */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="xs"
              onClick={toggleLang}
              aria-label={isRTL ? 'Switch to English' : 'التبديل إلى العربية'}
            >
              {lang === 'en' ? 'AR' : 'EN'}
            </Button>
            <Button
              variant="icon"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={isRTL ? 'القائمة' : 'Toggle menu'}
              icon={mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            />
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
                    className="min-h-[44px] px-3 py-2.5 rounded-lg bg-[#F8FAFC] text-start hover:text-[#1D63ED] cursor-pointer"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onOpenLogin();
                  }}
                >
                  {isRTL ? 'تسجيل الدخول' : 'Login'}
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => {
                    setMobileNavOpen(false);
                    if (authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard) {
                      onResumeDashboard();
                    } else {
                      onOpenSignup();
                    }
                  }}
                >
                  {authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard
                    ? isRTL
                      ? 'لوحة التحكم'
                      : 'Dashboard'
                    : isRTL
                      ? 'ابدأ الآن'
                      : 'Get Started'}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Section 1: Hero Section (#home) — Clean Above-the-Fold Copy + Container Scroll 3D Preview */}
      <section id="home" className="relative overflow-hidden">
        {/* Subtle Architectural Grid Backdrop */}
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
              : { scale: [1, 1.07, 1], opacity: [0.45, 0.85, 0.45] }
          }
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 w-[32rem] h-[26rem] rounded-full bg-[radial-gradient(circle,rgba(29,99,237,0.14)_0%,transparent_70%)]"
        />

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-16 sm:pb-24 space-y-10 sm:space-y-12">
          {/* Hero Copy Block — Crisp Above-the-Fold on Desktop & 360px Mobile */}
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#1D63ED]">
              {isRTL
                ? 'منصة إدارة متاجر السوشيال ميديا · واتساب · إنستغرام · فيسبوك · تيك توك'
                : 'For WhatsApp, Instagram, Facebook & TikTok Sellers'}
            </p>

            <KineticTextReveal
              key={`hero-headline-${lang}`}
              as="h1"
              text={
                isRTL
                  ? 'تجارتك الإلكترونية، متصلة في مكان واحد.'
                  : 'Your Online Business, All Connected.'
              }
              className={`font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold text-slate-900 ${
                isRTL ? 'leading-[1.22]' : 'tracking-tight leading-[1.1]'
              } text-balance`}
            />

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14, ease: FAST_EASE }}
              className="text-sm sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto"
            >
              {isRTL
                ? 'أدر طلباتك وعملاءك ومنتجاتك من مكان واحد. اقضِ وقتاً أقل في التنظيم ووقتاً أكبر في تنمية متجرك.'
                : 'Manage your orders, customers, and products from one place. Spend less time organizing your business and more time growing it.'}
            </motion.p>

            {/* Landing CTAs: Only ONE Shimmer button on the entire screen + Clean Glass Demo button */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2, ease: FAST_EASE }}
              className="flex flex-wrap items-center justify-center gap-3 pt-1"
            >
              <Button
                variant="shimmer"
                size="lg"
                slideArrowOnHover
                onClick={onOpenSignup}
                trailingIcon={<DirectionalArrow className="w-4 h-4" />}
              >
                {isRTL ? 'ابدأ الآن' : 'Get Started'}
              </Button>

              <Button
                variant="demo-glass"
                size="lg"
                onClick={() => onEnterWorkspace('dashboard')}
              >
                {isRTL ? 'جرّب العرض التفاعلي' : 'Watch Demo'}
              </Button>
            </motion.div>

            {authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard && (
              <div className="pt-1">
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={onResumeDashboard}
                  trailingIcon={<DirectionalArrow className="w-3.5 h-3.5" />}
                  className="!text-[#1D63ED] hover:!bg-blue-50"
                >
                  {isRTL
                    ? `متابعة إلى لوحة تحكم ${authenticatedUser.storeName}`
                    : `Open ${authenticatedUser.storeName} Dashboard`}
                </Button>
              </div>
            )}
          </div>

          {/* Container Scroll 3D Browser-Framed Workspace Preview */}
          <HeroWorkspaceStage
            isRTL={isRTL}
            onEnterWorkspace={onEnterWorkspace}
          />
        </div>
      </section>

      {/* Section 2: Platforms Animated Beam */}
      <PlatformsBeamSection isRTL={isRTL} />

      {/* Sections 3, 4, 5 & 6: Features Bento (#features), How It Works (#how-it-works), Circular Showcase (#why-wasla), Final CTA */}
      <FeatureShowcaseSection
        isRTL={isRTL}
        authenticatedUser={authenticatedUser}
        onOpenSignup={onOpenSignup}
        onOpenLogin={onOpenLogin}
        onResumeDashboard={onResumeDashboard}
        onEnterWorkspace={onEnterWorkspace}
      />

      {/* Footer with Arabic Motto + Oversized Full-Width Wasla Wordmark */}
      <footer className="bg-white border-t border-[#E2E8F0] overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-100">
            <div className="md:col-span-5 space-y-3">
              <WaslaLogo size="md" />
              <p className="text-sm font-semibold text-slate-900 pt-1">
                {isRTL
                  ? 'أعمالك متصلة في مكان واحد'
                  : 'Your Online Business, All Connected'}
              </p>
              <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
                {isRTL
                  ? 'منصة متكاملة للتجار عبر واتساب وإنستغرام وفيسبوك وتيك توك لإدارة الطلبات والعملاء والمخزون بالجنيه المصري.'
                  : 'A calm workspace for online sellers managing orders, customers, and EGP inventory across social channels.'}
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <p className="text-xs font-semibold text-slate-600">
                {isRTL ? 'الأقسام' : 'Navigation'}
              </p>
              <ul className="space-y-1 sm:space-y-2 text-sm text-slate-600">
                {navLinks.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(link.id)}
                      className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-[#1D63ED] cursor-pointer"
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
              <ul className="space-y-1 sm:space-y-2 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={onOpenSignup}
                    className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-[#1D63ED] cursor-pointer"
                  >
                    {isRTL ? 'إنشاء حساب متجر (ابدأ الآن)' : 'Get Started (Create Store)'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-[#1D63ED] cursor-pointer"
                  >
                    {isRTL ? 'تسجيل الدخول' : 'Login'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('dashboard')}
                    className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-[#1D63ED] cursor-pointer"
                  >
                    {isRTL ? 'جرّب العرض التفاعلي' : 'Watch Demo'}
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
            <Button
              variant="ghost"
              size="xs"
              onClick={toggleLang}
              icon={<Languages className="w-3.5 h-3.5" />}
            >
              {lang === 'en' ? 'العربية (RTL)' : 'English (LTR)'}
            </Button>
          </div>
        </div>

        {/* Full-Width Oversized Wasla-Blue Wordmark (LTR locked, generous bottom clearance so never clipped) */}
        <div
          dir="ltr"
          aria-hidden="true"
          className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 sm:pb-12 select-none overflow-hidden"
        >
          <p className="font-display font-extrabold tracking-tighter text-center text-[#1D63ED]/15 leading-[1.08] text-[clamp(3.75rem,18vw,11.75rem)] whitespace-nowrap">
            WASLA
          </p>
        </div>
      </footer>
    </motion.div>
  );
}
