import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AppLanguage, OrderStatus, PaymentStatus } from '../types';

const LANG_STORAGE_KEY = 'wasla_lang_v1';

const TRANSLATIONS = {
  en: {
    'nav.workspace': 'Workspace',
    'nav.platforms': 'Platforms',
    'nav.dashboard': 'Dashboard',
    'nav.liveShop': 'Live Shop',
    'nav.orders': 'Orders',
    'nav.customers': 'Customers',
    'nav.products': 'Products & Inventory',
    'nav.analytics': 'Analytics',
    'nav.settings': 'Settings',
    'nav.backToLanding': 'Back to Landing',
    'nav.logout': 'Logout',
    'demo.banner': "You're viewing a demo with sample data",
    'demo.createStore': 'Create your store',
    'demo.exitDemo': 'Exit demo',
    'header.searchPlaceholder': 'Search orders or customer...',
    'header.aiExtract': 'AI Order Extract',
    'dash.greeting': 'Good morning',
    'dash.subtitle': 'Your Business, All Connected — live orders, inventory, and EGP sales.',
    'dash.createOrder': 'Create New Order',
    'dash.totalOrders': 'Total Orders',
    'dash.totalSales': 'Total Sales',
    'dash.pendingOrders': 'Pending Orders',
    'dash.deliveredOrders': 'Delivered Orders',
    'dash.newOrders': 'Confirmed / New',
    'dash.salesOverview': 'Sales Overview',
    'dash.orderCompletion': 'Business Activity Summary',
    'dash.recentOrders': 'Recent Orders',
    'dash.viewAll': 'View all',
    'orders.title': 'Orders Management',
    'orders.subtitle': 'Create, edit, sort, filter, and manage fulfillment across your orders.',
    'orders.exportCsv': 'Export CSV',
    'orders.createOrder': 'Create Order',
    'orders.aiExtract': 'AI Extract Order',
    'orders.resetFilters': 'Reset Filters',
    'orders.searchPlaceholder': 'Filter by Order ID or Customer Name...',
    'customers.title': 'Customers',
    'customers.subtitle': 'Centralized customer directory with order history and WhatsApp follow-up.',
    'customers.addCustomer': 'Add Customer',
    'products.title': 'Products & Inventory',
    'products.subtitle': 'Manage product prices, track live stock levels, and prevent overselling.',
    'products.addProduct': 'Add Product',
    'analytics.title': 'Sales Analytics',
    'analytics.subtitle': 'Financial metrics calculated directly from stored store orders in EGP.',
    'settings.title': 'Workspace Settings',
    'settings.subtitle': 'Configure store identity, shipping defaults, stock alerts, and language.',
  },
  ar: {
    'nav.workspace': 'مساحة العمل',
    'nav.platforms': 'منصات البيع',
    'nav.dashboard': 'لوحة التحكم',
    'nav.liveShop': 'البث المباشر',
    'nav.orders': 'الطلبات',
    'nav.customers': 'العملاء',
    'nav.products': 'المنتجات والمخزون',
    'nav.analytics': 'التحليلات',
    'nav.settings': 'الإعدادات',
    'nav.backToLanding': 'العودة للرئيسية',
    'nav.logout': 'تسجيل الخروج',
    'demo.banner': 'أنت تشاهد نسخة تجريبية ببيانات نموذجية',
    'demo.createStore': 'أنشئ متجرك',
    'demo.exitDemo': 'الخروج من العرض التجريبي',
    'header.searchPlaceholder': 'ابحث برقم الطلب أو اسم العميل...',
    'header.aiExtract': 'استخراج ذكي للطلب',
    'dash.greeting': 'مرحباً',
    'dash.subtitle': 'أعمالك متصلة في مكان واحد — متابعة الطلبات والمخزون والمبيعات بالجنيه.',
    'dash.createOrder': 'إنشاء طلب جديد',
    'dash.totalOrders': 'إجمالي الطلبات',
    'dash.totalSales': 'إجمالي المبيعات',
    'dash.pendingOrders': 'طلبات قيد الانتظار',
    'dash.deliveredOrders': 'الطلبات المسلمة',
    'dash.newOrders': 'طلبات جديدة / مؤكدة',
    'dash.salesOverview': 'نظرة عامة على المبيعات',
    'dash.orderCompletion': 'ملخص نشاط المتجر',
    'dash.recentOrders': 'أحدث الطلبات',
    'dash.viewAll': 'عرض الكل',
    'orders.title': 'إدارة الطلبات',
    'orders.subtitle': 'إنشاء وتعديل وفلترة ومتابعة جميع حالات الطلبات.',
    'orders.exportCsv': 'تصدير CSV',
    'orders.createOrder': 'إضافة طلب',
    'orders.aiExtract': 'استخراج بالذكاء الاصطناعي',
    'orders.resetFilters': 'إعادة ضبط الفلاتر',
    'orders.searchPlaceholder': 'ابحث برقم الطلب أو اسم العميل...',
    'customers.title': 'قاعدة العملاء',
    'customers.subtitle': 'إدارة بيانات العملاء وسجل طلباتهم والتواصل المباشر عبر واتساب.',
    'customers.addCustomer': 'إضافة عميل',
    'products.title': 'المنتجات والمخزون',
    'products.subtitle': 'إدارة الأسعار ومراقبة الكميات المتوفرة وتنبيهات انخفاض المخزون.',
    'products.addProduct': 'إضافة منتج',
    'analytics.title': 'تحليلات المبيعات',
    'analytics.subtitle': 'مؤشرات مالية محسوبة فعلياً من الطلبات المسجلة بالجنيه المصري.',
    'settings.title': 'إعدادات المتجر',
    'settings.subtitle': 'تخصيص اسم المتجر وإعدادات الشحن وتنبيهات المخزون واللغة.',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

const STATUS_LABELS_AR: Record<OrderStatus, string> = {
  Pending: 'قيد الانتظار',
  Confirmed: 'مؤكد',
  Processing: 'تم التجهيز',
  Shipped: 'تم الشحن',
  Delivered: 'تم التسليم',
  Cancelled: 'ملغي',
};

const PAYMENT_LABELS_AR: Record<PaymentStatus, string> = {
  Paid: 'مدفوع',
  Pending: 'قيد الانتظار',
  Refunded: 'مسترد',
};

const CITY_LABELS_AR: Record<string, string> = {
  cairo: 'القاهرة',
  giza: 'الجيزة',
  alexandria: 'الإسكندرية',
  mansoura: 'المنصورة',
  tanta: 'طنطا',
  asyut: 'أسيوط',
  'port said': 'بورسعيد',
  suez: 'السويس',
  other: 'أخرى',
};

export function localizeCity(city: string, lang: AppLanguage): string {
  const clean = (city || '').trim();
  if (!clean) return lang === 'ar' ? 'أخرى' : 'Other';
  if (lang !== 'ar') return clean;
  return CITY_LABELS_AR[clean.toLowerCase()] || clean;
}

export function getTimeOfDayGreeting(lang: AppLanguage, now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) {
    return lang === 'ar' ? 'صباح الخير' : 'Good morning';
  }
  if (hour < 17) {
    return lang === 'ar' ? 'مساء النور' : 'Good afternoon';
  }
  return lang === 'ar' ? 'مساء الخير' : 'Good evening';
}

export function formatDisplayDate(
  dateInput: string | Date,
  lang: AppLanguage,
  variant: 'medium' | 'short' = 'medium'
): string {
  if (!dateInput) return '';
  let parsed: Date;
  if (dateInput instanceof Date) {
    parsed = dateInput;
  } else {
    const trimmed = dateInput.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const [y, m, d] = trimmed.split('-').map(Number);
      parsed = new Date(y, m - 1, d);
    } else {
      parsed = new Date(trimmed);
    }
  }
  if (Number.isNaN(parsed.getTime())) {
    return typeof dateInput === 'string' ? dateInput : '';
  }
  try {
    const locale = lang === 'ar' ? 'ar-EG' : 'en-US';
    const options: Intl.DateTimeFormatOptions =
      variant === 'short'
        ? { month: 'short', day: 'numeric' }
        : { month: 'short', day: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat(locale, options).format(parsed);
  } catch {
    return typeof dateInput === 'string' ? dateInput : '';
  }
}

export function formatDisplayDateTime(dateTimeStr: string, lang: AppLanguage): string {
  if (!dateTimeStr) return '';
  if (lang !== 'ar') return dateTimeStr;
  // Parse formats like "Dec 13, 2026 · 08:14 AM" or "Today · 02:15 PM"
  const parts = dateTimeStr.split('·').map((p) => p.trim());
  const datePart = parts[0] || '';
  const timePart = parts[1] || '';

  let localizedDate = datePart;
  if (datePart.toLowerCase() === 'today') {
    localizedDate = 'اليوم';
  } else {
    const parsed = new Date(datePart);
    if (!Number.isNaN(parsed.getTime())) {
      localizedDate = formatDisplayDate(parsed, 'ar', 'medium');
    }
  }

  let localizedTime = timePart;
  if (timePart) {
    const match = timePart.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match) {
      let hours = parseInt(match[1], 10);
      const mins = parseInt(match[2], 10);
      const meridiem = match[3].toUpperCase();
      if (meridiem === 'PM' && hours !== 12) hours += 12;
      if (meridiem === 'AM' && hours === 12) hours = 0;
      const d = new Date(2026, 0, 1, hours, mins);
      try {
        localizedTime = new Intl.DateTimeFormat('ar-EG', {
          hour: 'numeric',
          minute: '2-digit',
        }).format(d);
      } catch {
        localizedTime = timePart
          .replace(/\bAM\b/i, 'ص')
          .replace(/\bPM\b/i, 'م');
      }
    }
  }

  return localizedTime ? `${localizedDate} · ${localizedTime}` : localizedDate;
}

