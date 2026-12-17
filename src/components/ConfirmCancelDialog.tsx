import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';
import { Order } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { BidiText, CurrencyText, FAST_EASE } from './ui/SharedUI';
import { Button } from './ui/Button';

interface ConfirmCancelDialogProps {
  order: Order | null;
  onClose: () => void;
  onConfirmCancel: (order: Order) => Promise<void> | void;
}

export function ConfirmCancelDialog({
  order,
  onClose,
  onConfirmCancel,
}: ConfirmCancelDialogProps) {
  const { isRTL } = useLanguage();
  const prefersReduced = useReducedMotion();
  const [isCancelling, setIsCancelling] = useState(false);

  const handleConfirm = async () => {
    if (!order) return;
    setIsCancelling(true);
    try {
      await onConfirmCancel(order);
      onClose();
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <AnimatePresence>
      {order && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isCancelling && onClose()}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs z-50"
          />

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.2, ease: FAST_EASE }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-md mx-auto bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl p-6 z-50 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <Button
                variant="icon"
                disabled={isCancelling}
                onClick={onClose}
                aria-label={isRTL ? 'إغلاق التأكيد' : 'Close confirmation'}
                icon={<X className="w-4 h-4" />}
              />
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {isRTL ? 'إلغاء الطلب ' : 'Cancel Order '}
                <BidiText>{order.id}</BidiText>
                {isRTL ? '؟' : '?'}
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                {isRTL ? (
                  <>
                    سيتم تحديد طلب <span className="font-semibold text-slate-900">{order.customerName}</span>{' '}
                    (<CurrencyText amount={order.total} />) كـ{' '}
                    <span className="font-semibold text-rose-700">ملغي</span>، وإيقاف الشحن وإرجاع حالة الدفع إن كان مدفوعاً.
                  </>
                ) : (
                  <>
                    This will mark <span className="font-semibold text-slate-900">{order.customerName}</span>&apos;s order (
                    <CurrencyText amount={order.total} />) as{' '}
                    <span className="font-semibold text-rose-700">Cancelled</span>, halt fulfillment, and issue a refund status if already paid. This action cannot be undone.
                  </>
                )}
              </p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <Button
                variant="danger"
                size="sm"
                loading={isCancelling}
                onClick={handleConfirm}
              >
                {isRTL ? 'تأكيد الإلغاء' : 'Confirm Cancellation'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={isCancelling}
                onClick={onClose}
              >
                {isRTL ? 'الاحتفاظ بالطلب' : 'Keep Order'}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
