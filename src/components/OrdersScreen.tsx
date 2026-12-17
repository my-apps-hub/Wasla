import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Search,
  RotateCcw,
  Download,
  Calendar,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Plus,
  Pencil,
  Ban,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Sparkles,
} from 'lucide-react';
import { Order, OrderStatus, SocialPlatform } from '../types';
import {
  formatDisplayDate,
  formatItemCount,
  localizeCity,
  useLanguage,
} from '../i18n/LanguageContext';
import {
  BidiText,
  CurrencyText,
  FAST_EASE,
  OrderStatusBadge,
  PaymentStatusText,
} from './ui/SharedUI';
import { Button, StatusDropdown } from './ui/Button';

interface OrdersScreenProps {
  orders: Order[];
  isLoading?: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  platformFilter: 'All' | SocialPlatform;
  onPlatformFilterChange: (platform: 'All' | SocialPlatform) => void;
  onOpenOrder: (orderId: string) => void;
  onCreateOrder: () => void;
  onOpenAIExtractor: () => void;
  onEditOrder: (order: Order) => void;
  onUpdateStatus: (orderId: string, newStatus: OrderStatus) => Promise<void> | void;
  onRequestCancelOrder: (order: Order) => void;
}

type StatusFilter = 'All' | OrderStatus;
type DateFilter = 'all' | 'today' | '7d' | '30d';
type SortField = 'id' | 'customerName' | 'isoDate' | 'total' | 'status';
type SortDir = 'asc' | 'desc';

