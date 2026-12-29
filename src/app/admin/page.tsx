"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Layers,
  Boxes,
  Users,
  Tag,
  Image as ImageIcon,
  Mail,
  Settings,
  LogOut,
  Lock,
  Plus,
  Trash2,
  Save,
  Eye,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Search,
  Edit3,
  RefreshCw,
  ArrowUpRight,
  AlertTriangle,
  Clock,
  TrendingUp,
  X,
} from "lucide-react";
import type {
  Chapter,
  ChapterStatus,
  ContactMessage,
  DiscountCode,
  LookbookItem,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  ProductShade,
  ProductStatus,
  ProductType,
  PublicCustomer,
  StoreSettings,
} from "@/types";

type AdminTab =
  | "overview"
  | "orders"
  | "products"
  | "chapters"
  | "inventory"
  | "discounts"
  | "lookbook"
  | "customers"
  | "subscribers"
  | "settings";

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "PACKED",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
];

const CHAPTER_STATUSES: ChapterStatus[] = ["DRAFT", "COMING_SOON", "AVAILABLE", "ARCHIVED"];
const PRODUCT_STATUSES: ProductStatus[] = ["DRAFT", "COMING_SOON", "AVAILABLE", "ARCHIVED"];

const inputClass =
  "w-full bg-white border border-[#E7E4DF] px-3.5 py-2.5 text-xs text-[#111111] placeholder:text-[#8C8680] focus:outline-none focus:border-[#C8102E] transition-colors";

