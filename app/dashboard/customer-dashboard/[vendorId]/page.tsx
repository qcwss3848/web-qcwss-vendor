"use client";

import { useParams, useRouter } from "next/navigation";
import React from "react";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiCheckCircle,
  FiDownload,
  FiExternalLink,
  FiHelpCircle,
  FiMinus,
  FiPlus,
  FiUser,
  FiUsers,
} from "react-icons/fi";

const INVITED_VENDORS_STORAGE_KEY = "qcss_invited_vendors";
const LOADING_VENDOR_SNAPSHOT = "__loading_vendor_snapshot__";

type StoredVendor = {
  id: string;
  vendorName: string;
  contactName: string;
  contactEmail: string;
  relationshipType: string;
  severity: string;
  dataAccess: string;
  dependencies: string;
  personalNote: string;
  invitedAt: string;
  status?: "active" | "not_onboarded";
};

const ACTIVE_VENDOR_SEED: StoredVendor = {
  id: "active-vendor-adelana-security",
  vendorName: "Adelana Security",
  contactName: "Ayomide Ogunlade",
  contactEmail: "adelanaoffcial@gmail.com",
  relationshipType: "Security",
  severity: "Medium",
  dataAccess: "Limited",
  dependencies: "Medium",
  personalNote: "",
  invitedAt: "2026-07-22T00:00:00.000Z",
  status: "active",
};

function normalizeVendors(vendors: StoredVendor[]) {
  const normalized = vendors.map((vendor) => ({
    ...vendor,
    status: vendor.status ?? "not_onboarded",
  }));

  if (!normalized.some((vendor) => vendor.status === "active")) {
    return [ACTIVE_VENDOR_SEED, ...normalized];
  }

  return normalized;
}

function parseInvitedVendors(snapshot: string) {
  if (snapshot === LOADING_VENDOR_SNAPSHOT) {
    return null;
  }

  try {
    const vendors = JSON.parse(snapshot) as StoredVendor[];

    return Array.isArray(vendors) ? normalizeVendors(vendors) : [ACTIVE_VENDOR_SEED];
  } catch {
    return [ACTIVE_VENDOR_SEED];
  }
}

function subscribeToInvitedVendors(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("qcss-vendors-updated", onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("qcss-vendors-updated", onStoreChange);
  };
}

function getInvitedVendorsSnapshot() {
  if (typeof window === "undefined") {
    return LOADING_VENDOR_SNAPSHOT;
  }

  return window.localStorage.getItem(INVITED_VENDORS_STORAGE_KEY) ?? "[]";
}

function severityBadgeClass(severity: string) {
  const normalized = severity.toLowerCase();

  if (normalized === "critical") {
    return "bg-[#f93d51] text-white";
  }

  if (normalized === "high") {
    return "bg-[#ff8a00] text-white";
  }

  if (normalized === "medium") {
    return "bg-[#ffc233] text-[#101828]";
  }

  return "bg-[#d8fbe8] text-[#047857]";
}

function StatusBadge({ status = "not_onboarded" }: { status?: StoredVendor["status"] }) {
  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#e5e7eb] bg-white px-2 py-1 text-[12px] text-[#667085]">
        <FiCheckCircle size={12} className="text-[#1fc16b]" />
        Active
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#e5e7eb] bg-white px-2 py-1 text-[12px] text-[#667085]">
      <FiAlertTriangle size={12} className="text-[#ff8a00]" />
      Not Onboarded
    </span>
  );
}

function MetricPanel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[12px] border border-[#e5e7eb] bg-white">
      <div className="flex h-9 items-center justify-between bg-[#fafafa] px-3">
        <p className="text-[14px] font-medium text-[#344054]">{title}</p>
        {action ?? <FiHelpCircle size={15} className="text-[#98a2b3]" />}
      </div>
      {children}
    </section>
  );
}

function RiskGauge({ value = 0 }: { value?: number }) {
  return (
    <div className="flex h-[162px] items-center justify-center">
      <div className="relative h-[104px] w-[208px] overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[208px] rounded-full border-[25px] border-[#f2f5f9]" />
        <div className="absolute inset-x-0 top-[52px] text-center">
          <p className="text-[32px] font-medium leading-none text-[#98a2b3]">{value}</p>
          <p className="mt-2 text-[11px] uppercase tracking-normal text-[#c0c7d2]">Out Of 100</p>
        </div>
      </div>
    </div>
  );
}

