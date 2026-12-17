import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Package,
  BarChart3,
  Settings,
  Search,
  Bell,
  HelpCircle,
  ChevronDown,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  Globe,
  Radio,
  Instagram,
  MessageCircle,
  PlaySquare,
  Share2,
  Sparkles,
  Languages,
  AlertCircle,
} from 'lucide-react';
import { AuthUser, Order, ScreenRoute, SocialPlatform } from '../types';
import { PLATFORM_CHANNELS } from '../data/liveShop';
import { computeStoreMetrics } from '../data/demoData';
import { formatDisplayDate, useLanguage } from '../i18n/LanguageContext';
import {
  WaslaLogo,
  OrderStatusBadge,
  FAST_EASE,
  BidiText,
  CurrencyText,
} from './ui/SharedUI';
import { Button } from './ui/Button';

interface AppShellProps {
  currentUser: AuthUser;
  isDemo?: boolean;
  activeScreen: ScreenRoute;
  activeOrdersPlatform?: 'All' | SocialPlatform;
  isLiveActive: boolean;
  animateEntrance?: boolean;
  bellPulseKey?: number;
  onSelectPlatform: (platform: SocialPlatform) => void;
  onNavigate: (screen: ScreenRoute) => void;
  orders: Order[];
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  onOpenOrder: (orderId: string) => void;
  onOpenAIExtractor: () => void;
  onBackToLanding: () => void;
  onExitDemo: () => void;
  onCreateStoreFromDemo: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

type NavKey =
  | 'dashboard'
  | 'live-shop'
  | 'orders'
  | 'customers'
  | 'products'
  | 'analytics'
  | 'settings';

const NAV_ITEMS: {
  key: Exclude<NavKey, 'settings'>;
  labelKey:
    | 'nav.dashboard'
    | 'nav.liveShop'
    | 'nav.orders'
    | 'nav.customers'
    | 'nav.products'
    | 'nav.analytics';
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { key: 'live-shop', labelKey: 'nav.liveShop', icon: Radio },
  { key: 'orders', labelKey: 'nav.orders', icon: ShoppingBag },
  { key: 'customers', labelKey: 'nav.customers', icon: Users },
  { key: 'products', labelKey: 'nav.products', icon: Package },
  { key: 'analytics', labelKey: 'nav.analytics', icon: BarChart3 },
];

const PLATFORM_ICONS: Record<SocialPlatform, React.ComponentType<{ className?: string }>> = {
  TikTok: PlaySquare,
  Instagram: Instagram,
  WhatsApp: MessageCircle,
  Facebook: Share2,
};

export function AppShell({
  currentUser,
  isDemo = false,
  activeScreen,
  activeOrdersPlatform = 'All',
  isLiveActive,
  animateEntrance = false,
  bellPulseKey = 0,
  onSelectPlatform,
  onNavigate,
  orders,
  globalSearch,
  onGlobalSearchChange,
  onOpenOrder,
  onOpenAIExtractor,
  onBackToLanding,
  onExitDemo,
  onCreateStoreFromDemo,
  onLogout,
  children,
}: AppShellProps) {
  const { lang, isRTL, toggleLang, t } = useLanguage();
  const prefersReduced = useReducedMotion();
  const metrics = React.useMemo(() => computeStoreMetrics(orders), [orders]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  // Capture entrance decision strictly once on mount so EN/AR toggles never replay it
  const runShellEntrance = React.useRef(animateEntrance).current && !prefersReduced;

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (helpRef.current && !helpRef.current.contains(e.target as Node)) {
        setHelpOpen(false);
      }
      const inDesktopSearch = searchRef.current?.contains(e.target as Node);
      const inMobileSearch = mobileSearchRef.current?.contains(e.target as Node);
      if (!inDesktopSearch && !inMobileSearch) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (activeScreen === 'orders') {
      setMobileSearchOpen(false);
    }
  }, [activeScreen]);

  const currentNavKey: NavKey = activeScreen === 'order-details' ? 'orders' : activeScreen;

  const quickSearchMatches = globalSearch.trim()
    ? orders
        .filter((o) => {
          const q = globalSearch.toLowerCase().trim();
          return (
            o.id.toLowerCase().includes(q) ||
            o.customerName.toLowerCase().includes(q) ||
            o.city.toLowerCase().includes(q)
          );
        })
        .slice(0, 5)
    : [];

