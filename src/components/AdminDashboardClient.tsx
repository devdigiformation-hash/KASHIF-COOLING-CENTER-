"use client";

import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Boxes,
  CalendarClock,
  ClipboardList,
  Download,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Users,
  Wrench,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { AdminSessionPayload } from "@/lib/auth";
import {
  REQUEST_STATUSES,
  STATUS_LABELS,
  TIME_WINDOWS,
  type RequestStatus,
} from "@/lib/config";

type TabKey =
  | "overview"
  | "requests"
  | "jobs"
  | "customers"
  | "invoices"
  | "inventory"
  | "reports"
  | "settings"
  | "staff";

interface AdminRequestRow {
  id: string;
  referenceCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  address: string;
  areaName: string;
  serviceSlug: string;
  applianceType: string;
  applianceBrand: string | null;
  applianceModel: string | null;
  faultDescription: string;
  photoPathsJson: string;
  preferredDate: string;
  preferredWindow: string;
  status: string;
  priority: string;
  isDemo: boolean;
  assignedTechId: string | null;
  assignedTech: { id: string; name: string; email: string } | null;
  scheduledDate: string | null;
  scheduledWindow: string | null;
  adminNotes: string | null;
  createdAt: string;
  job: {
    id: string;
    diagnosis: string;
    workPerformed: string;
    partsUsedJson: string;
    technicianNotes: string;
  } | null;
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    totalPkr: number;
    paymentStatus: string;
  }>;
}

interface TechnicianOption {
  id: string;
  name: string;
  role: string;
}

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  requestId: string;
  subtotalPkr: number;
  taxRatePercent: number;
  taxAmountPkr: number;
  totalPkr: number;
  paymentStatus: string;
  notes: string | null;
  isDemo: boolean;
  issuedAt: string;
  request: {
    referenceCode: string;
    customerName: string;
    applianceType: string;
  };
}

interface InventoryRow {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  quantity: number;
  reorderLevel: number;
  unitCostPkr: number;
}

