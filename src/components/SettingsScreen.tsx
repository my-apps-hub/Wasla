import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Globe, Store, Truck, Bell, Phone } from 'lucide-react';
import { StoreSettings } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { FAST_EASE } from './ui/SharedUI';

interface SettingsScreenProps {
  settings: StoreSettings;
  onSaveSettings: (next: StoreSettings) => void;
}

const CITIES = ['Riyadh', 'Jeddah', 'Dammam', 'Al-Khobar', 'Makkah', 'Madinah'];

export function SettingsScreen({
  settings,
  onSaveSettings,
}: SettingsScreenProps) {
  const { lang, setLang, t, isRTL } = useLanguage();
  const [storeName, setStoreName] = useState(settings.storeName);
  const [ownerName, setOwnerName] = useState(settings.ownerName);
  const [phone, setPhone] = useState(settings.phone || '');
  const [defaultCity, setDefaultCity] = useState(settings.defaultCity);
  const [defaultShipping, setDefaultShipping] = useState(
    String(settings.defaultShipping)
  );
  const [lowStockThreshold, setLowStockThreshold] = useState(
    String(settings.lowStockThreshold)
  );
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setStoreName(settings.storeName);
    setOwnerName(settings.ownerName);
    setPhone(settings.phone || '');
    setDefaultCity(settings.defaultCity);
    setDefaultShipping(String(settings.defaultShipping));
    setLowStockThreshold(String(settings.lowStockThreshold));
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      storeName: storeName.trim() || settings.storeName,
      ownerName: ownerName.trim() || settings.ownerName,
      phone: phone.trim(),
      defaultCity,
      defaultShipping: Math.max(0, Number(defaultShipping) || 0),
      lowStockThreshold: Math.max(1, Number(lowStockThreshold) || 5),
      currency: 'SAR',
    });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: FAST_EASE }}
      className="space-y-6 max-w-4xl"
    >
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          {t('settings.title')}
        </h1>
        <p className="text-sm text-slate-500 mt-1">{t('settings.subtitle')}</p>
      </div>

      {/* Language & Direction Switcher Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              {isRTL ? 'لغة الواجهة واتجاه العرض' : 'Workspace Language & Layout Direction'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isRTL
                ? 'التبديل الفوري بين العربية (RTL) والإنجليزية (LTR).'
                : 'Switch instantly between English (LTR) and Arabic (RTL).'}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              lang === 'en'
                ? 'bg-[#1D63ED] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            English (LTR)
          </button>
          <button
            type="button"
            onClick={() => setLang('ar')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              lang === 'ar'
                ? 'bg-[#1D63ED] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            العربية (RTL)
          </button>
        </div>
      </div>

      {/* Store Operations Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <Store className="w-5 h-5 text-[#1D63ED]" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            {isRTL ? 'بيانات المتجر والعمليات' : 'Store & Operations Configuration'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isRTL ? 'اسم المتجر' : 'Store Name'}
            </label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isRTL ? 'اسم المسؤول' : 'Merchant Lead Name'}
            </label>
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{isRTL ? 'رقم هاتف المتجر' : 'Store Phone Number'}</span>
              </span>
            </label>
            <input
              type="tel"
              dir="ltr"
              maxLength={40}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+966 55 000 0000"
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-slate-400" />
                <span>{isRTL ? 'رسوم الشحن الافتراضية (SAR)' : 'Default Shipping (SAR)'}</span>
              </span>
            </label>
            <input
              type="number"
              min={0}
              value={defaultShipping}
              onChange={(e) => setDefaultShipping(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-slate-400" />
                <span>{isRTL ? 'حد تنبيه انخفاض المخزون' : 'Low-Stock Alert Threshold'}</span>
              </span>
            </label>
            <input
              type="number"
              min={1}
              value={lowStockThreshold}
              onChange={(e) => setLowStockThreshold(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isRTL ? 'المدينة الافتراضية' : 'Default Dispatch City'}
            </label>
            <select
              value={defaultCity}
              onChange={(e) => setDefaultCity(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isRTL ? 'العملة المعتمدة' : 'Store Currency'}
            </label>
            <input
              type="text"
              readOnly
              value="SAR (Saudi Riyal)"
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-100 border border-[#E2E8F0] rounded-xl text-slate-500"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          {savedFlag ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              <span>{isRTL ? 'تم حفظ الإعدادات بنجاح' : 'Settings saved'}</span>
            </span>
          ) : (
            <span className="text-xs text-slate-400">Wasla — Your Business, All Connected</span>
          )}

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1552CC] text-white text-xs font-semibold shadow-sm shadow-[#1D63ED]/25 cursor-pointer"
          >
            {isRTL ? 'حفظ التغييرات' : 'Save Settings'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