const TIMELINE_ACTORS_AR: Record<string, string> = {
  System: 'النظام',
  'Demo Store': 'المتجر التجريبي',
  'Fulfillment Team': 'فريق التجهيز',
  'Bosta Express': 'بوسطة إكسبرس',
  'Aramex Egypt': 'أرامكس مصر',
  'Mylerz Courier': 'مايلرز للشحن',
};

const TIMELINE_TITLES_AR: Record<string, string> = {
  'Order placed by customer': 'تم إنشاء الطلب بواسطة العميل',
  'Order placed (COD)': 'تم تسجيل الطلب (الدفع عند الاستلام)',
  'Order confirmed & paid': 'تم تأكيد الطلب وتحصيل الدفع',
  'Packed and quality checked': 'تم التغليف وفحص الجودة',
  'Picking & packing in progress': 'جاري تحضير وتغليف الطلب',
  'Dispatched with Bosta Express': 'تم الشحن مع بوسطة إكسبرس',
  'Shipped from Cairo Hub': 'تم الشحن من مركز القاهرة',
  'Out for delivery': 'الطلب في طريقه للتوصيل',
  'Delivered to recipient': 'تم التسليم للمستلم',
  'Delivered to customer': 'تم التسليم للعميل',
  'Order cancelled & refunded': 'تم إلغاء الطلب واسترداد المبلغ',
  'Order details updated': 'تم تحديث بيانات الطلب',
};