function OpenFindingsPanel() {
  const rows = [
    ["Critical", "#f93d51"],
    ["High", "#f79009"],
    ["Medium", "#f4c000"],
    ["Low", "#0071bc"],
  ];

  return (
    <div className="px-4 py-3">
      <div className="space-y-3">
        {rows.map(([label, color]) => (
          <div key={label} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 text-[13px]">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[#667085]">{label}</span>
                <span className="font-semibold text-[#344054]">0</span>
              </div>
              <div className="mt-1 h-1 rounded-full bg-[#d8dde6]" />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-[#e5e7eb] pt-4 text-[13px]">
        <span className="text-[#667085]">Total Findings:</span>
        <span className="font-semibold text-[#344054]">0</span>
      </div>
    </div>
  );
}

function ExposureTrendsPanel() {
  const yTicks = [
    { label: "100", y: 28 },
    { label: "50", y: 61 },
    { label: "25", y: 94 },
    { label: "15", y: 127 },
    { label: "10", y: 160 },
    { label: "5", y: 193 },
    { label: "0", y: 226 },
  ];
  const days = [
    { label: "Mon", x: 78 },
    { label: "Tue", x: 136 },
    { label: "Wed", x: 194 },
    { label: "Thurs", x: 252 },
    { label: "Fri", x: 310 },
    { label: "Sat", x: 368 },
    { label: "Sun", x: 426 },
  ];
  const linePath =
    "M64 236 C68 236 70 236 72 236 C82 185 94 124 104 74 C106 68 110 66 116 66 L136 66 C142 66 146 68 148 74 L168 152 C170 158 174 160 180 160 L194 160 C200 160 204 162 206 168 L222 216 C224 222 228 224 234 224 L246 224 C252 224 256 222 258 216 L278 168 C280 162 284 160 290 160 L320 160 C326 160 330 158 332 152 L352 74 C354 68 358 66 364 66 L386 66 C392 66 396 68 398 74 L420 152 C422 158 426 160 432 160 L446 160 C452 160 456 158 460 152 L496 74 C500 68 504 66 510 66 L528 66";

  return (
    <div className="px-4 pb-5 pt-4">
      <svg viewBox="0 0 552 276" className="h-[276px] w-full" aria-label="Exposure trends chart">
        <defs>
          <linearGradient id="exposureAreaGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#0071bc" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0071bc" stopOpacity="0" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => (
          <line
            key={tick.label}
            x1="62"
            x2="532"
            y1={tick.y}
            y2={tick.y}
            stroke="#e8edf4"
            strokeDasharray="6 11"
          />
        ))}

        <path d={`${linePath} L528 236 L64 236 Z`} fill="url(#exposureAreaGradient)" />
        <path
          d={linePath}
          fill="none"
          stroke="#0071bc"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
        />

        {yTicks.map((tick) => (
          <text key={tick.label} x="18" y={tick.y + 7} fill="#c0c7d2" fontSize="22">
            {tick.label}
          </text>
        ))}
        {days.map((day) => (
          <text key={day.label} x={day.x} y="260" fill="#c0c7d2" fontSize="21" textAnchor="middle">
            {day.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

function SummaryPanels() {
  return (
    <div className="mt-10 grid grid-cols-1 gap-5 xl:grid-cols-[280px_1fr_420px]">
      <MetricPanel title="Vendor Risk Score">
        <RiskGauge />
      </MetricPanel>

      <MetricPanel title="Open Findings">
        <OpenFindingsPanel />
      </MetricPanel>

      <MetricPanel
        title="Exposure Trends"
        action={
          <span className="rounded-[6px] border border-[#e5e7eb] bg-white px-2 py-1 text-[12px] text-[#344054]">
            Last 7 Days
          </span>
        }
      >
        <ExposureTrendsPanel />
      </MetricPanel>
    </div>
  );
}

function Tabs({ activeTab, onChange }: { activeTab: "overview" | "entitlements"; onChange: (tab: "overview" | "entitlements") => void }) {
  return (
    <div className="mt-10 grid h-9 max-w-[320px] grid-cols-2 rounded-[6px] border border-[#e5e7eb] bg-[#f7f7f8] p-1">
      <button
        type="button"
        onClick={() => onChange("overview")}
        className={`rounded-[5px] text-[14px] transition ${
          activeTab === "overview" ? "bg-white text-[#101828] shadow-sm" : "text-[#98a2b3]"
        }`}
      >
        Overview
      </button>
      <button
        type="button"
        onClick={() => onChange("entitlements")}
        className={`rounded-[5px] text-[14px] transition ${
          activeTab === "entitlements" ? "bg-white text-[#101828] shadow-sm" : "text-[#98a2b3]"
        }`}
      >
        Entitlements
      </button>
    </div>
  );
}

function VendorInfo({ vendor }: { vendor: StoredVendor }) {
  const rows = [
    ["Vendor Name", vendor.vendorName],
    ["Contact Name", vendor.contactName],
    ["Contact Email", vendor.contactEmail],
    ["Relationship Type", vendor.relationshipType],
    ["Data Access", vendor.dataAccess],
    ["Operational Dependencies", vendor.dependencies],
  ];

  return (
    <section className="overflow-hidden rounded-[12px] border border-[#e5e7eb] bg-white">
      <div className="flex h-9 items-center justify-between bg-[#fafafa] px-3">
        <div className="flex items-center gap-2 text-[14px] font-semibold text-[#344054]">
          <FiUser size={15} />
          Vendor Info
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={vendor.status} />
          <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${severityBadgeClass(vendor.severity)}`}>
            {vendor.severity}
          </span>
        </div>
      </div>
      <div className="px-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex min-h-[52px] items-center justify-between gap-6 border-t border-[#e5e7eb] text-[14px]">
            <span className="text-[#667085]">{label}</span>
            <span className="text-right font-semibold text-[#101828]">{value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function RemediationStatus() {
  return (
    <section className="overflow-hidden rounded-[12px] border border-[#e5e7eb] bg-white">
      <div className="flex h-9 items-center gap-2 bg-[#fafafa] px-3 text-[14px] font-semibold text-[#344054]">
        <FiUser size={15} />
        Remediation Status
      </div>
      <div className="flex h-[186px] items-center justify-center border-t border-[#e5e7eb]">
        <div className="relative h-[104px] w-[208px] overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[208px] rounded-full border-[25px] border-[#f2f5f9]" />
          <div className="absolute inset-x-0 top-[50px] text-center">
            <p className="text-[34px] font-bold leading-none text-[#101828]">0%</p>
            <p className="mt-2 text-[11px] uppercase tracking-normal text-[#c0c7d2]">Remediation Rate</p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 border-t border-[#e5e7eb] px-3 py-4 text-center text-[12px] text-[#667085]">
        {["Registered Assets", "Open Findings", "Resolved Findings"].map((label) => (
          <div key={label} className="border-r border-[#d8dde6] last:border-r-0">
            <p>{label}</p>
            <p className="mt-2 text-[15px] font-medium text-[#101828]">0</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function OverviewTab({ vendor }: { vendor: StoredVendor }) {
  return (
    <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[554px_1fr]">
      <VendorInfo vendor={vendor} />
      <RemediationStatus />
    </div>
  );
}

function EntitlementsTab({ vendor }: { vendor: StoredVendor }) {
  const [selectedProduct, setSelectedProduct] = React.useState("ShieldWise™");
  const [allocation, setAllocation] = React.useState(0);
  const [showOnboardingToast, setShowOnboardingToast] = React.useState(false);
  const products = ["ShieldWise™", "Deepdive™", "HostSight™", "PortSweep™", "APIWatch™", "AssureProbe™"];
  const tickCount = 58;
  const isActive = vendor.status === "active";

  function updateAllocation(nextValue: number) {
    if (!isActive) {
      showInactiveToast();
      return;
    }

    setAllocation(Math.max(0, Math.min(100, nextValue)));
  }

  function showInactiveToast() {
    setShowOnboardingToast(true);
    window.setTimeout(() => setShowOnboardingToast(false), 4000);
  }

  return (
    <div className="mt-8 grid max-w-[780px] grid-cols-1 gap-6 md:grid-cols-[190px_1fr]">
      {showOnboardingToast ? (
        <div className="fixed left-1/2 top-[88px] z-50 flex -translate-x-1/2 items-center gap-3 rounded-[8px] bg-[#ff4055] px-4 py-3 text-[13px] font-semibold text-white shadow-lg">
          <FiAlertTriangle size={15} className="shrink-0" />
          <span>This Vendor has not completed their onboarding yet.</span>
          <button
            type="button"
            onClick={() => setShowOnboardingToast(false)}
            className="text-white/90 transition hover:text-white"
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      ) : null}

      <nav className="space-y-4 text-[13px]">
        {products.map((product) => (
          <button
            type="button"
            key={product}
            onClick={() => setSelectedProduct(product)}
            className={`block w-full border-l-2 py-1 pl-3 text-left transition ${
              selectedProduct === product
                ? "border-[#101828] font-semibold text-[#101828]"
                : "border-transparent text-[#667085] hover:text-[#101828]"
            }`}
          >
            {product}
          </button>
        ))}
      </nav>

      <section className="overflow-hidden rounded-[12px] border border-[#e5e7eb] bg-white">
        <div className="flex items-start justify-between gap-4 bg-[#fafafa] px-4 py-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-bold text-[#101828]">{vendor.vendorName}</h2>
              <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${severityBadgeClass(vendor.severity)}`}>
                {vendor.severity}
              </span>
              <StatusBadge status={vendor.status} />
            </div>
            <p className="mt-1 text-[12px] text-[#667085]">
              {vendor.relationshipType} · {vendor.contactName}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={isActive ? undefined : showInactiveToast}
              className={`rounded-full border px-4 py-1 text-[12px] font-semibold ${
                isActive
                  ? "border-[#cbd5e1] bg-white text-[#344054]"
                  : "border-[#cbd5e1] bg-[#f8fafc] text-[#98a2b3]"
              }`}
            >
              {isActive ? "Enabled" : "Disabled"}
            </button>
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#cbd5e1] text-[#344054] transition hover:border-[#0071bc] hover:text-[#0071bc]"
              aria-label="Open entitlement"
            >
              <FiExternalLink size={15} />
            </button>
          </div>
        </div>

        <div className="px-6 py-7">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-end gap-2">
              <span className="text-[48px] font-semibold leading-none text-[#101828]">{allocation}</span>
              <span className="pb-2 text-[13px] text-[#667085]">
                Seats Out Of <strong>75</strong> Allocated
              </span>
            </div>

            <div className="flex items-center gap-3">
              {allocation > 0 ? (
                <button
                  type="button"
                  onClick={() => updateAllocation(allocation - 1)}
                  disabled={!isActive}
                  className="flex h-9 w-16 items-center justify-center rounded-[8px] bg-[#eef2f6] text-[#98a2b3] transition hover:text-[#0071bc] disabled:cursor-not-allowed disabled:hover:text-[#98a2b3]"
                  aria-label="Decrease allocation"
                >
                  <FiMinus size={21} />
                </button>
              ) : null}
              <div className="flex h-9 w-16 items-center justify-center rounded-[8px] bg-[#eef2f6] text-[14px] font-semibold text-[#98a2b3]">
                {allocation}
              </div>
              <button
                type="button"
                onClick={() => updateAllocation(allocation + 1)}
                disabled={!isActive}
                className="flex h-9 w-16 items-center justify-center rounded-[8px] bg-[#eef2f6] text-[#98a2b3] transition hover:text-[#0071bc] disabled:cursor-not-allowed disabled:hover:text-[#98a2b3]"
                aria-label="Increase allocation"
              >
                <FiPlus size={24} />
              </button>
            </div>
          </div>

          <div className="mt-7">
            <div className="relative h-24">
              <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-between">
                {Array.from({ length: tickCount }).map((_, index) => {
                  const tickValue = (index / (tickCount - 1)) * 100;
                  const distance = Math.abs(tickValue - allocation);
                  const lift = Math.max(0, 1 - distance / 28);
                  const height = 34 + lift * 34;

                  return (
                    <span
                      key={index}
                      className={`w-[3px] rounded-full transition-[height,background-color] duration-150 ${
                        tickValue <= allocation ? "bg-[#aeb8c6]" : "bg-[#c8d0dc]"
                      }`}
                      style={{ height }}
                    />
                  );
                })}
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={allocation}
                onChange={(event) => updateAllocation(Number(event.target.value))}
                disabled={!isActive}
                aria-label="Entitlement allocation"
                className="absolute inset-x-0 top-1/2 z-20 h-24 -translate-y-1/2 cursor-pointer opacity-0 disabled:cursor-not-allowed"
              />
              <span
                className="pointer-events-none absolute top-1/2 z-10 flex h-[88px] w-[22px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#eef2f6] shadow-[0_0_0_1px_rgba(238,242,246,0.8)]"
                style={{ left: `${allocation}%` }}
              >
                <span className="h-5 w-[4px] rounded-full bg-[#cbd5e1]" />
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-8">
      <div className="h-5 w-64 animate-pulse rounded-full bg-[#eef2f6]" />
      <div className="h-8 w-80 animate-pulse rounded-full bg-[#eef2f6]" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-[200px] animate-pulse rounded-[12px] border border-[#e5e7eb] bg-white" />
        ))}
      </div>
      <div className="h-[300px] animate-pulse rounded-[12px] border border-[#e5e7eb] bg-white" />
    </div>
  );
}

export default function VendorDetailsPage() {
  const router = useRouter();
  const params = useParams<{ vendorId: string }>();
  const [activeTab, setActiveTab] = React.useState<"overview" | "entitlements">("overview");
  const vendorsSnapshot = React.useSyncExternalStore(
    subscribeToInvitedVendors,
    getInvitedVendorsSnapshot,
    () => LOADING_VENDOR_SNAPSHOT,
  );
  const vendors = React.useMemo(() => parseInvitedVendors(vendorsSnapshot), [vendorsSnapshot]);
  const vendor = React.useMemo(() => {
    if (vendors === null) {
      return undefined;
    }

    return vendors.find((item) => item.id === params.vendorId) ?? null;
  }, [params.vendorId, vendors]);

  if (vendor === undefined) {
    return <DetailSkeleton />;
  }

  if (vendor === null) {
    return (
      <div className="max-w-[520px]">
        <button
          type="button"
          onClick={() => router.push("/dashboard/customer-dashboard")}
          className="inline-flex items-center gap-2 text-[14px] font-medium text-[#667085] transition hover:text-[#0071bc]"
        >
          <FiArrowLeft size={18} />
          Customer Dashboard
        </button>
        <h1 className="mt-8 text-[24px] font-bold text-[#101828]">Vendor not found</h1>
        <p className="mt-2 text-[15px] text-[#667085]">This vendor is no longer available in local storage.</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[20px] font-bold leading-tight text-[#101828]">{vendor.vendorName}</h1>
          <p className="mt-2 text-[15px] text-[#475467]">
            View and monitor all vendors within your assurance program.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <button
            type="button"
            className="flex h-10 items-center gap-2 rounded-full border border-[#cbd5e1] bg-white px-4 text-[14px] font-semibold text-[#344054] transition hover:border-[#0071bc] hover:text-[#0071bc]"
          >
            <FiDownload size={17} />
            Export
          </button>
          {activeTab === "overview" ? (
            <button
              type="button"
              onClick={() => setActiveTab("entitlements")}
              className="flex h-10 items-center gap-2 rounded-full bg-[#0071bc] px-5 text-[14px] font-semibold text-white transition hover:bg-[#005f9e]"
            >
              <FiUsers size={17} />
              Manage Entitlements
            </button>
          ) : null}
        </div>
      </div>

      <SummaryPanels />
      <Tabs activeTab={activeTab} onChange={setActiveTab} />
      {activeTab === "overview" ? <OverviewTab vendor={vendor} /> : <EntitlementsTab vendor={vendor} />}
    </>
  );
}
