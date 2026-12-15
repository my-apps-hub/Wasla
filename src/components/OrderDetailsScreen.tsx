import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Clock,
  PackageCheck,
  Truck,
  CheckCircle2,
  XCircle,
  MapPin,
  Mail,
  Phone,
  CreditCard,
  Printer,
  Package,
  ArrowRight,
  Pencil,
  Ban,
  Lock,
  Copy,
  Check,
  MessageSquare,
  AlertCircle,
  BadgeCheck,
  ExternalLink,
} from 'lucide-react';
import { ActivityLogEntry, Order, OrderStatus } from '../types';
import { subscribeToOrderHistory } from '../lib/orderService';
import { buildWhatsAppHref } from '../data/storeData';
import {
  formatDisplayDate,
  localizeCity,
  localizeTimelineEntry,
  useLanguage,
} from '../i18n/LanguageContext';
import {
  BidiText,
  FAST_EASE,
  OrderStatusBadge,
  PaymentStatusText,
  formatEGP,
} from './ui/SharedUI';

interface OrderDetailsScreenProps {
  order: Order;
  isFirebaseMode?: boolean;
  onBackToOrders: () => void;
  onUpdateStatus: (orderId: string, newStatus: OrderStatus) => Promise<void> | void;
  onEditOrder: (order: Order) => void;
  onRequestCancelOrder: (order: Order) => void;
}

const PROGRESS_STEPS: {
  status: Exclude<OrderStatus, 'Cancelled'>;
  captionEn: string;
  captionAr: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { status: 'Pending', captionEn: 'Order received', captionAr: 'تم استلام الطلب', icon: Clock },
  {
    status: 'Confirmed',
    captionEn: 'Stock reserved',
    captionAr: 'تم حجز المخزون',
    icon: BadgeCheck,
  },
  {
    status: 'Processing',
    captionEn: 'Packing items',
    captionAr: 'جاري التجهيز والتغليف',
    icon: PackageCheck,
  },
  { status: 'Shipped', captionEn: 'With courier', captionAr: 'مع شركة الشحن', icon: Truck },
  {
    status: 'Delivered',
    captionEn: 'Buyer signed',
    captionAr: 'تم التسليم للعميل',
    icon: CheckCircle2,
  },
];

const NON_CANCELLED_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
];