export function AdminDashboardClient({
  user,
}: {
  user: AdminSessionPayload;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
  const [includeDemo, setIncludeDemo] = useState(true);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{
    type: "ok" | "err";
    msg: string;
  } | null>(null);

  // Overview
  const [overview, setOverview] = useState<{
    counts: Record<string, number>;
    byCategory: Record<string, number>;
    recentRequests: Array<{
      id: string;
      referenceCode: string;
      customerName: string;
      serviceSlug: string;
      status: string;
      isDemo: boolean;
      preferredDate: string;
    }>;
    lowStockItems: InventoryRow[];
  } | null>(null);

  // Requests & Dispatch
  const [requests, setRequests] = useState<AdminRequestRow[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianOption[]>([]);
  const [reqQuery, setReqQuery] = useState("");
  const [reqStatusFilter, setReqStatusFilter] = useState("ALL");
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);

  // Request edit state
  const [editStatus, setEditStatus] = useState<RequestStatus>("NEW");
  const [editTechId, setEditTechId] = useState("");
  const [editSchedDate, setEditSchedDate] = useState("");
  const [editSchedWin, setEditSchedWin] = useState<string>(TIME_WINDOWS[0]);
  const [editNotes, setEditNotes] = useState("");
  const [editTimelineNote, setEditTimelineNote] = useState("");

  // Job Workbench state
  const [jobDiagnosis, setJobDiagnosis] = useState("");
  const [jobWork, setJobWork] = useState("");
  const [jobTechNotes, setJobTechNotes] = useState("");

  // Invoices
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [invReqId, setInvReqId] = useState("");
  const [invTaxRate, setInvTaxRate] = useState(0);
  const [invPaymentStatus, setInvPaymentStatus] = useState("SENT");
  const [invNotes, setInvNotes] = useState("");
  const [invLines, setInvLines] = useState([
    { description: "Diagnostic & Service Labor", qty: 1, unitPricePkr: 2500 },
  ]);

  // Inventory
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [newSku, setNewSku] = useState("");
  const [newPartName, setNewPartName] = useState("");
  const [newPartCat, setNewPartCat] = useState("AC Electrical");
  const [newPartQty, setNewPartQty] = useState(5);
  const [newPartCost, setNewPartCost] = useState(500);

  // Reports
  const [reportFrom, setReportFrom] = useState("");
  const [reportTo, setReportTo] = useState("");

  // Settings
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");

  // Staff & Audit
  const [staffUsers, setStaffUsers] = useState<
    Array<{
      id: string;
      email: string;
      name: string;
      role: string;
      isActive: boolean;
    }>
  >([]);
  const [auditLogs, setAuditLogs] = useState<
    Array<{
      id: string;
      actorEmail: string;
      action: string;
      entityType: string;
      entityId: string;
      createdAt: string;
    }>
  >([]);
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffPass, setNewStaffPass] = useState("");
  const [newStaffRole, setNewStaffRole] = useState("TECHNICIAN");

  const notify = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => setToast(null), 4500);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const demoFlag = `includeDemo=${includeDemo}`;
      const [ovRes, reqRes, invRes, stockRes] = await Promise.all([
        fetch(`/api/admin/overview?${demoFlag}`),
        fetch(
          `/api/admin/requests?${demoFlag}&q=${encodeURIComponent(reqQuery)}&status=${reqStatusFilter}`
        ),
        fetch(`/api/admin/invoices?${demoFlag}`),
        fetch(`/api/admin/inventory`),
      ]);

      if (ovRes.ok) setOverview(await ovRes.json());
      if (reqRes.ok) {
        const d = (await reqRes.json()) as {
          requests: AdminRequestRow[];
          technicians: TechnicianOption[];
        };
        setRequests(d.requests);
        setTechnicians(d.technicians);
        if (!invReqId && d.requests[0]) setInvReqId(d.requests[0].id);
      }
      if (invRes.ok) {
        const d = (await invRes.json()) as { invoices: InvoiceRow[] };
        setInvoices(d.invoices);
      }
      if (stockRes.ok) {
        const d = (await stockRes.json()) as { items: InventoryRow[] };
        setInventory(d.items);
      }

      if (user.role === "OWNER" || user.role === "MANAGER") {
        const [setRes, usrRes] = await Promise.all([
          fetch("/api/admin/settings"),
          fetch("/api/admin/users"),
        ]);
        if (setRes.ok) {
          const d = (await setRes.json()) as {
            siteConfig: Record<string, string>;
          };
          setSiteSettings(d.siteConfig);
        }
        if (usrRes.ok) {
          const d = (await usrRes.json()) as {
            users: typeof staffUsers;
            auditLogs: typeof auditLogs;
          };
          setStaffUsers(d.users);
          setAuditLogs(d.auditLogs);
        }
      }
    } catch {
      notify("err", "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, [includeDemo, invReqId, reqQuery, reqStatusFilter, user.role]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const selectedReq = useMemo(
    () => requests.find((r) => r.id === selectedReqId) || requests[0] || null,
    [requests, selectedReqId]
  );

  useEffect(() => {
    if (!selectedReq) return;
    setEditStatus(selectedReq.status as RequestStatus);
    setEditTechId(selectedReq.assignedTechId || "");
    setEditSchedDate(selectedReq.scheduledDate || selectedReq.preferredDate);
    setEditSchedWin(
      selectedReq.scheduledWindow || selectedReq.preferredWindow
    );
    setEditNotes(selectedReq.adminNotes || "");
    setEditTimelineNote("");
    setJobDiagnosis(selectedReq.job?.diagnosis || "");
    setJobWork(selectedReq.job?.workPerformed || "");
    setJobTechNotes(selectedReq.job?.technicianNotes || "");
  }, [selectedReq]);

  async function saveRequestChanges(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedReq) return;
    const res = await fetch(`/api/admin/requests/${selectedReq.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: editStatus,
        ...(user.role !== "TECHNICIAN"
          ? {
              assignedTechId: editTechId || null,
              scheduledDate: editSchedDate || null,
              scheduledWindow: editSchedWin || null,
            }
          : {}),
        adminNotes: editNotes,
        timelineNote: editTimelineNote || undefined,
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify("err", json.error || "Failed to update request.");
      return;
    }
    notify("ok", `Updated ${selectedReq.referenceCode}.`);
    await loadAll();
  }

  async function saveJobRecord(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedReq) return;
    const res = await fetch(`/api/admin/jobs/${selectedReq.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        diagnosis: jobDiagnosis,
        workPerformed: jobWork,
        technicianNotes: jobTechNotes,
      }),
    });
    if (!res.ok) {
      notify("err", "Unable to save job report.");
      return;
    }
    notify("ok", `Saved job report for ${selectedReq.referenceCode}.`);
    await loadAll();
  }

  async function createInvoice(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestId: invReqId,
        lineItems: invLines,
        taxRatePercent: Number(invTaxRate),
        paymentStatus: invPaymentStatus,
        notes: invNotes,
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify("err", json.error || "Failed to create invoice.");
      return;
    }
    notify("ok", "Invoice created in PKR.");
    await loadAll();
  }

  async function updateInvoiceStatus(id: string, paymentStatus: string) {
    const res = await fetch(`/api/admin/invoices/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentStatus }),
    });
    if (res.ok) {
      notify("ok", `Invoice marked ${paymentStatus}.`);
      await loadAll();
    }
  }

  async function adjustInventory(id: string, delta: number) {
    const res = await fetch("/api/admin/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, delta }),
    });
    if (res.ok) await loadAll();
  }

  async function addInventoryItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sku: newSku,
        name: newPartName,
        category: newPartCat,
        quantity: newPartQty,
        unitCostPkr: newPartCost,
      }),
    });
    if (!res.ok) {
      notify("err", "Failed to add inventory SKU.");
      return;
    }
    setNewSku("");
    setNewPartName("");
    notify("ok", "Part added to inventory.");
    await loadAll();
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        settings: siteSettings,
        ...(newFaqQ && newFaqA
          ? { faqCreate: { question: newFaqQ, answer: newFaqA, category: "General" } }
          : {}),
      }),
    });
    if (!res.ok) {
      notify("err", "Unable to save settings.");
      return;
    }
    setNewFaqQ("");
    setNewFaqA("");
    notify("ok", "Site settings saved.");
    await loadAll();
  }

  async function createStaffUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newStaffName,
        email: newStaffEmail,
        password: newStaffPass,
        role: newStaffRole,
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify("err", json.error || "Unable to add staff user.");
      return;
    }
    setNewStaffName("");
    setNewStaffEmail("");
    setNewStaffPass("");
    notify("ok", "Staff account created.");
    await loadAll();
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const customersList = useMemo(() => {
    const map = new Map<
      string,
      { name: string; phone: string; area: string; count: number; latest: string }
    >();
    for (const r of requests) {
      const existing = map.get(r.customerPhone);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(r.customerPhone, {
          name: r.customerName,
          phone: r.customerPhone,
          area: r.areaName,
          count: 1,
          latest: r.createdAt,
        });
      }
    }
    return Array.from(map.values());
  }, [requests]);

  const TABS: Array<{ key: TabKey; label: string; icon: React.ReactNode; roles?: string[] }> = [
    { key: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: "requests", label: "Requests & Dispatch", icon: <CalendarClock className="h-4 w-4" /> },
    { key: "jobs", label: "Job Reports", icon: <Wrench className="h-4 w-4" /> },
    { key: "customers", label: "Customers", icon: <Users className="h-4 w-4" />, roles: ["OWNER", "MANAGER"] },
    { key: "invoices", label: "Invoices (PKR)", icon: <FileText className="h-4 w-4" />, roles: ["OWNER", "MANAGER"] },
    { key: "inventory", label: "Parts Stock", icon: <Boxes className="h-4 w-4" /> },
    { key: "reports", label: "Reports & Export", icon: <ClipboardList className="h-4 w-4" />, roles: ["OWNER", "MANAGER"] },
    { key: "settings", label: "Content Settings", icon: <Settings className="h-4 w-4" />, roles: ["OWNER", "MANAGER"] },
    { key: "staff", label: "Staff & Audit", icon: <Shield className="h-4 w-4" />, roles: ["OWNER", "MANAGER"] },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Bar */}
      <div className="glass-card-strong rounded-3xl p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-extrabold text-white">
              Operations Console
            </h1>
            <span className="glass-pill rounded-full px-3 py-0.5 text-xs font-bold text-[#64D9FF]">
              {user.role}
            </span>
          </div>
          <p className="text-xs text-[#C6D2E2] mt-1">
            Signed in as {user.name} ({user.email})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/70 px-3 py-2 text-xs text-[#C6D2E2] cursor-pointer">
            <input
              type="checkbox"
              checked={includeDemo}
              onChange={(e) => setIncludeDemo(e.target.checked)}
              className="accent-[#009DFF]"
            />
            Include DEMO records
          </label>
          <button
            type="button"
            onClick={() => void loadAll()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#64D9FF]/30 bg-[#102D63]/50 px-3.5 text-xs font-semibold text-white hover:bg-[#102D63]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className={`rounded-2xl px-4 py-3 text-sm font-medium border ${
            toast.type === "ok"
              ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
              : "border-rose-400/40 bg-rose-500/15 text-rose-200"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.filter(
          (t) => !t.roles || t.roles.includes(user.role)
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-semibold transition ${
              tab === item.key
                ? "bg-[#009DFF] text-[#07142B] shadow-[0_0_20px_rgba(0,157,255,0.3)]"
                : "glass-card text-[#C6D2E2] hover:text-white"
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* ============================================================
          TAB 1: OVERVIEW
      ============================================================ */}
      {tab === "overview" && overview && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "New Requests", value: overview.counts.newRequests },
              { label: "Open / Active Jobs", value: overview.counts.openJobs },
              { label: "Pending Estimates", value: overview.counts.pendingEstimates },
              { label: "Completed Jobs", value: overview.counts.completedJobs },
            ].map((kpi) => (
              <div key={kpi.label} className="glass-card rounded-2xl p-5">
                <span className="text-xs font-semibold text-[#64D9FF]">
                  {kpi.label}
                </span>
                <p className="mt-2 font-display text-3xl font-extrabold text-white">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="glass-card rounded-2xl p-5">
              <span className="text-xs text-[#C6D2E2]">Total Invoiced (PKR)</span>
              <p className="mt-1 font-display text-2xl font-bold text-white">
                PKR {(overview.counts.totalInvoicedPkr || 0).toLocaleString("en-PK")}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <span className="text-xs text-[#C6D2E2]">Paid Invoices (PKR)</span>
              <p className="mt-1 font-display text-2xl font-bold text-emerald-300">
                PKR {(overview.counts.paidInvoicedPkr || 0).toLocaleString("en-PK")}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <span className="text-xs text-[#C6D2E2]">Low Stock Parts</span>
              <p className="mt-1 font-display text-2xl font-bold text-amber-300">
                {overview.counts.lowStockCount}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="glass-card rounded-3xl p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-white">
                Recent Service Requests
              </h2>
              <div className="space-y-2">
                {overview.recentRequests.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-xl border border-[#64D9FF]/15 bg-[#07142B]/65 px-4 py-3 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#64D9FF]">
                        {r.referenceCode}
                      </span>{" "}
                      {r.isDemo && (
                        <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                          DEMO
                        </span>
                      )}
                      <p className="text-[#F5FAFF] mt-0.5">{r.customerName}</p>
                    </div>
                    <span className="rounded-lg bg-[#102D63] px-2.5 py-1 font-semibold text-[#C6D2E2]">
                      {STATUS_LABELS[r.status as RequestStatus] || r.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-white">
                Requests by Service Category
              </h2>
              <div className="space-y-2.5">
                {Object.entries(overview.byCategory).map(([slug, count]) => (
                  <div key={slug} className="space-y-1">
                    <div className="flex justify-between text-xs text-[#C6D2E2]">
                      <span>{slug}</span>
                      <span className="font-bold text-white">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#07142B]">
                      <div
                        className="h-2 rounded-full bg-[#009DFF]"
                        style={{
                          width: `${Math.min(100, Math.round((count / Math.max(1, overview.counts.totalRequests)) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 2: REQUESTS & SCHEDULING
      ============================================================ */}
      {tab === "requests" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <div className="glass-card rounded-2xl p-4 space-y-3">
              <input
                type="search"
                value={reqQuery}
                onChange={(e) => setReqQuery(e.target.value)}
                placeholder="Search ref, customer, phone, area..."
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-3.5 py-2.5 text-xs text-white"
              />
              <select
                value={reqStatusFilter}
                onChange={(e) => setReqStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3.5 py-2.5 text-xs text-white"
              >
                <option value="ALL">All Statuses</option>
                {REQUEST_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {requests.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedReqId(r.id)}
                  className={`w-full rounded-2xl p-4 text-left border transition ${
                    selectedReq?.id === r.id
                      ? "border-[#64D9FF] bg-[#102D63]/70"
                      : "glass-card"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#64D9FF]">
                      {r.referenceCode}
                    </span>
                    <span className="rounded-full bg-[#07142B] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      {STATUS_LABELS[r.status as RequestStatus] || r.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {r.customerName}{" "}
                    {r.isDemo && (
                      <span className="text-[10px] text-amber-300">(DEMO)</span>
                    )}
                  </p>
                  <p className="text-xs text-[#C6D2E2]">
                    {r.serviceSlug} • {r.preferredDate}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            {selectedReq ? (
              <form
                onSubmit={saveRequestChanges}
                className="glass-card-strong rounded-3xl p-6 space-y-5"
              >
                <div className="flex items-start justify-between gap-4 border-b border-[#64D9FF]/15 pb-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      {selectedReq.referenceCode} — {selectedReq.customerName}
                    </h2>
                    <p className="text-xs text-[#C6D2E2] mt-1">
                      {selectedReq.customerPhone} • {selectedReq.address},{" "}
                      {selectedReq.areaName}
                    </p>
                  </div>
                  {selectedReq.isDemo && (
                    <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">
                      DEMO
                    </span>
                  )}
                </div>

                <div className="rounded-2xl border border-[#64D9FF]/20 bg-[#07142B]/70 p-4 text-xs text-[#C6D2E2] space-y-1.5">
                  <p>
                    <strong className="text-white">Appliance:</strong>{" "}
                    {selectedReq.applianceType}{" "}
                    {selectedReq.applianceBrand &&
                      `(${selectedReq.applianceBrand} ${selectedReq.applianceModel || ""})`}
                  </p>
                  <p>
                    <strong className="text-white">Fault:</strong>{" "}
                    {selectedReq.faultDescription}
                  </p>
                  <p>
                    <strong className="text-white">Customer Preferred:</strong>{" "}
                    {selectedReq.preferredDate} • {selectedReq.preferredWindow}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#C6D2E2] mb-1">
                      Workflow Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) =>
                        setEditStatus(e.target.value as RequestStatus)
                      }
                      className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2.5 text-sm text-white"
                    >
                      {REQUEST_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>
                  </div>

                  {user.role !== "TECHNICIAN" && (
                    <div>
                      <label className="block text-xs font-semibold text-[#C6D2E2] mb-1">
                        Assign Technician
                      </label>
                      <select
                        value={editTechId}
                        onChange={(e) => setEditTechId(e.target.value)}
                        className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2.5 text-sm text-white"
                      >
                        <option value="">Unassigned</option>
                        {technicians.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.role})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {user.role !== "TECHNICIAN" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#C6D2E2] mb-1">
                        Confirmed Schedule Date
                      </label>
                      <input
                        type="date"
                        value={editSchedDate}
                        onChange={(e) => setEditSchedDate(e.target.value)}
                        className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#C6D2E2] mb-1">
                        Confirmed Time Window
                      </label>
                      <select
                        value={editSchedWin}
                        onChange={(e) => setEditSchedWin(e.target.value)}
                        className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2.5 text-sm text-white"
                      >
                        {TIME_WINDOWS.map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#C6D2E2] mb-1">
                    Internal Admin Notes
                  </label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#C6D2E2] mb-1">
                    Customer-Visible Timeline Update Note
                  </label>
                  <input
                    type="text"
                    value={editTimelineNote}
                    onChange={(e) => setEditTimelineNote(e.target.value)}
                    placeholder="e.g., Technician Bilal dispatched for 2:00 PM visit."
                    className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2.5 text-xs text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-6 text-sm font-bold text-[#07142B]"
                >
                  Save Dispatch &amp; Status
                </button>
              </form>
            ) : (
              <div className="glass-card rounded-3xl p-8 text-sm text-[#C6D2E2]">
                Select a service request to inspect or update.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 3: JOBS WORKBENCH
      ============================================================ */}
      {tab === "jobs" && (
        <div className="glass-card-strong rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold text-white">
              Technician Job Report Workbench
            </h2>
            <select
              value={selectedReq?.id || ""}
              onChange={(e) => setSelectedReqId(e.target.value)}
              className="rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
            >
              {requests.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.referenceCode} — {r.customerName} ({r.applianceType})
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={saveJobRecord} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#C6D2E2] mb-1">
                Fault Diagnosis
              </label>
              <textarea
                rows={3}
                value={jobDiagnosis}
                onChange={(e) => setJobDiagnosis(e.target.value)}
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#C6D2E2] mb-1">
                Work Performed
              </label>
              <textarea
                rows={3}
                value={jobWork}
                onChange={(e) => setJobWork(e.target.value)}
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#C6D2E2] mb-1">
                Internal Technician Notes
              </label>
              <textarea
                rows={2}
                value={jobTechNotes}
                onChange={(e) => setJobTechNotes(e.target.value)}
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#009DFF] px-5 text-sm font-bold text-[#07142B]"
            >
              Save Job Report
            </button>
          </form>
        </div>
      )}

      {/* ============================================================
          TAB 4: CUSTOMERS
      ============================================================ */}
      {tab === "customers" && (
        <div className="glass-card-strong rounded-3xl p-6 overflow-x-auto">
          <h2 className="font-display text-xl font-bold text-white mb-4">
            Customer Records ({customersList.length})
          </h2>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#64D9FF]/20 text-xs uppercase text-[#64D9FF]">
              <tr>
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Phone</th>
                <th className="py-3 pr-4">Area</th>
                <th className="py-3 pr-4">Requests</th>
                <th className="py-3">Latest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#64D9FF]/10 text-[#C6D2E2]">
              {customersList.map((c) => (
                <tr key={c.phone}>
                  <td className="py-3 pr-4 font-semibold text-white">{c.name}</td>
                  <td className="py-3 pr-4">{c.phone}</td>
                  <td className="py-3 pr-4">{c.area}</td>
                  <td className="py-3 pr-4">{c.count}</td>
                  <td className="py-3 text-xs">
                    {new Date(c.latest).toLocaleDateString("en-PK")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ============================================================
          TAB 5: INVOICES (PKR)
      ============================================================ */}
      {tab === "invoices" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={createInvoice}
            className="lg:col-span-5 glass-card-strong rounded-3xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white">
              Create Itemized PKR Invoice
            </h2>
            <div>
              <label className="block text-xs text-[#C6D2E2] mb-1">
                Service Request
              </label>
              <select
                value={invReqId}
                onChange={(e) => setInvReqId(e.target.value)}
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2.5 text-xs text-white"
              >
                {requests.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.referenceCode} — {r.customerName}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64D9FF]">
                  Line Items
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setInvLines((prev) => [
                      ...prev,
                      { description: "", qty: 1, unitPricePkr: 0 },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs text-[#64D9FF] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Line
                </button>
              </div>
              {invLines.map((line, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={line.description}
                    onChange={(e) => {
                      const next = [...invLines];
                      next[i].description = e.target.value;
                      setInvLines(next);
                    }}
                    placeholder="Item description"
                    className="col-span-6 rounded-lg border border-[#64D9FF]/20 bg-[#07142B] px-2.5 py-2 text-xs text-white"
                    required
                  />
                  <input
                    type="number"
                    min={1}
                    value={line.qty}
                    onChange={(e) => {
                      const next = [...invLines];
                      next[i].qty = Number(e.target.value);
                      setInvLines(next);
                    }}
                    className="col-span-2 rounded-lg border border-[#64D9FF]/20 bg-[#07142B] px-2 py-2 text-xs text-white"
                  />
                  <input
                    type="number"
                    min={0}
                    value={line.unitPricePkr}
                    onChange={(e) => {
                      const next = [...invLines];
                      next[i].unitPricePkr = Number(e.target.value);
                      setInvLines(next);
                    }}
                    className="col-span-4 rounded-lg border border-[#64D9FF]/20 bg-[#07142B] px-2.5 py-2 text-xs text-white"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#C6D2E2] mb-1">
                  Tax % (Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={invTaxRate}
                  onChange={(e) => setInvTaxRate(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C6D2E2] mb-1">
                  Payment Status
                </label>
                <select
                  value={invPaymentStatus}
                  onChange={(e) => setInvPaymentStatus(e.target.value)}
                  className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
                >
                  {["DRAFT", "SENT", "PARTIAL", "PAID"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <input
              type="text"
              value={invNotes}
              onChange={(e) => setInvNotes(e.target.value)}
              placeholder="Invoice notes or warranty terms"
              className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
            />

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#009DFF] text-sm font-bold text-[#07142B]"
            >
              Generate Invoice
            </button>
          </form>

          <div className="lg:col-span-7 glass-card-strong rounded-3xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">
              Issued Invoices
            </h2>
            <div className="space-y-3">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="rounded-2xl border border-[#64D9FF]/20 bg-[#07142B]/65 p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-display text-sm font-bold text-white">
                      {inv.invoiceNumber}{" "}
                      {inv.isDemo && (
                        <span className="text-[10px] text-amber-300">(DEMO)</span>
                      )}
                    </p>
                    <p className="text-xs text-[#C6D2E2]">
                      {inv.request.referenceCode} • {inv.request.customerName} •
                      PKR {inv.totalPkr.toLocaleString("en-PK")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={inv.paymentStatus}
                      onChange={(e) =>
                        void updateInvoiceStatus(inv.id, e.target.value)
                      }
                      className="rounded-lg border border-[#64D9FF]/25 bg-[#102D63] px-2.5 py-1.5 text-xs text-white"
                    >
                      {["DRAFT", "SENT", "PARTIAL", "PAID", "VOID"].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <a
                      href={`/api/invoices/${inv.id}/pdf`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#009DFF] px-3 py-1.5 text-xs font-bold text-[#07142B]"
                    >
                      <Download className="h-3.5 w-3.5" /> PDF
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 6: INVENTORY
      ============================================================ */}
      {tab === "inventory" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 glass-card-strong rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Parts &amp; Consumables Stock
            </h2>
            <div className="space-y-2.5">
              {inventory.map((item) => {
                const low = item.quantity <= item.reorderLevel;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#64D9FF]/20 bg-[#07142B]/65 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#64D9FF]">
                          {item.sku}
                        </span>
                        {low && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            <AlertTriangle className="h-3 w-3" /> Low Stock
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-white">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#C6D2E2]">
                        {item.category} • Reorder ≤ {item.reorderLevel}{" "}
                        {item.unit} • Cost PKR{" "}
                        {item.unitCostPkr.toLocaleString("en-PK")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void adjustInventory(item.id, -1)}
                        className="h-9 w-9 rounded-lg border border-[#64D9FF]/30 bg-[#102D63] text-white font-bold"
                      >
                        -
                      </button>
                      <span className="min-w-[64px] text-center font-display text-base font-bold text-white">
                        {item.quantity} {item.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => void adjustInventory(item.id, 1)}
                        className="h-9 w-9 rounded-lg border border-[#64D9FF]/30 bg-[#102D63] text-white font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {user.role !== "TECHNICIAN" && (
            <form
              onSubmit={addInventoryItem}
              className="lg:col-span-4 glass-card rounded-3xl p-6 space-y-3 h-fit"
            >
              <h3 className="font-display text-base font-bold text-white">
                Add Stock SKU
              </h3>
              <input
                type="text"
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                placeholder="SKU (e.g. PART-THERM-01)"
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
                required
              />
              <input
                type="text"
                value={newPartName}
                onChange={(e) => setNewPartName(e.target.value)}
                placeholder="Part name"
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
                required
              />
              <input
                type="text"
                value={newPartCat}
                onChange={(e) => setNewPartCat(e.target.value)}
                placeholder="Category"
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={newPartQty}
                  onChange={(e) => setNewPartQty(Number(e.target.value))}
                  placeholder="Qty"
                  className="rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  value={newPartCost}
                  onChange={(e) => setNewPartCost(Number(e.target.value))}
                  placeholder="Unit Cost PKR"
                  className="rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="min-h-[42px] w-full rounded-xl bg-[#009DFF] text-xs font-bold text-[#07142B]"
              >
                Add Part
              </button>
            </form>
          )}
        </div>
      )}

      {/* ============================================================
          TAB 7: REPORTS & EXPORTS
      ============================================================ */}
      {tab === "reports" && (
        <div className="glass-card-strong rounded-3xl p-6 space-y-6">
          <h2 className="font-display text-xl font-bold text-white">
            Operations Reports &amp; Persisted Exports
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 max-w-xl">
            <div>
              <label className="block text-xs text-[#C6D2E2] mb-1">
                From Date
              </label>
              <input
                type="date"
                value={reportFrom}
                onChange={(e) => setReportFrom(e.target.value)}
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#C6D2E2] mb-1">
                To Date
              </label>
              <input
                type="date"
                value={reportTo}
                onChange={(e) => setReportTo(e.target.value)}
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2.5 text-sm text-white"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {["csv", "xlsx", "pdf"].map((fmt) => (
              <a
                key={fmt}
                href={`/api/admin/reports/export?format=${fmt}&includeDemo=${includeDemo}&from=${reportFrom}&to=${reportTo}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#009DFF] px-5 text-sm font-bold text-[#07142B] uppercase hover:bg-[#64D9FF]"
              >
                <Download className="h-4 w-4" />
                Export {fmt}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 8: CONTENT SETTINGS
      ============================================================ */}
      {tab === "settings" && (
        <form
          onSubmit={saveSettings}
          className="glass-card-strong rounded-3xl p-6 space-y-5"
        >
          <h2 className="font-display text-xl font-bold text-white">
            Editable Brand, Contact &amp; Copy Settings
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { key: "heroTitle", label: "Hero Headline" },
              { key: "slogan", label: "Brand Slogan" },
              { key: "whatsappNumber", label: "WhatsApp Digits (e.g. 923170062959)" },
              { key: "whatsappDisplay", label: "WhatsApp Display Number (e.g. 03170062959)" },
              { key: "contactEmail", label: "Verified Contact Email (optional)" },
              { key: "operatingHours", label: "Operating Hours" },
              { key: "sampleAddress", label: "Displayed Address" },
              { key: "sampleAddressNotice", label: "Address Disclaimer Notice" },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-semibold text-[#C6D2E2] mb-1">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={siteSettings[field.key] || ""}
                  onChange={(e) =>
                    setSiteSettings((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            ))}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#C6D2E2] mb-1">
              Hero Subtitle
            </label>
            <textarea
              rows={2}
              value={siteSettings.heroSubtitle || ""}
              onChange={(e) =>
                setSiteSettings((prev) => ({
                  ...prev,
                  heroSubtitle: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div className="border-t border-[#64D9FF]/15 pt-4 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#64D9FF]">
              Optional: Add New FAQ Entry
            </h3>
            <input
              type="text"
              value={newFaqQ}
              onChange={(e) => setNewFaqQ(e.target.value)}
              placeholder="New FAQ question"
              className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3.5 py-2 text-xs text-white"
            />
            <textarea
              rows={2}
              value={newFaqA}
              onChange={(e) => setNewFaqA(e.target.value)}
              placeholder="New FAQ answer"
              className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3.5 py-2 text-xs text-white"
            />
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-6 text-sm font-bold text-[#07142B]"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Content Settings
          </button>
        </form>
      )}

      {/* ============================================================
          TAB 9: STAFF & AUDIT LOG
      ============================================================ */}
      {tab === "staff" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 glass-card-strong rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Staff Accounts
            </h2>
            <div className="space-y-2">
              {staffUsers.map((u) => (
                <div
                  key={u.id}
                  className="rounded-xl border border-[#64D9FF]/20 bg-[#07142B]/65 p-3 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">{u.name}</p>
                    <p className="text-[#C6D2E2]">
                      {u.email} • {u.role}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-bold ${
                      u.isActive
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {u.isActive ? "Active" : "Disabled"}
                  </span>
                </div>
              ))}
            </div>

            {user.role === "OWNER" && (
              <form
                onSubmit={createStaffUser}
                className="border-t border-[#64D9FF]/15 pt-4 space-y-2.5"
              >
                <h3 className="text-xs font-bold text-[#64D9FF]">
                  Add Staff Member (Owner Only)
                </h3>
                <input
                  type="text"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
                  required
                />
                <input
                  type="email"
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="password"
                    value={newStaffPass}
                    onChange={(e) => setNewStaffPass(e.target.value)}
                    placeholder="Password (8+ chars)"
                    className="rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
                    required
                  />
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className="rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-3 py-2 text-xs text-white"
                  >
                    <option value="TECHNICIAN">TECHNICIAN</option>
                    <option value="MANAGER">MANAGER</option>
                    <option value="OWNER">OWNER</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="min-h-[40px] w-full rounded-xl bg-[#009DFF] text-xs font-bold text-[#07142B]"
                >
                  Create Staff Account
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-6 glass-card-strong rounded-3xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">
              Recent Audit Log
            </h2>
            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-[#64D9FF]/15 bg-[#07142B]/65 p-3 text-xs"
                >
                  <div className="flex justify-between text-[#64D9FF] font-semibold">
                    <span>{log.action}</span>
                    <span className="text-[#C6D2E2]/65">
                      {new Date(log.createdAt).toLocaleString("en-PK")}
                    </span>
                  </div>
                  <p className="text-[#C6D2E2] mt-0.5">
                    {log.actorEmail} → {log.entityType} ({log.entityId})
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
