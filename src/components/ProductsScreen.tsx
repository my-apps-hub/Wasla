import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Search,
  Plus,
  Pencil,
  AlertTriangle,
  Package,
  X,
  ShoppingBag,
} from 'lucide-react';
import { LiveProduct, Order, OrderPrefillDraft } from '../types';
import { computeStoreMetrics } from '../data/demoData';
import { PRODUCT_IMAGES } from '../data/orders';
import { useLanguage } from '../i18n/LanguageContext';
import { BidiText, CurrencyText, FAST_EASE } from './ui/SharedUI';
import { Button } from './ui/Button';

interface ProductsScreenProps {
  products: LiveProduct[];
  orders: Order[];
  lowStockThreshold: number;
  onAddProduct: (product: LiveProduct) => void;
  onUpdateProduct: (product: LiveProduct) => void;
  onCreateOrderForProduct: (draft: OrderPrefillDraft) => void;
}

const THUMBNAILS = [
  { label: 'Ceramic Carafe', src: PRODUCT_IMAGES.carafe },
  { label: 'ANC Earbuds', src: PRODUCT_IMAGES.earbuds },
  { label: 'Leather Sleeve', src: PRODUCT_IMAGES.sleeve },
  { label: 'Reed Diffuser', src: PRODUCT_IMAGES.diffuser },
  { label: 'Specialty Coffee', src: PRODUCT_IMAGES.coffee },
];

