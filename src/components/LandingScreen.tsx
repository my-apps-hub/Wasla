import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Layers,
  Search,
  RefreshCw,
  Activity,
  Truck,
  TrendingUp,
  ShoppingBag,
  CheckCircle2,
  Clock,
  Sparkles,
  ScanLine,
  MapPin,
  BookOpen,
  X,
  ArrowUpRight,
  Menu,
} from 'lucide-react';
import { Order, ScreenRoute } from '../types';
import { PRODUCT_IMAGES } from '../data/orders';
import {
  WaslaLogo,
  OrderStatusBadge,
  FAST_EASE,
  formatSAR,
} from './ui/SharedUI';

interface LandingScreenProps {
  orders: Order[];
  onOpenLogin: () => void;
  onOpenSignup: () => void;
  onEnterWorkspace: (targetScreen: ScreenRoute, orderId?: string) => void;
  onDemoAction: (label: string) => void;
}

interface JournalArticle {
  id: string;
  index: string;
  category: string;
  readTime: string;
  title: string;
  excerpt: string;
  image: string;
  body: string[];
}

const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'dispatch-sla',
    index: '01.',
    category: 'Operations Playbook',
    readTime: '4 min read',
    title: 'Cutting Riyadh Same-Day Dispatch Times Under 4 Hours',
    excerpt:
      'How structured status handoffs between Pending and Processing cut warehouse idle time across central fulfillment hubs.',
    image: PRODUCT_IMAGES.carafe,
    body: [
      'When store volume climbs past 500 weekly orders, the primary bottleneck rarely sits with last-mile couriers. Instead, orders stall in the handoff between payment confirmation and warehouse picking.',
      'By batching Pending orders every 90 minutes and assigning clear station owners during Processing, operations teams consistently shave 3.5 hours off average dispatch time.',
      'In Wasla, updating an order from Pending to Processing immediately logs the operator timestamp and surfaces live completion ratios so leads spot queue spikes before cutoff.',
    ],
  },
  {
    id: 'cod-verification',
    index: '02.',
    category: 'Fulfillment Strategy',
    readTime: '5 min read',
    title: 'Reducing Cash-on-Delivery Return Rates Across KSA',
    excerpt:
      'Practical verification checkpoints and proactive SMSA/Aramex waybill tracking that protect margin on COD orders.',
    image: PRODUCT_IMAGES.coffee,
    body: [
      'Cash on Delivery remains popular across Riyadh, Jeddah, and regional cities, but unverified COD orders drive disproportionate return-to-origin shipping costs.',
      'Flagging Pending COD orders directly in your Orders Management queue lets support staff confirm delivery windows before courier pickup.',
      'Pairing clear address validation with instant Shipped notifications boosts first-attempt delivery success above 96%.',
    ],
  },
  {
    id: 'packaging-qa',
    index: '03.',
    category: 'Warehouse QA',
    readTime: '3 min read',
    title: 'Structuring Multi-Item Ceramic & Lifestyle Packaging',
    excerpt:
      'A lightweight SKU inspection checklist for fragile orders before sealing waybills at dispatch.',
    image: PRODUCT_IMAGES.diffuser,
    body: [
      'Orders combining ceramic drinkware, specialty coffee tins, and glass home diffusers require standardized protective inserts to prevent transit damage.',
      'Before advancing an order to Shipped, packers verify every SKU count against the Ordered Items card in Wasla.',
      'Consistent item-level QA keeps refund cancellations low and maintains clean customer satisfaction across repeat buyers.',
    ],
  },
];

