import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Printer,
  QrCode,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import type {
  Address,
  CartItem,
  Coupon,
  DeliverySlot,
  Fruit,
  Order,
  PaymentMethod,
  UserProfile,
} from '../types';
import { UNIT_LABELS } from '../types';
import { formatINR } from '../data/fruits';
import {
  COUPONS,
  DELIVERY_SLOTS,
  FREE_DELIVERY_THRESHOLD,
  INDIAN_STATES,
} from '../data/coupons';
import { FruitThumbnail } from './FruitThumbnail';

interface CheckoutFlowProps {
  isOpen: boolean;
  items: CartItem[];
  fruits: Fruit[];
  user: UserProfile | null;
  onClose: () => void;
  onOrderComplete: (order: Order) => void;
  onTrackOrder: (orderId: string) => void;
}

type Step = 'address' | 'payment' | 'processing' | 'confirmed';

const SAMPLE_ADDRESS: Address = {
  fullName: 'Aarav Sharma',
  phone: '9820112233',
  line1: '14B, Sea Breeze Residency, Bandra West',
  landmark: 'Near Pali Hill Garden',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400050',
  type: 'Home',
};

const UPI_APPS = [
  { id: 'gpay', label: 'Google Pay', handle: '@okicici' },
  { id: 'phonepe', label: 'PhonePe', handle: '@ybl' },
  { id: 'paytm', label: 'Paytm UPI', handle: '@paytm' },
  { id: 'bhim', label: 'BHIM', handle: '@upi' },
];

const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra', 'Punjab National Bank'];