export function ProductsScreen({
  products,
  orders,
  lowStockThreshold,
  onAddProduct,
  onUpdateProduct,
  onCreateOrderForProduct,
}: ProductsScreenProps) {
  const { lang, t, isRTL } = useLanguage();
  const prefersReduced = useReducedMotion();
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<LiveProduct | null>(null);

  const [title, setTitle] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('Lifestyle');
  const [unitPrice, setUnitPrice] = useState('200');
  const [stock, setStock] = useState('15');
  const [image, setImage] = useState(THUMBNAILS[0].src);
  const [formError, setFormError] = useState('');

  const storeMetrics = useMemo(() => computeStoreMetrics(orders), [orders]);

  const enrichedProducts = useMemo(() => {
    const metricsBySku = new Map(
      storeMetrics.byProduct.map((m) => [m.sku.trim().toLowerCase(), m])
    );
    return products.map((prod) => {
      const m = metricsBySku.get(prod.sku.trim().toLowerCase());
      return {
        ...prod,
        unitsSold: m?.unitsSold ?? 0,
        orderRevenue: m?.revenue ?? 0,
      };
    });
  }, [products, storeMetrics]);

  const lowStockProducts = useMemo(
    () =>
      enrichedProducts.filter(
        (p) => p.stock > 0 && p.stock <= lowStockThreshold
      ),
    [enrichedProducts, lowStockThreshold]
  );

  const outOfStockProducts = useMemo(
    () => enrichedProducts.filter((p) => p.stock === 0),
    [enrichedProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedProducts.filter((p) => {
      if (stockFilter === 'low' && !(p.stock > 0 && p.stock <= lowStockThreshold)) {
        return false;
      }
      if (stockFilter === 'out' && p.stock !== 0) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    });
  }, [enrichedProducts, search, stockFilter, lowStockThreshold]);

  const openAddModal = () => {
    setEditingProduct(null);
    setTitle('');
    setSku('');
    setCategory('Lifestyle');
    setUnitPrice('200');
    setStock('15');
    setImage(THUMBNAILS[0].src);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (prod: LiveProduct) => {
    setEditingProduct(prod);
    setTitle(prod.title);
    setSku(prod.sku);
    setCategory(prod.category || 'Lifestyle');
    setUnitPrice(String(prod.unitPrice));
    setStock(String(prod.stock));
    setImage(prod.image);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const priceNum = Number(unitPrice);
    const stockNum = Number(stock);

    if (title.trim().length < 2) {
      setFormError(isRTL ? 'الرجاء إدخال اسم المنتج.' : 'Product name is required.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setFormError(isRTL ? 'أدخل سعراً صحيحاً بالجنيه.' : 'Enter a valid EGP price.');
      return;
    }
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      setFormError(isRTL ? 'أدخل كمية مخزون صحيحة.' : 'Enter a valid stock quantity.');
      return;
    }

    if (editingProduct) {
      onUpdateProduct({
        ...editingProduct,
        title: title.trim(),
        sku: sku.trim().toUpperCase() || editingProduct.sku,
        category: category.trim() || 'Lifestyle',
        unitPrice: Math.round(priceNum),
        stock: Math.round(stockNum),
        maxStock: Math.max(editingProduct.maxStock, Math.round(stockNum)),
        image,
      });
    } else {
      onAddProduct({
        id: `prod-${Date.now()}`,
        title: title.trim(),
        sku:
          sku.trim().toUpperCase() ||
          `WSL-${Math.floor(100 + Math.random() * 899)}`,
        category: category.trim() || 'Lifestyle',
        image,
        stock: Math.round(stockNum),
        maxStock: Math.max(20, Math.round(stockNum)),
        unitPrice: Math.round(priceNum),
        ctr: 22.5,
        clicks: 0,
        baseOrders: 0,
        basePaid: 0,
        lastOrderLabel: 'New',
        lastPaidLabel: '—',
      });
    }
    setModalOpen(false);
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: FAST_EASE }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {t('products.title')}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{t('products.subtitle')}</p>
        </div>

        <Button
          variant="primary"
          size="sm"
          rotateIconOnHover
          onClick={openAddModal}
          icon={<Plus className="w-4 h-4" />}
        >
          {t('products.addProduct')}
        </Button>
      </div>

      {/* Low Stock & Out-of-Stock Alert Banner */}
      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: FAST_EASE }}
          className="rounded-2xl bg-amber-50/90 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-900">
              <p className="font-semibold">
                {isRTL
                  ? `تنبيه المخزون: ${lowStockProducts.length} منتج منخفض المخزون و ${outOfStockProducts.length} نافد`
                  : `Inventory Alert: ${lowStockProducts.length} low-stock and ${outOfStockProducts.length} out-of-stock SKU(s)`}
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                {isRTL
                  ? 'يتم خصم الكمية تلقائياً عند تأكيد الطلب ومنع بيع المنتجات النافدة.'
                  : 'Stock automatically decreases when orders are confirmed. Out-of-stock SKUs are blocked from new orders.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStockFilter('low')}
            className="px-3.5 py-2 min-h-[44px] sm:min-h-0 rounded-xl bg-white border border-amber-200 text-xs font-semibold text-amber-900 hover:bg-amber-100/60 cursor-pointer shrink-0 whitespace-nowrap"
          >
            {isRTL ? 'عرض منخفض المخزون' : 'View Low Stock'}
          </button>
        </motion.div>
      )}

      {/* Search & Filters */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md min-w-0">
            <Search className="w-4 h-4 text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isRTL ? 'ابحث باسم المنتج أو رمز SKU...' : 'Search by product name or SKU...'
              }
              className="w-full ps-10 pe-4 py-2 min-h-[44px] sm:min-h-0 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED]"
            />
          </div>

          <div className="inline-flex items-center p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl self-start sm:self-auto max-w-full overflow-x-auto">
            {[
              { id: 'all', label: isRTL ? 'الكل' : 'All', count: enrichedProducts.length },
              { id: 'low', label: isRTL ? 'منخفض' : 'Low Stock', count: lowStockProducts.length },
              { id: 'out', label: isRTL ? 'نافد' : 'Out of Stock', count: outOfStockProducts.length },
            ].map((tab) => {
              const isSelected = stockFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStockFilter(tab.id as 'all' | 'low' | 'out')}
                  className={`relative px-3 py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="products-filter-pill"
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

        {/* Mobile Stacked Product Cards (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {filteredProducts.length === 0 ? (
            <div className="py-12 px-6 text-center text-slate-600">
              <Package className="w-8 h-8 text-slate-400 mx-auto mb-2.5" />
              <p className="font-semibold text-slate-800">
                {enrichedProducts.length === 0
                  ? isRTL
                    ? 'لا توجد منتجات في متجرك حتى الآن'
                    : 'No products in your store yet'
                  : isRTL
                  ? 'لا توجد منتجات مطابقة.'
                  : 'No matching products.'}
              </p>
              {enrichedProducts.length === 0 && (
                <div className="mt-4">
                  <Button
                    variant="primary"
                    size="sm"
                    rotateIconOnHover
                    onClick={openAddModal}
                    icon={<Plus className="w-4 h-4" />}
                  >
                    {t('products.addProduct')}
                  </Button>
                </div>
              )}
            </div>
          ) : (
            filteredProducts.map((prod) => {
              const isOut = prod.stock <= 0;
              const isLow = prod.stock > 0 && prod.stock <= lowStockThreshold;
              return (
                <div key={`m-${prod.id}`} className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <img
                      src={prod.image}
                      alt={prod.title}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-cover border border-[#E2E8F0] bg-slate-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 leading-snug break-words">
                        {prod.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <BidiText className="font-mono">{prod.sku}</BidiText>
                        <span>·</span>
                        <span>{prod.category || 'Catalog SKU'}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          <CurrencyText amount={prod.unitPrice} />
                        </span>
                        {isOut ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200/80 text-[11px] font-medium whitespace-nowrap">
                            {isRTL ? 'نافد المخزون' : 'Out of Stock'}
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/80 text-[11px] font-medium whitespace-nowrap">
                            {isRTL ? 'مخزون منخفض' : 'Low Stock'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[11px] font-medium whitespace-nowrap">
                            {isRTL ? 'متوفر' : 'In Stock'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span>{isRTL ? 'المبيعات:' : 'Units sold:'}</span>
                      <BidiText className="font-mono font-semibold text-slate-900">
                        {prod.unitsSold}
                      </BidiText>
                      <span>·</span>
                      <CurrencyText amount={prod.orderRevenue} className="font-semibold text-slate-900" />
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={prod.stock <= 0}
                        onClick={() =>
                          onUpdateProduct({
                            ...prod,
                            stock: Math.max(0, prod.stock - 1),
                          })
                        }
                        aria-label={isRTL ? 'إنقاص المخزون' : 'Decrease stock'}
                        className="min-w-[44px] min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 disabled:opacity-40 cursor-pointer flex items-center justify-center"
                      >
                        -
                      </button>
                      <BidiText className="font-mono text-sm font-bold text-slate-900 w-8 text-center tabular-nums">
                        {prod.stock}
                      </BidiText>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProduct({
                            ...prod,
                            stock: prod.stock + 5,
                            maxStock: Math.max(prod.maxStock, prod.stock + 5),
                          })
                        }
                        title="Restock +5"
                        className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-[#1552CC] cursor-pointer flex items-center justify-center"
                      >
                        +5
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="icon"
                        tooltip={isRTL ? 'تعديل المنتج' : 'Edit product'}
                        aria-label={`Edit ${prod.title}`}
                        icon={<Pencil className="w-4 h-4" />}
                        onClick={() => openEditModal(prod)}
                      />
                      <Button
                        variant="primary"
                        size="xs"
                        disabled={isOut}
                        icon={<ShoppingBag className="w-4 h-4" />}
                        onClick={() =>
                          onCreateOrderForProduct({
                            item: {
                              id: `item-${Date.now()}`,
                              title: prod.title,
                              sku: prod.sku,
                              quantity: 1,
                              unitPrice: prod.unitPrice,
                              image: prod.image,
                            },
                          })
                        }
                      >
                        {isOut ? (isRTL ? 'غير متاح' : 'Unavailable') : (isRTL ? 'طلب' : 'Order')}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Inventory Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]/80 text-xs font-medium text-slate-600">
                <th className="py-3.5 px-5 text-start">{isRTL ? 'المنتج' : 'Product'}</th>
                <th className="py-3.5 px-4 text-start">{isRTL ? 'الرمز' : 'SKU'}</th>
                <th className="py-3.5 px-4 text-end">{isRTL ? 'السعر' : 'Price'}</th>
                <th className="py-3.5 px-4 text-end">{isRTL ? 'الكمية المتوفرة' : 'Available Stock'}</th>
                <th className="py-3.5 px-4 text-end hidden md:table-cell">{isRTL ? 'المبيعات' : 'Units Sold'}</th>
                <th className="py-3.5 px-4 text-start">{isRTL ? 'الحالة' : 'Status'}</th>
                <th className="py-3.5 px-5 text-end">{isRTL ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-6 text-center text-slate-600">
                    <Package className="w-8 h-8 text-slate-400 mx-auto mb-2.5" />
                    <p className="font-semibold text-slate-800">
                      {enrichedProducts.length === 0
                        ? isRTL
                          ? 'لا توجد منتجات في متجرك حتى الآن'
                          : 'No products in your store yet'
                        : isRTL
                        ? 'لا توجد منتجات مطابقة.'
                        : 'No matching products.'}
                    </p>
                    {enrichedProducts.length === 0 && (
                      <div className="mt-4 flex justify-center">
                        <Button
                          variant="primary"
                          size="xs"
                          rotateIconOnHover
                          onClick={openAddModal}
                          icon={<Plus className="w-3.5 h-3.5" />}
                        >
                          {t('products.addProduct')}
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod, idx) => {
                  const isOut = prod.stock <= 0;
                  const isLow = prod.stock > 0 && prod.stock <= lowStockThreshold;
                  return (
                    <motion.tr
                      key={prod.id}
                      initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.2,
                        delay: Math.min(idx * 0.03, 0.25),
                        ease: FAST_EASE,
                      }}
                      className="hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={prod.image}
                            alt={prod.title}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-xl object-cover border border-[#E2E8F0] bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate max-w-[220px]">
                              {prod.title}
                            </p>
                            <p className="text-xs text-slate-600">
                              {prod.category || 'Catalog SKU'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                        <BidiText>{prod.sku}</BidiText>
                      </td>
                      <td className="py-3.5 px-4 text-end text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        <CurrencyText amount={prod.unitPrice} />
                      </td>
                      <td className="py-3.5 px-4 text-end">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={prod.stock <= 0}
                            onClick={() =>
                              onUpdateProduct({
                                ...prod,
                                stock: Math.max(0, prod.stock - 1),
                              })
                            }
                            className="w-6 h-6 rounded-md border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                          >
                            -
                          </button>
                          <BidiText className="font-mono text-xs font-bold text-slate-900 w-7 text-center tabular-nums">
                            {prod.stock}
                          </BidiText>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProduct({
                                ...prod,
                                stock: prod.stock + 5,
                                maxStock: Math.max(prod.maxStock, prod.stock + 5),
                              })
                            }
                            title="Restock +5"
                            className="px-1.5 h-6 rounded-md border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[11px] font-semibold text-[#1552CC] cursor-pointer"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-end hidden md:table-cell font-mono text-xs text-slate-600 tabular-nums">
                        <BidiText>{prod.unitsSold}</BidiText> (<CurrencyText amount={prod.orderRevenue} />)
                      </td>
                      <td className="py-3.5 px-4">
                        {isOut ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200/80 text-xs font-medium whitespace-nowrap">
                            {isRTL ? 'نافد المخزون' : 'Out of Stock'}
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/80 text-xs font-medium whitespace-nowrap">
                            {isRTL ? 'مخزون منخفض' : 'Low Stock'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-xs font-medium whitespace-nowrap">
                            {isRTL ? 'متوفر' : 'In Stock'}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-end">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="icon"
                            tooltip={isRTL ? 'تعديل المنتج' : 'Edit product'}
                            aria-label={`Edit ${prod.title}`}
                            icon={<Pencil className="w-3.5 h-3.5" />}
                            onClick={() => openEditModal(prod)}
                          />
                          <Button
                            variant="primary"
                            size="xs"
                            disabled={isOut}
                            icon={<ShoppingBag className="w-3.5 h-3.5" />}
                            onClick={() =>
                              onCreateOrderForProduct({
                                item: {
                                  id: `item-${Date.now()}`,
                                  title: prod.title,
                                  sku: prod.sku,
                                  quantity: 1,
                                  unitPrice: prod.unitPrice,
                                  image: prod.image,
                                },
                              })
                            }
                          >
                            {isOut ? (isRTL ? 'غير متاح' : 'Unavailable') : (isRTL ? 'طلب' : 'Order')}
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {orders.length > 0 && (
          <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span>{isRTL ? 'إجمالي الوحدات المباعة:' : 'Active units sold:'}</span>
              <BidiText className="font-mono font-semibold text-slate-900 tabular-nums">
                {storeMetrics.totalUnitsSold}
              </BidiText>
            </span>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span>{isRTL ? 'مبيعات المنتجات:' : 'Product sales:'}</span>
                <CurrencyText amount={storeMetrics.totalItemRevenue} className="font-semibold text-slate-900" />
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span>{isRTL ? 'رسوم التوصيل:' : 'Delivery fees:'}</span>
                <CurrencyText amount={storeMetrics.totalShippingFees} className="font-semibold text-slate-900" />
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                <span>{isRTL ? 'إجمالي الطلبات:' : 'Total order revenue:'}</span>
                <CurrencyText amount={storeMetrics.totalRevenue} className="text-[#1D63ED]" />
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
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
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: FAST_EASE }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-lg mx-auto bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden z-50 max-h-[90vh] overflow-y-auto"
            >
              <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {editingProduct
                    ? isRTL
                      ? 'تعديل المنتج'
                      : 'Edit Product'
                    : isRTL
                    ? 'إضافة منتج جديد'
                    : 'Add Product'}
                </h2>
                <Button
                  variant="icon"
                  onClick={() => setModalOpen(false)}
                  aria-label={isRTL ? 'إغلاق' : 'Close'}
                  icon={<X className="w-4 h-4" />}
                />
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isRTL ? 'اسم المنتج *' : 'Product Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      SKU
                    </label>
                    <input
                      type="text"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="WSL-NEW-101"
                      className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isRTL ? 'السعر (ج.م) *' : 'Price (EGP) *'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isRTL ? 'المخزون *' : 'Stock Qty *'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:bg-white focus:outline-none focus:border-[#1D63ED]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isRTL ? 'صورة المنتج' : 'Product Image'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {THUMBNAILS.map((t) => (
                      <button
                        key={t.label}
                        type="button"
                        onClick={() => setImage(t.src)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer ${
                          image === t.src
                            ? 'border-[#1D63ED] bg-blue-50 text-[#1D63ED] font-semibold'
                            : 'border-[#E2E8F0] bg-white text-slate-600'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {formError && <p className="text-xs text-rose-600">{formError}</p>}

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setModalOpen(false)}
                  >
                    {isRTL ? 'إلغاء' : 'Cancel'}
                  </Button>
                  <Button type="submit" variant="primary" size="sm">
                    {isRTL ? 'حفظ المنتج' : 'Save Product'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
