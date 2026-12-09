'use client';

import PolicyConsentField from '@/components/PolicyConsentField';
import { buildPolicyAcceptancePayload } from '@/lib/policyAcceptance';
import { useCart } from '@/store/cart';
import s from './modali/modali.module.css';
import { X, Trash2, ShoppingCart, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { DEFAULT_LOCALE, getLocaleFromPathname } from '@/lib/i18n/locale-routing';
import { promoFine2026Attiva } from '@/lib/promo-fine-2026';
import { POSTAZIONI_PIANO, type PianoFlow } from '@/lib/piano-per-operatori';
import {
  calculateTrackerQuote,
  formatLocalAmount,
  getCurrencyForLocale,
  type CurrencyCode,
} from '@/lib/pricing';

export default function CartDrawerPanel() {
  const { items, isOpen, toggleCart, removeItem, clearCart } = useCart();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyRead, setPrivacyRead] = useState(false);
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const dict = getDictionary(locale).cart;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Cart display currency: first item dictates currency, fallback to locale's currency.
  // Items added in the same session share the user's locale, so this is consistent
  // unless an older persisted cart has stale items in a different currency.
  const cartCurrency: CurrencyCode =
    items[0]?.currency ?? getCurrencyForLocale(locale);

  // Totals in display currency (sum of displayAmount). EUR totals also computed
  // for the checkout payload (backend authoritative).
  // Promo: con un piano Flow nel carrello il CRM non fattura le postazioni comprese.
  // Qui si mostra la stessa cifra che poi si paga.
  const pianoInCarrello = items.find((i) => i.metadata?.product_key === 'GEOTAPP_FLOW')?.metadata?.license_type;
  const comprese =
    promoFine2026Attiva() && pianoInCarrello
      ? POSTAZIONI_PIANO[String(pianoInCarrello).toLowerCase() as PianoFlow]?.compresePromo ?? 0
      : 0;
  const testoComprese = getDictionary(locale ?? DEFAULT_LOCALE).pricing.compare as Record<string, string>;
  const righe = items.map((item) => {
    const operatori = Number(item.metadata?.employeeCount);
    if (item.metadata?.product_key !== 'GEOTAPP_APP' || !(operatori > 0) || comprese === 0) {
      return { ...item, nota: '' };
    }
    const daPagare = Math.max(operatori - comprese, 0);
    const conto = daPagare > 0 ? calculateTrackerQuote(daPagare, locale ?? DEFAULT_LOCALE) : null;
    const nota = comprese === 1
      ? testoComprese.seats_included_one
      : testoComprese.seats_included_many.replace('{n}', String(Math.min(comprese, operatori)));
    return {
      ...item,
      displayAmount: conto?.display.totalAnnual.amount ?? 0,
      displayFormatted: conto?.display.totalAnnual.formatted ?? formatLocalAmount(0, cartCurrency, locale),
      nota,
    };
  });

  const monthlyDisplay = righe
    .filter((i) => i.period === 'mo')
    .reduce((acc, i) => acc + i.displayAmount, 0);
  const yearlyDisplay = righe
    .filter((i) => i.period === 'year')
    .reduce((acc, i) => acc + i.displayAmount, 0);

  const [loading, setLoading] = useState(false);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateEmail = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      setEmailError(dict.email_error_empty);
      return false;
    }
    if (!emailRegex.test(trimmed)) {
      setEmailError(dict.email_error_invalid);
      return false;
    }
    setEmailError('');
    return true;
  };
  const trimmedEmail = email.trim();
  const isCheckoutDisabled =
    loading ||
    items.length === 0 ||
    !trimmedEmail ||
    !!emailError ||
    !termsAccepted ||
    !privacyRead;

  const handleCheckout = async () => {
    if (!validateEmail(email)) {
      return;
    }
    if (!termsAccepted || !privacyRead) {
      alert(dict.terms_alert);
      return;
    }
    setLoading(true);
    try {
      const checkoutItems = items.map((item) => {
        const isTimetrackerSeatBundle =
          Number(item?.metadata?.employeeCount) > 0 ||
          (item.name?.toLowerCase().includes('timetracker') &&
            item.period === 'year');

        if (!isTimetrackerSeatBundle) {
          return item;
        }

        return {
          ...item,
          id: 'prod_TZxemMJkQrWryr',
          metadata: {
            ...(item.metadata || {}),
            product_key: item?.metadata?.product_key || 'GEOTAPP_APP',
            license_type: item?.metadata?.license_type || 'BUSINESS',
          },
        };
      });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SAAS_URL || 'https://crm.geotapp.com'}/api/v1/checkout`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: checkoutItems,
            email: email.trim(),
            displayCurrency: cartCurrency,
            ...buildPolicyAcceptancePayload(),
          }),
        },
      );
      const data = await response.json();
      if (data.url) {
        clearCart();
        toggleCart();
        window.location.href = data.url;
      } else {
        alert(
          'Checkout Error: ' + (data.message || data.error || 'Unknown error'),
        );
      }
    } catch (e) {
      alert(dict.checkout_error);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleCart}
            className={s.cartBack}
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={s.cart}
            role="dialog"
            aria-modal="true"
            aria-label={dict.title}
          >
            <div className={s.cartHead}>
              <h2 className={s.title}>
                <ShoppingCart size={22} /> {dict.title}
              </h2>
              <button onClick={toggleCart} className={s.close}>
                <X size={20} />
              </button>
            </div>

            <div className={s.cartList}>
              {items.length === 0 ? (
                <div className={s.cartEmpty}>
                  <ShoppingCart size={48} />
                  <p>{dict.empty}</p>
                </div>
              ) : (
                righe.map((item) => (
                  <div key={item.id} className={s.item}>
                    <div className={s.itemTop}>
                      <h3 className={s.itemName}>{item.name}</h3>
                      <button onClick={() => removeItem(item.id)} className={s.trash}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className={s.itemDet}>
                      {item.metadata?.details || dict.license_default}
                      {item.nota && <span className={s.itemNote}>{item.nota}</span>}
                    </div>
                    <div className={s.itemBot}>
                      <div className={s.qty}>
                        {dict.quantity}: {item.quantity}
                      </div>
                      <div className={s.price}>
                        {item.displayFormatted}
                        <small> /{item.period === 'mo' ? dict.per_month : dict.per_year}</small>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className={`${s.cartFoot} safe-area-pb`}>
                <div>
                  {monthlyDisplay > 0 && (
                    <div className={s.sum}>
                      <span>{dict.total_monthly}</span>
                      <b>{formatLocalAmount(monthlyDisplay, cartCurrency, locale)}</b>
                    </div>
                  )}
                  {yearlyDisplay > 0 && (
                    <div className={s.sum}>
                      <span>{dict.total_yearly}</span>
                      <b>{formatLocalAmount(yearlyDisplay, cartCurrency, locale)}</b>
                    </div>
                  )}
                  <div className={s.vat}>
                    <span>{dict.vat_note}</span>
                    <span>--</span>
                  </div>
                </div>
                <label htmlFor="cart-email" className={s.lbl}>
                  {dict.email_label}
                </label>
                <input
                  id="cart-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (emailError) setEmailError('');
                  }}
                  onBlur={() => {
                    if (!email) {
                      setEmailError(dict.email_error_empty);
                      return;
                    }
                    validateEmail(email);
                  }}
                  placeholder={dict.email_placeholder}
                  className={s.field}
                />
                <p className={`${s.hint} ${emailError ? s.hintErr : ''}`}>
                  {emailError || dict.email_hint}
                </p>
                <div className={s.consents}>
                  <PolicyConsentField
                    termsAccepted={termsAccepted}
                    privacyRead={privacyRead}
                    onTermsAcceptedChange={setTermsAccepted}
                    onPrivacyReadChange={setPrivacyRead}
                    compact
                  />
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={isCheckoutDisabled}
                  className={`${s.btn} ${s.btnTerra} ${s.btnBlock}`}
                >
                  {loading ? dict.checkout_loading : dict.checkout_button}{' '}
                  <CreditCard size={18} />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