const TIMELINE_DESCRIPTIONS_AR: Record<string, string> = {
  'Payment authorized via InstaPay. Awaiting warehouse confirmation.':
    'تم تفويض الدفع عبر إنستاباي. في انتظار تأكيد المخزن.',
  'Order queued for morning fulfillment batch in Cairo hub.':
    'الطلب في قائمة التجهيز الصباحية بمركز القاهرة.',
  'Waybill #BS-889412 handed to courier in Cairo Central Hub.':
    'تم تسليم بوليصة الشحن #BS-889412 للمندوب في مركز القاهرة الرئيسي.',
  '2 items verified, protective packaging sealed.':
    'تمت مراجعة قطعتين وإغلاق التغليف الوقائي.',
  '440 EGP captured via InstaPay.': 'تم تحصيل 440 ج.م عبر إنستاباي.',
  'Signed by Tarek Hassan at Dokki Business Plaza reception.':
    'تم الاستلام بتوقيع طارق حسن في استقبال مبنى الدقي للأعمال.',
  'Out for local Giza courier drop.': 'في طريقه للتوزيع المحلي بمحافظة الجيزة.',
  '560 EGP captured via Visa •••• 9034.': 'تم تحصيل 560 ج.م عبر فيزا •••• 9034.',
  'Assigned to Delta fulfillment station #4 for Mansoura dispatch.':
    'تم التعيين لمحطة تجهيز الدلتا #4 للشحن إلى المنصورة.',
  '815 EGP authorized via Vodafone Cash.': 'تم تفويض 815 ج.م عبر فودافون كاش.',
  'Left with building concierge per delivery instructions.':
    'تم التسليم لأمن العقار حسب تعليمات التوصيل.',
  '500 EGP captured via Apple Pay.': 'تم تحصيل 500 ج.م عبر Apple Pay.',
  'Courier en route to Zamalek, Cairo.': 'المندوب في طريقه إلى الزمالك، القاهرة.',
  '480 EGP captured via Mastercard •••• 5401.': 'تم تحصيل 480 ج.م عبر ماستركارد •••• 5401.',
  'Signed by Khaled El-Sayed.': 'تم الاستلام بتوقيع خالد السيد.',
  '670 EGP captured via InstaPay.': 'تم تحصيل 670 ج.م عبر إنستاباي.',
  'Awaiting phone verification for Cash on Delivery.':
    'في انتظار التأكيد الهاتفي للدفع عند الاستلام.',
  'Handed directly to recipient at Sheikh Zayed residence.':
    'تم التسليم مباشرة للمستلم في الشيخ زايد.',
  '520 EGP captured via Visa •••• 6190.': 'تم تحصيل 520 ج.م عبر فيزا •••• 6190.',
  'Cancelled at customer request prior to dispatch. Full refund issued.':
    'تم الإلغاء بناءً على طلب العميل قبل الشحن مع رد كامل المبلغ.',
  '675 EGP authorized via Vodafone Cash.': 'تم تفويض 675 ج.م عبر فودافون كاش.',
  'Signed by household staff at Heliopolis residence.':
    'تم التسليم في مقر العميل بمصر الجديدة.',
  '690 EGP captured via Apple Pay.': 'تم تحصيل 690 ج.م عبر Apple Pay.',
};