function formatCardNumber(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

function computeDiscount(coupon: Coupon | null, subtotal: number): number {
  if (!coupon || subtotal < coupon.minOrder) return 0;
  if (coupon.discountType === 'flat') return Math.min(coupon.value, subtotal);
  const raw = Math.round((subtotal * coupon.value) / 100);
  return coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
}

export function CheckoutFlow({
  isOpen,
  items,
  fruits,
  user,
  onClose,
  onOrderComplete,
  onTrackOrder,
}: CheckoutFlowProps) {
  const [step, setStep] = useState<Step>('address');
  const [address, setAddress] = useState<Address>({
    fullName: user?.name ?? '',
    phone: user?.phone ?? '',
    line1: '',
    landmark: '',
    city: user?.city ?? '',
    state: 'Maharashtra',
    pincode: '',
    type: 'Home',
  });

  useEffect(() => {
    if (isOpen && user) {
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
        city: prev.city || user.city || '',
      }));
    }
  }, [isOpen, user]);
  const [addressError, setAddressError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<DeliverySlot>(DELIVERY_SLOTS[0]);
  const [note, setNote] = useState('');

  // Coupons
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiMode, setUpiMode] = useState<'id' | 'qr'>('id');
  const [upiApp, setUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('aarav@okicici');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);
  const [paymentError, setPaymentError] = useState('');
  const [processingStage, setProcessingStage] = useState(0);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const fruitMap = useMemo(() => new Map(fruits.map((f) => [f.id, f])), [fruits]);

  const enrichedItems = useMemo(() => {
    return items
      .map((item) => {
        const fruit = fruitMap.get(item.fruitId);
        if (!fruit) return null;
        return {
          fruitId: fruit.id,
          name: fruit.name,
          localName: fruit.localName,
          unit: item.unit,
          unitPrice: fruit.prices[item.unit],
          quantity: item.quantity,
          heroBg: fruit.theme.heroBg,
          imageUrl: fruit.imageUrl,
          model3d: fruit.model3d,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [items, fruitMap]);

  const subtotal = enrichedItems.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
  const discount = computeDiscount(appliedCoupon, subtotal);
  const deliveryFee =
    selectedSlot.id === 'morning' || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : selectedSlot.fee;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  // Automatically drop applied coupon if subtotal falls below its minimum order
  useEffect(() => {
    if (appliedCoupon && subtotal < appliedCoupon.minOrder) {
      setCouponError(
        `${appliedCoupon.code} removed — requires minimum ${formatINR(appliedCoupon.minOrder)}.`
      );
      setAppliedCoupon(null);
    }
  }, [appliedCoupon, subtotal]);

  const handleApplyCoupon = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      setCouponError('Enter a promo code first (e.g. FIRST50).');
      return;
    }
    const found = COUPONS.find((c) => c.code === code);
    if (!found) {
      setCouponError('Invalid promo code. Try FIRST50 or FRESH10.');
      return;
    }
    if (subtotal < found.minOrder) {
      setCouponError(`Add ${formatINR(found.minOrder - subtotal)} more to use ${found.code}.`);
      return;
    }
    setAppliedCoupon(found);
    setCouponInput(found.code);
    setCouponError('');
  };

  const validateAddressAndContinue = () => {
    if (!address.fullName.trim()) {
      setAddressError('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(address.phone.replace(/\D/g, ''))) {
      setAddressError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!address.line1.trim() || !address.city.trim()) {
      setAddressError('Please complete your street address and city.');
      return;
    }
    if (!/^[1-9]\d{5}$/.test(address.pincode.trim())) {
      setAddressError('Enter a valid 6-digit Indian pincode.');
      return;
    }
    setAddressError('');
    setStep('payment');
  };

  const handlePayNow = () => {
    if (step === 'processing') return;
    if (enrichedItems.length === 0) {
      setPaymentError('Your cart is empty. Add items before checking out.');
      return;
    }
    setPaymentError('');
    let paymentDetail = '';

    if (paymentMethod === 'upi') {
      if (upiMode === 'id' && !/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
        setPaymentError('Enter a valid UPI ID (e.g. name@okicici).');
        return;
      }
      const appObj = UPI_APPS.find((a) => a.id === upiApp);
      paymentDetail = upiMode === 'qr' ? `UPI QR (${appObj?.label ?? 'UPI'})` : `UPI · ${upiId.trim()}`;
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16) {
        setPaymentError('Enter a valid 16-digit card number (demo).');
        return;
      }
      if (!cardName.trim() || cardName.trim().length < 2) {
        setPaymentError('Enter the cardholder name.');
        return;
      }
      const expMatch = /^(\d{2})\/(\d{2})$/.exec(cardExpiry.trim());
      if (!expMatch) {
        setPaymentError('Enter expiry as MM/YY.');
        return;
      }
      const mm = Number(expMatch[1]);
      const yy = 2000 + Number(expMatch[2]);
      const now = new Date();
      if (mm < 1 || mm > 12 || yy < now.getFullYear() || (yy === now.getFullYear() && mm < now.getMonth() + 1)) {
        setPaymentError('Card expiry date must be valid and in the future.');
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        setPaymentError('Enter a valid 3- or 4-digit CVV.');
        return;
      }
      paymentDetail = `Card ending •••• ${digits.slice(-4)}`;
    } else if (paymentMethod === 'netbanking') {
      if (!selectedBank) {
        setPaymentError('Please choose your bank.');
        return;
      }
      paymentDetail = `Net Banking · ${selectedBank}`;
    } else {
      paymentDetail = 'Cash / UPI on Delivery';
    }

    setStep('processing');
    setProcessingStage(0);

    setTimeout(() => setProcessingStage(1), 700);
    setTimeout(() => setProcessingStage(2), 1450);
    setTimeout(() => {
      const orderId = `FC-${Math.floor(100000 + Math.random() * 900000)}`;
      const newOrder: Order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        items: enrichedItems,
        address: { ...address },
        deliverySlot: selectedSlot,
        paymentMethod,
        paymentDetail,
        subtotal,
        discount,
        couponCode: appliedCoupon?.code,
        deliveryFee,
        total,
        status: 'confirmed',
        etaText: selectedSlot.timeWindow,
        note: note.trim() || undefined,
      };
      setConfirmedOrder(newOrder);
      onOrderComplete(newOrder);
      setStep('confirmed');
    }, 2250);
  };

  const resetAndClose = () => {
    setStep('address');
    setConfirmedOrder(null);
    setPaymentError('');
    setAddressError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#101920]/60 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="relative my-auto flex max-h-[94vh] w-full max-w-[1040px] flex-col overflow-hidden rounded-[28px] bg-[#FBF9F5] shadow-2xl"
          >
            {/* Top Header */}
            <div className="flex items-center justify-between border-b border-[#E6E0D4] px-6 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                {step === 'payment' && (
                  <button
                    type="button"
                    onClick={() => setStep('address')}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD6C9] bg-white text-[#101920] hover:border-[#0D3829] cursor-pointer"
                    aria-label="Back to address"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <div>
                  <p className="font-label text-[9.5px] text-[#5C6266]">
                    {step === 'confirmed'
                      ? 'ORDER COMPLETE'
                      : step === 'processing'
                      ? 'SECURE CHECKOUT'
                      : step === 'address'
                      ? 'STEP 1 OF 2 · DELIVERY DETAILS'
                      : 'STEP 2 OF 2 · PAYMENT'}
                  </p>
                  <h2 className="font-editorial text-[28px] font-medium leading-tight text-[#101920] sm:text-[32px]">
                    {step === 'confirmed'
                      ? 'Thank you for your order'
                      : step === 'processing'
                      ? 'Completing your order'
                      : step === 'address'
                      ? 'Where should we deliver?'
                      : 'Choose payment method'}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#E6E0D4] bg-white text-[#101920] hover:border-[#0D3829] cursor-pointer"
                aria-label="Close checkout"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="shelf-scroll flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              {step === 'processing' && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#E8F1EC] text-[#0D3829]">
                    <Loader2 className="h-9 w-9 animate-spin" />
                  </div>
                  <h3 className="mt-6 font-editorial text-[34px] text-[#101920]">
                    {processingStage === 0 && 'Initiating secure payment...'}
                    {processingStage === 1 && 'Verifying with bank / UPI...'}
                    {processingStage === 2 && 'Confirming fresh fruit order...'}
                  </h3>
                  <p className="mt-2 max-w-[380px] text-[14px] text-[#5C6266]">
                    Simulated demo payment — no real money is being charged.
                  </p>
                  <div className="mt-8 flex items-center gap-2">
                    {[0, 1, 2].map((idx) => (
                      <div
                        key={idx}
                        className={`h-2 rounded-full transition-all duration-500 ${
                          processingStage >= idx ? 'w-12 bg-[#0D3829]' : 'w-6 bg-[#E2DCD0]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {step === 'confirmed' && confirmedOrder && (
                <div className="mx-auto max-w-[680px] py-4">
                  <div className="rounded-[24px] border border-[#D4E4DA] bg-[#EFF6F1] p-7 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0D3829] text-white shadow-md">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <p className="mt-4 font-label text-[10.5px] text-[#1E5B2D]">
                      ORDER #{confirmedOrder.id} · DEMO CONFIRMED
                    </p>
                    <h3 className="mt-1.5 font-editorial text-[38px] leading-tight text-[#101920]">
                      Your fresh picks are on the way!
                    </h3>
                    <p className="mt-2 text-[14.5px] text-[#455049]">
                      Estimated delivery: <strong>{confirmedOrder.etaText}</strong> to{' '}
                      <strong>{confirmedOrder.address.city}</strong>
                    </p>
                  </div>

                  {/* Receipt Summary */}
                  <div className="mt-5 rounded-[20px] border border-[#E6E0D4] bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEBE2] pb-3.5">
                      <span className="font-label text-[10px] text-[#5C6266]">ORDER SUMMARY</span>
                      <span className="text-[12.5px] font-semibold text-[#0D3829]">
                        {confirmedOrder.paymentDetail}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {confirmedOrder.items.map((item) => (
                        <div
                          key={`${item.fruitId}-${item.unit}`}
                          className="flex items-center justify-between text-[13.5px]"
                        >
                          <span className="text-[#22282B]">
                            <strong>{item.quantity}×</strong> {item.name}{' '}
                            <span className="text-[#6B7175]">({UNIT_LABELS[item.unit].short})</span>
                          </span>
                          <span className="font-semibold tabular-nums text-[#101920]">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 space-y-1.5 border-t border-[#EFEBE2] pt-3.5 text-[13px]">
                      <div className="flex justify-between text-[#5C6266]">
                        <span>Subtotal</span>
                        <span>{formatINR(confirmedOrder.subtotal)}</span>
                      </div>
                      {confirmedOrder.discount > 0 && (
                        <div className="flex justify-between text-[#1E5B2D]">
                          <span>Promo ({confirmedOrder.couponCode})</span>
                          <span>−{formatINR(confirmedOrder.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#5C6266]">
                        <span>Delivery ({confirmedOrder.deliverySlot.label})</span>
                        <span>
                          {confirmedOrder.deliveryFee === 0
                            ? 'FREE'
                            : formatINR(confirmedOrder.deliveryFee)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-[#EFEBE2] pt-2.5 text-[17px] font-semibold text-[#101920]">
                        <span>Total Paid</span>
                        <span>{formatINR(confirmedOrder.total)}</span>
                      </div>
                    </div>

                    <div className="mt-4 rounded-[12px] bg-[#FBF9F5] p-3.5 text-[12.5px] text-[#52585C]">
                      <strong className="text-[#101920]">Delivering to:</strong>{' '}
                      {confirmedOrder.address.fullName} · +91 {confirmedOrder.address.phone} —{' '}
                      {confirmedOrder.address.line1}, {confirmedOrder.address.city},{' '}
                      {confirmedOrder.address.state} - {confirmedOrder.address.pincode}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const id = confirmedOrder.id;
                        resetAndClose();
                        onTrackOrder(id);
                      }}
                      className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-[#0D3829] px-6 text-[14px] font-semibold text-white hover:bg-[#08291E] cursor-pointer"
                    >
                      <Truck className="h-4 w-4" />
                      Track live order
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex h-12 items-center gap-2 rounded-[12px] border border-[#DDD6C9] bg-white px-5 text-[14px] font-semibold text-[#101920] hover:border-[#0D3829] cursor-pointer"
                    >
                      <Printer className="h-4 w-4" />
                      Print receipt
                    </button>
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="inline-flex h-12 items-center rounded-[12px] px-5 text-[14px] font-semibold text-[#5C6266] hover:text-[#101920] cursor-pointer"
                    >
                      Continue shopping
                    </button>
                  </div>
                </div>
              )}

              {(step === 'address' || step === 'payment') && (
                <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
                  {/* Left main step form */}
                  <div className="lg:col-span-7">
                    {step === 'address' && (
                      <div className="space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#101920]">
                            <MapPin className="h-4 w-4 text-[#0D3829]" />
                            Delivery Address (India)
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setAddress(SAMPLE_ADDRESS);
                              setAddressError('');
                            }}
                            className="rounded-full bg-[#E8F1EC] px-3 py-1 text-[11.5px] font-semibold text-[#0D3829] hover:bg-[#D7E8DF] cursor-pointer"
                          >
                            Use sample Mumbai address
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          <div>
                            <label className="text-[11.5px] font-semibold text-[#454C50]">
                              Full Name *
                            </label>
                            <input
                              type="text"
                              value={address.fullName}
                              onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                              placeholder="e.g. Aarav Sharma"
                              className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-white px-3.5 text-[13.5px] focus:border-[#0D3829] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[11.5px] font-semibold text-[#454C50]">
                              Mobile Number (+91) *
                            </label>
                            <input
                              type="tel"
                              maxLength={10}
                              value={address.phone}
                              onChange={(e) =>
                                setAddress({
                                  ...address,
                                  phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                                })
                              }
                              placeholder="98XXXXXXXX"
                              className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-white px-3.5 text-[13.5px] focus:border-[#0D3829] focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[11.5px] font-semibold text-[#454C50]">
                              Flat / House No., Building, Street *
                            </label>
                            <input
                              type="text"
                              value={address.line1}
                              onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                              placeholder="House / Apartment & Street"
                              className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-white px-3.5 text-[13.5px] focus:border-[#0D3829] focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[11.5px] font-semibold text-[#454C50]">
                              Landmark (optional)
                            </label>
                            <input
                              type="text"
                              value={address.landmark}
                              onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                              placeholder="Near metro, park, or temple"
                              className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-white px-3.5 text-[13.5px] focus:border-[#0D3829] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[11.5px] font-semibold text-[#454C50]">
                              City *
                            </label>
                            <input
                              type="text"
                              value={address.city}
                              onChange={(e) => setAddress({ ...address, city: e.target.value })}
                              placeholder="Mumbai, Bengaluru, Delhi..."
                              className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-white px-3.5 text-[13.5px] focus:border-[#0D3829] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[11.5px] font-semibold text-[#454C50]">
                              State *
                            </label>
                            <select
                              value={address.state}
                              onChange={(e) => setAddress({ ...address, state: e.target.value })}
                              className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-white px-3 text-[13.5px] focus:border-[#0D3829] focus:outline-none cursor-pointer"
                            >
                              {INDIAN_STATES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-[11.5px] font-semibold text-[#454C50]">
                              Pincode *
                            </label>
                            <input
                              type="text"
                              maxLength={6}
                              value={address.pincode}
                              onChange={(e) =>
                                setAddress({
                                  ...address,
                                  pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                                })
                              }
                              placeholder="400050"
                              className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-white px-3.5 text-[13.5px] focus:border-[#0D3829] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[11.5px] font-semibold text-[#454C50]">
                              Save As
                            </label>
                            <div className="mt-1 flex gap-2">
                              {(['Home', 'Work', 'Other'] as const).map((t) => (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() => setAddress({ ...address, type: t })}
                                  className={`h-11 flex-1 rounded-[11px] border text-[12.5px] font-semibold transition cursor-pointer ${
                                    address.type === t
                                      ? 'border-[#0D3829] bg-[#E8F1EC] text-[#0D3829]'
                                      : 'border-[#DDD6C9] bg-white text-[#52585C]'
                                  }`}
                                >
                                  {t}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Delivery Slots */}
                        <div>
                          <div className="mb-2.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#101920]">
                            <Truck className="h-4 w-4 text-[#0D3829]" />
                            Select Delivery Slot
                          </div>
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            {DELIVERY_SLOTS.map((slot) => {
                              const active = selectedSlot.id === slot.id;
                              const isFree =
                                slot.id === 'morning' || subtotal >= FREE_DELIVERY_THRESHOLD;
                              return (
                                <button
                                  key={slot.id}
                                  type="button"
                                  onClick={() => setSelectedSlot(slot)}
                                  className={`rounded-[14px] border p-3.5 text-left transition cursor-pointer ${
                                    active
                                      ? 'border-[#0D3829] bg-[#EEF5F0] shadow-xs'
                                      : 'border-[#E2DCD0] bg-white hover:border-[#0D3829]/40'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-[13px] font-semibold text-[#101920]">
                                      {slot.label}
                                    </span>
                                    <span className="text-[12px] font-semibold text-[#0D3829]">
                                      {isFree ? 'FREE' : formatINR(slot.fee)}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-[11.5px] text-[#5C6266]">
                                    {slot.timeWindow}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="text-[11.5px] font-semibold text-[#454C50]">
                            Delivery Note (optional)
                          </label>
                          <input
                            type="text"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="e.g. Ring the bell twice, pick slightly firmer mangoes"
                            className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-white px-3.5 text-[13.5px] focus:border-[#0D3829] focus:outline-none"
                          />
                        </div>

                        {addressError && (
                          <p className="rounded-[10px] bg-[#FCEBEC] px-3.5 py-2.5 text-[13px] font-medium text-[#A22933]">
                            {addressError}
                          </p>
                        )}
                      </div>
                    )}

                    {step === 'payment' && (
                      <div className="space-y-5">
                        {/* Demo safety notice */}
                        <div className="flex items-center gap-2.5 rounded-[12px] border border-[#D4E4DA] bg-[#EFF6F1] px-4 py-2.5 text-[12.5px] text-[#1E5B2D]">
                          <ShieldCheck className="h-4 w-4 shrink-0" />
                          <span>
                            Interactive demo checkout — no real card or bank charge is processed.
                          </span>
                        </div>

                        {/* Method Tabs */}
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                          {[
                            { id: 'upi', label: 'UPI', icon: Smartphone },
                            { id: 'card', label: 'Card', icon: CreditCard },
                            { id: 'netbanking', label: 'Net Banking', icon: Building2 },
                            { id: 'cod', label: 'Cash on Del.', icon: Banknote },
                          ].map(({ id, label, icon: Icon }) => {
                            const active = paymentMethod === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => {
                                  setPaymentMethod(id as PaymentMethod);
                                  setPaymentError('');
                                }}
                                className={`flex flex-col items-center gap-1.5 rounded-[14px] border p-3.5 text-[12.5px] font-semibold transition cursor-pointer ${
                                  active
                                    ? 'border-[#0D3829] bg-[#0D3829] text-white'
                                    : 'border-[#E2DCD0] bg-white text-[#22282B] hover:border-[#0D3829]/40'
                                }`}
                              >
                                <Icon className="h-4.5 w-4.5" />
                                {label}
                              </button>
                            );
                          })}
                        </div>

                        {/* UPI Panel */}
                        {paymentMethod === 'upi' && (
                          <div className="rounded-[18px] border border-[#E6E0D4] bg-white p-5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[14px] font-semibold text-[#101920]">
                                Pay via any UPI App
                              </span>
                              <div className="inline-flex rounded-full bg-[#F5F2EB] p-0.5 text-[11.5px] font-semibold">
                                <button
                                  type="button"
                                  onClick={() => setUpiMode('id')}
                                  className={`rounded-full px-3 py-1 cursor-pointer ${
                                    upiMode === 'id' ? 'bg-white text-[#101920] shadow-xs' : 'text-[#5C6266]'
                                  }`}
                                >
                                  UPI ID
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setUpiMode('qr')}
                                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 cursor-pointer ${
                                    upiMode === 'qr' ? 'bg-white text-[#101920] shadow-xs' : 'text-[#5C6266]'
                                  }`}
                                >
                                  <QrCode className="h-3 w-3" /> Scan QR
                                </button>
                              </div>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                              {UPI_APPS.map((app) => (
                                <button
                                  key={app.id}
                                  type="button"
                                  onClick={() => {
                                    setUpiApp(app.id);
                                    const base = upiId.split('@')[0] || 'aarav';
                                    setUpiId(`${base}${app.handle}`);
                                  }}
                                  className={`rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
                                    upiApp === app.id
                                      ? 'border-[#0D3829] bg-[#E8F1EC] text-[#0D3829]'
                                      : 'border-[#DDD6C9] bg-[#FBF9F5] text-[#454C50]'
                                  }`}
                                >
                                  {app.label}
                                </button>
                              ))}
                            </div>

                            {upiMode === 'id' ? (
                              <div className="mt-4">
                                <label className="text-[11.5px] font-semibold text-[#454C50]">
                                  Enter your UPI ID
                                </label>
                                <input
                                  type="text"
                                  value={upiId}
                                  onChange={(e) => setUpiId(e.target.value)}
                                  placeholder="yourname@okicici"
                                  className="mt-1.5 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-[#FBF9F5] px-3.5 text-[14px] focus:border-[#0D3829] focus:outline-none"
                                />
                                <p className="mt-2 text-[11.5px] text-[#6B7175]">
                                  Instant simulated approval request will be verified on click.
                                </p>
                              </div>
                            ) : (
                              <div className="mt-5 flex flex-col items-center rounded-[14px] bg-[#FBF9F5] p-5 text-center border border-[#EFEBE2]">
                                {/* Crisp stylized demo QR SVG */}
                                <div className="rounded-[14px] bg-white p-3.5 shadow-sm border border-[#E6E0D4]">
                                  <svg viewBox="0 0 100 100" className="h-36 w-36 text-[#0D3829]">
                                    <rect width="100" height="100" fill="#fff" />
                                    <rect x="6" y="6" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="5" />
                                    <rect x="13" y="13" width="12" height="12" fill="currentColor" />
                                    <rect x="68" y="6" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="5" />
                                    <rect x="75" y="13" width="12" height="12" fill="currentColor" />
                                    <rect x="6" y="68" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="5" />
                                    <rect x="13" y="75" width="12" height="12" fill="currentColor" />
                                    {[
                                      [40, 8], [52, 8], [40, 20], [58, 20], [44, 34], [56, 34],
                                      [8, 42], [22, 42], [36, 46], [52, 48], [68, 42], [82, 42],
                                      [14, 56], [30, 56], [46, 62], [62, 56], [76, 58], [88, 56],
                                      [42, 74], [56, 74], [70, 72], [84, 72], [44, 86], [62, 86], [82, 86],
                                    ].map(([x, y], i) => (
                                      <rect key={i} x={x} y={y} width="7" height="7" rx="1" fill="currentColor" />
                                    ))}
                                  </svg>
                                </div>
                                <p className="mt-3 text-[13px] font-semibold text-[#101920]">
                                  Demo QR for {formatINR(total)}
                                </p>
                                <p className="mt-0.5 text-[11.5px] text-[#6B7175]">
                                  Click “Pay” below to simulate instant scan confirmation
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Card Panel with Live Forest-Green Preview */}
                        {paymentMethod === 'card' && (
                          <div className="space-y-4 rounded-[18px] border border-[#E6E0D4] bg-white p-5">
                            <div className="relative overflow-hidden rounded-[18px] bg-gradient-to-br from-[#0D3829] via-[#134D38] to-[#08241A] p-5 text-white shadow-lg">
                              <div className="flex items-center justify-between">
                                <span className="font-label text-[10px] opacity-80">
                                  FRUIT COUNTER PAY
                                </span>
                                <CreditCard className="h-5 w-5 opacity-80" />
                              </div>
                              <div className="mt-6 font-mono text-[19px] tracking-[0.14em] sm:text-[21px]">
                                {cardNumber || '•••• •••• •••• ••••'}
                              </div>
                              <div className="mt-6 flex items-end justify-between text-[12px]">
                                <div>
                                  <div className="text-[9px] uppercase opacity-65">Card Holder</div>
                                  <div className="font-semibold uppercase tracking-wide">
                                    {cardName || 'YOUR NAME'}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[9px] uppercase opacity-65">Expires</div>
                                  <div className="font-mono font-semibold">
                                    {cardExpiry || 'MM/YY'}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div className="sm:col-span-2">
                                <label className="text-[11.5px] font-semibold text-[#454C50]">
                                  Card Number (demo)
                                </label>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  value={cardNumber}
                                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                  placeholder="4532 1100 8822 4410"
                                  className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-[#FBF9F5] px-3.5 font-mono text-[14px] focus:border-[#0D3829] focus:outline-none"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="text-[11.5px] font-semibold text-[#454C50]">
                                  Cardholder Name
                                </label>
                                <input
                                  type="text"
                                  value={cardName}
                                  onChange={(e) => setCardName(e.target.value)}
                                  placeholder="Aarav Sharma"
                                  className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-[#FBF9F5] px-3.5 text-[13.5px] focus:border-[#0D3829] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="text-[11.5px] font-semibold text-[#454C50]">
                                  Expiry (MM/YY)
                                </label>
                                <input
                                  type="text"
                                  value={cardExpiry}
                                  onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                                  placeholder="08/28"
                                  className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-[#FBF9F5] px-3.5 font-mono text-[14px] focus:border-[#0D3829] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="text-[11.5px] font-semibold text-[#454C50]">
                                  CVV
                                </label>
                                <input
                                  type="password"
                                  maxLength={4}
                                  value={cardCvv}
                                  onChange={(e) =>
                                    setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                                  }
                                  placeholder="•••"
                                  className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-[#FBF9F5] px-3.5 font-mono text-[14px] focus:border-[#0D3829] focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Net Banking Panel */}
                        {paymentMethod === 'netbanking' && (
                          <div className="rounded-[18px] border border-[#E6E0D4] bg-white p-5">
                            <p className="text-[14px] font-semibold text-[#101920]">
                              Select your Indian bank
                            </p>
                            <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              {BANKS.map((bank) => {
                                const active = selectedBank === bank;
                                return (
                                  <button
                                    key={bank}
                                    type="button"
                                    onClick={() => setSelectedBank(bank)}
                                    className={`flex items-center justify-between rounded-[12px] border px-4 py-3 text-left text-[13px] font-semibold transition cursor-pointer ${
                                      active
                                        ? 'border-[#0D3829] bg-[#E8F1EC] text-[#0D3829]'
                                        : 'border-[#E2DCD0] bg-[#FBF9F5] text-[#2B3135]'
                                    }`}
                                  >
                                    <span>{bank}</span>
                                    {active && <Check className="h-4 w-4" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* COD Panel */}
                        {paymentMethod === 'cod' && (
                          <div className="rounded-[18px] border border-[#E6E0D4] bg-white p-5">
                            <div className="flex items-start gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8F1EC] text-[#0D3829]">
                                <Banknote className="h-5 w-5" />
                              </div>
                              <div>
                                <h4 className="text-[15px] font-semibold text-[#101920]">
                                  Cash or UPI at your doorstep
                                </h4>
                                <p className="mt-1 text-[13px] leading-[1.5] text-[#5C6266]">
                                  Inspect your hand-picked fresh fruits on arrival and pay{' '}
                                  <strong>{formatINR(total)}</strong> via cash or scanning our
                                  rider’s UPI QR. No extra COD handling fee!
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {paymentError && (
                          <p className="rounded-[10px] bg-[#FCEBEC] px-3.5 py-2.5 text-[13px] font-medium text-[#A22933]">
                            {paymentError}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right sticky Order Summary */}
                  <div className="lg:col-span-5">
                    <div className="rounded-[20px] border border-[#E6E0D4] bg-white p-5">
                      <h3 className="font-editorial text-[24px] font-medium text-[#101920]">
                        Order summary
                      </h3>

                      <div className="shelf-scroll mt-3.5 max-h-[210px] space-y-2.5 overflow-y-auto pr-1">
                        {enrichedItems.map((item) => (
                          <div
                            key={`${item.fruitId}-${item.unit}`}
                            className="flex items-center gap-3"
                          >
                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-[9px]">
                              <FruitThumbnail
                                name={item.name}
                                imageUrl={item.imageUrl}
                                heroBg={item.heroBg}
                                model3d={item.model3d}
                                className="h-full w-full"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[13px] font-semibold text-[#101920]">
                                {item.name}
                              </div>
                              <div className="text-[11px] text-[#6B7175]">
                                {item.quantity} × {UNIT_LABELS[item.unit].short}
                              </div>
                            </div>
                            <span className="text-[13px] font-semibold tabular-nums text-[#101920]">
                              {formatINR(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Coupon box */}
                      <div className="mt-4 border-t border-[#EFEBE2] pt-4">
                        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#454C50]">
                          <Tag className="h-3.5 w-3.5 text-[#0D3829]" />
                          Apply Coupon
                        </div>
                        <div className="mt-2 flex gap-2">
                          <input
                            type="text"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                            placeholder="FIRST50 / FRESH10"
                            className="h-10 flex-1 rounded-[10px] border border-[#DDD6C9] bg-[#FBF9F5] px-3 font-mono text-[12px] uppercase focus:border-[#0D3829] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleApplyCoupon(couponInput)}
                            className="h-10 rounded-[10px] bg-[#0D3829] px-4 text-[12px] font-semibold text-white hover:bg-[#08291E] cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {COUPONS.map((c) => (
                            <button
                              key={c.code}
                              type="button"
                              onClick={() => handleApplyCoupon(c.code)}
                              className="rounded-md border border-dashed border-[#C8BFAF] bg-[#FBF9F5] px-2 py-0.5 font-mono text-[10px] font-medium text-[#0D3829] hover:border-[#0D3829] cursor-pointer"
                            >
                              {c.code}
                            </button>
                          ))}
                        </div>
                        {couponError && (
                          <p className="mt-1.5 text-[11.5px] text-[#A22933]">{couponError}</p>
                        )}
                        {appliedCoupon && (
                          <div className="mt-2 flex items-center justify-between rounded-[8px] bg-[#E8F1EC] px-2.5 py-1.5 text-[11.5px] text-[#0D3829]">
                            <span className="font-semibold">
                              {appliedCoupon.code} applied (−{formatINR(discount)})
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setAppliedCoupon(null);
                                setCouponInput('');
                              }}
                              className="underline cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Totals */}
                      <div className="mt-4 space-y-2 border-t border-[#EFEBE2] pt-4 text-[13px]">
                        <div className="flex justify-between text-[#5C6266]">
                          <span>Subtotal</span>
                          <span className="tabular-nums">{formatINR(subtotal)}</span>
                        </div>
                        {discount > 0 && (
                          <div className="flex justify-between font-medium text-[#1E5B2D]">
                            <span>Coupon Savings</span>
                            <span className="tabular-nums">−{formatINR(discount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-[#5C6266]">
                          <span>Delivery ({selectedSlot.label})</span>
                          <span className="tabular-nums">
                            {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between border-t border-[#EFEBE2] pt-3">
                          <span className="text-[15px] font-semibold text-[#101920]">
                            Total Payable
                          </span>
                          <span className="text-[22px] font-semibold tabular-nums text-[#101920]">
                            {formatINR(total)}
                          </span>
                        </div>
                      </div>

                      {/* Primary Action */}
                      {step === 'address' ? (
                        <button
                          type="button"
                          onClick={validateAddressAndContinue}
                          className="group mt-5 flex h-[52px] w-full items-center justify-between rounded-[12px] bg-[#0D3829] px-5 text-[14.5px] font-semibold text-white transition hover:bg-[#08291E] cursor-pointer"
                        >
                          <span>Continue to payment</span>
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handlePayNow}
                          className="group mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#0D3829] px-5 text-[14.5px] font-semibold text-white transition hover:bg-[#08291E] cursor-pointer"
                        >
                          <Lock className="h-4 w-4" />
                          <span>
                            {paymentMethod === 'cod'
                              ? `Place order · ${formatINR(total)}`
                              : `Pay ${formatINR(total)} securely`}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