const STATUS_TABS: StatusFilter[] = [
  'All',
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const PLATFORM_OPTIONS: ('All' | SocialPlatform)[] = [
  'All',
  'Instagram',
  'WhatsApp',
  'Facebook',
  'TikTok',
];

const PAGE_SIZE = 6;

export function OrdersScreen({
  orders,
  isLoading = false,
  searchQuery,
  onSearchChange,
  platformFilter,
  onPlatformFilterChange,
  onOpenOrder,
  onCreateOrder,
  onOpenAIExtractor,
  onEditOrder,
  onUpdateStatus,
  onRequestCancelOrder,
}: OrdersScreenProps) {
  const { lang, t, statusLabel, isRTL } = useLanguage();
  const prefersReduced = useReducedMotion();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [sortField, setSortField] = useState<SortField>('isoDate');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);

  const statusCounts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      All: orders.length,
      Pending: 0,
      Confirmed: 0,
      Processing: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
    };
    orders.forEach((o) => {
      map[o.status] += 1;
    });
    return map;
  }, [orders]);

  const filteredAndSortedOrders = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const maxIso = orders.reduce(
      (max, o) => (o.isoDate > max ? o.isoDate : max),
      new Date().toISOString().slice(0, 10)
    );
    const refDate = new Date(`${maxIso}T00:00:00Z`).getTime();

    const filtered = orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) {
        return false;
      }

      if (platformFilter !== 'All' && (order.platform || 'WhatsApp') !== platformFilter) {
        return false;
      }

      if (q) {
        const matchId = order.id.toLowerCase().includes(q);
        const matchName = order.customerName.toLowerCase().includes(q);
        const matchCity = order.city.toLowerCase().includes(q);
        if (!matchId && !matchName && !matchCity) {
          return false;
        }
      }

      if (dateFilter !== 'all') {
        const orderTime = new Date(`${order.isoDate}T00:00:00Z`).getTime();
        const diffDays = Math.round((refDate - orderTime) / (1000 * 60 * 60 * 24));
        if (dateFilter === 'today' && diffDays > 0) return false;
        if (dateFilter === '7d' && diffDays > 7) return false;
        if (dateFilter === '30d' && diffDays > 30) return false;
      }

      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'total') {
        cmp = a.total - b.total;
      } else if (sortField === 'isoDate') {
        cmp = a.isoDate.localeCompare(b.isoDate);
        if (cmp === 0) cmp = a.id.localeCompare(b.id);
      } else {
        cmp = String(a[sortField]).localeCompare(String(b[sortField]));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [orders, searchQuery, statusFilter, platformFilter, dateFilter, sortField, sortDir]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedOrders.length / PAGE_SIZE)
  );

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, platformFilter, dateFilter, sortField, sortDir]);

  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredAndSortedOrders.slice(start, start + PAGE_SIZE);
  }, [filteredAndSortedOrders, page]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'All' ||
    platformFilter !== 'All' ||
    dateFilter !== 'all';

  const handleResetFilters = () => {
    onSearchChange('');
    setStatusFilter('All');
    onPlatformFilterChange('All');
    setDateFilter('all');
    setPage(1);
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'total' || field === 'isoDate' ? 'desc' : 'asc');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#1D63ED]" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#1D63ED]" />
    );
  };

  const handleExportCsv = () => {
    const headers = ['Order ID', 'Customer', 'City', 'Date', 'Total (EGP)', 'Payment Status', 'Order Status'];
    const rows = filteredAndSortedOrders.map((o) => [
      o.id,
      `"${o.customerName.replace(/"/g, '""')}"`,
      `"${o.city.replace(/"/g, '""')}"`,
      `"${o.date}"`,
      String(o.total),
      o.paymentStatus,
      o.status,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wasla-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: FAST_EASE }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {t('orders.title')}
            </h1>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-slate-100 border border-[#E2E8F0] text-xs font-mono font-semibold text-slate-700 tabular-nums">
              <BidiText>
                {platformFilter !== 'All'
                  ? `${filteredAndSortedOrders.length} / ${orders.length}`
                  : orders.length}
              </BidiText>
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            {t('orders.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenAIExtractor}
            icon={<Sparkles className="w-4 h-4 text-[#1D63ED]" />}
          >
            {t('orders.aiExtract')}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCsv}
            disabled={filteredAndSortedOrders.length === 0}
            icon={<Download className="w-4 h-4 text-slate-600" />}
          >
            {t('orders.exportCsv')}
          </Button>

          <Button
            variant="primary"
            size="sm"
            rotateIconOnHover
            onClick={onCreateOrder}
            icon={<Plus className="w-4 h-4" />}
          >
            {t('orders.createOrder')}
          </Button>
        </div>
      </div>

      {/* Search & Filters Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-600 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('orders.searchPlaceholder')}
              className="w-full ps-10 pe-9 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={isRTL ? 'مسح البحث' : 'Clear search query'}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={platformFilter}
              onChange={(e) =>
                onPlatformFilterChange(e.target.value as 'All' | SocialPlatform)
              }
              aria-label={isRTL ? 'تصفية حسب المنصة' : 'Filter by platform'}
              className="px-3 py-2.5 min-h-[44px] sm:min-h-0 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-slate-700 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all cursor-pointer"
            >
              {PLATFORM_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p === 'All'
                    ? isRTL
                      ? 'كل المنصات'
                      : 'All Platforms'
                    : p}
                </option>
              ))}
            </select>

            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-600 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as DateFilter)}
                aria-label={isRTL ? 'تصفية حسب التاريخ' : 'Filter by date range'}
                className="ps-9 pe-7 py-2.5 min-h-[44px] sm:min-h-0 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-slate-700 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] transition-all cursor-pointer"
              >
                <option value="all">{isRTL ? 'كل التواريخ' : 'All Dates'}</option>
                <option value="today">{isRTL ? 'أحدث يوم' : 'Latest Day'}</option>
                <option value="7d">{isRTL ? 'آخر 7 أيام' : 'Last 7 Days'}</option>
                <option value="30d">{isRTL ? 'آخر 30 يوم' : 'Last 30 Days'}</option>
              </select>
            </div>

            <motion.button
              type="button"
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                hasActiveFilters
                  ? 'bg-white border-[#E2E8F0] text-slate-700 hover:bg-slate-50 cursor-pointer'
                  : 'bg-slate-50 border-slate-200/70 text-slate-600 opacity-60 cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t('orders.resetFilters')}</span>
            </motion.button>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-slate-600">
              {isRTL ? 'عوامل التصفية النشطة:' : 'Active filters:'}
            </span>
            {platformFilter !== 'All' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#1552CC] font-semibold">
                <span>
                  {isRTL ? 'المنصة:' : 'Platform:'} {platformFilter}
                </span>
                <button
                  type="button"
                  onClick={() => onPlatformFilterChange('All')}
                  aria-label={isRTL ? 'إزالة تصفية المنصة' : 'Clear platform filter'}
                  className="p-0.5 rounded hover:bg-blue-100 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {statusFilter !== 'All' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#1552CC] font-semibold">
                <span>
                  {isRTL ? 'الحالة:' : 'Status:'} {statusLabel(statusFilter)}
                </span>
                <button
                  type="button"
                  onClick={() => setStatusFilter('All')}
                  aria-label={isRTL ? 'إزالة تصفية الحالة' : 'Clear status filter'}
                  className="p-0.5 rounded hover:bg-blue-100 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {dateFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#1552CC] font-semibold">
                <span>
                  {isRTL ? 'التاريخ:' : 'Date:'}{' '}
                  {dateFilter === 'today'
                    ? isRTL
                      ? 'أحدث يوم'
                      : 'Latest Day'
                    : dateFilter === '7d'
                    ? isRTL
                      ? 'آخر 7 أيام'
                      : 'Last 7 Days'
                    : isRTL
                    ? 'آخر 30 يوم'
                    : 'Last 30 Days'}
                </span>
                <button
                  type="button"
                  onClick={() => setDateFilter('all')}
                  aria-label={isRTL ? 'إزالة تصفية التاريخ' : 'Clear date filter'}
                  className="p-0.5 rounded hover:bg-blue-100 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {searchQuery.trim().length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#1552CC] font-semibold">
                <span>
                  {isRTL ? 'بحث:' : 'Search:'} &ldquo;{searchQuery.trim()}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label={isRTL ? 'مسح نص البحث' : 'Clear search filter'}
                  className="p-0.5 rounded hover:bg-blue-100 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        )}

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab;
            const tabLabel =
              tab === 'All' ? (isRTL ? 'الكل' : 'All') : statusLabel(tab);
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`relative px-3.5 py-2 min-h-[44px] sm:min-h-0 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                  isActive ? 'text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="orders-filter-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 bg-[#1D63ED] rounded-xl shadow-xs"
                  />
                )}
                <span className="relative z-10">{tabLabel}</span>
                <span
                  className={`relative z-10 font-mono text-[11px] tabular-nums ${
                    isActive ? 'text-white/90' : 'text-slate-600'
                  }`}
                >
                  {statusCounts[tab]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders Table / Loading / Empty State */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <div key="loading-state" className="p-6 space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-12 rounded-xl bg-slate-100 animate-pulse"
                />
              ))}
            </div>
          ) : filteredAndSortedOrders.length === 0 ? (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: FAST_EASE }}
              className="py-16 px-6 flex flex-col items-center justify-center text-center"
            >
              <div className="w-20 h-20 rounded-2xl bg-blue-50/80 border border-blue-100 flex items-center justify-center mb-5">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 40 40"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <rect
                    x="6"
                    y="10"
                    width="24"
                    height="22"
                    rx="4"
                    stroke="#1D63ED"
                    strokeWidth="2"
                    fill="#FFFFFF"
                  />
                  <path d="M6 16H30" stroke="#1D63ED" strokeWidth="2" />
                  <circle
                    cx="28"
                    cy="27"
                    r="6.5"
                    fill="#EFF6FF"
                    stroke="#1D63ED"
                    strokeWidth="2"
                  />
                  <path
                    d="M32.5 31.5L36 35"
                    stroke="#1D63ED"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <h3 className="font-display text-lg font-bold text-slate-900">
                {orders.length === 0
                  ? isRTL
                    ? 'لا توجد طلبات في متجرك حتى الآن'
                    : 'No orders in your store yet'
                  : isRTL
                  ? 'لم يتم العثور على طلبات مطابقة'
                  : 'No matching orders found'}
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 max-w-md leading-relaxed">
                {orders.length === 0
                  ? isRTL
                    ? 'ابدأ بإضافة أول طلب يدوياً أو استخدم الاستخراج الذكي من الأعلى لتحويل رسائل العملاء إلى طلبات جاهزة.'
                    : 'Create your first order manually or use AI Extract Order above to turn a customer message into an order.'
                  : isRTL
                  ? 'لم نعثر على طلبات تطابق معايير البحث أو التصفية الحالية. امسح عوامل التصفية أو أنشئ طلباً جديداً.'
                  : "We couldn't find any orders matching your current search or filter criteria. Clear your filters or create a new order."}
              </p>

              <div className="mt-6 flex items-center justify-center">
                {orders.length === 0 || !hasActiveFilters ? (
                  <Button
                    variant="primary"
                    rotateIconOnHover
                    onClick={onCreateOrder}
                    icon={<Plus className="w-4 h-4" />}
                  >
                    {t('orders.createOrder')}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    onClick={handleResetFilters}
                    icon={<RotateCcw className="w-4 h-4" />}
                  >
                    {t('orders.resetFilters')}
                  </Button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="table-state"
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {/* Mobile Stacked Order Cards (< md) */}
              <div className="md:hidden divide-y divide-slate-100">
                {paginatedOrders.map((order) => {
                  const totalQty = order.items.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                  );
                  const isTerminal =
                    order.status === 'Delivered' || order.status === 'Cancelled';
                  const isOverdue =
                    (order.status === 'Pending' || order.status === 'Processing') &&
                    (Date.now() - new Date(`${order.isoDate}T00:00:00Z`).getTime()) /
                      (1000 * 60 * 60 * 24) >=
                      3;

                  return (
                    <div
                      key={`m-${order.id}`}
                      onClick={() => onOpenOrder(order.id)}
                      className="p-4 space-y-3 hover:bg-blue-50/30 transition-colors cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#1D63ED]">
                              <BidiText>{order.id}</BidiText>
                            </span>
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              {order.platform || 'WhatsApp'}
                            </span>
                            {isOverdue && (
                              <span className="text-[11px] font-medium text-amber-800">
                                · {isRTL ? 'يحتاج متابعة' : 'Needs follow-up'}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-semibold text-slate-900 mt-1 break-words">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {localizeCity(order.city, lang)} · {formatItemCount(totalQty, lang)} ·{' '}
                            {formatDisplayDate(order.isoDate, lang)}
                          </p>
                        </div>

                        <div className="text-end shrink-0">
                          <p className="text-sm font-bold text-slate-900">
                            <CurrencyText amount={order.total} />
                          </p>
                          <div className="mt-0.5">
                            <PaymentStatusText status={order.paymentStatus} />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <div
                          onClick={(e) => {
                            if (!isTerminal) e.stopPropagation();
                          }}
                        >
                          <StatusDropdown
                            status={order.status}
                            disabled={isTerminal}
                            ariaLabel={`Change status for ${order.id}`}
                            onSelect={(nextStatus) => {
                              if (nextStatus === 'Cancelled') {
                                onRequestCancelOrder(order);
                              } else {
                                onUpdateStatus(order.id, nextStatus);
                              }
                            }}
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="secondary"
                            size="xs"
                            icon={<Eye className="w-4 h-4" />}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenOrder(order.id);
                            }}
                          >
                            {isRTL ? 'عرض' : 'View'}
                          </Button>

                          {!isTerminal && (
                            <>
                              <Button
                                variant="icon"
                                tooltip={isRTL ? 'تعديل الطلب' : 'Edit order'}
                                aria-label={`Edit ${order.id}`}
                                icon={<Pencil className="w-4 h-4" />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEditOrder(order);
                                }}
                              />
                              <Button
                                variant="danger-icon"
                                tooltip={isRTL ? 'إلغاء الطلب' : 'Cancel order'}
                                aria-label={`Cancel ${order.id}`}
                                icon={<Ban className="w-4 h-4" />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRequestCancelOrder(order);
                                }}
                              />
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table (>= md) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-start border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]/80 text-xs font-medium text-slate-600">
                      <th className="py-3.5 px-5 sm:px-6">
                        <button
                          type="button"
                          onClick={() => toggleSort('id')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                        >
                          <span>{isRTL ? 'رقم الطلب' : 'Order ID'}</span>
                          {renderSortIcon('id')}
                        </button>
                      </th>
                      <th className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => toggleSort('customerName')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                        >
                          <span>{isRTL ? 'العميل' : 'Customer'}</span>
                          {renderSortIcon('customerName')}
                        </button>
                      </th>
                      <th className="py-3.5 px-4 hidden md:table-cell">{isRTL ? 'المنتجات' : 'Items'}</th>
                      <th className="py-3.5 px-4 hidden sm:table-cell">
                        <button
                          type="button"
                          onClick={() => toggleSort('isoDate')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                        >
                          <span>{isRTL ? 'التاريخ' : 'Date'}</span>
                          {renderSortIcon('isoDate')}
                        </button>
                      </th>
                      <th className="py-3.5 px-4 text-end">
                        <button
                          type="button"
                          onClick={() => toggleSort('total')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer ms-auto whitespace-nowrap"
                        >
                          <span>{isRTL ? 'الإجمالي' : 'Total'}</span>
                          {renderSortIcon('total')}
                        </button>
                      </th>
                      <th className="py-3.5 px-4 hidden lg:table-cell">{isRTL ? 'الدفع' : 'Payment'}</th>
                      <th className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => toggleSort('status')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                        >
                          <span>{isRTL ? 'الحالة' : 'Status'}</span>
                          {renderSortIcon('status')}
                        </button>
                      </th>
                      <th className="py-3.5 px-5 sm:px-6 text-end">{isRTL ? 'إجراءات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    <AnimatePresence initial={false}>
                      {paginatedOrders.map((order) => {
                        const totalQty = order.items.reduce(
                          (sum, item) => sum + item.quantity,
                          0
                        );
                        const isTerminal =
                          order.status === 'Delivered' || order.status === 'Cancelled';
                        const isOverdue =
                          (order.status === 'Pending' || order.status === 'Processing') &&
                          (Date.now() - new Date(`${order.isoDate}T00:00:00Z`).getTime()) /
                            (1000 * 60 * 60 * 24) >=
                            3;

                        return (
                          <motion.tr
                            key={order.id}
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.2, ease: FAST_EASE }}
                            onClick={() => onOpenOrder(order.id)}
                            className="group hover:bg-blue-50/40 transition-colors cursor-pointer"
                          >
                            <td className="py-4 px-5 sm:px-6 whitespace-nowrap">
                              <p className="font-mono text-xs font-semibold text-[#1D63ED] group-hover:underline">
                                <BidiText>{order.id}</BidiText>
                              </p>
                              <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                                {order.platform || 'WhatsApp'}
                              </p>
                            </td>
                            <td className="py-4 px-4">
                              <p className="font-medium text-slate-900 whitespace-nowrap">
                                {order.customerName}
                              </p>
                              <p className="text-xs text-slate-600">{localizeCity(order.city, lang)}</p>
                            </td>
                            <td className="py-4 px-4 hidden md:table-cell text-slate-600 tabular-nums whitespace-nowrap">
                              {formatItemCount(totalQty, lang)}
                            </td>
                            <td className="py-4 px-4 hidden sm:table-cell text-slate-600 text-xs whitespace-nowrap">
                              <p>{formatDisplayDate(order.isoDate, lang)}</p>
                              {isOverdue && (
                                <p className="text-[11px] font-medium text-amber-800 mt-0.5">
                                  {isRTL ? 'يحتاج متابعة' : 'Needs follow-up'}
                                </p>
                              )}
                            </td>
                            <td className="py-4 px-4 text-end text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                              <CurrencyText amount={order.total} />
                            </td>
                            <td className="py-4 px-4 hidden lg:table-cell">
                              <PaymentStatusText status={order.paymentStatus} />
                            </td>
                            <td
                              className="py-4 px-4"
                              onClick={(e) => {
                                if (!isTerminal) e.stopPropagation();
                              }}
                            >
                              {isTerminal ? (
                                <OrderStatusBadge status={order.status} />
                              ) : (
                                <StatusDropdown
                                  status={order.status}
                                  disabled={isTerminal}
                                  ariaLabel={`Change status for ${order.id}`}
                                  onSelect={(nextStatus) => {
                                    if (nextStatus === 'Cancelled') {
                                      onRequestCancelOrder(order);
                                    } else {
                                      onUpdateStatus(order.id, nextStatus);
                                    }
                                  }}
                                />
                              )}
                            </td>
                            <td className="py-4 px-5 sm:px-6 text-end">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <Button
                                  variant="secondary"
                                  size="xs"
                                  icon={<Eye className="w-3.5 h-3.5" />}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenOrder(order.id);
                                  }}
                                >
                                  {isRTL ? 'عرض' : 'View'}
                                </Button>

                                {!isTerminal && (
                                  <>
                                    <Button
                                      variant="icon"
                                      tooltip={isRTL ? 'تعديل الطلب' : 'Edit order'}
                                      aria-label={`Edit ${order.id}`}
                                      icon={<Pencil className="w-3.5 h-3.5" />}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onEditOrder(order);
                                      }}
                                    />
                                    <Button
                                      variant="danger-icon"
                                      tooltip={isRTL ? 'إلغاء الطلب' : 'Cancel order'}
                                      aria-label={`Cancel ${order.id}`}
                                      icon={<Ban className="w-3.5 h-3.5" />}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onRequestCancelOrder(order);
                                      }}
                                    />
                                  </>
                                )}
                              </div>
                            </td>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="px-5 sm:px-6 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC]/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-xs text-slate-600 tabular-nums flex flex-wrap items-center gap-1.5">
                  {isRTL ? (
                    <>
                      <span>عرض</span>
                      <BidiText className="font-semibold text-slate-900">
                        {(page - 1) * PAGE_SIZE + 1}
                      </BidiText>
                      <span>إلى</span>
                      <BidiText className="font-semibold text-slate-900">
                        {Math.min(page * PAGE_SIZE, filteredAndSortedOrders.length)}
                      </BidiText>
                      <span>من أصل</span>
                      <BidiText className="font-semibold text-slate-900">
                        {filteredAndSortedOrders.length}
                      </BidiText>
                      <span>طلب</span>
                    </>
                  ) : (
                    <>
                      <span>Showing</span>
                      <span className="font-semibold text-slate-900">
                        {(page - 1) * PAGE_SIZE + 1}
                      </span>
                      <span>to</span>
                      <span className="font-semibold text-slate-900">
                        {Math.min(page * PAGE_SIZE, filteredAndSortedOrders.length)}
                      </span>
                      <span>of</span>
                      <span className="font-semibold text-slate-900">
                        {filteredAndSortedOrders.length}
                      </span>
                      <span>orders</span>
                    </>
                  )}
                </p>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[44px] sm:min-h-0 rounded-lg border border-[#E2E8F0] bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isRTL ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                    <span>{isRTL ? 'السابق' : 'Prev'}</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={`min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:w-8 sm:h-8 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        page === p
                          ? 'bg-[#1D63ED] text-white shadow-xs'
                          : 'bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[44px] sm:min-h-0 rounded-lg border border-[#E2E8F0] bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>{isRTL ? 'التالي' : 'Next'}</span>
                    {isRTL ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
