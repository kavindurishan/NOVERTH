"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Check,
  Copy,
  Upload,
  CheckCircle2,
  ArrowRight,
  FileImage,
  Loader2,
  Tag,
  Banknote,
  CreditCard,
} from "lucide-react";
import { useCart } from "@/components/CartContext";
import { SRI_LANKA_DISTRICTS } from "@/lib/chapters";
import type { Order, PaymentMethod, StoreSettings } from "@/types";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [copied, setCopied] = useState(false);

  const [idempotencyKey] = useState(
    () => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [district, setDistrict] = useState("Colombo");
  const [city, setCity] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("BANK_TRANSFER");
  const [bankReference, setBankReference] = useState("");

  const [discountInput, setDiscountInput] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    amount: number;
    message: string;
  } | null>(null);
  const [discountError, setDiscountError] = useState("");
  const [checkingDiscount, setCheckingDiscount] = useState(false);

  const [slipUrl, setSlipUrl] = useState("");
  const [slipPreview, setSlipPreview] = useState("");
  const [uploadingSlip, setUploadingSlip] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) {
          setSettings(data.settings);
          if (!data.settings.bankTransferEnabled && data.settings.codEnabled) {
            setPaymentMethod("COD");
          }
        }
      })
      .catch(() => {});

    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.customer) {
          setCustomerName((prev) => prev || data.customer.name || "");
          setCustomerEmail((prev) => prev || data.customer.email || "");
          setCustomerPhone((prev) => prev || data.customer.phone || "");
          if (data.customer.district) setDistrict(data.customer.district);
          setCity((prev) => prev || data.customer.city || "");
          setDeliveryAddress((prev) => prev || data.customer.address || "");
        }
      })
      .catch(() => {});
  }, []);

  const discountAmount = appliedDiscount?.amount || 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);

  const shippingFee = useMemo(() => {
    if (!settings) return 0;
    if (settings.freeShippingOver > 0 && discountedSubtotal >= settings.freeShippingOver) {
      return 0;
    }
    return settings.shippingFee;
  }, [settings, discountedSubtotal]);

  const totalAmount = discountedSubtotal + shippingFee;

  const handleApplyDiscount = async () => {
    setDiscountError("");
    if (!discountInput.trim()) return;
    setCheckingDiscount(true);
    try {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: discountInput, subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedDiscount(null);
        setDiscountError(data.error || "Invalid code");
        return;
      }
      setAppliedDiscount({
        code: data.code,
        amount: data.discountAmount,
        message: data.message,
      });
    } catch {
      setDiscountError("Unable to validate discount code");
    } finally {
      setCheckingDiscount(false);
    }
  };

  const handleCopyAccount = () => {
    if (!settings) return;
    navigator.clipboard.writeText(settings.accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSlipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploadingSlip(true);

    if (file.type.startsWith("image/")) {
      setSlipPreview(URL.createObjectURL(file));
    } else {
      setSlipPreview("");
    }

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload-slip", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to upload slip");
      setSlipUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setSlipUrl("");
    } finally {
      setUploadingSlip(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Your bag is empty.");
      return;
    }
    if (paymentMethod === "BANK_TRANSFER" && !slipUrl) {
      setError("Please upload your bank transfer payment slip before placing the order.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          customerName,
          customerEmail,
          customerPhone,
          district,
          city,
          deliveryAddress,
          notes,
          paymentMethod,
          slipUrl,
          bankReference,
          discountCode: appliedDiscount?.code || undefined,
          items: items.map((i) => ({
            productId: i.productId,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to place order");
      setCreatedOrder(data.order);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (createdOrder) {
    return (
      <div className="bg-white text-[#111111] py-20 px-4">
        <div className="max-w-2xl mx-auto bg-[#F8F7F5] border border-[#E7E4DF] p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#FDF2F4] border border-[#F5C6CE] text-[#C8102E]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="font-code text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C8102E]">
                ORDER CONFIRMED FOR REVIEW
              </span>
              <h1 className="font-display text-3xl font-bold uppercase mt-0.5">
                THANK YOU FOR YOUR ORDER
              </h1>
            </div>
          </div>

          <div className="p-5 bg-white border border-[#E7E4DF] font-code text-xs space-y-2.5">
            <div className="flex justify-between">
              <span className="text-[#57534E]">ORDER ID</span>
              <span className="text-[#111111] font-bold">{createdOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534E]">PAYMENT METHOD</span>
              <span className="text-[#111111]">{createdOrder.paymentMethod.replace("_", " ")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534E]">TOTAL AMOUNT</span>
              <span className="text-[#111111] font-bold">
                LKR {createdOrder.totalAmount.toLocaleString()}.00
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534E]">STATUS</span>
              <span className="text-[#C8102E] font-bold">{createdOrder.orderStatus}</span>
            </div>
          </div>

          <p className="text-sm text-[#57534E] leading-relaxed">
            Thank you, <span className="text-[#111111] font-semibold">{createdOrder.customerName}</span>.
            Save your Order ID (<span className="font-code text-[#111111] font-semibold">{createdOrder.id}</span>)
            to track verification, packing, and courier dispatch status anytime.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={`/track-order?id=${createdOrder.id}`}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C8102E] text-white hover:bg-[#9E0B22] font-subheading text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
            >
              <span>TRACK ORDER</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/shop"
              className="px-6 py-3.5 border border-[#111111] hover:bg-[#111111] hover:text-white font-subheading text-xs uppercase tracking-[0.2em] transition-colors"
            >
              CONTINUE SHOPPING
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white text-[#111111] py-24 px-4 text-center space-y-5">
        <h1 className="font-display text-4xl font-bold uppercase">YOUR BAG IS EMPTY</h1>
        <p className="text-sm text-[#57534E]">
          Add NOVERTH pieces to your shopping bag before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="inline-block px-7 py-3.5 bg-[#C8102E] text-white hover:bg-[#9E0B22] font-subheading text-xs font-semibold uppercase tracking-[0.22em] transition-colors"
        >
          EXPLORE THE COLLECTION
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white text-[#111111] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1320px] mx-auto">
        <div className="mb-10 border-b border-[#E7E4DF] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-code text-xs font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
              SRI LANKA CHECKOUT // LKR
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase mt-1">
              CHECKOUT
            </h1>
          </div>
          <Link
            href="/account"
            className="font-code text-xs uppercase tracking-wider text-[#57534E] hover:text-[#C8102E] underline underline-offset-4"
          >
            Have an account? Sign in for faster checkout
          </Link>
        </div>

        <form onSubmit={handleSubmitOrder} className="grid lg:grid-cols-12 gap-10">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-8">
            <div className="p-6 sm:p-8 bg-[#F8F7F5] border border-[#E7E4DF] space-y-5">
              <h2 className="font-code text-xs font-bold uppercase tracking-[0.22em] text-[#111111] flex items-center gap-2.5">
                <span className="px-2 py-0.5 bg-[#C8102E] text-white">01</span>
                <span>DELIVERY DETAILS (SRI LANKA)</span>
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
                <div>
                  <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                    Mobile Number (Sri Lanka) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="077 123 4567"
                    className="w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
                <div>
                  <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                    District *
                  </label>
                  <select
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full bg-white border border-[#E7E4DF] px-3 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                  >
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                    City / Town *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Nugegoda"
                    className="w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                  Full Delivery Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House / Apt No., Street Name, Landmark"
                  className="w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                />
              </div>

              <div>
                <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                  Delivery Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Special instructions for courier"
                  className="w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="p-6 sm:p-8 bg-[#F8F7F5] border border-[#E7E4DF] space-y-5">
              <h2 className="font-code text-xs font-bold uppercase tracking-[0.22em] text-[#111111] flex items-center gap-2.5">
                <span className="px-2 py-0.5 bg-[#C8102E] text-white">02</span>
                <span>PAYMENT METHOD</span>
              </h2>

              <div className="grid sm:grid-cols-3 gap-3">
                {settings?.bankTransferEnabled !== false && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("BANK_TRANSFER")}
                    className={`p-4 border text-left space-y-1.5 transition-colors cursor-pointer ${
                      paymentMethod === "BANK_TRANSFER"
                        ? "bg-[#FDF2F4] border-[#C8102E]"
                        : "bg-white border-[#E7E4DF] hover:border-[#111111]"
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-[#C8102E]" />
                    <p className="font-code text-xs font-semibold uppercase text-[#111111]">
                      Bank Transfer
                    </p>
                    <p className="text-[11px] text-[#57534E]">Upload transfer slip</p>
                  </button>
                )}

                {settings?.codEnabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("COD")}
                    className={`p-4 border text-left space-y-1.5 transition-colors cursor-pointer ${
                      paymentMethod === "COD"
                        ? "bg-[#FDF2F4] border-[#C8102E]"
                        : "bg-white border-[#E7E4DF] hover:border-[#111111]"
                    }`}
                  >
                    <Banknote className="w-4 h-4 text-[#C8102E]" />
                    <p className="font-code text-xs font-semibold uppercase text-[#111111]">
                      Cash on Delivery
                    </p>
                    <p className="text-[11px] text-[#57534E]">Pay upon delivery</p>
                  </button>
                )}

                {settings?.onlineGatewayEnabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("ONLINE_GATEWAY")}
                    className={`p-4 border text-left space-y-1.5 transition-colors cursor-pointer ${
                      paymentMethod === "ONLINE_GATEWAY"
                        ? "bg-[#FDF2F4] border-[#C8102E]"
                        : "bg-white border-[#E7E4DF] hover:border-[#111111]"
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-[#C8102E]" />
                    <p className="font-code text-xs font-semibold uppercase text-[#111111]">
                      Online Gateway
                    </p>
                    <p className="text-[11px] text-[#57534E]">Card / digital checkout</p>
                  </button>
                )}
              </div>

              {paymentMethod === "BANK_TRANSFER" && settings && (
                <div className="space-y-5 pt-2">
                  <div className="p-4 bg-white border border-[#E7E4DF] space-y-2.5 font-code text-xs">
                    <div className="flex items-center gap-2 text-[#111111] pb-2 border-b border-[#E7E4DF]">
                      <Building2 className="w-4 h-4 text-[#C8102E]" />
                      <span className="font-bold uppercase">{settings.bankName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#57534E]">ACCOUNT NAME</span>
                      <span className="text-[#111111] font-semibold">{settings.accountName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[#57534E]">ACCOUNT NUMBER</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[#111111] font-semibold">
                          {settings.accountNumber}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyAccount}
                          className="px-2 py-1 border border-[#E7E4DF] hover:border-[#C8102E] text-[10px] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copied ? <Check className="w-3 h-3 text-[#C8102E]" /> : <Copy className="w-3 h-3" />}
                          <span>{copied ? "COPIED" : "COPY"}</span>
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#57534E]">BRANCH</span>
                      <span className="text-[#111111]">{settings.branchName}</span>
                    </div>
                  </div>

                  <label className="block border border-dashed border-[#D4CFC8] hover:border-[#C8102E] transition-colors p-6 text-center cursor-pointer bg-white">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleSlipUpload}
                      className="hidden"
                    />
                    {uploadingSlip ? (
                      <div className="flex flex-col items-center gap-2 text-[#57534E]">
                        <Loader2 className="w-7 h-7 animate-spin text-[#C8102E]" />
                        <span className="text-xs font-code">Uploading receipt slip...</span>
                      </div>
                    ) : slipUrl ? (
                      <div className="flex flex-col items-center gap-3">
                        {slipPreview ? (
                          <img
                            src={slipPreview}
                            alt="Uploaded slip preview"
                            className="max-h-48 object-contain border border-[#E7E4DF]"
                          />
                        ) : (
                          <FileImage className="w-8 h-8 text-[#C8102E]" />
                        )}
                        <span className="inline-flex items-center gap-1.5 text-xs font-code text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Payment slip attached. Click to replace.</span>
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-[#57534E]">
                        <Upload className="w-7 h-7 text-[#C8102E]" />
                        <span className="text-xs font-code font-semibold uppercase tracking-wider text-[#111111]">
                          UPLOAD BANK TRANSFER RECEIPT / SLIP *
                        </span>
                        <span className="text-[11px] font-code text-[#8C8680]">
                          JPG, PNG, WEBP, or PDF (Max 6MB)
                        </span>
                      </div>
                    )}
                  </label>

                  <div>
                    <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                      Bank Reference / Remarks (Optional)
                    </label>
                    <input
                      type="text"
                      value={bankReference}
                      onChange={(e) => setBankReference(e.target.value)}
                      placeholder="Transaction reference or sender name"
                      className="w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 p-6 sm:p-8 bg-[#F8F7F5] border border-[#E7E4DF] space-y-6">
              <h2 className="font-display text-2xl font-bold uppercase border-b border-[#E7E4DF] pb-3">
                ORDER SUMMARY
              </h2>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex items-center gap-3 text-xs"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-16 object-cover border border-[#E7E4DF] bg-white"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold uppercase text-[#111111] truncate">{item.name}</p>
                      <p className="font-code text-[#57534E]">
                        {item.size} / {item.color} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-code font-semibold text-[#111111]">
                      LKR {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              {/* Discount Code */}
              <div className="pt-4 border-t border-[#E7E4DF] space-y-2">
                <label className="block font-code text-[10px] uppercase tracking-widest text-[#57534E]">
                  DISCOUNT CODE
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#8C8680] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={discountInput}
                      onChange={(e) => setDiscountInput(e.target.value.toUpperCase())}
                      placeholder="ENTER CODE"
                      className="w-full bg-white border border-[#E7E4DF] pl-9 pr-3 py-2.5 font-code text-xs uppercase text-[#111111] focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={checkingDiscount}
                    onClick={handleApplyDiscount}
                    className="px-4 py-2.5 border border-[#111111] hover:bg-[#111111] hover:text-white font-code text-xs uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    {checkingDiscount ? "..." : "APPLY"}
                  </button>
                </div>
                {appliedDiscount && (
                  <p className="font-code text-[11px] text-emerald-700 font-semibold">
                    {appliedDiscount.message}
                  </p>
                )}
                {discountError && (
                  <p className="font-code text-[11px] text-[#C8102E]">{discountError}</p>
                )}
              </div>

              {/* Totals */}
              <div className="border-t border-[#E7E4DF] pt-4 space-y-2 font-code text-xs">
                <div className="flex justify-between text-[#57534E]">
                  <span>SUBTOTAL</span>
                  <span>LKR {subtotal.toLocaleString()}.00</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>DISCOUNT ({appliedDiscount?.code})</span>
                    <span>-LKR {discountAmount.toLocaleString()}.00</span>
                  </div>
                )}
                <div className="flex justify-between text-[#57534E]">
                  <span>DELIVERY FEE</span>
                  <span>
                    {shippingFee === 0 ? "LKR 0.00" : `LKR ${shippingFee.toLocaleString()}.00`}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#111111] pt-3 border-t border-[#E7E4DF]">
                  <span>TOTAL</span>
                  <span>LKR {totalAmount.toLocaleString()}.00</span>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-[#FDF2F4] border border-[#F5C6CE] font-code text-xs text-[#C8102E]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || uploadingSlip}
                className="w-full py-4 bg-[#C8102E] hover:bg-[#9E0B22] disabled:opacity-50 text-white font-subheading text-xs font-semibold uppercase tracking-[0.22em] transition-colors cursor-pointer"
              >
                {submitting ? "PLACING ORDER..." : "PLACE ORDER"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
