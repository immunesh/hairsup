'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ChevronRight, Plus, MapPin, CreditCard, Truck, Shield, Check, Loader2, Tag, ShoppingBag, X, Smartphone, Landmark, Banknote, CalendarClock, Phone } from 'lucide-react';
import { useCartStore, useAuthStore, useUIStore, useAuthHydrated } from '@/lib/store';
import {
  ordersApi,
  userApi,
  couponApi,
  paymentApi
} from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { ORDERS_OPEN } from '@/lib/config';
import { loginUrl } from '@/lib/session';
import ComingSoonDialog from '@/components/shop/ComingSoonDialog';
import { Address } from '@/types';

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI', icon: Smartphone, desc: 'Pay via GPay, PhonePe, Paytm' },
  { id: 'card', label: 'Credit/Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, RuPay' },
  { id: 'netbanking', label: 'Net Banking', icon: Landmark, desc: 'All major banks' },
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote, desc: 'Pay when delivered' },
  { id: 'emi', label: 'EMI', icon: CalendarClock, desc: 'No-cost EMI on credit cards' },
];

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart, couponCode, discount, setCoupon, clearCoupon } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const hydrated = useAuthHydrated();
  const { showToast } = useUIStore();

  const [addresses, setAddresses] = useState<Address[]>([]);

  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponInput, setCouponInput] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    type: 'HOME' as 'HOME' | 'OFFICE' | 'OTHER',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
  });



  const total = items.reduce(
    (sum, item) => {
      const price = item.product.salePrice || item.product.basePrice;
      return sum + price * item.quantity;
    },
    0
  );

  const itemCount = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated) { router.push(loginUrl('/checkout')); return; }
    userApi.getAddresses().then(({ data }) => {
      setAddresses(data.data);
      const list = data.data;
      const def = list.find((a: Address) => a.isDefault) || list[0];
      if (def) setSelectedAddress(def.id);
    }).catch(() => { });
  }, [hydrated, isAuthenticated, router]);

  const resetAddressForm = () => setAddressForm({
    firstName: '', lastName: '', phone: '', type: 'HOME',
    line1: '', line2: '', city: '', state: '', pincode: '',
  });

  const handleSaveAddress = async () => {
    if (!addressForm.firstName.trim() || !addressForm.lastName.trim() ||
      !addressForm.phone.trim() || !addressForm.line1.trim() ||
      !addressForm.city.trim() || !addressForm.state.trim() ||
      !addressForm.pincode.trim()) {
      showToast('Please fill in all required fields', 'error');
      return;
    }
    setSavingAddress(true);
    try {
      const payload = {
        fullName: `${addressForm.firstName.trim()} ${addressForm.lastName.trim()}`,
        phone: addressForm.phone.trim(),
        type: addressForm.type,
        line1: addressForm.line1.trim(),
        line2: addressForm.line2.trim() || undefined,
        city: addressForm.city.trim(),
        state: addressForm.state.trim(),
        pincode: addressForm.pincode.trim(),
        country: 'India',
      };
      const { data } = await userApi.addAddress(payload);
      const newAddr: Address = data.data;
      setAddresses((prev) => [...prev, newAddr]);
      setSelectedAddress(newAddr.id);
      setShowAddressModal(false);
      resetAddressForm();
      showToast('Address added successfully!');
    } catch {
      showToast('Failed to save address', 'error');
    } finally {
      setSavingAddress(false);
    }
  };

  useEffect(() => {
    setCouponInput(couponCode || '');
  }, [couponCode]);

  const shipping = 0;
  const tax = Math.max(total - discount, 0) * 0.18;
  const grandTotal = Math.max(total + shipping + tax - discount, 0);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      setApplyingCoupon(true);
      const { data } = await couponApi.apply(couponInput, total);
      setCoupon(couponInput.toUpperCase(), data.data.discount);
      showToast(`Coupon Applied! ₹${data.data.discount} off`, "success");
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Invalid coupon", "error");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { showToast('Please select a delivery address', 'error'); return; }
    if (!ORDERS_OPEN) { setShowComingSoon(true); return; }
    if (!paymentMethod) { showToast('Please select a payment method', 'error'); return; }
    setPlacing(true);
    try {
      const isOnline = paymentMethod.toLowerCase() !== 'cod';

      // 1. Create order on the server
      const { data } = await ordersApi.create({
        addressId: selectedAddress,
        paymentMethod,
        couponCode: discount > 0 ? couponCode : undefined,
      });

      const orderData = data.data;

      // 2. If online payment, launch Razorpay Modal
      if (isOnline && orderData.razorpayOrder) {
        const resScript = await loadRazorpayScript();
        if (!resScript) {
          showToast('Razorpay SDK failed to load. Please check your internet connection.', 'error');
          setPlacing(false);
          return;
        }

        const options = {
          key: orderData.razorpayOrder.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: orderData.razorpayOrder.amount,
          currency: orderData.razorpayOrder.currency,
          name: 'Glamour Hair Studios',
          description: `Order ${orderData.orderNumber}`,
          order_id: orderData.razorpayOrder.id,
          prefill: {
            name: user ? `${user.firstName} ${user.lastName || ''}`.trim() : '',
            email: user?.email || '',
            phone: user?.phone || '',
          },
          theme: {
            color: '#a21caf',
          },
          handler: async function (response: any) {
            setPlacing(true);
            try {
              // Trigger signature verification callback on backend
              const verifyRes = await paymentApi.verify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              });

              if (verifyRes.data.success) {
                clearCart();
                router.push(`/order-confirmed?id=${orderData.orderNumber}`);
                showToast('Payment successful!', 'success');
              } else {
                showToast('Payment verification failed.', 'error');
              }
            } catch (err: any) {
              showToast(err?.response?.data?.message || 'Verification failed. Please contact customer support.', 'error');
            } finally {
              setPlacing(false);
            }
          },
          modal: {
            onDismiss: function () {
              setPlacing(false);
              showToast('Payment cancelled by user.', 'info');
            },
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        // COD Flow
        clearCart();
        router.push(`/order-confirmed?id=${orderData.orderNumber}`);
        showToast('Order placed successfully!', 'success');
        setPlacing(false);
      }
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to place order. Please try again.', 'error');
      setPlacing(false);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="container-custom py-10">
      <h1 className="text-2xl font-display font-bold mb-6">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Main Column: Unified Form (Review Order -> Address -> Payment Method) */}
        <div className="lg:col-span-2 lg:pr-4 space-y-6">
          <div className="card p-6 md:p-8 space-y-8">

            {/* Section 1: Review Your Order */}
            <div>
              <h2 className="font-bold text-lg mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
                <ShoppingBag className="w-5 h-5 text-brand-600" /> 1. Review Your Order
              </h2>
              <div className="space-y-4 mb-6">
                {items.map((item) => {
                  const img = item.product.images?.find((i) => i.isPrimary) || item.product.images?.[0];
                  const price = item.product.salePrice || item.product.basePrice;
                  return (
                    <div key={item.id} className="flex gap-4 p-3 bg-gray-50 rounded-xl">
                      {img && <div className="relative w-16 h-20 rounded-lg overflow-hidden flex-shrink-0"><Image src={img.url} alt={item.product.name} fill className="object-cover" /></div>}
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{item.product.name}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-bold">{formatPrice(price * item.quantity)}</p>
                    </div>
                  );
                })}
              </div>

              {/* Coupon Code section inside review section */}
              <div className="mb-4 space-y-2 max-w-md">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">Coupon Code (optional)</label>
                  {couponCode && (
                    <button
                      onClick={clearCoupon}
                      className="text-xs text-red-500 hover:text-red-600 font-medium transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {!couponCode ? (
                  <div className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="e.g. FIRST20"
                      className="input-field flex-1 text-sm py-2"
                      disabled={applyingCoupon}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleApplyCoupon();
                        }
                      }}
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={applyingCoupon || !couponInput.trim()}
                      className="btn-secondary text-sm py-2 px-4 whitespace-nowrap"
                    >
                      {applyingCoupon ? "Applying…" : "Apply"}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl p-3 animate-fade-in">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="font-bold text-green-800">{couponCode}</span>
                      <span className="text-xs text-green-600 font-medium">Applied Successfully</span>
                    </div>
                    <span className="font-bold text-green-700">-{formatPrice(discount)}</span>
                  </div>
                )}
              </div>
            </div>

            <hr className="border-gray-100" />

            {/* Section 2: Delivery Address */}
            <div>
              <h2 className="font-bold text-lg mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
                <MapPin className="w-5 h-5 text-brand-600" /> 2. Delivery Address
              </h2>
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label key={addr.id} className={`flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-colors ${selectedAddress === addr.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-brand-300'
                    }`}>
                    <input
                      type="radio"
                      name="address"
                      value={addr.id}
                      checked={selectedAddress === addr.id}
                      onChange={() => setSelectedAddress(addr.id)}
                      className="mt-1 text-brand-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">{addr.fullName}</span>
                        <span className="badge bg-gray-100 text-gray-600 text-xs">{addr.type}</span>
                        {addr.isDefault && <span className="badge bg-green-100 text-green-700 text-xs">Default</span>}
                      </div>
                      <p className="text-sm text-gray-600">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                      <p className="text-sm text-gray-600">{addr.city}, {addr.state} {addr.pincode}</p>
                      <p className="text-sm text-gray-500 mt-1 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" aria-hidden /> {addr.phone}</p>
                    </div>
                  </label>
                ))}
                <button
                  onClick={() => { resetAddressForm(); setShowAddressModal(true); }}
                  className="flex items-center gap-2 p-4 border-2 border-dashed border-gray-200 rounded-2xl text-sm text-brand-600 hover:border-brand-400 hover:bg-brand-50 transition-colors font-medium w-fit"
                >
                  <Plus className="w-4 h-4" /> Add New Address
                </button>
              </div>
            </div>

            {/* Section 3: Payment Method (only once an address is selected and orders are open) */}
            {ORDERS_OPEN && selectedAddress && (
              <>
                <hr className="border-gray-100 animate-fade-in" />
                <div className="animate-fade-in space-y-4">
                  <h2 className="font-bold text-lg mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
                    <CreditCard className="w-5 h-5 text-brand-600" /> 3. Payment Method
                  </h2>
                  <div className="space-y-3">
                    {PAYMENT_METHODS.map((method) => {
                      const isDisabled = false;

                      return (
                        <label
                          key={method.id}
                          className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-colors ${paymentMethod === method.id
                            ? "border-brand-500 bg-brand-50"
                            : "border-gray-200"
                            } ${isDisabled
                              ? "opacity-50 cursor-not-allowed"
                              : "cursor-pointer hover:border-brand-300"
                            }`}
                        >
                          <input
                            type="radio"
                            name="payment"
                            value={method.id}
                            checked={paymentMethod === method.id}
                            disabled={isDisabled}
                            onChange={() => setPaymentMethod(method.id)}
                            className="text-brand-600"
                          />

                          <method.icon className="w-5 h-5 text-accent shrink-0" strokeWidth={1.75} aria-hidden />

                          <div className="flex-1">
                            <p className="font-semibold text-sm">
                              {method.label}
                            </p>
                            <p className="text-xs text-gray-500">
                              {method.desc}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

          </div>
        </div>

        {/* Sticky Right Column: Order Summary & Place Order Button */}
        <div className="space-y-4 lg:sticky lg:top-24 h-fit">
          <div className="card p-5 space-y-4">
            <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-2">Order Summary</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-gray-600"><span>Subtotal ({itemCount} items)</span><span>{formatPrice(total)}</span></div>
              <div className="flex justify-between text-gray-600"><span>Shipping</span><span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
              <div className="flex justify-between text-gray-600"><span>GST (18%)</span><span>{formatPrice(tax)}</span></div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600 font-medium animate-fade-in">
                  <span>Coupon Discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-lg text-gray-900">
              <span>Total</span><span className="text-brand-600">{formatPrice(grandTotal)}</span>
            </div>

            {/* Place Order Button right in the summary card */}
            <button
              onClick={handlePlaceOrder}
              disabled={placing || !selectedAddress || !paymentMethod}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 mt-2 font-bold whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {placing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden /> Placing order…
                </>
              ) : (
                <span className="whitespace-nowrap">{ORDERS_OPEN ? `Place order, ${formatPrice(grandTotal)}` : 'Continue to payment'}</span>
              )}
            </button>

            {!selectedAddress && (
              <p className="text-xs text-red-500 text-center font-medium">Please select a delivery address to continue</p>
            )}
            {selectedAddress && !paymentMethod && (
              <p className="text-xs text-red-500 text-center font-medium">Please select a payment method to complete your order</p>
            )}

            {ORDERS_OPEN && (
              <>
                <div className="bg-green-50 border border-green-100 rounded-xl p-3 flex items-center gap-2 text-xs text-green-700 font-medium">
                  <Shield className="w-4 h-4 flex-shrink-0" /> Your payment is 100% secure and encrypted
                </div>

                <ul className="text-sm text-ink-muted space-y-1.5 pt-3 border-t border-rule">
                  <li>Free delivery on every order</li>
                  <li>Estimated delivery in 3 to 5 business days</li>
                  <li>7-day hassle-free returns</li>
                </ul>
              </>
            )}
          </div>
        </div>

      </div>

      {showComingSoon && <ComingSoonDialog onClose={() => setShowComingSoon(false)} />}

      {/* Add New Address Modal */}
      {showAddressModal && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowAddressModal(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div className="bg-white rounded-2xl p-6 w-full max-w-lg pointer-events-auto shadow-xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-display font-bold text-gray-900">Add New Address</h3>
                <button onClick={() => setShowAddressModal(false)} className="text-gray-500 hover:text-gray-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">First Name *</label>
                    <input
                      value={addressForm.firstName}
                      onChange={(e) => setAddressForm({ ...addressForm, firstName: e.target.value })}
                      placeholder="John"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Last Name *</label>
                    <input
                      value={addressForm.lastName}
                      onChange={(e) => setAddressForm({ ...addressForm, lastName: e.target.value })}
                      placeholder="Doe"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number *</label>
                  <input
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value.replace(/\D/g, '') })}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Address Type</label>
                  <div className="flex gap-2">
                    {(['HOME', 'OFFICE', 'OTHER'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setAddressForm({ ...addressForm, type: t })}
                        className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-colors ${addressForm.type === t
                          ? 'border-brand-500 bg-brand-50 text-brand-600'
                          : 'border-gray-200 text-gray-600 hover:border-brand-300'
                          }`}
                      >
                        {t === 'HOME' ? 'Home' : t === 'OFFICE' ? 'Work' : 'Other'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Address Line 1 *</label>
                  <input
                    value={addressForm.line1}
                    onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                    placeholder="House no., Building, Street"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Address Line 2</label>
                  <input
                    value={addressForm.line2}
                    onChange={(e) => setAddressForm({ ...addressForm, line2: e.target.value })}
                    placeholder="Landmark, Area (optional)"
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">City *</label>
                    <input
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      placeholder="City"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">State *</label>
                    <input
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      placeholder="State"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Pincode *</label>
                    <input
                      value={addressForm.pincode}
                      onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value.replace(/\D/g, '') })}
                      placeholder="6-digit"
                      maxLength={6}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAddressModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveAddress}
                  disabled={savingAddress}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {savingAddress ? (
                    <><Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden /> Saving…</>
                  ) : (
                    <><Check className="w-4 h-4" /> Save Address</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
