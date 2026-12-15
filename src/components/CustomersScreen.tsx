import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Search,
  Plus,
  Pencil,
  Phone,
  MapPin,
  Mail,
  ShoppingBag,
  MessageCircle,
  X,
  UserCheck,
  Users,
  ArrowUpRight,
} from 'lucide-react';
import { CustomerRecord, Order, OrderPrefillDraft } from '../types';
import { buildWhatsAppHref } from '../data/storeData';
import {
  formatDisplayDate,
  formatItemCount,
  localizeCity,
  useLanguage,
} from '../i18n/LanguageContext';
import { BidiText, FAST_EASE, OrderStatusBadge, formatEGP } from './ui/SharedUI';

interface CustomersScreenProps {
  customers: CustomerRecord[];
  orders: Order[];
  onSaveCustomer: (customer: CustomerRecord, isNew: boolean) => void;
  onOpenOrder: (orderId: string) => void;
  onCreateOrderForCustomer: (draft: OrderPrefillDraft) => void;
}

const EGYPT_CITIES = [
  'Cairo',
  'Giza',
  'Alexandria',
  'Mansoura',
  'Tanta',
  'Asyut',
  'Port Said',
  'Suez',
];

export function CustomersScreen({
  customers,
  orders,
  onSaveCustomer,
  onOpenOrder,
  onCreateOrderForCustomer,
}: CustomersScreenProps) {
  const { lang, t, isRTL } = useLanguage();
  const prefersReduced = useReducedMotion();
  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState<'all' | 'returning'>('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(null);

  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('+20 10');
  const [formEmail, setFormEmail] = useState('');
  const [formCity, setFormCity] = useState('Cairo');
  const [formAddress, setFormAddress] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Merge customer directory with live order stats
  const enrichedCustomers = useMemo(() => {
    return customers.map((cust) => {
      const normalizedPhone = cust.phone.replace(/\s+/g, '');
      const custOrders = orders.filter((o) => {
        const oPhone = o.customerPhone.replace(/\s+/g, '');
        return (
          (normalizedPhone && oPhone === normalizedPhone) ||
          o.customerName.toLowerCase() === cust.name.toLowerCase()
        );
      });
      const totalSpent = custOrders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + o.total, 0);
      const isReturning = custOrders.length >= 2;
      return {
        ...cust,
        orders: custOrders,
        orderCount: custOrders.length,
        totalSpent,
        isReturning,
      };
    });
  }, [customers, orders]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedCustomers.filter((c) => {
      if (segment === 'returning' && !c.isReturning) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    });
  }, [enrichedCustomers, search, segment]);

  const returningCount = useMemo(
    () => enrichedCustomers.filter((c) => c.isReturning).length,
    [enrichedCustomers]
  );

  const selectedCustomer =
    enrichedCustomers.find((c) => c.id === selectedCustomerId) ||
    filteredCustomers[0] ||
    null;

  const openAddModal = () => {
    setEditingCustomer(null);
    setFormName('');
    setFormPhone('+20 10 ');
    setFormEmail('');
    setFormCity('Cairo');
    setFormAddress('');
    setFormNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (cust: CustomerRecord) => {
    setEditingCustomer(cust);
    setFormName(cust.name);
    setFormPhone(cust.phone);
    setFormEmail(cust.email);
    setFormCity(cust.city);
    setFormAddress(cust.shippingAddress);
    setFormNotes(cust.notes || '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (formName.trim().length < 2) {
      setFormError(isRTL ? 'الرجاء إدخال اسم العميل.' : 'Customer name is required.');
      return;
    }
    if (formPhone.trim().length < 6) {
      setFormError(isRTL ? 'الرجاء إدخال رقم هاتف صحيح.' : 'Please enter a valid phone number.');
      return;
    }
    if (formAddress.trim().length < 4) {
      setFormError(isRTL ? 'الرجاء إدخال عنوان التوصيل.' : 'Please enter a delivery address.');
      return;
    }

    const record: CustomerRecord = {
      id: editingCustomer?.id || `cust-${Date.now()}`,
      name: formName.trim(),
      phone: formPhone.trim(),
      email: formEmail.trim(),
      city: formCity,
      shippingAddress: formAddress.trim(),
      notes: formNotes.trim(),
      createdAt:
        editingCustomer?.createdAt ||
        new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        }),
    };

    onSaveCustomer(record, !editingCustomer);
    setSelectedCustomerId(record.id);
    setModalOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.992 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.992 }}
      transition={{ duration: 0.3, ease: FAST_EASE }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {t('customers.title')}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {t('customers.subtitle')}
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1552CC] text-white text-sm font-semibold shadow-sm shadow-[#1D63ED]/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t('customers.addCustomer')}</span>
        </motion.button>
      </div>

      {/* Summary Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          whileHover={prefersReduced ? undefined : { y: -2 }}
          transition={{ duration: 0.18, ease: FAST_EASE }}
          className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-slate-600">
              {isRTL ? 'إجمالي العملاء' : 'Total Customers'}
            </p>
            <BidiText className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums block">
              {enrichedCustomers.length}
            </BidiText>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </motion.div>

        <motion.div
          whileHover={prefersReduced ? undefined : { y: -2 }}
          transition={{ duration: 0.18, ease: FAST_EASE }}
          className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-slate-600">
              {isRTL ? 'العملاء العائدون (طلبان+)' : 'Returning Customers (2+ orders)'}
            </p>
            <BidiText className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums block">
              {returningCount}
            </BidiText>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
        </motion.div>

        <motion.div
          whileHover={prefersReduced ? undefined : { y: -2 }}
          transition={{ duration: 0.18, ease: FAST_EASE }}
          className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-slate-600">
              {isRTL ? 'إجمالي إنفاق العملاء' : 'Tracked Customer Value'}
            </p>
            <BidiText className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums block">
              {formatEGP(
                enrichedCustomers.reduce((s, c) => s + c.totalSpent, 0),
                lang
              )}
            </BidiText>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </motion.div>
      </div>

      {/* Main Split: Customers Table (Left 7) + Selected Customer Profile & Orders (Right 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden min-w-0">
          <div className="p-4 sm:p-5 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isRTL
                    ? 'ابحث بالاسم، رقم الموبايل، أو المدينة...'
                    : 'Search by name, phone, or city...'
                }
                className="w-full ps-10 pe-4 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED]"
              />
            </div>

            <div className="inline-flex items-center p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl self-start sm:self-auto">
              {(
                [
                  {
                    id: 'all',
                    label: isRTL ? 'الكل' : 'All',
                    count: enrichedCustomers.length,
                  },
                  {
                    id: 'returning',
                    label: isRTL ? 'عائدون' : 'Returning',
                    count: returningCount,
                  },
                ] as const
              ).map((tab) => {
                const isSelected = segment === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSegment(tab.id)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      isSelected
                        ? 'text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="customers-segment-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-[#1D63ED] rounded-lg"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      <span>{tab.label}</span>
                      <BidiText>({tab.count})</BidiText>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredCustomers.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-600">
                {isRTL ? 'لا يوجد عملاء مطابقون للبحث.' : 'No matching customers found.'}
              </div>
            ) : (
              filteredCustomers.map((cust) => {
                const isSelected = selectedCustomer?.id === cust.id;
                return (
                  <motion.div
                    key={cust.id}
                    whileHover={prefersReduced ? undefined : { x: isRTL ? -2 : 2 }}
                    transition={{ duration: 0.15, ease: FAST_EASE }}
                    onClick={() => setSelectedCustomerId(cust.id)}
                    className={`p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {cust.name}
                        </p>
                        {cust.isReturning && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[11px] font-medium shrink-0">
                            {isRTL ? 'عميل متكرر' : 'Returning'}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-xs text-slate-600">
                        <BidiText className="font-mono">{cust.phone}</BidiText>
                        <span>·</span>
                        <span>{localizeCity(cust.city, lang)}</span>
                      </div>
                    </div>

                    <div className="text-end shrink-0">
                      <BidiText className="font-mono text-xs font-semibold text-slate-900 tabular-nums block">
                        {formatEGP(cust.totalSpent, lang)}
                      </BidiText>
                      <p className="text-[11px] text-slate-600 tabular-nums mt-0.5 inline-flex items-center gap-1">
                        <BidiText>{cust.orderCount}</BidiText>
                        <span>
                          {isRTL
                            ? cust.orderCount === 1
                              ? 'طلب'
                              : 'طلبات'
                            : cust.orderCount === 1
                            ? 'order'
                            : 'orders'}
                        </span>
                      </p>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Customer Detail & Order History */}
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 min-w-0">
          <AnimatePresence mode="wait">
            {selectedCustomer ? (
              <motion.div
                key={selectedCustomer.id}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: FAST_EASE }}
                className="space-y-5"
              >
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold text-slate-900 truncate">
                    {selectedCustomer.name}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5 inline-flex items-center gap-1.5 flex-wrap">
                    <span>{localizeCity(selectedCustomer.city, lang)}</span>
                    <span>·</span>
                    <BidiText>{selectedCustomer.orderCount}</BidiText>
                    <span>
                      {isRTL
                        ? selectedCustomer.orderCount === 1
                          ? 'طلب مسجل'
                          : 'طلبات مسجلة'
                        : selectedCustomer.orderCount === 1
                        ? 'recorded order'
                        : 'recorded orders'}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openEditModal(selectedCustomer)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{isRTL ? 'تعديل' : 'Edit'}</span>
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <BidiText className="font-mono">{selectedCustomer.phone}</BidiText>
                </div>
                {selectedCustomer.email && (
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>{selectedCustomer.email}</span>
                  </div>
                )}
                <div className="flex items-start gap-2.5 text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">
                    {selectedCustomer.shippingAddress}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={buildWhatsAppHref(
                    selectedCustomer.phone,
                    isRTL
                      ? `مرحباً ${selectedCustomer.name}، معكم فريق متجر وصلة.`
                      : `Hello ${selectedCustomer.name}, reaching out from Wasla store regarding your orders.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() =>
                    onCreateOrderForCustomer({
                      customerName: selectedCustomer.name,
                      customerPhone: selectedCustomer.phone,
                      customerEmail: selectedCustomer.email,
                      city: selectedCustomer.city,
                      shippingAddress: selectedCustomer.shippingAddress,
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1552CC] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isRTL ? 'طلب جديد' : 'New Order'}</span>
                </button>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-600">
                  {isRTL ? 'سجل طلبات العميل' : 'Customer Order History'}
                </h3>
                {selectedCustomer.orders.length === 0 ? (
                  <p className="text-xs text-slate-600">
                    {isRTL
                      ? 'لا توجد طلبات مسجلة لهذا العميل بعد.'
                      : 'No orders recorded for this customer yet.'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedCustomer.orders.map((ord) => {
                      const itemCount = ord.items.reduce(
                        (s, item) => s + item.quantity,
                        0
                      );
                      return (
                        <button
                          key={ord.id}
                          type="button"
                          onClick={() => onOpenOrder(ord.id)}
                          className="w-full p-3 rounded-xl bg-[#F8FAFC] hover:bg-blue-50/40 border border-[#E2E8F0] flex items-center justify-between gap-2 text-start transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <BidiText className="font-mono text-xs font-bold text-[#1552CC]">
                                {ord.id}
                              </BidiText>
                              <OrderStatusBadge status={ord.status} />
                            </div>
                            <p className="text-[11px] text-slate-600 mt-1 inline-flex items-center gap-1.5">
                              <span>{formatDisplayDate(ord.isoDate, lang)}</span>
                              <span>·</span>
                              <span>{formatItemCount(itemCount, lang)}</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <BidiText className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                              {formatEGP(ord.total, lang)}
                            </BidiText>
                            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 rtl:-scale-x-100" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              </motion.div>
            ) : (
              <div className="py-12 text-center text-sm text-slate-600">
                {isRTL
                  ? 'اختر عميلاً لعرض التفاصيل وسجل الطلبات.'
                  : 'Select a customer to view profile details and order history.'}
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Add / Edit Customer Modal */}
      <AnimatePresence>
        {modalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs z-50"
            />
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: FAST_EASE }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-lg mx-auto bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden z-50"
            >
              <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {editingCustomer
                    ? isRTL
                      ? 'تعديل بيانات العميل'
                      : 'Edit Customer'
                    : isRTL
                    ? 'إضافة عميل جديد'
                    : 'Add New Customer'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitForm} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isRTL ? 'اسم العميل *' : 'Customer Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isRTL ? 'رقم الموبايل *' : 'Phone Number *'}
                    </label>
                    <input
                      type="text"
                      required
                      dir="ltr"
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isRTL ? 'البريد الإلكتروني' : 'Email'}
                    </label>
                    <input
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isRTL ? 'المدينة' : 'City'}
                    </label>
                    <select
                      value={formCity}
                      onChange={(e) => setFormCity(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
                    >
                      {EGYPT_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {localizeCity(c, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isRTL ? 'عنوان التوصيل *' : 'Delivery Address *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
                  />
                </div>

                {formError && (
                  <p className="text-xs text-rose-600">{formError}</p>
                )}

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    {isRTL ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#1D63ED] hover:bg-[#1552CC] text-white text-xs font-semibold cursor-pointer"
                  >
                    {isRTL ? 'حفظ العميل' : 'Save Customer'}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
