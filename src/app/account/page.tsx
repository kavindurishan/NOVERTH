"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, Package, User, CheckCircle2, ArrowRight } from "lucide-react";
import { SRI_LANKA_DISTRICTS } from "@/lib/chapters";
import type { Order, PublicCustomer } from "@/types";

export default function AccountPage() {
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<PublicCustomer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [mode, setMode] = useState<"login" | "register">("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [profName, setProfName] = useState("");
  const [profPhone, setProfPhone] = useState("");
  const [profDistrict, setProfDistrict] = useState("");
  const [profCity, setProfCity] = useState("");
  const [profAddress, setProfAddress] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  const loadAccount = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.customer) {
        setCustomer(data.customer);
        setOrders(data.orders || []);
        setProfName(data.customer.name || "");
        setProfPhone(data.customer.phone || "");
        setProfDistrict(data.customer.district || "");
        setProfCity(data.customer.city || "");
        setProfAddress(data.customer.address || "");
      } else {
        setCustomer(null);
        setOrders([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccount();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, phone, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed");
      await loadAccount();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setCustomer(null);
    setOrders([]);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: profName,
        phone: profPhone,
        district: profDistrict,
        city: profCity,
        address: profAddress,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setCustomer(data.customer);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[65vh] bg-white flex items-center justify-center font-code text-xs uppercase tracking-widest text-[#57534E]">
        Loading account...
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="bg-white text-[#111111] py-20 px-4">
        <div className="max-w-md mx-auto bg-[#F8F7F5] border border-[#E7E4DF] p-8 space-y-6">
          <div className="space-y-1.5">
            <span className="font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
              NOVERTH MEMBER ACCESS
            </span>
            <h1 className="font-display text-3xl font-bold uppercase">
              {mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}
            </h1>
          </div>

          <div className="grid grid-cols-2 border border-[#E7E4DF] bg-white">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setAuthError("");
              }}
              className={`py-2.5 font-code text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                mode === "login" ? "bg-[#C8102E] text-white font-semibold" : "text-[#57534E]"
              }`}
            >
              SIGN IN
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setAuthError("");
              }}
              className={`py-2.5 font-code text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                mode === "register" ? "bg-[#C8102E] text-white font-semibold" : "text-[#57534E]"
              }`}
            >
              REGISTER
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-[#E7E4DF] px-4 py-3 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
                <div>
                  <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="07X XXX XXXX"
                    className="w-full bg-white border border-[#E7E4DF] px-4 py-3 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-[#E7E4DF] px-4 py-3 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label className="block font-code text-[11px] uppercase text-[#57534E] mb-1.5">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-[#E7E4DF] px-4 py-3 text-sm text-[#111111] focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            {authError && <p className="text-xs font-code text-[#C8102E]">{authError}</p>}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3.5 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-subheading text-xs font-semibold uppercase tracking-[0.22em] transition-colors cursor-pointer"
            >
              {authBusy ? "PLEASE WAIT..." : mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}
            </button>
          </form>

          <p className="text-xs text-[#57534E] text-center pt-2 border-t border-[#E7E4DF]">
            Guest checkout is always available. You can also{" "}
            <Link href="/track-order" className="text-[#C8102E] underline">
              track an order by ID
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white text-[#111111] min-h-[75vh] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1280px] mx-auto space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E7E4DF] pb-6">
          <div>
            <span className="font-code text-xs font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
              CUSTOMER ACCOUNT
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase mt-1">
              WELCOME, {customer.name}
            </h1>
            <p className="font-code text-xs text-[#57534E] mt-1">{customer.email}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#111111] hover:bg-[#111111] hover:text-white font-code text-xs uppercase tracking-wider cursor-pointer self-start sm:self-auto transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>SIGN OUT</span>
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSaveProfile}
              className="p-6 bg-[#F8F7F5] border border-[#E7E4DF] space-y-4"
            >
              <div className="flex items-center gap-2 pb-3 border-b border-[#E7E4DF]">
                <User className="w-4 h-4 text-[#C8102E]" />
                <h2 className="font-subheading text-xs font-bold uppercase tracking-[0.22em]">
                  SAVED DELIVERY PROFILE
                </h2>
              </div>

              <div>
                <label className="block font-code text-[10px] uppercase text-[#57534E] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-sm text-[#111111]"
                />
              </div>

              <div>
                <label className="block font-code text-[10px] uppercase text-[#57534E] mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={profPhone}
                  onChange={(e) => setProfPhone(e.target.value)}
                  className="w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-sm text-[#111111]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-code text-[10px] uppercase text-[#57534E] mb-1">
                    District
                  </label>
                  <select
                    value={profDistrict}
                    onChange={(e) => setProfDistrict(e.target.value)}
                    className="w-full bg-white border border-[#E7E4DF] px-3 py-2.5 text-sm text-[#111111]"
                  >
                    <option value="">Select District</option>
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-code text-[10px] uppercase text-[#57534E] mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={profCity}
                    onChange={(e) => setProfCity(e.target.value)}
                    className="w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-sm text-[#111111]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-code text-[10px] uppercase text-[#57534E] mb-1">
                  Street Address
                </label>
                <textarea
                  rows={2}
                  value={profAddress}
                  onChange={(e) => setProfAddress(e.target.value)}
                  className="w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-sm text-[#111111]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-subheading text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer transition-colors"
              >
                SAVE PROFILE
              </button>

              {profileSaved && (
                <p className="inline-flex items-center gap-1.5 font-code text-xs text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Profile updated
                </p>
              )}
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-[#C8102E]" />
              <h2 className="font-subheading text-xs font-bold uppercase tracking-[0.22em]">
                ORDER HISTORY ({orders.length})
              </h2>
            </div>

            {orders.length === 0 ? (
              <div className="p-10 bg-[#F8F7F5] border border-[#E7E4DF] text-center space-y-4">
                <p className="font-code text-xs uppercase tracking-widest text-[#57534E]">
                  No orders placed yet.
                </p>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8102E] text-white font-subheading text-xs font-semibold uppercase tracking-[0.2em]"
                >
                  <span>START SHOPPING</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="p-5 bg-[#F8F7F5] border border-[#E7E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="font-code text-sm font-bold text-[#111111]">{order.id}</p>
                      <p className="font-code text-xs text-[#57534E]">
                        {new Date(order.createdAt).toLocaleDateString()} • {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"} • LKR{" "}
                        {order.totalAmount.toLocaleString()}.00
                      </p>
                      <p className="font-code text-[11px] uppercase tracking-wider text-[#57534E]">
                        STATUS: <span className="text-[#C8102E] font-semibold">{order.orderStatus}</span>
                      </p>
                    </div>
                    <Link
                      href={`/track-order?id=${order.id}`}
                      className="px-4 py-2.5 border border-[#111111] hover:bg-[#C8102E] hover:border-[#C8102E] hover:text-white font-code text-xs uppercase tracking-wider self-start sm:self-auto transition-colors"
                    >
                      TRACK ORDER →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