export function localizeTimelineEntry(
  entry: { title: string; description: string; timestamp: string; actor?: string },
  lang: AppLanguage
): { title: string; description: string; timestamp: string; actor?: string } {
  if (lang !== 'ar') return entry;

  let title = TIMELINE_TITLES_AR[entry.title] || entry.title;
  const createdMatch = entry.title.match(/^Order created \((.+)\)$/i);
  if (createdMatch) {
    const rawStatus = createdMatch[1].trim() as OrderStatus;
    const arStatus = STATUS_LABELS_AR[rawStatus] || rawStatus;
    title = `تم إنشاء الطلب (${arStatus})`;
  }
  const statusMatch = entry.title.match(/^Status updated to (.+)$/i);
  if (statusMatch) {
    const rawStatus = statusMatch[1].trim() as OrderStatus;
    const arStatus = STATUS_LABELS_AR[rawStatus] || rawStatus;
    title = `تم تحديث الحالة إلى ${arStatus}`;
  }

  let description = TIMELINE_DESCRIPTIONS_AR[entry.description] || entry.description;
  const itemsTotalMatch = entry.description.match(/^(\d+) items? · Total ([\d,]+) EGP$/i);
  const editedMatch = entry.description.match(/^Customer info or line items updated \((.+)\)\.$/i);
  if (itemsTotalMatch) {
    description = `${itemsTotalMatch[1]} قطعة · الإجمالي ${itemsTotalMatch[2]} ج.م`;
  } else if (editedMatch) {
    description = `تم تحديث بيانات العميل أو المنتجات (${editedMatch[1]}).`;
  } else if (entry.description === 'Order has been placed and queued for confirmation.') {
    description = 'تم استلام الطلب ووضعه في قائمة انتظار التأكيد.';
  } else if (entry.description === 'Order confirmed and stock allocation locked.') {
    description = 'تم تأكيد الطلب وحجز الكمية المطلوبة من المخزون.';
  } else if (entry.description === 'Items picked, packed, and ready for courier.') {
    description = 'تم تحضير وتغليف المنتجات وهي جاهزة للمندوب.';
  } else if (entry.description === 'Handed over to courier for customer delivery.') {
    description = 'تم تسليم الشحنة للمندوب للتوصيل إلى العميل.';
  } else if (entry.description === 'Order delivered and signed by customer.') {
    description = 'تم تسليم الطلب واستلامه من العميل.';
  } else if (entry.description === 'Order cancelled and inventory restored.') {
    description = 'تم إلغاء الطلب وإرجاع الكميات للمخزون.';
  }

  const actor = entry.actor
    ? TIMELINE_ACTORS_AR[entry.actor] || entry.actor
    : undefined;

  return {
    title,
    description,
    timestamp: formatDisplayDateTime(entry.timestamp, 'ar'),
    actor,
  };
}