function getStatusPillClass(status?: string) {
  const s = (status || "").toUpperCase();
  if (s === "AVAILABLE" || s === "DELIVERED" || s === "VERIFIED" || s === "PAID" || s === "CONFIRMED") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (s === "PENDING" || s === "PENDING_VERIFICATION" || s === "PROCESSING" || s === "PACKED" || s === "DISPATCHED") {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  if (s === "CANCELLED" || s === "RETURNED" || s === "REJECTED") {
    return "bg-[#FDF2F4] text-[#C8102E] border-[#F5C6CE]";
  }
  return "bg-[#F4F2EF] text-[#57534E] border-[#E7E4DF]";
}

export default function AdminDashboardPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [toast, setToast] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Data stores
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [lookbook, setLookbook] = useState<LookbookItem[]>([]);
  const [customers, setCustomers] = useState<PublicCustomer[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);

  // Order detail modal
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderCourier, setOrderCourier] = useState("");
  const [orderWaybill, setOrderWaybill] = useState("");
  const [orderTracking, setOrderTracking] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [orderStatusEdit, setOrderStatusEdit] = useState<OrderStatus>("PENDING");

  // Product editor
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState("");
  const [pDesignCode, setPDesignCode] = useState("");
  const [pChapterSlug, setPChapterSlug] = useState("the-origin");
  const [pType, setPType] = useState<ProductType>("OVERSIZED_TSHIRT");
  const [pShade, setPShade] = useState<ProductShade>("BLACK");
  const [pPrice, setPPrice] = useState("4500");
  const [pCostPrice, setPCostPrice] = useState("");
  const [pStock, setPStock] = useState("20");
  const [pStatus, setPStatus] = useState<ProductStatus>("AVAILABLE");
  const [pFabric, setPFabric] = useState("Combed Cotton");
  const [pGsm, setPGsm] = useState("220 GSM (Target)");
  const [pFit, setPFit] = useState("Drop-shoulder oversized fit");
  const [pMeaning, setPMeaning] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pSizes, setPSizes] = useState("S, M, L, XL, 2XL");
  const [pColors, setPColors] = useState("White, Black, Navy Blue, Red");
  const [pFrontImg, setPFrontImg] = useState("/images/products/become-oversized-tee-black-front.jpg");
  const [pBackImg, setPBackImg] = useState("/images/products/become-oversized-tee-black-back.jpg");
  const [pStoryCard, setPStoryCard] = useState(false);
  const [pLimited, setPLimited] = useState(false);

  // Chapter editor
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);

  // Discount form
  const [dCode, setDCode] = useState("");
  const [dType, setDType] = useState<"PERCENTAGE" | "FIXED_LKR">("PERCENTAGE");
  const [dValue, setDValue] = useState("10");
  const [dMinOrder, setDMinOrder] = useState("0");
  const [dMaxUses, setDMaxUses] = useState("");

  // Lookbook form
  const [lbTitle, setLbTitle] = useState("");
  const [lbCaption, setLbCaption] = useState("");
  const [lbChapter, setLbChapter] = useState("the-origin");
  const [lbImage, setLbImage] = useState("/images/products/become-oversized-tee-black-back.jpg");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const loadAll = async () => {
    setRefreshing(true);
    try {
      const [
        ordersRes,
        productsRes,
        chaptersRes,
        discountsRes,
        lookbookRes,
        customersRes,
        subsRes,
        msgsRes,
        settingsRes,
      ] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/products?admin=1"),
        fetch("/api/chapters"),
        fetch("/api/discounts"),
        fetch("/api/lookbook"),
        fetch("/api/admin/customers"),
        fetch("/api/newsletter"),
        fetch("/api/contact"),
        fetch("/api/settings"),
      ]);

      const [oD, pD, cD, dD, lD, cuD, sD, mD, stD] = await Promise.all([
        ordersRes.json(),
        productsRes.json(),
        chaptersRes.json(),
        discountsRes.json(),
        lookbookRes.json(),
        customersRes.json(),
        subsRes.json(),
        msgsRes.json(),
        settingsRes.json(),
      ]);

      if (oD.orders) setOrders(oD.orders);
      if (pD.products) setProducts(pD.products);
      if (cD.chapters) setChapters(cD.chapters);
      if (dD.discounts) setDiscounts(dD.discounts);
      if (lD.items) setLookbook(lD.items);
      if (cuD.customers) setCustomers(cuD.customers);
      if (sD.subscribers) setSubscribers(sD.subscribers);
      if (mD.messages) setMessages(mD.messages);
      if (stD.settings) setSettings(stD.settings);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((res) => res.json())
      .then((data) => {
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) loadAll();
      })
      .catch(() => setAuthenticated(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Invalid passcode");
      return;
    }
    setAuthenticated(true);
    loadAll();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setPasscode("");
  };

  const stats = useMemo(() => {
    const verifiedRevenue = orders
      .filter((o) => o.paymentStatus === "VERIFIED" || o.paymentStatus === "PAID")
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const pendingPayments = orders.filter(
      (o) => o.paymentStatus === "PENDING_VERIFICATION"
    ).length;
    const lowStock = products.filter((p) => p.status === "AVAILABLE" && p.stock <= 5).length;
    return {
      verifiedRevenue,
      pendingPayments,
      totalOrders: orders.length,
      totalProducts: products.length,
      lowStock,
      customersCount: customers.length,
      subscribersCount: subscribers.length,
    };
  }, [orders, products, customers, subscribers]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== "ALL" && o.orderStatus !== orderStatusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.toLowerCase();
        return (
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const openOrderModal = (o: Order) => {
    setSelectedOrder(o);
    setOrderCourier(o.courierName || "");
    setOrderWaybill(o.waybillNumber || "");
    setOrderTracking(o.trackingLink || "");
    setOrderNote(o.adminNote || "");
    setOrderStatusEdit(o.orderStatus);
  };

  const handleOrderAction = async (
    action: "VERIFY" | "REJECT" | "UPDATE_LOGISTICS",
    orderId: string
  ) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        orderStatus: orderStatusEdit,
        courierName: orderCourier,
        waybillNumber: orderWaybill,
        trackingLink: orderTracking,
        adminNote: orderNote,
      }),
    });
    const data = await res.json();
    if (res.ok && data.order) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      setSelectedOrder(data.order);
      showToast("Order updated successfully");
    } else {
      showToast(data.error || "Update failed");
    }
  };

  const startNewProduct = () => {
    setEditingProductId(null);
    setPName("");
    setPDesignCode("");
    setPChapterSlug("the-origin");
    setPType("OVERSIZED_TSHIRT");
    setPShade("BLACK");
    setPPrice("4500");
    setPCostPrice("");
    setPStock("20");
    setPStatus("AVAILABLE");
    setPFabric("Combed Cotton");
    setPGsm("220 GSM (Target)");
    setPFit("Oversized drop-shoulder fit");
    setPMeaning("");
    setPDesc("");
    setPSizes("S, M, L, XL, 2XL");
    setPColors("White, Black, Navy Blue, Red");
    setPFrontImg("/images/products/become-oversized-tee-black-front.jpg");
    setPBackImg("/images/products/become-oversized-tee-black-back.jpg");
    setPStoryCard(false);
    setPLimited(false);
    setShowProductForm(true);
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setPName(p.name);
    setPDesignCode(p.designCode || "");
    setPChapterSlug(p.chapterSlug || "the-origin");
    setPType(p.productType || "OVERSIZED_TSHIRT");
    setPShade(p.shade || "BLACK");
    setPPrice(String(p.price));
    setPCostPrice(p.costPrice !== undefined && p.costPrice !== null ? String(p.costPrice) : "");
    setPStock(String(p.stock));
    setPStatus(p.status || "AVAILABLE");
    setPFabric(p.fabric || "");
    setPGsm(p.gsm || "");
    setPFit(p.fit || "");
    setPMeaning(p.meaning || "");
    setPDesc(p.description || "");
    setPSizes(p.sizes.join(", "));
    setPColors(p.colors.join(", "));
    setPFrontImg(p.frontImage);
    setPBackImg(p.backImage);
    setPStoryCard(Boolean(p.includesStoryCard));
    setPLimited(Boolean(p.isLimitedEdition));
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const ch = chapters.find((c) => c.slug === pChapterSlug);
    const category: ProductCategory =
      pType === "HOODIE" ? "HOODIES" : pType === "OVERSIZED_TSHIRT" ? "OVERSIZED" : "T-SHIRTS";

    const payload = {
      name: pName,
      designCode: pDesignCode,
      chapterSlug: pChapterSlug,
      chapterName: ch ? `CHAPTER ${ch.number} — ${ch.name}` : "CHAPTER 01 — THE ORIGIN",
      category,
      productType: pType,
      shade: pShade,
      price: Number(pPrice),
      costPrice: pCostPrice ? Number(pCostPrice) : null,
      stock: Number(pStock),
      status: pStatus,
      fabric: pFabric,
      gsm: pGsm,
      fit: pFit,
      meaning: pMeaning,
      description: pDesc || "Contemporary NOVERTH streetwear piece.",
      sizes: pSizes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      colors: pColors
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      frontImage: pFrontImg,
      backImage: pBackImg,
      includesStoryCard: pStoryCard,
      isLimitedEdition: pLimited,
    };

    const url = editingProductId ? `/api/products/${editingProductId}` : "/api/products";
    const method = editingProductId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setShowProductForm(false);
      await loadAll();
      showToast(editingProductId ? "Product updated" : "Product created");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Product deleted");
    }
  };

  const handleQuickStockUpdate = async (id: string, stock: number) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: Math.max(0, stock) }),
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
      showToast("Stock updated");
    }
  };

  const handleSaveChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChapter) return;
    const res = await fetch(`/api/chapters/${editingChapter.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingChapter),
    });
    if (res.ok) {
      const data = await res.json();
      setChapters((prev) =>
        prev.map((c) => (c.slug === editingChapter.slug ? data.chapter : c))
      );
      setEditingChapter(null);
      showToast("Chapter updated");
    }
  };

  const handleCreateDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/discounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: dCode,
        type: dType,
        value: Number(dValue),
        minOrderAmount: Number(dMinOrder || 0),
        maxUses: dMaxUses ? Number(dMaxUses) : null,
        active: true,
      }),
    });
    if (res.ok) {
      setDCode("");
      await loadAll();
      showToast("Discount code created");
    }
  };

  const handleToggleDiscount = async (d: DiscountCode) => {
    const res = await fetch(`/api/discounts/${d.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !d.active }),
    });
    if (res.ok) {
      const data = await res.json();
      setDiscounts((prev) => prev.map((x) => (x.id === d.id ? data.discount : x)));
    }
  };

  const handleDeleteDiscount = async (id: string) => {
    const res = await fetch(`/api/discounts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setDiscounts((prev) => prev.filter((x) => x.id !== id));
    }
  };

  const handleAddLookbook = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/lookbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: lbTitle,
        caption: lbCaption,
        chapterSlug: lbChapter,
        imageUrl: lbImage,
      }),
    });
    if (res.ok) {
      setLbTitle("");
      setLbCaption("");
      await loadAll();
      showToast("Lookbook entry added");
    }
  };

  const handleDeleteLookbook = async (id: string) => {
    const res = await fetch(`/api/lookbook/${id}`, { method: "DELETE" });
    if (res.ok) setLookbook((prev) => prev.filter((l) => l.id !== id));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      const data = await res.json();
      setSettings(data.settings);
      showToast("Settings saved");
    }
  };

  // Loading state
  if (authenticated === null) {
    return (
      <div className="min-h-screen bg-[#F8F7F5] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#E7E4DF] border-t-[#C8102E] animate-spin" />
          <span className="font-code text-[11px] uppercase tracking-[0.24em] text-[#57534E]">
            LOADING NOVERTH ADMIN
          </span>
        </div>
      </div>
    );
  }

  // Login Gate
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#F8F7F5] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md bg-white border border-[#E7E4DF] border-t-[3px] border-t-[#C8102E] p-8 sm:p-10 space-y-7 shadow-[0_20px_60px_rgba(17,17,17,0.06)]"
        >
          <div className="space-y-4">
            <img
              src="/images/brand/logo-noverth.png"
              alt="NOVERTH"
              className="h-8 w-auto object-contain invert contrast-200 mix-blend-multiply"
            />
            <div className="flex items-center gap-3 pt-1">
              <div className="w-10 h-10 bg-[#FDF2F4] border border-[#F5C6CE] flex items-center justify-center text-[#C8102E]">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <span className="font-code text-[10px] font-semibold tracking-[0.25em] text-[#C8102E] uppercase block">
                  NOVERTH STUDIO
                </span>
                <h1 className="font-display text-2xl font-bold uppercase text-[#111111]">
                  ADMIN CONSOLE
                </h1>
              </div>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block font-code text-[11px] uppercase tracking-wider text-[#57534E] mb-1.5">
                Admin Passcode
              </label>
              <input
                type="password"
                required
                autoFocus
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter studio passcode"
                className="w-full bg-[#F8F7F5] border border-[#E7E4DF] px-4 py-3.5 font-code text-sm text-[#111111] focus:outline-none focus:bg-white focus:border-[#C8102E] transition-colors"
              />
            </div>
            {authError && <p className="font-code text-xs text-[#C8102E]">{authError}</p>}
            <button
              type="submit"
              className="w-full py-3.5 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-subheading text-xs font-semibold uppercase tracking-[0.22em] transition-colors cursor-pointer"
            >
              UNLOCK STUDIO
            </button>
          </form>

          <Link
            href="/"
            className="block text-center font-code text-xs text-[#57534E] hover:text-[#C8102E] transition-colors pt-2 border-t border-[#F4F2EF]"
          >
            ← Back to Storefront
          </Link>
        </motion.div>
      </div>
    );
  }

  const navItems: {
    key: AdminTab;
    label: string;
    badge?: number;
    badgeAlert?: boolean;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    {
      key: "orders",
      label: "Orders",
      badge: stats.pendingPayments > 0 ? stats.pendingPayments : orders.length,
      badgeAlert: stats.pendingPayments > 0,
      icon: ShoppingBag,
    },
    { key: "products", label: "Products", badge: products.length, icon: Package },
    { key: "chapters", label: "Chapters", badge: chapters.length, icon: Layers },
    { key: "inventory", label: "Inventory", badge: stats.lowStock || undefined, badgeAlert: stats.lowStock > 0, icon: Boxes },
    { key: "discounts", label: "Discounts", icon: Tag },
    { key: "lookbook", label: "Lookbook", icon: ImageIcon },
    { key: "customers", label: "Customers", badge: customers.length, icon: Users },
    { key: "subscribers", label: "Inbox & Subs", badge: messages.length || undefined, icon: Mail },
    { key: "settings", label: "Settings", icon: Settings },
  ];

  const activeNavLabel = navItems.find((n) => n.key === activeTab)?.label || "Dashboard";

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#111111] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#E7E4DF] flex flex-col lg:sticky lg:top-0 lg:h-screen shrink-0">
        <div className="px-6 h-16 sm:h-20 border-b border-[#E7E4DF] flex items-center justify-between">
          <div className="space-y-0.5">
            <img
              src="/images/brand/logo-noverth.png"
              alt="NOVERTH"
              className="h-6 w-auto object-contain invert contrast-200 mix-blend-multiply"
            />
            <p className="font-code text-[9px] font-semibold uppercase tracking-[0.24em] text-[#C8102E]">
              STUDIO ADMIN
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E7E4DF] hover:border-[#C8102E] font-code text-[9px] uppercase tracking-wider text-[#57534E] hover:text-[#C8102E] transition-colors"
          >
            <span>STORE</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 text-left font-code text-[11px] uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? "bg-[#C8102E] text-white font-semibold shadow-sm"
                    : "text-[#57534E] hover:bg-[#F8F7F5] hover:text-[#111111]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 text-[9px] font-bold rounded-full ${
                      active
                        ? "bg-white/20 text-white"
                        : item.badgeAlert
                          ? "bg-[#FDF2F4] text-[#C8102E] border border-[#F5C6CE]"
                          : "bg-[#F4F2EF] text-[#57534E]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E7E4DF] hidden lg:block">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 border border-[#E7E4DF] hover:border-[#C8102E] font-code text-[11px] uppercase tracking-wider text-[#57534E] hover:text-[#C8102E] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>SIGN OUT</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Studio Bar */}
        <header className="bg-white border-b border-[#E7E4DF] px-6 sm:px-8 h-16 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#C8102E]" />
            <span className="font-code text-xs font-semibold uppercase tracking-[0.22em] text-[#111111]">
              {activeNavLabel}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadAll}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F8F7F5] border border-[#E7E4DF] hover:border-[#C8102E] font-code text-[10px] uppercase tracking-wider text-[#57534E] hover:text-[#C8102E] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-[#C8102E]" : ""}`} />
              <span className="hidden sm:inline">SYNC DATA</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E7E4DF] font-code text-[10px] uppercase text-[#57534E] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 lg:p-10">
          {/* Toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="fixed bottom-6 right-6 z-50 px-5 py-3 bg-[#111111] border-l-4 border-l-[#C8102E] font-code text-xs uppercase tracking-wider text-white shadow-xl flex items-center gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-[#C8102E]" />
                <span>{toast}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="font-code text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                    REAL-TIME TELEMETRY
                  </span>
                  <h1 className="font-display text-3xl font-bold uppercase tracking-[-0.01em] mt-0.5">
                    DASHBOARD OVERVIEW
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("products");
                    startNewProduct();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-code text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>NEW PRODUCT</span>
                </button>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="p-6 bg-white border border-[#E7E4DF] border-t-2 border-t-[#C8102E] space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="font-code text-[10px] uppercase tracking-widest text-[#8C8680]">
                      VERIFIED REVENUE
                    </p>
                    <span className="w-8 h-8 rounded-full bg-[#FDF2F4] text-[#C8102E] flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
                    LKR {stats.verifiedRevenue.toLocaleString()}
                  </p>
                </div>

                <div className="p-6 bg-white border border-[#E7E4DF] space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="font-code text-[10px] uppercase tracking-widest text-[#8C8680]">
                      PENDING PAYMENTS
                    </p>
                    <span className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="font-display text-3xl font-bold text-amber-600">
                    {stats.pendingPayments}
                  </p>
                </div>

                <div className="p-6 bg-white border border-[#E7E4DF] space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="font-code text-[10px] uppercase tracking-widest text-[#8C8680]">
                      LOW STOCK (≤5)
                    </p>
                    <span className="w-8 h-8 rounded-full bg-[#FDF2F4] text-[#C8102E] flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="font-display text-3xl font-bold text-[#C8102E]">
                    {stats.lowStock}
                  </p>
                </div>

                <div className="p-6 bg-white border border-[#E7E4DF] space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="font-code text-[10px] uppercase tracking-widest text-[#8C8680]">
                      SUBS / CUSTOMERS
                    </p>
                    <span className="w-8 h-8 rounded-full bg-[#F4F2EF] text-[#111111] flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="font-display text-3xl font-bold text-[#111111]">
                    {stats.subscribersCount} / {stats.customersCount}
                  </p>
                </div>
              </div>

              {/* Recent Orders Quick Table */}
              <div className="bg-white border border-[#E7E4DF] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E7E4DF] flex items-center justify-between">
                  <h2 className="font-subheading text-xs font-bold uppercase tracking-[0.2em] text-[#111111]">
                    RECENT ORDERS
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="font-code text-[10px] uppercase tracking-wider text-[#C8102E] hover:underline cursor-pointer"
                  >
                    VIEW ALL ({orders.length}) →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-code text-xs">
                    <thead className="bg-[#F8F7F5] border-b border-[#E7E4DF] text-[#8C8680]">
                      <tr>
                        <th className="px-6 py-3">ORDER ID</th>
                        <th className="px-6 py-3">CUSTOMER</th>
                        <th className="px-6 py-3">AMOUNT</th>
                        <th className="px-6 py-3">STATUS</th>
                        <th className="px-6 py-3 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4F2EF]">
                      {orders.slice(0, 5).map((o) => (
                        <tr key={o.id} className="hover:bg-[#F8F7F5]/60">
                          <td className="px-6 py-3.5 font-bold text-[#111111]">{o.id}</td>
                          <td className="px-6 py-3.5 text-[#57534E]">{o.customerName}</td>
                          <td className="px-6 py-3.5 font-semibold text-[#111111]">
                            LKR {o.totalAmount.toLocaleString()}
                          </td>
                          <td className="px-6 py-3.5">
                            <span
                              className={`px-2 py-0.5 text-[10px] uppercase border font-semibold ${getStatusPillClass(
                                o.orderStatus
                              )}`}
                            >
                              {o.orderStatus}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => openOrderModal(o)}
                              className="text-[#C8102E] hover:underline cursor-pointer font-semibold"
                            >
                              MANAGE
                            </button>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-[#8C8680]">
                            No orders placed yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Seven Chapters Status */}
              <div className="p-6 bg-white border border-[#E7E4DF] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-subheading text-xs font-bold uppercase tracking-[0.2em] text-[#111111]">
                    SEVEN CHAPTERS STATUS
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("chapters")}
                    className="font-code text-[10px] uppercase tracking-wider text-[#C8102E] hover:underline cursor-pointer"
                  >
                    MANAGE CHAPTERS →
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {chapters.map((ch) => (
                    <div
                      key={ch.slug}
                      className="p-4 bg-[#F8F7F5] border border-[#E7E4DF] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-code text-[10px] font-semibold text-[#C8102E]">
                          CH {ch.number}
                        </p>
                        <p className="font-display text-sm font-bold text-[#111111] truncate">
                          {ch.name}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 font-code text-[9px] uppercase border shrink-0 font-semibold ${getStatusPillClass(
                          ch.status
                        )}`}
                      >
                        {ch.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h1 className="font-display text-3xl font-bold uppercase">
                  ORDERS &amp; FULFILLMENT
                </h1>
                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#8C8680] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search ID, name, phone..."
                      className="bg-white border border-[#E7E4DF] pl-9 pr-3 py-2 font-code text-xs text-[#111111] focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="bg-white border border-[#E7E4DF] px-3 py-2 font-code text-xs uppercase text-[#111111] focus:outline-none focus:border-[#C8102E]"
                  >
                    <option value="ALL">ALL STATUSES</option>
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto bg-white border border-[#E7E4DF]">
                <table className="w-full text-left font-code text-xs">
                  <thead className="bg-[#F8F7F5] border-b border-[#E7E4DF] text-[#8C8680]">
                    <tr>
                      <th className="p-4">ORDER ID</th>
                      <th className="p-4">CUSTOMER</th>
                      <th className="p-4">TOTAL</th>
                      <th className="p-4">PAYMENT</th>
                      <th className="p-4">ORDER STATUS</th>
                      <th className="p-4">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4F2EF]">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-[#F8F7F5]/60">
                        <td className="p-4 font-bold text-[#111111]">{o.id}</td>
                        <td className="p-4">
                          <p className="text-[#111111] font-semibold">{o.customerName}</p>
                          <p className="text-[#8C8680]">{o.customerPhone}</p>
                        </td>
                        <td className="p-4 font-semibold">LKR {o.totalAmount.toLocaleString()}</td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 text-[10px] uppercase border font-semibold ${getStatusPillClass(
                              o.paymentStatus
                            )}`}
                          >
                            {o.paymentStatus.replace("_", " ")}
                          </span>
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 text-[10px] uppercase border font-semibold ${getStatusPillClass(
                              o.orderStatus
                            )}`}
                          >
                            {o.orderStatus}
                          </span>
                        </td>
                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() => openOrderModal(o)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E7E4DF] hover:border-[#C8102E] hover:text-[#C8102E] transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>MANAGE</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-[#8C8680]">
                          No orders found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {activeTab === "products" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h1 className="font-display text-3xl font-bold uppercase">PRODUCTS</h1>
                <button
                  type="button"
                  onClick={startNewProduct}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C8102E] text-white hover:bg-[#9E0B22] font-code text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>ADD PRODUCT</span>
                </button>
              </div>

              {showProductForm && (
                <form
                  onSubmit={handleSaveProduct}
                  className="p-6 bg-white border border-[#C8102E]/40 space-y-4 shadow-sm"
                >
                  <h2 className="font-subheading text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
                    {editingProductId ? "EDIT PRODUCT" : "CREATE NEW PRODUCT"}
                  </h2>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <input
                      required
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="Product Name (e.g. BEGIN — OVERSIZED T-SHIRT)"
                      className={inputClass}
                    />
                    <input
                      value={pDesignCode}
                      onChange={(e) => setPDesignCode(e.target.value)}
                      placeholder="Design Code (e.g. OR-01)"
                      className={`${inputClass} font-code uppercase`}
                    />
                    <select
                      value={pChapterSlug}
                      onChange={(e) => setPChapterSlug(e.target.value)}
                      className={`${inputClass} font-code`}
                    >
                      {chapters.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          CH {c.number} — {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid sm:grid-cols-4 gap-4">
                    <select
                      value={pType}
                      onChange={(e) => setPType(e.target.value as ProductType)}
                      className={`${inputClass} font-code`}
                    >
                      <option value="OVERSIZED_TSHIRT">Oversized T-Shirt</option>
                      <option value="REGULAR_TSHIRT">Regular T-Shirt</option>
                      <option value="HOODIE">Hoodie</option>
                    </select>
                    <select
                      value={pStatus}
                      onChange={(e) => setPStatus(e.target.value as ProductStatus)}
                      className={`${inputClass} font-code`}
                    >
                      {PRODUCT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          Status: {s}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      required
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      placeholder="Selling Price (LKR)"
                      className={`${inputClass} font-code`}
                    />
                    <input
                      type="number"
                      value={pCostPrice}
                      onChange={(e) => setPCostPrice(e.target.value)}
                      placeholder="Cost Price (Private, LKR)"
                      className={`${inputClass} font-code`}
                    />
                  </div>

                  <div className="grid sm:grid-cols-4 gap-4">
                    <input
                      type="number"
                      value={pStock}
                      onChange={(e) => setPStock(e.target.value)}
                      placeholder="Stock Qty"
                      className={`${inputClass} font-code`}
                    />
                    <input
                      value={pFabric}
                      onChange={(e) => setPFabric(e.target.value)}
                      placeholder="Fabric Composition"
                      className={inputClass}
                    />
                    <input
                      value={pGsm}
                      onChange={(e) => setPGsm(e.target.value)}
                      placeholder="GSM (e.g. 220 GSM)"
                      className={inputClass}
                    />
                    <input
                      value={pFit}
                      onChange={(e) => setPFit(e.target.value)}
                      placeholder="Fit Info"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <input
                      value={pSizes}
                      onChange={(e) => setPSizes(e.target.value)}
                      placeholder="Sizes (comma separated: S, M, L, XL)"
                      className={`${inputClass} font-code`}
                    />
                    <input
                      value={pColors}
                      onChange={(e) => setPColors(e.target.value)}
                      placeholder="Colors (comma separated)"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <input
                      required
                      value={pFrontImg}
                      onChange={(e) => setPFrontImg(e.target.value)}
                      placeholder="Front Image URL"
                      className={`${inputClass} font-code`}
                    />
                    <input
                      value={pBackImg}
                      onChange={(e) => setPBackImg(e.target.value)}
                      placeholder="Back Image URL"
                      className={`${inputClass} font-code`}
                    />
                  </div>

                  <input
                    value={pMeaning}
                    onChange={(e) => setPMeaning(e.target.value)}
                    placeholder="Product Meaning (story behind this design)"
                    className={inputClass}
                  />
                  <textarea
                    rows={2}
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    placeholder="Product Description"
                    className={inputClass}
                  />

                  <div className="flex flex-wrap gap-6 text-xs font-code text-[#57534E]">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pStoryCard}
                        onChange={(e) => setPStoryCard(e.target.checked)}
                        className="accent-[#C8102E]"
                      />
                      <span>Includes Chapter Story Card</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pLimited}
                        onChange={(e) => setPLimited(e.target.checked)}
                        className="accent-[#C8102E]"
                      />
                      <span>Limited Edition</span>
                    </label>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-code text-xs font-semibold uppercase cursor-pointer transition-colors"
                    >
                      SAVE PRODUCT
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowProductForm(false)}
                      className="px-6 py-2.5 border border-[#E7E4DF] hover:border-[#111111] font-code text-xs uppercase cursor-pointer transition-colors"
                    >
                      CANCEL
                    </button>
                  </div>
                </form>
              )}

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white border border-[#E7E4DF] hover:border-[#C8102E]/50 p-4 flex flex-col justify-between gap-4 transition-colors"
                  >
                    <div className="flex gap-4">
                      <img
                        src={p.frontImage}
                        alt={p.name}
                        className="w-20 h-24 object-cover bg-[#F4F2EF] border border-[#E7E4DF]"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-code text-[10px] font-semibold text-[#C8102E]">
                            {p.designCode || p.category}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 font-code text-[9px] uppercase border ${getStatusPillClass(
                              p.status
                            )}`}
                          >
                            {p.status}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-[#111111] line-clamp-2">
                          {p.name}
                        </h3>
                        <p className="font-code text-xs font-semibold text-[#111111]">
                          LKR {p.price.toLocaleString()}
                        </p>
                        {p.costPrice !== undefined && p.costPrice !== null && (
                          <p className="font-code text-[10px] text-[#8C8680]">
                            Cost: LKR {p.costPrice.toLocaleString()}
                          </p>
                        )}
                        <p className="font-code text-[11px] text-[#57534E]">
                          Stock:{" "}
                          <span className={p.stock <= 5 ? "text-[#C8102E] font-bold" : "font-semibold"}>
                            {p.stock}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#F4F2EF]">
                      <button
                        type="button"
                        onClick={() => startEditProduct(p)}
                        className="inline-flex items-center gap-1.5 font-code text-xs font-semibold text-[#111111] hover:text-[#C8102E] cursor-pointer transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>EDIT</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="inline-flex items-center gap-1 font-code text-xs text-[#C8102E] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>DELETE</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CHAPTERS */}
          {activeTab === "chapters" && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl font-bold uppercase">THE SEVEN CHAPTERS</h1>
                <p className="text-sm text-[#57534E] mt-1">
                  Activate or edit any chapter individually without editing source code.
                </p>
              </div>

              {editingChapter && (
                <form
                  onSubmit={handleSaveChapter}
                  className="p-6 bg-white border border-[#C8102E]/40 space-y-4"
                >
                  <h2 className="font-subheading text-xs font-bold uppercase tracking-widest text-[#C8102E]">
                    EDIT CHAPTER {editingChapter.number} — {editingChapter.name}
                  </h2>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <select
                      value={editingChapter.status}
                      onChange={(e) =>
                        setEditingChapter({
                          ...editingChapter,
                          status: e.target.value as ChapterStatus,
                        })
                      }
                      className={`${inputClass} font-code`}
                    >
                      {CHAPTER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          Status: {s}
                        </option>
                      ))}
                    </select>
                    <input
                      value={editingChapter.slogan}
                      onChange={(e) =>
                        setEditingChapter({ ...editingChapter, slogan: e.target.value })
                      }
                      placeholder="Slogan"
                      className={inputClass}
                    />
                    <input
                      value={editingChapter.releaseLabel || ""}
                      onChange={(e) =>
                        setEditingChapter({ ...editingChapter, releaseLabel: e.target.value })
                      }
                      placeholder="Release Label (e.g. DROP 001)"
                      className={`${inputClass} font-code`}
                    />
                  </div>
                  <input
                    value={editingChapter.meaning}
                    onChange={(e) =>
                      setEditingChapter({ ...editingChapter, meaning: e.target.value })
                    }
                    placeholder="Meaning"
                    className={inputClass}
                  />
                  <textarea
                    rows={3}
                    value={editingChapter.story}
                    onChange={(e) =>
                      setEditingChapter({ ...editingChapter, story: e.target.value })
                    }
                    placeholder="Full Chapter Story"
                    className={inputClass}
                  />
                  <input
                    value={editingChapter.coverImage || ""}
                    onChange={(e) =>
                      setEditingChapter({ ...editingChapter, coverImage: e.target.value })
                    }
                    placeholder="Cover Image URL"
                    className={`${inputClass} font-code`}
                  />
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-code text-xs font-semibold uppercase cursor-pointer transition-colors"
                    >
                      SAVE CHAPTER
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingChapter(null)}
                      className="px-6 py-2.5 border border-[#E7E4DF] font-code text-xs uppercase cursor-pointer"
                    >
                      CANCEL
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {chapters.map((ch) => (
                  <div
                    key={ch.slug}
                    className="p-5 bg-white border border-[#E7E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-code text-xs font-semibold text-[#C8102E]">
                        CHAPTER {ch.number} • {ch.slug} • {ch.subDesigns.length} SUB-DESIGNS
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#111111]">{ch.name}</h3>
                      <p className="text-xs text-[#57534E]">
                        {ch.slogan} — {ch.meaning}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 font-code text-xs uppercase border font-semibold ${getStatusPillClass(
                          ch.status
                        )}`}
                      >
                        {ch.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingChapter(ch)}
                        className="px-4 py-1.5 border border-[#111111] hover:bg-[#C8102E] hover:border-[#C8102E] hover:text-white font-code text-xs uppercase transition-colors cursor-pointer"
                      >
                        EDIT
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INVENTORY */}
          {activeTab === "inventory" && (
            <div className="space-y-6">
              <h1 className="font-display text-3xl font-bold uppercase">INVENTORY MANAGEMENT</h1>
              <div className="bg-white border border-[#E7E4DF] divide-y divide-[#F4F2EF]">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-code text-[10px] font-semibold text-[#C8102E]">
                        {p.designCode || p.id} • {p.status}
                      </p>
                      <p className="font-display text-sm font-bold text-[#111111]">{p.name}</p>
                    </div>
                    <div className="flex items-center gap-3 font-code text-xs">
                      <span className="text-[#8C8680]">STOCK:</span>
                      <button
                        type="button"
                        onClick={() => handleQuickStockUpdate(p.id, p.stock - 1)}
                        className="w-8 h-8 bg-[#F8F7F5] border border-[#E7E4DF] hover:border-[#C8102E] hover:text-[#C8102E] font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span
                        className={`w-10 text-center font-bold ${
                          p.stock <= 5 ? "text-[#C8102E]" : "text-[#111111]"
                        }`}
                      >
                        {p.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuickStockUpdate(p.id, p.stock + 1)}
                        className="w-8 h-8 bg-[#F8F7F5] border border-[#E7E4DF] hover:border-[#C8102E] hover:text-[#C8102E] font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DISCOUNTS */}
          {activeTab === "discounts" && (
            <div className="space-y-6">
              <h1 className="font-display text-3xl font-bold uppercase">DISCOUNT CODES</h1>
              <form
                onSubmit={handleCreateDiscount}
                className="p-6 bg-white border border-[#E7E4DF] grid sm:grid-cols-5 gap-3"
              >
                <input
                  required
                  value={dCode}
                  onChange={(e) => setDCode(e.target.value.toUpperCase())}
                  placeholder="CODE (e.g. ORIGIN10)"
                  className={`${inputClass} font-code uppercase`}
                />
                <select
                  value={dType}
                  onChange={(e) => setDType(e.target.value as "PERCENTAGE" | "FIXED_LKR")}
                  className={`${inputClass} font-code`}
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED_LKR">Fixed (LKR)</option>
                </select>
                <input
                  type="number"
                  required
                  value={dValue}
                  onChange={(e) => setDValue(e.target.value)}
                  placeholder="Value"
                  className={`${inputClass} font-code`}
                />
                <input
                  type="number"
                  value={dMinOrder}
                  onChange={(e) => setDMinOrder(e.target.value)}
                  placeholder="Min Order (LKR)"
                  className={`${inputClass} font-code`}
                />
                <button
                  type="submit"
                  className="bg-[#C8102E] hover:bg-[#9E0B22] text-white font-code text-xs font-semibold uppercase cursor-pointer transition-colors"
                >
                  CREATE CODE
                </button>
              </form>

              <div className="space-y-3">
                {discounts.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 bg-white border border-[#E7E4DF] flex items-center justify-between gap-4 font-code text-xs"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#111111]">{d.code}</p>
                      <p className="text-[#57534E]">
                        {d.type === "PERCENTAGE" ? `${d.value}% OFF` : `LKR ${d.value} OFF`} • Min:
                        LKR {d.minOrderAmount.toLocaleString()} • Used: {d.usedCount}
                        {d.maxUses ? `/${d.maxUses}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleDiscount(d)}
                        className={`px-3 py-1 border uppercase cursor-pointer font-semibold ${
                          d.active
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-[#F4F2EF] border-[#E7E4DF] text-[#8C8680]"
                        }`}
                      >
                        {d.active ? "ACTIVE" : "INACTIVE"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDiscount(d.id)}
                        className="text-[#C8102E] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {discounts.length === 0 && (
                  <p className="font-code text-xs text-[#8C8680]">No discount codes configured.</p>
                )}
              </div>
            </div>
          )}

          {/* LOOKBOOK */}
          {activeTab === "lookbook" && (
            <div className="space-y-6">
              <h1 className="font-display text-3xl font-bold uppercase">LOOKBOOK MANAGER</h1>
              <form
                onSubmit={handleAddLookbook}
                className="p-6 bg-white border border-[#E7E4DF] grid sm:grid-cols-2 gap-4"
              >
                <input
                  required
                  value={lbTitle}
                  onChange={(e) => setLbTitle(e.target.value)}
                  placeholder="Lookbook Title"
                  className={inputClass}
                />
                <select
                  value={lbChapter}
                  onChange={(e) => setLbChapter(e.target.value)}
                  className={`${inputClass} font-code`}
                >
                  {chapters.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      CH {c.number} — {c.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  value={lbImage}
                  onChange={(e) => setLbImage(e.target.value)}
                  placeholder="Image URL"
                  className={`${inputClass} font-code`}
                />
                <input
                  value={lbCaption}
                  onChange={(e) => setLbCaption(e.target.value)}
                  placeholder="Caption"
                  className={inputClass}
                />
                <button
                  type="submit"
                  className="sm:col-span-2 py-3 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-code text-xs font-semibold uppercase cursor-pointer transition-colors"
                >
                  ADD LOOKBOOK ENTRY
                </button>
              </form>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {lookbook.map((item) => (
                  <div key={item.id} className="bg-white border border-[#E7E4DF]">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full aspect-[4/5] object-cover"
                    />
                    <div className="p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-code text-[10px] font-semibold text-[#111111] truncate">
                          {item.title}
                        </p>
                        <p className="font-code text-[10px] text-[#8C8680]">{item.chapterSlug}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteLookbook(item.id)}
                        className="text-[#C8102E] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CUSTOMERS */}
          {activeTab === "customers" && (
            <div className="space-y-6">
              <h1 className="font-display text-3xl font-bold uppercase">
                CUSTOMERS ({customers.length})
              </h1>
              <div className="bg-white border border-[#E7E4DF] divide-y divide-[#F4F2EF] font-code text-xs">
                {customers.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-[#111111] font-bold">{c.name}</p>
                      <p className="text-[#57534E]">
                        {c.email} • {c.phone || "No phone"}
                      </p>
                    </div>
                    <p className="text-[#8C8680]">
                      Joined {new Date(c.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
                {customers.length === 0 && (
                  <p className="p-8 text-center text-[#8C8680]">No registered customers yet.</p>
                )}
              </div>
            </div>
          )}

          {/* SUBSCRIBERS & CONTACT INBOX */}
          {activeTab === "subscribers" && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="font-display text-3xl font-bold uppercase">
                  NEWSLETTER SUBSCRIBERS ({subscribers.length})
                </h1>
                <div className="bg-white border border-[#E7E4DF] divide-y divide-[#F4F2EF] font-code text-xs">
                  {subscribers.map((s) => (
                    <div key={s.id} className="p-4 flex justify-between gap-4">
                      <span className="font-semibold text-[#111111]">{s.email}</span>
                      <span className="text-[#8C8680]">
                        Interest: {s.chapterInterest || "ALL"} •{" "}
                        {new Date(s.subscribedAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                  {subscribers.length === 0 && (
                    <p className="p-6 text-center text-[#8C8680]">No subscribers yet.</p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold uppercase">
                  CONTACT MESSAGES ({messages.length})
                </h2>
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div key={m.id} className="p-5 bg-white border border-[#E7E4DF] space-y-2">
                      <div className="flex justify-between font-code text-xs text-[#8C8680]">
                        <span className="text-[#C8102E] font-semibold">
                          {m.name} ({m.email})
                        </span>
                        <span>{new Date(m.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="font-display text-sm font-bold text-[#111111]">{m.subject}</p>
                      <p className="text-xs text-[#57534E] leading-relaxed">{m.message}</p>
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <p className="font-code text-xs text-[#8C8680]">No contact inquiries yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS & BANNERS */}
          {activeTab === "settings" && settings && (
            <form onSubmit={handleSaveSettings} className="space-y-8 max-w-3xl">
              <h1 className="font-display text-3xl font-bold uppercase">
                STORE SETTINGS, BANNERS &amp; PAYMENTS
              </h1>

              <div className="p-6 bg-white border border-[#E7E4DF] space-y-4">
                <h2 className="font-subheading text-xs font-bold uppercase tracking-widest text-[#C8102E]">
                  ANNOUNCEMENT &amp; HERO BANNER
                </h2>
                <label className="inline-flex items-center gap-2 font-code text-xs text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(settings.announcementEnabled)}
                    onChange={(e) =>
                      setSettings({ ...settings, announcementEnabled: e.target.checked })
                    }
                    className="accent-[#C8102E]"
                  />
                  <span>Show Top Announcement Bar</span>
                </label>
                <input
                  value={settings.announcementText || ""}
                  onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
                  placeholder="Announcement Text"
                  className={inputClass}
                />
                <input
                  value={settings.heroImage || ""}
                  onChange={(e) => setSettings({ ...settings, heroImage: e.target.value })}
                  placeholder="Hero Image URL"
                  className={`${inputClass} font-code`}
                />
              </div>

              <div className="p-6 bg-white border border-[#E7E4DF] space-y-4">
                <h2 className="font-subheading text-xs font-bold uppercase tracking-widest text-[#C8102E]">
                  PAYMENT METHODS &amp; DELIVERY
                </h2>
                <div className="flex flex-wrap gap-6 font-code text-xs text-[#111111]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(settings.bankTransferEnabled)}
                      onChange={(e) =>
                        setSettings({ ...settings, bankTransferEnabled: e.target.checked })
                      }
                      className="accent-[#C8102E]"
                    />
                    <span>Bank Transfer</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(settings.codEnabled)}
                      onChange={(e) => setSettings({ ...settings, codEnabled: e.target.checked })}
                      className="accent-[#C8102E]"
                    />
                    <span>Cash on Delivery (COD)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(settings.onlineGatewayEnabled)}
                      onChange={(e) =>
                        setSettings({ ...settings, onlineGatewayEnabled: e.target.checked })
                      }
                      className="accent-[#C8102E]"
                    />
                    <span>Online Payment Gateway</span>
                  </label>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    value={settings.bankName}
                    onChange={(e) => setSettings({ ...settings, bankName: e.target.value })}
                    placeholder="Bank Name"
                    className={inputClass}
                  />
                  <input
                    value={settings.accountName}
                    onChange={(e) => setSettings({ ...settings, accountName: e.target.value })}
                    placeholder="Account Name"
                    className={inputClass}
                  />
                  <input
                    value={settings.accountNumber}
                    onChange={(e) => setSettings({ ...settings, accountNumber: e.target.value })}
                    placeholder="Account Number"
                    className={`${inputClass} font-code`}
                  />
                  <input
                    value={settings.branchName}
                    onChange={(e) => setSettings({ ...settings, branchName: e.target.value })}
                    placeholder="Branch Name"
                    className={inputClass}
                  />
                  <input
                    type="number"
                    value={settings.shippingFee}
                    onChange={(e) =>
                      setSettings({ ...settings, shippingFee: Number(e.target.value) })
                    }
                    placeholder="Standard Delivery Fee (LKR)"
                    className={`${inputClass} font-code`}
                  />
                  <input
                    type="number"
                    value={settings.freeShippingOver}
                    onChange={(e) =>
                      setSettings({ ...settings, freeShippingOver: Number(e.target.value) })
                    }
                    placeholder="Free Delivery Threshold (0 to disable)"
                    className={`${inputClass} font-code`}
                  />
                </div>
              </div>

              <div className="p-6 bg-white border border-[#E7E4DF] space-y-4">
                <h2 className="font-subheading text-xs font-bold uppercase tracking-widest text-[#C8102E]">
                  CONTACT &amp; SOCIAL LINKS
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    value={settings.contactEmail || ""}
                    onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                    placeholder="Official Contact Email"
                    className={inputClass}
                  />
                  <input
                    value={settings.contactPhone || ""}
                    onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                    placeholder="Official Phone / WhatsApp"
                    className={inputClass}
                  />
                  <input
                    value={settings.studioLocation || ""}
                    onChange={(e) => setSettings({ ...settings, studioLocation: e.target.value })}
                    placeholder="Location (e.g. Colombo, Sri Lanka)"
                    className={inputClass}
                  />
                  <input
                    value={settings.instagramUrl || ""}
                    onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                    placeholder="Instagram URL"
                    className={inputClass}
                  />
                  <input
                    value={settings.facebookUrl || ""}
                    onChange={(e) => setSettings({ ...settings, facebookUrl: e.target.value })}
                    placeholder="Facebook URL"
                    className={inputClass}
                  />
                  <input
                    value={settings.tiktokUrl || ""}
                    onChange={(e) => setSettings({ ...settings, tiktokUrl: e.target.value })}
                    placeholder="TikTok URL"
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-8 py-4 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-subheading text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>SAVE ALL SETTINGS</span>
              </button>
            </form>
          )}
        </main>
      </div>

      {/* ORDER MANAGEMENT MODAL */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#111111]/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-[#E7E4DF] p-6 sm:p-8 space-y-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#E7E4DF] pb-4">
                <div>
                  <p className="font-code text-[10px] font-semibold uppercase tracking-widest text-[#C8102E]">
                    ORDER MANAGEMENT
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#111111]">
                    {selectedOrder.id}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 text-[#57534E] hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 font-code text-xs bg-[#F8F7F5] p-4 border border-[#E7E4DF]">
                <div className="space-y-1">
                  <p className="text-[#8C8680]">CUSTOMER</p>
                  <p className="text-[#111111] font-bold">{selectedOrder.customerName}</p>
                  <p className="text-[#57534E]">{selectedOrder.customerPhone}</p>
                  <p className="text-[#57534E]">
                    {selectedOrder.deliveryAddress}, {selectedOrder.city}
                    {selectedOrder.district ? `, ${selectedOrder.district}` : ""}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[#8C8680]">PAYMENT &amp; TOTAL</p>
                  <p className="text-[#111111] font-bold text-sm">
                    LKR {selectedOrder.totalAmount.toLocaleString()}.00
                  </p>
                  <p className="text-[#57534E]">Method: {selectedOrder.paymentMethod}</p>
                  <p className="text-[#57534E]">Payment: {selectedOrder.paymentStatus}</p>
                </div>
              </div>

              {selectedOrder.slipUrl && (
                <div className="space-y-2">
                  <p className="font-code text-xs uppercase text-[#8C8680]">PAYMENT SLIP</p>
                  <a
                    href={selectedOrder.slipUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-code text-xs text-[#C8102E] hover:underline font-semibold"
                  >
                    <span>OPEN FULL RECEIPT</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {!selectedOrder.slipUrl.endsWith(".pdf") && (
                    <img
                      src={selectedOrder.slipUrl}
                      alt="Payment Slip"
                      className="max-h-56 object-contain border border-[#E7E4DF]"
                    />
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleOrderAction("VERIFY", selectedOrder.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-code text-xs uppercase cursor-pointer transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>VERIFY PAYMENT</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOrderAction("REJECT", selectedOrder.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-code text-xs uppercase cursor-pointer transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  <span>REJECT &amp; CANCEL</span>
                </button>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#E7E4DF]">
                <p className="font-code text-xs font-semibold uppercase text-[#111111]">
                  STATUS &amp; COURIER LOGISTICS
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <select
                    value={orderStatusEdit}
                    onChange={(e) => setOrderStatusEdit(e.target.value as OrderStatus)}
                    className={`${inputClass} font-code`}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        Status: {s}
                      </option>
                    ))}
                  </select>
                  <input
                    value={orderCourier}
                    onChange={(e) => setOrderCourier(e.target.value)}
                    placeholder="Courier Name (e.g. Prompt Express)"
                    className={inputClass}
                  />
                  <input
                    value={orderWaybill}
                    onChange={(e) => setOrderWaybill(e.target.value)}
                    placeholder="Waybill Number"
                    className={`${inputClass} font-code`}
                  />
                  <input
                    value={orderTracking}
                    onChange={(e) => setOrderTracking(e.target.value)}
                    placeholder="Tracking Link (https://...)"
                    className={`${inputClass} font-code`}
                  />
                </div>
                <input
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Admin Note (visible to customer on tracker)"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => handleOrderAction("UPDATE_LOGISTICS", selectedOrder.id)}
                  className="px-6 py-2.5 bg-[#111111] hover:bg-[#C8102E] text-white font-code text-xs font-semibold uppercase cursor-pointer transition-colors"
                >
                  SAVE STATUS &amp; LOGISTICS
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