function ProductThumb({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="w-16 h-16 rounded-xl bg-slate-100 border border-[#E2E8F0] flex items-center justify-center shrink-0 text-slate-400">
        <Package className="w-6 h-6" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-16 h-16 rounded-xl object-cover border border-[#E2E8F0] bg-slate-100 shrink-0"
    />
  );
}

export function OrderDetailsScreen({
  order,
  isFirebaseMode = false,
  onBackToOrders,
  onUpdateStatus,
  onEditOrder,
  onRequestCancelOrder,
}: OrderDetailsScreenProps) {
  const { lang, statusLabel, paymentLabel, isRTL } = useLanguage();
  const [pulseKey, setPulseKey] = useState(0);
  const [firestoreHistory, setFirestoreHistory] = useState<ActivityLogEntry[]>([]);
  const [msgLang, setMsgLang] = useState<'en' | 'ar'>(lang);
  const [msgTemplate, setMsgTemplate] = useState<'confirm' | 'shipping' | 'followup'>('confirm');
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [copiedInfo, setCopiedInfo] = useState(false);

  useEffect(() => {
    setMsgLang(lang);
  }, [lang]);

  useEffect(() => {
    if (!isFirebaseMode || !order.docId) {
      setFirestoreHistory([]);
      return;
    }
    const unsubscribe = subscribeToOrderHistory(order.docId, (entries) => {
      setFirestoreHistory(entries);
    });
    return unsubscribe;
  }, [isFirebaseMode, order.docId]);

  const timelineEntries =
    isFirebaseMode && firestoreHistory.length > 0
      ? firestoreHistory
      : order.activityLog;

  const isCancelled = order.status === 'Cancelled';
  const isDelivered = order.status === 'Delivered';
  const isTerminal = isCancelled || isDelivered;

  const currentStepIndex = isCancelled
    ? -1
    : PROGRESS_STEPS.findIndex((s) => s.status === order.status);

  const progressFraction =
    currentStepIndex <= 0 ? 0 : currentStepIndex / (PROGRESS_STEPS.length - 1);

  const nextStepStatus: OrderStatus | null =
    order.status === 'Pending'
      ? 'Confirmed'
      : order.status === 'Confirmed'
      ? 'Processing'
      : order.status === 'Processing'
      ? 'Shipped'
      : order.status === 'Shipped'
      ? 'Delivered'
      : null;

  const handleStatusChange = async (newStatus: OrderStatus) => {
    if (newStatus === order.status || isTerminal) return;
    if (newStatus === 'Cancelled') {
      onRequestCancelOrder(order);
      return;
    }
    setPulseKey((k) => k + 1);
    await onUpdateStatus(order.id, newStatus);
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const isDelayedOrder = (() => {
    if (
      order.status !== 'Pending' &&
      order.status !== 'Confirmed' &&
      order.status !== 'Processing'
    ) {
      return false;
    }
    const orderMs = new Date(`${order.isoDate}T00:00:00Z`).getTime();
    const nowMs = Date.now();
    return Number.isFinite(orderMs) && (nowMs - orderMs) / (1000 * 60 * 60 * 24) >= 3;
  })();

  const activeCommMessage = (() => {
    const firstName = order.customerName.split(' ')[0] || order.customerName;
    const amount = formatEGP(order.total, msgLang);
    const localizedCity = localizeCity(order.city, msgLang);
    const localizedPayment =
      msgLang === 'ar'
        ? order.paymentStatus === 'Paid'
          ? 'مدفوع'
          : order.paymentStatus === 'Refunded'
          ? 'مسترد'
          : 'قيد الانتظار'
        : order.paymentStatus;
    const itemSummary = order.items
      .map((i) => `${i.quantity}x ${i.title}${i.variant ? ` (${i.variant})` : ''}`)
      .join(', ');

    if (msgTemplate === 'confirm') {
      return msgLang === 'ar'
        ? `أهلاً ${firstName}، تم تأكيد طلبك رقم ${order.id} (${itemSummary}) بقيمة إجمالية ${amount}. عنوان التوصيل: ${order.shippingAddress}، ${localizedCity}. شكراً لتسوقك من وصلة!`
        : `Hi ${firstName}, your order ${order.id} (${itemSummary}) totaling ${amount} is confirmed! Delivery to: ${order.shippingAddress}, ${localizedCity}. Thank you for shopping with us!`;
    }

    if (msgTemplate === 'shipping') {
      return msgLang === 'ar'
        ? `أهلاً ${firstName}، تم شحن طلبك رقم ${order.id} إلى ${localizedCity} وهو في طريقه إليك الآن. الإجمالي: ${amount} (${localizedPayment}).`
        : `Hi ${firstName}, shipping update for order ${order.id}: your package is on the way to ${localizedCity}. Total: ${amount} (${localizedPayment}).`;
    }

    if (msgLang === 'ar') {
      switch (order.status) {
        case 'Pending':
          return `أهلاً ${firstName}، استلمنا طلبك رقم ${order.id} بقيمة ${amount} ونرجو تأكيد بيانات التوصيل إلى ${localizedCity} للبدء بالتجهيز.`;
        case 'Confirmed':
          return `أهلاً ${firstName}، تم تأكيد طلبك رقم ${order.id} (${amount}) وحجز المنتجات في المخزون تمهيداً للتغليف.`;
        case 'Processing':
          return `أهلاً ${firstName}، طلبك رقم ${order.id} (${amount}) تم تجهيزه وتغليفه وسيتم تسليمه لشركة الشحن قريباً.`;
        case 'Shipped':
          return `أهلاً ${firstName}، خبر سار! تم شحن طلبك رقم ${order.id} وهو في طريقه إليك في ${localizedCity}. المبلغ الإجمالي: ${amount}.`;
        case 'Delivered':
          return `أهلاً ${firstName}، تم تسليم طلبك رقم ${order.id} بنجاح. نتمنى أن ينال إعجابك ويسعدنا تواصلك معنا دائماً!`;
        case 'Cancelled':
          return `أهلاً ${firstName}، تم إلغاء طلبك رقم ${order.id} (${amount}) وفقاً لطلبك. إذا احتجت أي مساعدة تواصل معنا في أي وقت.`;
      }
    }
    switch (order.status) {
      case 'Pending':
        return `Hi ${firstName}, we received your order ${order.id} (${amount}) and queued it for confirmation & dispatch to ${order.city}. Please reply to confirm delivery details.`;
      case 'Confirmed':
        return `Hi ${firstName}, your order ${order.id} (${amount}) is confirmed and inventory has been reserved for packing.`;
      case 'Processing':
        return `Hi ${firstName}, your order ${order.id} (${amount}) is now being packed and prepared for courier handoff.`;
      case 'Shipped':
        return `Hi ${firstName}, great news! Your order ${order.id} has shipped and is on its way to ${order.city}. Total: ${amount}.`;
      case 'Delivered':
        return `Hi ${firstName}, your order ${order.id} has been delivered! We hope you love it—let us know if we can help with anything else.`;
      case 'Cancelled':
        return `Hi ${firstName}, your order ${order.id} (${amount}) has been cancelled (${order.paymentStatus}). Reach out anytime if you have questions.`;
    }
  })();

  const handleCopyFollowUp = async () => {
    try {
      await navigator.clipboard.writeText(activeCommMessage);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleCopyFullOrderInfo = async () => {
    const lines = isRTL
      ? [
          `الطلب: ${order.id} (${statusLabel(order.status)})`,
          `العميل: ${order.customerName}`,
          `الموبايل: ${order.customerPhone}`,
          `المدينة: ${localizeCity(order.city, lang)}`,
          `العنوان: ${order.shippingAddress}`,
          `المنتجات:`,
          ...order.items.map(
            (i) =>
              `- ${i.quantity}× ${i.title}${i.variant ? ` [${i.variant}]` : ''} (${formatEGP(
                i.unitPrice * i.quantity,
                lang
              )})`
          ),
          `الإجمالي: ${formatEGP(order.total, lang)} (${order.paymentMethod} · ${paymentLabel(order.paymentStatus)})`,
        ]
      : [
          `Order: ${order.id} (${order.status})`,
          `Customer: ${order.customerName}`,
          `Phone: ${order.customerPhone}`,
          `City: ${order.city}`,
          `Address: ${order.shippingAddress}`,
          `Items:`,
          ...order.items.map(
            (i) =>
              `- ${i.quantity}x ${i.title}${i.variant ? ` [${i.variant}]` : ''} (${formatEGP(
                i.unitPrice * i.quantity,
                lang
              )})`
          ),
          `Total: ${formatEGP(order.total, lang)} (${order.paymentMethod} · ${order.paymentStatus})`,
        ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedInfo(true);
      setTimeout(() => setCopiedInfo(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.992 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.992 }}
      transition={{ duration: 0.3, ease: FAST_EASE }}
      className="space-y-6"
    >
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-2">
          <button
            type="button"
            onClick={onBackToOrders}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1D63ED] transition-colors cursor-pointer"
          >
            {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isRTL ? 'العودة إلى الطلبات' : 'Back to Orders'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight inline-flex items-center gap-2">
              <span>{isRTL ? 'طلب' : 'Order'}</span>
              <BidiText className="font-mono">{order.id}</BidiText>
            </h1>
            <OrderStatusBadge
              key={pulseKey}
              status={order.status}
              pulse={pulseKey > 0}
            />
            {order.platform && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 border border-[#E2E8F0] text-xs font-medium text-slate-700">
                {order.platform}
              </span>
            )}
            {isDelayedOrder && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 bg-amber-100/80 border border-amber-300 px-2.5 py-1 rounded-lg">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{isRTL ? 'يحتاج متابعة' : 'Needs follow-up'}</span>
              </span>
            )}
            <span className="text-xs text-slate-600 font-medium inline-flex items-center gap-1.5">
              <span>{isRTL ? 'تاريخ الإنشاء:' : 'Placed on'}</span>
              <span>{formatDisplayDate(order.isoDate, lang)}</span>
            </span>
          </div>
        </div>

        {/* Interactive Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handlePrintInvoice}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>{isRTL ? 'طباعة' : 'Print'}</span>
          </motion.button>

          {!isTerminal ? (
            <>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onEditOrder(order)}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-4 h-4 text-slate-600" />
                <span>{isRTL ? 'تعديل' : 'Edit'}</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onRequestCancelOrder(order)}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <Ban className="w-4 h-4" />
                <span>{isRTL ? 'إلغاء الطلب' : 'Cancel Order'}</span>
              </motion.button>

              <div className="flex items-center gap-2 bg-white border border-[#E2E8F0] rounded-xl px-3 py-1.5">
                <label
                  htmlFor="order-status-select"
                  className="text-xs font-medium text-slate-600 whitespace-nowrap"
                >
                  {isRTL ? 'الحالة:' : 'Status:'}
                </label>
                <select
                  id="order-status-select"
                  value={order.status}
                  onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
                  className="text-sm font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer pe-1"
                >
                  {NON_CANCELLED_STATUSES.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {statusLabel(statusOption)}
                    </option>
                  ))}
                </select>
              </div>

              {nextStepStatus && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                  onClick={() => handleStatusChange(nextStepStatus)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1552CC] text-white text-sm font-semibold shadow-sm shadow-[#1D63ED]/25 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {isRTL
                      ? `تحديث إلى ${statusLabel(nextStepStatus)}`
                      : `Mark as ${nextStepStatus}`}
                  </span>
                  {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </motion.button>
              )}
            </>
          ) : (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700">
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span>
                {isRTL
                  ? `منتهي (${statusLabel(order.status)})`
                  : `Finalized (${order.status})`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Visual Progress Stepper */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6">
        <AnimatePresence mode="wait">
          {isCancelled ? (
            <motion.div
              key="cancelled-banner"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: FAST_EASE }}
              className="flex items-start gap-3.5 rounded-xl bg-rose-50/70 border border-rose-200/80 p-4"
            >
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-rose-900">
                  {isRTL ? 'تم إلغاء الطلب — سجل مقفل' : 'Order Cancelled — Audit Locked'}
                </h2>
                <p className="text-xs text-rose-800 mt-0.5 leading-relaxed">
                  {isRTL ? (
                    <>
                      تم إيقاف تنفيذ الطلب <BidiText className="font-mono">{order.id}</BidiText> وقفله للمراجعة.
                    </>
                  ) : (
                    <>
                      Fulfillment for <BidiText className="font-mono">{order.id}</BidiText> has been halted and locked for audit integrity. Payment status is marked as {order.paymentStatus}.
                    </>
                  )}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="progress-stepper"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display text-sm font-semibold text-slate-900">
                    {isRTL ? 'مراحل تنفيذ الطلب' : 'Fulfillment Progress'}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isDelivered
                      ? isRTL
                        ? 'تم تسليم الطلب واستلامه من العميل.'
                        : 'Order delivered and signed by customer.'
                      : isRTL
                        ? 'اضغط على أي مرحلة أو استخدم قائمة الحالة للتحديث الفوري'
                        : 'Click any stage below or use the status dropdown to update live progress'}
                  </p>
                </div>
                <BidiText className="font-mono text-xs font-semibold text-[#1D63ED] tabular-nums">
                  {isRTL
                    ? `${currentStepIndex + 1} / ${PROGRESS_STEPS.length}`
                    : `Step ${currentStepIndex + 1} of ${PROGRESS_STEPS.length}`}
                </BidiText>
              </div>

              <div className="relative pt-2 pb-1">
                <div className="hidden sm:block absolute top-7 left-10 right-10 h-1 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: progressFraction }}
                    transition={{ duration: 0.5, ease: FAST_EASE }}
                    style={{ transformOrigin: isRTL ? 'right' : 'left' }}
                    className="h-full w-full bg-[#1D63ED] rounded-full"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 relative z-10">
                  {PROGRESS_STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const isCompleted = idx < currentStepIndex;
                    const isCurrent = idx === currentStepIndex;
                    const isReached = idx <= currentStepIndex;

                    return (
                      <button
                        key={step.status}
                        type="button"
                        disabled={isTerminal}
                        onClick={() => handleStatusChange(step.status)}
                        className={`flex flex-col items-start sm:items-center text-start sm:text-center group focus:outline-none ${
                          isTerminal ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <motion.div
                          animate={{ scale: isCurrent ? 1.06 : 1 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
                            isReached
                              ? 'bg-[#1D63ED] text-white border-[#1D63ED] shadow-sm shadow-[#1D63ED]/25'
                              : 'bg-white text-slate-500 border-[#E2E8F0] group-hover:border-slate-300 group-hover:text-slate-700'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </motion.div>

                        <div className="mt-2.5">
                          <p
                            className={`text-xs font-semibold ${
                              isCurrent
                                ? 'text-[#1D63ED]'
                                : isCompleted
                                ? 'text-slate-900'
                                : 'text-slate-600 group-hover:text-slate-800'
                            }`}
                          >
                            {statusLabel(step.status)}
                          </p>
                          <p className="text-[11px] text-slate-600 mt-0.5">
                            {isRTL ? step.captionAr : step.captionEn}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Ordered Items + Activity Timeline */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900">
                {isRTL ? 'المنتجات المطلوبة' : 'Ordered Items'}
              </h2>
              <span className="text-xs font-medium text-slate-600 tabular-nums inline-flex items-center gap-1.5">
                <BidiText>{order.items.reduce((s, i) => s + i.quantity, 0)}</BidiText>
                <span>{isRTL ? 'إجمالي القطع' : 'total units'}</span>
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {order.items.map((item) => {
                const lineTotal = item.quantity * item.unitPrice;
                return (
                  <div
                    key={item.id}
                    className="p-5 sm:px-6 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <ProductThumb src={item.image} alt={item.title} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {item.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1">
                          <BidiText className="font-mono text-slate-600">{item.sku}</BidiText>
                          {item.variant && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                                {item.variant}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <BidiText className="tabular-nums">
                            {formatEGP(item.unitPrice, lang)} × {item.quantity}
                          </BidiText>
                        </div>
                      </div>
                    </div>

                    <div className="text-end shrink-0">
                      <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        <BidiText>{formatEGP(lineTotal, lang)}</BidiText>
                      </p>
                      <p className="text-[11px] text-slate-600 mt-0.5 tabular-nums">
                        {isRTL ? `الكمية: ${item.quantity}` : `Qty ${item.quantity}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Timeline / Activity Log */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  {isRTL ? 'السجل الزمني للطلب' : 'Order Timeline'}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isRTL
                    ? 'سجل زمني موثق لتغييرات الحالة وتحديثات الطلب'
                    : 'Chronological audit trail of status transitions and order events'}
                </p>
              </div>
              <span className="text-xs font-mono text-slate-600 tabular-nums inline-flex items-center gap-1">
                <BidiText>{timelineEntries.length}</BidiText>
                <span>
                  {isRTL
                    ? timelineEntries.length === 1
                      ? 'حدث'
                      : 'أحداث'
                    : timelineEntries.length === 1
                    ? 'event'
                    : 'events'}
                </span>
              </span>
            </div>

            <div className="relative space-y-5">
              <AnimatePresence initial={false}>
                {timelineEntries.map((entry, idx) => {
                  const isLatest = idx === 0;
                  const localized = localizeTimelineEntry(entry, lang);
                  return (
                    <motion.div
                      key={entry.id}
                      layout
                      initial={{ opacity: 0, y: -14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.28, ease: FAST_EASE }}
                      className="relative ps-7"
                    >
                      {idx !== timelineEntries.length - 1 && (
                        <div className="absolute start-[9px] top-5 bottom-[-20px] w-px bg-slate-200" />
                      )}

                      <div
                        className={`absolute start-0 top-1 w-[19px] h-[19px] rounded-full border-2 flex items-center justify-center ${
                          isLatest
                            ? 'border-[#1D63ED] bg-blue-50'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full ${
                            isLatest ? 'bg-[#1D63ED]' : 'bg-slate-400'
                          }`}
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <p className="text-sm font-semibold text-slate-900">
                          {localized.title}
                        </p>
                        <BidiText className="font-mono text-[11px] text-slate-600 tabular-nums">
                          {localized.timestamp}
                        </BidiText>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {localized.description}
                      </p>
                      {localized.actor && (
                        <p className="text-[11px] text-slate-600 mt-1 inline-flex items-center gap-1">
                          <span>{isRTL ? 'بواسطة' : 'Updated by'}</span>
                          <span className="font-medium text-slate-800">{localized.actor}</span>
                        </p>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Right Column: Payment Summary + Customer & Shipping */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                {isRTL ? 'ملخص الدفع' : 'Payment Summary'}
              </h2>
              <PaymentStatusText status={order.paymentStatus} />
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] mb-5">
              <div className="w-9 h-9 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center text-slate-600 shrink-0">
                <CreditCard className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">
                  {order.paymentMethod}
                </p>
                <p className="text-[11px] text-slate-600">
                  {isRTL ? 'الأسعار شاملة الضريبة' : '14% VAT included in line items'}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>{isRTL ? 'المجموع الفرعي' : 'Subtotal'}</span>
                <BidiText className="font-mono text-slate-900 tabular-nums">
                  {formatEGP(order.subtotal, lang)}
                </BidiText>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>{isRTL ? 'الشحن' : 'Shipping'}</span>
                <span className="font-mono text-slate-900 tabular-nums">
                  {order.shipping === 0 ? (
                    isRTL ? 'مجاني' : 'Free'
                  ) : (
                    <BidiText>{formatEGP(order.shipping, lang)}</BidiText>
                  )}
                </span>
              </div>
              <div className="pt-3 mt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                <span className="font-display font-bold text-slate-900">
                  {isRTL ? 'الإجمالي' : 'Total'}
                </span>
                <BidiText className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {formatEGP(order.total, lang)}
                </BidiText>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                {isRTL ? 'بيانات العميل والشحن' : 'Customer & Shipping'}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {isRTL ? 'المستلم وعنوان التوصيل المعتمد' : 'Verified recipient & courier destination'}
              </p>
            </div>

            <div className="space-y-3.5 text-sm">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-50 text-[#1D63ED] font-display font-bold text-xs flex items-center justify-center shrink-0">
                  {order.customerName
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">
                    {order.customerName}
                  </p>
                  <p className="text-xs text-slate-600">
                    {localizeCity(order.city, lang)}
                    {isRTL ? '، مصر' : ', Egypt'}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
                {order.customerEmail && (
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                    <BidiText className="truncate">{order.customerEmail}</BidiText>
                  </div>
                )}
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <BidiText className="font-mono tabular-nums">{order.customerPhone}</BidiText>
                </div>
                <div className="flex items-start gap-2.5 text-slate-700 pt-1">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{order.shippingAddress}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Communication & WhatsApp Tools */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 space-y-3.5 no-print">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#1D63ED]" />
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  {isRTL ? 'تواصل سريع مع العميل' : 'Customer Communication'}
                </h2>
              </div>
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setMsgLang('en')}
                  className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                    msgLang === 'en' ? 'bg-[#1D63ED] text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setMsgLang('ar')}
                  className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                    msgLang === 'ar' ? 'bg-[#1D63ED] text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  عربي
                </button>
              </div>
            </div>

            {/* Template Selector Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              {[
                { id: 'confirm', label: isRTL ? 'تأكيد' : 'Confirm' },
                { id: 'shipping', label: isRTL ? 'شحن' : 'Shipping' },
                { id: 'followup', label: isRTL ? 'متابعة' : 'Follow-Up' },
              ].map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setMsgTemplate(tpl.id as 'confirm' | 'shipping' | 'followup')}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                    msgTemplate === tpl.id
                      ? 'bg-[#1D63ED] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <div
              dir={msgLang === 'ar' ? 'rtl' : 'ltr'}
              className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-slate-700 leading-relaxed"
            >
              {activeCommMessage}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyFollowUp}
                className="py-2 px-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedMsg ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">{isRTL ? 'تم النسخ' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>{isRTL ? 'نسخ الرسالة' : 'Copy Message'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyFullOrderInfo}
                className="py-2 px-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedInfo ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">{isRTL ? 'تم النسخ' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>{isRTL ? 'نسخ بيانات الطلب' : 'Copy Order Info'}</span>
                  </>
                )}
              </button>
            </div>

            <a
              href={buildWhatsAppHref(order.customerPhone, activeCommMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>{isRTL ? 'فتح محادثة واتساب مع العميل' : 'Open WhatsApp Conversation'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