export function currencyUnit(lang: AppLanguage): string {
  return lang === 'ar' ? 'ج.م' : 'EGP';
}

export function formatCurrency(amount: number, lang: AppLanguage): string {
  const formatted = amount.toLocaleString('en-US');
  return lang === 'ar' ? `${formatted} ج.م` : `EGP ${formatted}`;
}

export function formatItemCount(count: number, lang: AppLanguage): string {
  if (lang === 'ar') {
    if (count === 1) return 'قطعة واحدة';
    if (count === 2) return 'قطعتان';
    if (count >= 3 && count <= 10) return `${count} قطع`;
    return `${count} قطعة`;
  }
  return count === 1 ? '1 item' : `${count} items`;
}

interface LanguageContextValue {
  lang: AppLanguage;
  dir: 'ltr' | 'rtl';
  isRTL: boolean;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
  t: (key: TranslationKey) => string;
  statusLabel: (status: OrderStatus) => string;
  paymentLabel: (status: PaymentStatus) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function loadInitialLang(): AppLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => loadInitialLang());

  const dir: 'ltr' | 'rtl' = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang, dir]);

  const setLang = useCallback((next: AppLanguage) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const t = useCallback(
    (key: TranslationKey) => TRANSLATIONS[lang][key] || TRANSLATIONS.en[key],
    [lang]
  );

  const statusLabel = useCallback(
    (status: OrderStatus) => (lang === 'ar' ? STATUS_LABELS_AR[status] : status),
    [lang]
  );

  const paymentLabel = useCallback(
    (status: PaymentStatus) => (lang === 'ar' ? PAYMENT_LABELS_AR[status] : status),
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        dir,
        isRTL: lang === 'ar',
        setLang,
        toggleLang,
        t,
        statusLabel,
        paymentLabel,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'en',
      dir: 'ltr',
      isRTL: false,
      setLang: () => {},
      toggleLang: () => {},
      t: (key) => TRANSLATIONS.en[key],
      statusLabel: (s) => s,
      paymentLabel: (p) => p,
    };
  }
  return ctx;
}