  const handleNavClick = (item: (typeof NAV_ITEMS)[number]) => {
    setMobileMenuOpen(false);
    onNavigate(item.key as ScreenRoute);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && globalSearch.trim()) {
      setSearchFocused(false);
      setMobileSearchOpen(false);
      onNavigate('orders');
    }
  };

  const renderQuickSearchDropdown = () => (
    <AnimatePresence>
      {searchFocused && globalSearch.trim().length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.16, ease: FAST_EASE }}
          className="absolute start-0 end-0 mt-2 bg-white border border-[#E2E8F0] rounded-xl shadow-lg shadow-slate-900/8 overflow-hidden z-40"
        >
          {quickSearchMatches.length > 0 ? (
            <div className="py-1.5">
              <div className="px-3 py-1.5 text-[11px] font-medium text-slate-600">
                {isRTL ? 'الطلبات المطابقة' : 'Matching Orders'}
              </div>
              {quickSearchMatches.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => {
                    setSearchFocused(false);
                    setMobileSearchOpen(false);
                    onOpenOrder(order.id);
                  }}
                  className="w-full px-3 py-2.5 min-h-[44px] flex items-center justify-between gap-3 hover:bg-slate-50 text-start transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <BidiText className="font-mono text-xs font-semibold text-slate-900">
                        {order.id}
                      </BidiText>
                      <span className="text-xs text-slate-600 truncate">
                        {order.customerName}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 tabular-nums inline-flex items-center gap-1.5 mt-0.5">
                      <CurrencyText amount={order.total} />
                      <span>·</span>
                      <span>{formatDisplayDate(order.isoDate, lang)}</span>
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setSearchFocused(false);
                  setMobileSearchOpen(false);
                  onNavigate('orders');
                }}
                className="w-full px-3 py-2.5 min-h-[44px] border-t border-slate-100 text-xs font-medium text-[#1D63ED] hover:bg-blue-50/50 flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>{isRTL ? 'عرض جميع النتائج في الطلبات' : 'View all results in Orders'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="p-4 text-center">
              <p className="text-xs text-slate-600">
                {isRTL ? `لا توجد نتائج مطابقة لـ "${globalSearch}"` : `No quick match for "${globalSearch}"`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchFocused(false);
                  setMobileSearchOpen(false);
                  onNavigate('orders');
                }}
                className="mt-2 text-xs font-medium text-[#1D63ED] hover:underline cursor-pointer min-h-[44px] inline-flex items-center px-3"
              >
                {isRTL ? 'فتح شاشة الطلبات' : 'Open Orders filter view'}
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  const renderSidebarContent = (variant: 'desktop' | 'mobile') => {
    const isMobileDrawer = variant === 'mobile';

    return (
      <div className="flex flex-col h-full overflow-hidden bg-white border-e border-[#E2E8F0]">
        {/* Brand Header */}
        <div
          className={`${
            isMobileDrawer ? 'h-14 px-4' : 'h-16 px-6'
          } flex items-center justify-between border-b border-[#E2E8F0] shrink-0`}
        >
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('dashboard');
            }}
            className="cursor-pointer focus:outline-none min-h-[44px] inline-flex items-center"
          >
            <WaslaLogo size={isMobileDrawer ? 'sm' : 'md'} />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden min-w-[44px] min-h-[44px] rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
            aria-label={isRTL ? 'إغلاق القائمة' : 'Close navigation'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Container: Single non-clipping view on mobile 704px, full scroll on desktop */}
        <nav
          className={`min-h-0 flex-1 overflow-y-auto ${
            isMobileDrawer ? 'px-3 py-2.5 space-y-2.5' : 'px-3.5 py-5 space-y-5'
          }`}
          aria-label="Sidebar"
        >
          <div className={isMobileDrawer ? 'space-y-0.5' : 'space-y-1'}>
            {!isMobileDrawer && (
              <p className="px-3.5 pb-1.5 text-[11px] font-semibold tracking-wider uppercase text-slate-600">
                {t('nav.workspace')}
              </p>
            )}
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentNavKey === item.key;

              return (
                <motion.button
                  key={item.key}
                  type="button"
                  whileHover={prefersReduced ? undefined : { x: isRTL ? -2 : 2 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.16, ease: FAST_EASE }}
                  onClick={() => handleNavClick(item)}
                  className={`relative w-full flex items-center justify-between px-3.5 ${
                    isMobileDrawer ? 'min-h-[44px] py-2' : 'py-2.5'
                  } rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId={`sidebar-nav-pill-${variant}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#1D63ED] rounded-xl shadow-sm shadow-[#1D63ED]/25"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-500'
                      }`}
                    />
                    <span>{t(item.labelKey)}</span>
                  </span>
                  {item.key === 'live-shop' && isLiveActive && (
                    <span
                      className={`relative z-10 text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      Live
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Social Commerce Platforms: 2x2 compact grid on mobile drawer so 704px height shows all actions cleanly */}
          <div className={isMobileDrawer ? 'pt-2 border-t border-slate-100' : 'space-y-1 pt-2 border-t border-slate-100'}>
            <p className="px-3.5 pb-1 text-[11px] font-semibold tracking-wider uppercase text-slate-600">
              {t('nav.platforms')}
            </p>
            <div className={isMobileDrawer ? 'grid grid-cols-2 gap-1.5' : 'space-y-1'}>
              {PLATFORM_CHANNELS.map((ch) => {
                const Icon = PLATFORM_ICONS[ch.id];
                const isSelectedChannel =
                  activeScreen === 'orders' && activeOrdersPlatform === ch.id;
                const channelOrderCount = metrics.platformCounts[ch.id] ?? 0;
                return (
                  <motion.button
                    key={ch.id}
                    type="button"
                    whileHover={prefersReduced ? undefined : { x: isRTL ? -2 : 2 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                    transition={{ duration: 0.16, ease: FAST_EASE }}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSelectPlatform(ch.id);
                    }}
                    className={`w-full flex items-center justify-between ${
                      isMobileDrawer ? 'px-2.5 min-h-[44px]' : 'px-3.5 py-2'
                    } rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isSelectedChannel
                        ? 'bg-blue-50/90 text-[#1D63ED] font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: ch.accentHex }}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="truncate">{ch.label}</span>
                    </span>
                    <span
                      className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-md border shrink-0 ${
                        isSelectedChannel
                          ? 'border-blue-200 bg-white text-[#1552CC]'
                          : 'border-slate-200/80 bg-[#F8FAFC] text-slate-600'
                      }`}
                    >
                      {channelOrderCount}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Bottom Landing Switch, Settings & Logout */}
        <div
          className={`shrink-0 border-t border-[#E2E8F0] bg-white ${
            isMobileDrawer ? 'p-2.5 space-y-0.5' : 'p-3.5 space-y-1'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onBackToLanding();
            }}
            className={`w-full flex items-center gap-3 px-3.5 ${
              isMobileDrawer ? 'min-h-[44px] py-2' : 'py-2.5'
            } rounded-xl text-sm font-medium text-slate-600 hover:text-[#1D63ED] hover:bg-blue-50/70 transition-colors cursor-pointer whitespace-nowrap`}
          >
            <Globe className="w-[18px] h-[18px] text-[#1D63ED] shrink-0" />
            <span>{t('nav.backToLanding')}</span>
          </button>

          <motion.button
            type="button"
            whileHover={prefersReduced ? undefined : { x: isRTL ? -2 : 2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.16, ease: FAST_EASE }}
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('settings');
            }}
            className={`relative w-full flex items-center gap-3 px-3.5 ${
              isMobileDrawer ? 'min-h-[44px] py-2' : 'py-2.5'
            } rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              currentNavKey === 'settings'
                ? 'text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {currentNavKey === 'settings' && (
              <motion.div
                layoutId={`sidebar-nav-pill-${variant}`}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 bg-[#1D63ED] rounded-xl shadow-sm shadow-[#1D63ED]/25"
              />
            )}
            <Settings
              className={`relative z-10 w-[18px] h-[18px] shrink-0 ${
                currentNavKey === 'settings' ? 'text-white' : 'text-slate-500'
              }`}
            />
            <span className="relative z-10">{t('nav.settings')}</span>
          </motion.button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onLogout();
            }}
            className={`w-full flex items-center gap-3 px-3.5 ${
              isMobileDrawer ? 'min-h-[44px] py-2' : 'py-2.5'
            } rounded-xl text-sm font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50/70 transition-colors cursor-pointer whitespace-nowrap`}
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" />
            <span>{t('nav.logout')}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex overflow-x-clip">
      {/* Desktop Persistent Sidebar (slides in once per session on first dashboard entrance) */}
      <motion.aside
        initial={
          runShellEntrance
            ? { opacity: 0, x: isRTL ? 24 : -24 }
            : false
        }
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.42, ease: FAST_EASE }}
        className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen"
      >
        {renderSidebarContent('desktop')}
      </motion.aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: isRTL ? 272 : -272 }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? 272 : -272 }}
              transition={{ duration: 0.24, ease: FAST_EASE }}
              className={`fixed inset-y-0 ${isRTL ? 'right-0' : 'left-0'} w-[272px] max-w-[85vw] z-50 lg:hidden shadow-2xl`}
            >
              {renderSidebarContent('mobile')}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Demo Banner + Top Header Bar */}
        <motion.div
          initial={runShellEntrance ? { opacity: 0, y: -10 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: FAST_EASE }}
          className="sticky top-0 z-30"
        >
          {isDemo && (
            <div
              role="status"
              className="bg-amber-50/95 backdrop-blur-md border-b border-amber-200/90 px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex flex-nowrap items-center justify-between gap-2"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-medium text-slate-900 min-w-0">
                <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-800 shrink-0" />
                <span className="hidden sm:inline leading-snug">{t('demo.banner')}</span>
                <span className="sm:hidden truncate leading-snug">
                  {isRTL ? 'نسخة تجريبية' : 'Demo mode'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <Button
                  variant="primary"
                  size="xs"
                  onClick={onCreateStoreFromDemo}
                  className="!min-h-[34px] sm:!min-h-[30px] !px-2.5 sm:!px-3"
                >
                  <span className="hidden sm:inline">{t('demo.createStore')}</span>
                  <span className="sm:hidden">{isRTL ? 'أنشئ متجرك' : 'Create store'}</span>
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={onExitDemo}
                  className="!min-h-[34px] sm:!min-h-[30px] !px-2.5 sm:!px-3"
                >
                  <span className="hidden sm:inline">{t('demo.exitDemo')}</span>
                  <span className="sm:hidden">{isRTL ? 'خروج' : 'Exit'}</span>
                </Button>
              </div>
            </div>
          )}

          {/* Top Header Bar */}
          <header className="h-14 sm:h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-md">
              <Button
                variant="icon"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden"
                icon={<Menu className="w-5 h-5" />}
                aria-label={isRTL ? 'فتح القائمة' : 'Open navigation'}
              />

              {activeScreen !== 'orders' ? (
                <>
                  {/* Mobile Search Toggle Button (expands slim search bar row below header) */}
                  <Button
                    variant="icon"
                    onClick={() => setMobileSearchOpen((prev) => !prev)}
                    aria-label={isRTL ? 'بحث في الطلبات' : 'Toggle search'}
                    tooltip={isRTL ? 'بحث' : 'Search'}
                    className={`md:hidden ${
                      mobileSearchOpen
                        ? '!border-[#1D63ED] !bg-blue-50 !text-[#1D63ED]'
                        : ''
                    }`}
                    icon={<Search className="w-[18px] h-[18px]" />}
                  />

                  {/* Desktop Inline Search */}
                  <div ref={searchRef} className="relative flex-1 min-w-0 hidden md:block">
                    <Search className="w-4 h-4 text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={globalSearch}
                      onFocus={() => setSearchFocused(true)}
                      onChange={(e) => {
                        onGlobalSearchChange(e.target.value);
                        setSearchFocused(true);
                      }}
                      onKeyDown={handleSearchKeyDown}
                      placeholder={t('header.searchPlaceholder')}
                      className="w-full ps-10 pe-8 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
                    />
                    {globalSearch && (
                      <button
                        type="button"
                        onClick={() => onGlobalSearchChange('')}
                        className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-slate-700 cursor-pointer"
                        aria-label="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {renderQuickSearchDropdown()}
                  </div>
                </>
              ) : (
                <div className="text-sm font-semibold text-slate-800 truncate">
                  {t('nav.orders')}
                </div>
              )}
            </div>

            {/* Right Header Controls */}
            <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
              {/* AI Smart Order Extraction Shortcut */}
              {activeScreen !== 'orders' && activeScreen !== 'dashboard' && (
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={onOpenAIExtractor}
                  className="hidden sm:inline-flex !bg-blue-50/90 hover:!bg-blue-100/80 !border-blue-200/80 !text-[#1552CC]"
                  icon={<Sparkles className="w-3.5 h-3.5" />}
                >
                  {t('header.aiExtract')}
                </Button>
              )}

              {/* EN / عربي Language Toggle */}
              <Button
                variant="secondary"
                size="xs"
                onClick={toggleLang}
                aria-label="Toggle workspace language"
                tooltip={isRTL ? 'Switch to English' : 'التبديل للعربية'}
                icon={<Languages className="w-3.5 h-3.5 text-[#1D63ED]" />}
                className="!h-11 sm:!h-9"
              >
                {lang === 'en' ? 'عربي' : 'EN'}
              </Button>

              {/* Help Popover */}
              <div ref={helpRef} className="relative">
                <Button
                  variant="icon"
                  onClick={() => {
                    setHelpOpen((prev) => !prev);
                    setNotifOpen(false);
                    setProfileMenuOpen(false);
                  }}
                  aria-label="Help guide"
                  tooltip={isRTL ? 'دليل الاستخدام' : 'Guide'}
                  icon={<HelpCircle className="w-[18px] h-[18px]" />}
                />

                <AnimatePresence>
                  {helpOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: FAST_EASE }}
                      className={`absolute ${isRTL ? 'left-0' : 'right-0'} mt-2 w-72 max-w-[calc(100vw-2rem)] bg-white border border-[#E2E8F0] rounded-xl shadow-lg shadow-slate-900/8 p-4 z-40`}
                    >
                      <h3 className="font-display text-sm font-semibold text-slate-900">
                        {isRTL ? 'دليل مساحة عمل وصلة' : 'Wasla Workspace Guide'}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {isRTL
                          ? 'اضغط على أي طلب لعرض التفاصيل وتحديث الحالة ونسخ رسائل المتابعة، أو استخدم الاستخراج الذكي لتحويل رسائل العملاء إلى طلبات.'
                          : 'Click any order row to inspect items, customer shipping details, or use AI Order Extract to parse customer DMs.'}
                      </p>
                      {orders.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs text-slate-600">
                            {isRTL ? 'أحدث طلب' : 'Latest Order'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setHelpOpen(false);
                              onOpenOrder(orders[0].id);
                            }}
                            className="text-xs font-semibold text-[#1D63ED] hover:underline cursor-pointer font-mono py-1.5 px-2"
                          >
                            <BidiText>{orders[0].id}</BidiText>
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Notifications Popover with New-Order Bell Wiggle */}
              <div ref={notifRef} className="relative">
                <Button
                  variant="icon"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setHelpOpen(false);
                    setProfileMenuOpen(false);
                  }}
                  aria-label="Order notifications"
                  tooltip={isRTL ? 'الإشعارات' : 'Notifications'}
                  icon={
                    <motion.span
                      key={`bell-${bellPulseKey}`}
                      initial={{ rotate: 0 }}
                      animate={
                        bellPulseKey > 0 && !prefersReduced
                          ? { rotate: [0, -14, 11, -7, 0] }
                          : { rotate: 0 }
                      }
                      transition={{ duration: 0.6, ease: FAST_EASE }}
                      className="inline-flex items-center justify-center origin-top"
                    >
                      <Bell className="w-[18px] h-[18px]" />
                    </motion.span>
                  }
                />
                {orders.length > 0 && (
                  <span className="pointer-events-none absolute top-2.5 sm:top-1.5 end-2.5 sm:end-2 w-2 h-2 rounded-full bg-[#1D63ED]" />
                )}

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: FAST_EASE }}
                      className={`absolute ${isRTL ? 'left-0' : 'right-0'} mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-[#E2E8F0] rounded-xl shadow-lg shadow-slate-900/8 overflow-hidden z-40`}
                    >
                      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                        <span className="font-display text-sm font-semibold text-slate-900">
                          {isRTL ? 'تحديثات الطلبات الأخيرة' : 'Recent Order Updates'}
                        </span>
                        <span className="text-xs text-slate-600 tabular-nums inline-flex items-center gap-1">
                          <BidiText>{orders.slice(0, 3).length}</BidiText>
                          <span>{isRTL ? 'أحدث' : 'latest'}</span>
                        </span>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {orders.length === 0 ? (
                          <div className="px-4 py-6 text-center text-xs text-slate-600">
                            {isRTL ? 'لا توجد تحديثات للطلبات بعد.' : 'No order updates yet.'}
                          </div>
                        ) : (
                          orders.slice(0, 3).map((order) => (
                            <button
                              key={order.id}
                              type="button"
                              onClick={() => {
                                setNotifOpen(false);
                                onOpenOrder(order.id);
                              }}
                              className="w-full px-4 py-3 text-start hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <BidiText className="font-mono text-xs font-semibold text-slate-900">
                                  {order.id}
                                </BidiText>
                                <OrderStatusBadge status={order.status} />
                              </div>
                              <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5 flex-wrap">
                                <span className="truncate">{order.customerName}</span>
                                <span>·</span>
                                <CurrencyText amount={order.total} />
                              </p>
                            </button>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Profile Dropdown */}
              <div ref={profileRef} className="relative ps-1 sm:ps-2 border-s border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen((prev) => !prev);
                    setNotifOpen(false);
                    setHelpOpen(false);
                  }}
                  className="flex items-center gap-2.5 px-1.5 sm:px-2 min-h-[44px] sm:min-h-0 py-1.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-[#E2E8F0] bg-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#1D63ED] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                      {isDemo
                        ? 'DS'
                        : currentUser.name
                            .split(' ')
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join('')
                            .toUpperCase()}
                    </div>
                  )}
                  <div className="hidden sm:block text-start">
                    <p className="text-sm font-semibold text-slate-900 leading-tight whitespace-nowrap">
                      {isDemo ? (isRTL ? 'المتجر التجريبي' : 'Demo Store') : currentUser.name}
                    </p>
                    <p className="text-[11px] text-slate-600 leading-tight whitespace-nowrap">
                      {isDemo ? (isRTL ? 'مساحة عمل تجريبية' : 'Demo Workspace') : currentUser.role}
                    </p>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-600 hidden sm:block" />
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: FAST_EASE }}
                      className={`absolute ${isRTL ? 'left-0' : 'right-0'} mt-2 w-52 max-w-[calc(100vw-2rem)] bg-white border border-[#E2E8F0] rounded-xl shadow-lg shadow-slate-900/8 py-1.5 z-40`}
                    >
                      <div className="px-3.5 py-2 border-b border-slate-100">
                        <p className="text-xs font-semibold text-slate-900">
                          {isDemo ? (isRTL ? 'المتجر التجريبي' : 'Demo Store') : currentUser.name}
                        </p>
                        <p className="text-[11px] text-slate-600 truncate" dir="ltr">
                          {currentUser.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onNavigate('settings');
                        }}
                        className="w-full px-3.5 py-2.5 min-h-[44px] sm:min-h-0 text-start text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Settings className="w-4 h-4 text-slate-600" />
                        <span>{t('nav.settings')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          if (isDemo) onExitDemo();
                          else onLogout();
                        }}
                        className="w-full px-3.5 py-2.5 min-h-[44px] sm:min-h-0 text-start text-sm text-rose-600 hover:bg-rose-50/70 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{isDemo ? t('demo.exitDemo') : t('nav.logout')}</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          {/* Expandable Mobile Search Row (strictly < md) */}
          <AnimatePresence>
            {mobileSearchOpen && activeScreen !== 'orders' && (
              <motion.div
                ref={mobileSearchRef}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18, ease: FAST_EASE }}
                className="md:hidden bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-3 py-2.5"
              >
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    autoFocus
                    value={globalSearch}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      onGlobalSearchChange(e.target.value);
                      setSearchFocused(true);
                    }}
                    onKeyDown={handleSearchKeyDown}
                    placeholder={t('header.searchPlaceholder')}
                    className="w-full ps-10 pe-10 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED]"
                  />
                  {globalSearch && (
                    <button
                      type="button"
                      onClick={() => onGlobalSearchChange('')}
                      className="absolute end-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-700 cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  {renderQuickSearchDropdown()}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