export function LandingScreen({
  orders,
  onOpenLogin,
  onOpenSignup,
  onEnterWorkspace,
  onDemoAction,
}: LandingScreenProps) {
  const [activeFocusId, setActiveFocusId] = useState<string>('featured-order');
  const [inspectorOrderId, setInspectorOrderId] = useState<string>('#WSL-4082');
  const [selectedArticle, setSelectedArticle] = useState<JournalArticle | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const featuredOrder =
    orders.find((o) => o.id === '#WSL-4082') || orders[0];

  const liveMetrics = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'Pending').length;
    const delivered = orders.filter((o) => o.status === 'Delivered').length;
    const totalOrders = orders.length;
    const totalSalesSAR = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);
    const completionPct =
      orders.length > 0 ? Math.round((delivered / orders.length) * 100) : 0;

    return {
      totalOrders,
      totalSalesSAR,
      pending,
      completionPct,
    };
  }, [orders]);

  const focusCards = [
    {
      id: 'featured-order',
      tag: `Order ${featuredOrder.id}`,
      title: `${featuredOrder.id} · ${featuredOrder.status}`,
      metric: formatSAR(featuredOrder.total),
      caption: `${featuredOrder.customerName} · ${featuredOrder.city}`,
      icon: Truck,
      iconBg: 'bg-indigo-50 text-indigo-600',
      actionLabel: 'Inspect order',
      onAction: () => onEnterWorkspace('order-details', featuredOrder.id),
    },
    {
      id: 'revenue-pulse',
      tag: 'Active Revenue',
      title: 'Store Net Sales',
      metric: formatSAR(liveMetrics.totalSalesSAR),
      caption: 'Excludes cancelled orders',
      icon: TrendingUp,
      iconBg: 'bg-emerald-50 text-emerald-600',
      actionLabel: 'Open analytics',
      onAction: () => onEnterWorkspace('dashboard'),
    },
    {
      id: 'total-orders',
      tag: 'Order Volume',
      title: 'Total Store Orders',
      metric: liveMetrics.totalOrders.toLocaleString('en-US'),
      caption: 'Synced workspace records',
      icon: ShoppingBag,
      iconBg: 'bg-blue-50 text-[#1D63ED]',
      actionLabel: 'View orders',
      onAction: () => onEnterWorkspace('orders'),
    },
    {
      id: 'completion-rate',
      tag: 'Fulfillment Rate',
      title: 'Completion Rate',
      metric: `${liveMetrics.completionPct}%`,
      caption: 'Delivered across active orders',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      actionLabel: 'Check status',
      onAction: () => onEnterWorkspace('dashboard'),
    },
    {
      id: 'pending-queue',
      tag: 'Dispatch Queue',
      title: 'Pending Orders',
      metric: `${liveMetrics.pending}`,
      caption: 'Awaiting packing confirmation',
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-600',
      actionLabel: 'Manage queue',
      onAction: () => onEnterWorkspace('orders'),
    },
  ];

  const inspectorSamples = useMemo(() => {
    const preferredIds = ['#WSL-4082', '#WSL-4084', '#WSL-4081', '#WSL-4080'];
    const found = preferredIds
      .map((id) => orders.find((o) => o.id === id))
      .filter((o): o is Order => Boolean(o));
    return found.length > 0 ? found : orders.slice(0, 4);
  }, [orders]);

  const inspectedOrder =
    inspectorSamples.find((o) => o.id === inspectorOrderId) || inspectorSamples[0];

  const inspectorStepIndex =
    inspectedOrder.status === 'Pending'
      ? 0
      : inspectedOrder.status === 'Processing'
      ? 1
      : inspectedOrder.status === 'Shipped'
      ? 2
      : inspectedOrder.status === 'Delivered'
      ? 3
      : -1;

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: FAST_EASE }}
      className="min-h-screen bg-[#F8FAFC] text-slate-900"
    >
      {/* 1. Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => scrollToSection('overview')}
            className="cursor-pointer focus:outline-none"
          >
            <WaslaLogo size="md" />
          </button>

          {/* Desktop Quick Section Links */}
          <nav
            aria-label="Primary landing navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'live-inspector', label: 'Live Inspector' },
              { id: 'modules', label: 'Modules' },
              { id: 'ops-journal', label: 'Ops Journal' },
            ].map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="hover:text-[#1D63ED] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Right Auth & Demo Workspace Actions */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 transition-colors cursor-pointer whitespace-nowrap"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={onOpenSignup}
              className="px-3.5 py-2 rounded-xl text-sm font-semibold text-[#1D63ED] bg-blue-50/80 hover:bg-blue-100/70 transition-colors cursor-pointer whitespace-nowrap"
            >
              Sign up
            </button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              onClick={() => onEnterWorkspace('dashboard')}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#1D63ED] hover:bg-[#1552CC] shadow-sm shadow-[#1D63ED]/25 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
            >
              <span>Enter Demo Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="sm:hidden p-2 rounded-xl border border-[#E2E8F0] text-slate-700 bg-white cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: FAST_EASE }}
              className="sm:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-3 overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-2 text-sm font-medium text-slate-700">
                <button
                  type="button"
                  onClick={() => scrollToSection('overview')}
                  className="px-3 py-2 rounded-lg bg-[#F8FAFC] text-left"
                >
                  Overview
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('live-inspector')}
                  className="px-3 py-2 rounded-lg bg-[#F8FAFC] text-left"
                >
                  Live Inspector
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('modules')}
                  className="px-3 py-2 rounded-lg bg-[#F8FAFC] text-left"
                >
                  Modules
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('ops-journal')}
                  className="px-3 py-2 rounded-lg bg-[#F8FAFC] text-left"
                >
                  Ops Journal
                </button>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="flex-1 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-slate-700"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={onOpenSignup}
                  className="flex-1 py-2.5 rounded-xl bg-blue-50 text-[#1D63ED] text-sm font-semibold"
                >
                  Sign up
                </button>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('dashboard')}
                  className="flex-1 py-2.5 rounded-xl bg-[#1D63ED] text-white text-sm font-semibold"
                >
                  Demo
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Editorial Hero Section */}
      <section id="overview" className="pt-12 sm:pt-16 pb-10 px-4 sm:px-8 max-w-[1440px] mx-auto">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: FAST_EASE }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-medium text-slate-600 shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#1D63ED]" />
            <span>A little closer to effortless commerce</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.06, ease: FAST_EASE }}
            className="mt-6 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-slate-900 tracking-tight leading-[1.1] text-balance"
          >
            Manage every order. From checkout to doorstep.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.12, ease: FAST_EASE }}
            className="mt-5 text-base sm:text-lg text-slate-500 leading-relaxed max-w-2xl mx-auto"
          >
            Wasla unifies live order tracking, customer shipping details, and daily SAR sales performance in one clear workspace built for fast-moving e-commerce teams.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.18, ease: FAST_EASE }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              onClick={() => onEnterWorkspace('dashboard')}
              className="px-6 py-3 rounded-xl bg-[#1D63ED] hover:bg-[#1552CC] text-white text-sm font-semibold shadow-md shadow-[#1D63ED]/25 inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              onClick={() => scrollToSection('live-inspector')}
              className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-[#E2E8F0] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ScanLine className="w-4 h-4 text-[#1D63ED]" />
              <span>Inspect Live Order</span>
            </motion.button>
          </motion.div>
        </div>

        {/* Interactive "In Focus" Showcase Strip (Inspired by Clovera's Focus Cards) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24, ease: FAST_EASE }}
          className="mt-14"
        >
          <div className="flex items-center justify-between mb-4 px-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Live Store Highlights
            </p>
            <p className="text-xs text-slate-500">
              Hover or click any card to focus
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-stretch">
            {focusCards.map((card) => {
              const Icon = card.icon;
              const isFocused = activeFocusId === card.id;

              return (
                <motion.div
                  key={card.id}
                  layout
                  onMouseEnter={() => setActiveFocusId(card.id)}
                  onClick={() => {
                    if (isFocused) {
                      card.onAction();
                    } else {
                      setActiveFocusId(card.id);
                    }
                  }}
                  animate={{
                    scale: isFocused ? 1.025 : 1,
                    y: isFocused ? -4 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className={`relative rounded-2xl p-5 cursor-pointer flex flex-col justify-between transition-colors ${
                    isFocused
                      ? 'bg-white border-2 border-[#1D63ED] shadow-[0_20px_40px_-14px_rgba(29,99,237,0.25)] z-10'
                      : 'bg-white/90 border border-[#E2E8F0] hover:border-slate-300'
                  }`}
                >
                  {isFocused && (
                    <motion.div
                      layoutId="focus-card-highlight"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-b from-blue-50/40 to-transparent pointer-events-none"
                    />
                  )}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2 min-h-[26px]">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${card.iconBg}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      {isFocused ? (
                        <motion.span
                          layoutId="in-focus-badge"
                          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                          className="px-2.5 py-0.5 rounded-full bg-[#1D63ED] text-white text-[11px] font-semibold whitespace-nowrap"
                        >
                          In focus
                        </motion.span>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-400 truncate">
                          {card.tag}
                        </span>
                      )}
                    </div>

                    <div className="mt-4">
                      <p className="text-xs font-medium text-slate-500">
                        {card.title}
                      </p>
                      <p className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                        {card.metric}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 truncate">
                      {card.caption}
                    </span>
                    {isFocused && (
                      <span className="text-xs font-semibold text-[#1D63ED] inline-flex items-center gap-0.5 shrink-0">
                        <span>{card.actionLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* 4 Quick Service Cards Row */}
        <div
          id="modules"
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 scroll-mt-24"
        >
          {[
            {
              title: 'Unified Order Hub',
              desc: 'Track orders from creation to delivery in one place.',
              icon: Layers,
              onClick: () => onEnterWorkspace('orders'),
            },
            {
              title: 'Smart Order Lookup',
              desc: 'Instant search by Order ID (#WSL-4082) or customer name.',
              icon: Search,
              onClick: () => onEnterWorkspace('orders'),
            },
            {
              title: 'Real-Time Status Sync',
              desc: 'Update statuses and sync across lists and logs immediately.',
              icon: RefreshCw,
              onClick: () => onEnterWorkspace('order-details', '#WSL-4082'),
            },
            {
              title: 'Daily Store Pulse',
              desc: 'Monitor revenue (SAR), pending tasks, and completion rates at a glance.',
              icon: Activity,
              onClick: () => onEnterWorkspace('dashboard'),
            },
          ].map((service, idx) => {
            const Icon = service.icon;
            return (
              <motion.button
                key={service.title}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.34, delay: idx * 0.06, ease: FAST_EASE }}
                whileHover={{ y: -3 }}
                onClick={service.onClick}
                className="text-left bg-white border border-[#E2E8F0] hover:border-[#1D63ED]/40 hover:shadow-[0_12px_24px_-12px_rgba(29,99,237,0.18)] rounded-2xl p-5 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center group-hover:bg-[#1D63ED] group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 mt-4">
                    {service.title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                    {service.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#1D63ED]">
                  <span>Open module</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* 2. Interactive Feature Spotlight: "Wasla Live Inspector" */}
      <section
        id="live-inspector"
        className="py-14 sm:py-18 px-4 sm:px-8 max-w-[1440px] mx-auto scroll-mt-20"
      >
        <div className="bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-[#E2E8F0]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1D63ED]">
                Wasla Live Inspector
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-2 text-balance">
                See an Order. Track Its Story.
              </h2>
            </div>
            <p className="text-sm text-slate-500 max-w-md leading-relaxed">
              Select any live order below to inspect courier milestones, item breakdown, and shipping coordinates before opening it in the full workspace.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Selector Column */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                {inspectorSamples.map((sample) => {
                  const isSelected = sample.id === inspectedOrder.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => setInspectorOrderId(sample.id)}
                      className={`relative w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/70 border-[#1D63ED] shadow-xs'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono text-sm font-bold text-slate-900">
                            {sample.id}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-sm font-medium text-slate-700 truncate">
                            {sample.customerName}
                          </span>
                        </div>
                        <OrderStatusBadge status={sample.status} />
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                        <span>{sample.city}, KSA</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {formatSAR(sample.total)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Synced with Workspace State
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Changes made inside Order Details reflect here instantly.
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#1D63ED] shrink-0">
                  SAR
                </span>
              </div>
            </div>

            {/* Right Interactive Preview Card */}
            <div className="lg:col-span-7 relative rounded-2xl bg-gradient-to-br from-[#F8FAFC] to-white border border-[#E2E8F0] p-6 sm:p-7 overflow-hidden flex flex-col justify-between">
              {/* Subtle animated scanner line across top */}
              <motion.div
                key={`scan-${inspectedOrder.id}`}
                initial={{ top: '0%', opacity: 0.7 }}
                animate={{ top: '100%', opacity: 0 }}
                transition={{ duration: 1.1, ease: FAST_EASE }}
                className="pointer-events-none absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#1D63ED] to-transparent z-20"
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={inspectedOrder.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: FAST_EASE }}
                  className="space-y-6"
                >
                  {/* Top Bar of Inspector Card */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 font-mono">
                          Order {inspectedOrder.id}
                        </h3>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-xs font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{inspectedOrder.city}, KSA · {inspectedOrder.status}</span>
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5">
                        Placed {inspectedOrder.date} · {inspectedOrder.paymentMethod}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-slate-400">Order Total</p>
                      <p className="font-display text-2xl font-bold text-slate-900 font-mono tabular-nums">
                        {formatSAR(inspectedOrder.total)}
                      </p>
                    </div>
                  </div>

                  {/* Mini Progress Stepper */}
                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2.5">
                      {(['Pending', 'Processing', 'Shipped', 'Delivered'] as const).map(
                        (step, idx) => (
                          <span
                            key={step}
                            className={
                              idx <= inspectorStepIndex
                                ? 'text-[#1D63ED] font-semibold'
                                : 'text-slate-400'
                            }
                          >
                            {step}
                          </span>
                        )
                      )}
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{
                          scaleX:
                            inspectorStepIndex < 0
                              ? 0
                              : (inspectorStepIndex + 1) / 4,
                        }}
                        transition={{ duration: 0.45, ease: FAST_EASE }}
                        style={{ transformOrigin: 'left' }}
                        className="h-full w-full bg-[#1D63ED] rounded-full"
                      />
                    </div>
                  </div>

                  {/* Customer Shipping Summary */}
                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#1D63ED] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">
                        {inspectedOrder.customerName}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        {inspectedOrder.shippingAddress}
                      </p>
                    </div>
                  </div>

                  {/* Item Breakdown */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-slate-500">
                      Items in Shipment ({inspectedOrder.items.length})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {inspectedOrder.items.map((item) => (
                        <div
                          key={item.id}
                          className="bg-white border border-[#E2E8F0] rounded-xl p-3 flex items-center gap-3"
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-lg object-cover border border-[#E2E8F0] shrink-0 bg-slate-100"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                              Qty {item.quantity} · {formatSAR(item.unitPrice)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-6 pt-5 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Latest event:{' '}
                  <span className="font-medium text-slate-700">
                    {inspectedOrder.activityLog[0]?.title}
                  </span>
                </p>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                  onClick={() =>
                    onEnterWorkspace('order-details', inspectedOrder.id)
                  }
                  className="px-5 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1552CC] text-white text-sm font-semibold shadow-sm shadow-[#1D63ED]/25 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Manage in Full Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. "The Seller's Ops Journal" */}
      <section
        id="ops-journal"
        className="py-12 sm:py-16 px-4 sm:px-8 max-w-[1440px] mx-auto scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D63ED]">
              The Seller&apos;s Ops Journal
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1.5">
              Field notes for faster fulfillment
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onDemoAction('Full Ops Journal Archive')}
            className="text-sm font-semibold text-[#1D63ED] hover:text-[#1552CC] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <span>Browse all guides</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {JOURNAL_ARTICLES.map((article, idx) => (
            <motion.article
              key={article.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.36, delay: idx * 0.08, ease: FAST_EASE }}
              whileHover={{ y: -4 }}
              onClick={() => setSelectedArticle(article)}
              className="bg-white border border-[#E2E8F0] hover:border-[#1D63ED]/40 hover:shadow-[0_14px_28px_-12px_rgba(29,99,237,0.16)] rounded-2xl overflow-hidden transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 border-b border-[#E2E8F0]">
                  <img
                    src={article.image}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-[#1D63ED]">
                      {article.index}
                    </span>
                    <span>{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-2.5 leading-snug group-hover:text-[#1D63ED] transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700 group-hover:text-[#1D63ED]">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read field note</span>
                </span>
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Organized Footer */}
      <footer className="bg-white border-t border-[#E2E8F0] mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-100">
            <div className="md:col-span-5 space-y-3">
              <WaslaLogo size="md" />
              <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
                Order operations, courier milestone tracking, and live SAR revenue visibility built for modern commerce teams across Saudi Arabia.
              </p>
              <p className="text-xs font-mono text-slate-400">
                Riyadh · Jeddah · Dammam · Al-Khobar · Currency: SAR
              </p>
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-slate-400">
                Showcase
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('overview')}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    Overview
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('live-inspector')}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    Live Inspector
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('modules')}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    Modules
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('ops-journal')}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    Ops Journal
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-slate-400">
                Workspace
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('dashboard')}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    Dashboard Overview
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('live-shop')}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    Live Shop
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('orders')}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    Orders Management
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('order-details', '#WSL-4082')}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    Order #WSL-4082 Details
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-slate-400">
                Account &amp; Demo
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    Sign In / Demo (George)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenSignup}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    Create Store Account
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('dashboard')}
                    className="hover:text-[#1D63ED] cursor-pointer"
                  >
                    Enter Demo Workspace
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <span>© 2026 Wasla Commerce Operations. All rights reserved.</span>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => onDemoAction('Privacy Policy')}
                className="hover:text-slate-600 cursor-pointer"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => onDemoAction('Merchant Terms')}
                className="hover:text-slate-600 cursor-pointer"
              >
                Terms
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Journal Article Reader Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedArticle(null)}
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs z-50"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.24, ease: FAST_EASE }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-xl mx-auto bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden z-50"
            >
              <div className="aspect-[16/8] w-full overflow-hidden bg-slate-100 relative">
                <img
                  src={selectedArticle.image}
                  alt={selectedArticle.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  aria-label="Close article"
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-700 flex items-center justify-center shadow-md cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 sm:p-7 space-y-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-[#1D63ED]">
                    {selectedArticle.index}
                  </span>
                  <span>{selectedArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedArticle.readTime}</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                  {selectedArticle.title}
                </h3>
                <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
                  {selectedArticle.body.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(null)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Close note
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedArticle(null);
                      onEnterWorkspace('dashboard');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Try in Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
