"use client";

import { useRouter } from "next/navigation";
import React from "react";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiDownload,
  FiExternalLink,
  FiHelpCircle,
  FiPlus,
  FiUserPlus,
} from "react-icons/fi";

const INVITED_VENDORS_STORAGE_KEY = "qcss_invited_vendors";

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
  try {
    const vendors = JSON.parse(snapshot) as StoredVendor[];

    return Array.isArray(vendors) ? normalizeVendors(vendors) : [ACTIVE_VENDOR_SEED];
  } catch {
    return [ACTIVE_VENDOR_SEED];
  }
}

function statusBadge(vendor: StoredVendor) {
  if (vendor.status === "active") {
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

function MetricCard({
  label,
  value,
  mutedValue,
  children,
}: {
  label: string;
  value: string;
  mutedValue?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[12px] border border-[#e5e7eb] bg-white">
      <div className="flex h-9 items-center justify-between bg-[#fafafa] px-3">
        <p className="text-[14px] font-medium text-[#344054]">{label}</p>
        <FiHelpCircle size={15} className="text-[#98a2b3]" />
      </div>
      <div className="flex h-[60px] items-center gap-3 px-4">
        <p className="text-[32px] font-semibold leading-none tracking-normal text-[#101828]">
          {value}
          {mutedValue ? <span className="font-normal text-[#98a2b3]">{mutedValue}</span> : null}
        </p>
        {children}
      </div>
    </section>
  );
}

function RiskScale() {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] font-semibold text-[#344054]">0</span>
      <div className="flex items-center gap-1">
        <span className="h-1 w-6 rounded-full bg-[#009e73]" />
        <span className="h-1 w-6 rounded-full bg-[#f4d000]" />
        <span className="h-1 w-6 rounded-full bg-[#ff8a00]" />
        <span className="h-1 w-6 rounded-full bg-[#e83e54]" />
      </div>
      <span className="text-[11px] font-semibold text-[#344054]">100</span>
    </div>
  );
}

function SortIcon() {
  return (
    <span className="inline-flex flex-col gap-[2px]">
      <span className="h-0 w-0 border-x-[4px] border-b-[4px] border-x-transparent border-b-[#64748b]" />
      <span className="h-0 w-0 border-x-[4px] border-t-[4px] border-x-transparent border-t-[#64748b]" />
    </span>
  );
}

function SkeletonBlock({ className }: { className: string }) {
  return <span className={`block animate-pulse rounded-full bg-[#eef2f6] ${className}`} />;
}

function MetricsSkeleton() {
  return (
    <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
      {["Total Vendors", "Avg Risk Score", "Total Open Findings", "Active Entitlements"].map((label) => (
        <section key={label} className="overflow-hidden rounded-[12px] border border-[#e5e7eb] bg-white">
          <div className="flex h-9 items-center justify-between bg-[#fafafa] px-3">
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-4 w-4" />
          </div>
          <div className="flex h-[60px] items-center justify-between gap-3 px-4">
            <SkeletonBlock className="h-8 w-16" />
            {label === "Avg Risk Score" ? <SkeletonBlock className="h-4 w-28" /> : null}
          </div>
        </section>
      ))}
    </div>
  );
}

function VendorTableSkeleton() {
  const headers = ["Vendor", "Severity", "Risk Score", "Open Findings", "Status", "Actions"];

  return (
    <section className="mt-10 overflow-hidden rounded-[12px] border border-[#e5e7eb] bg-white">
      <div className="grid h-10 grid-cols-[1.5fr_0.75fr_0.9fr_1fr_1fr_0.8fr] items-center bg-[#fafafa] px-3 text-[14px] text-[#667085]">
        {headers.map((header) => (
          <div className="flex items-center gap-2" key={header}>
            <span>{header}</span>
            {header !== "Actions" ? <SortIcon /> : null}
          </div>
        ))}
      </div>

      <div>
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="grid min-h-[68px] grid-cols-[1.5fr_0.75fr_0.9fr_1fr_1fr_0.8fr] items-center border-t border-[#eef2f6] px-3"
          >
            <div className="space-y-2">
              <SkeletonBlock className="h-4 w-40" />
              <SkeletonBlock className="h-3 w-24" />
            </div>
            <SkeletonBlock className="h-7 w-20" />
            <div className="flex items-center gap-4">
              <SkeletonBlock className="h-4 w-12" />
              <SkeletonBlock className="h-1 w-20" />
            </div>
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-8 w-32" />
            <SkeletonBlock className="h-8 w-28" />
          </div>
        ))}
      </div>
    </section>
  );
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

function VendorTable({ vendors }: { vendors: StoredVendor[] }) {
  const router = useRouter();
  const headers = ["Vendor", "Severity", "Risk Score", "Open Findings", "Status", "Actions"];

  function openVendor(vendorId: string) {
    router.push(`/dashboard/customer-dashboard/${vendorId}`);
  }

  return (
    <section className="mt-10 overflow-hidden rounded-[12px] border border-[#e5e7eb] bg-white">
      <div className="grid h-10 grid-cols-[1.5fr_0.75fr_0.9fr_1fr_1fr_0.8fr] items-center bg-[#fafafa] px-3 text-[14px] text-[#667085]">
        {headers.map((header) => (
          <div className="flex items-center gap-2" key={header}>
            <span>{header}</span>
            {header !== "Actions" ? <SortIcon /> : null}
          </div>
        ))}
      </div>

      {vendors.length > 0 ? (
        <div>
          {vendors.map((vendor) => (
            <div
              key={vendor.id}
              className="grid min-h-[68px] grid-cols-[1.5fr_0.75fr_0.9fr_1fr_1fr_0.8fr] items-center border-t border-[#eef2f6] px-3 text-[14px] text-[#101828]"
            >
              <div>
                <button
                  type="button"
                  onClick={() => openVendor(vendor.id)}
                  className="text-left font-semibold transition hover:text-[#0071bc]"
                >
                  {vendor.vendorName}
                </button>
                <p className="mt-1 text-[13px] text-[#667085]">{vendor.relationshipType}</p>
              </div>
              <div>
                <span className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${severityBadgeClass(vendor.severity)}`}>
                  {vendor.severity}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span>0/100</span>
                <span className="h-1 w-20 rounded-full bg-[#d8dde6]" />
              </div>
              <div>0 active findings</div>
              <div>{statusBadge(vendor)}</div>
              <div>
                <button
                  type="button"
                  onClick={() => openVendor(vendor.id)}
                  className="inline-flex h-8 items-center gap-2 rounded-full bg-[#f8fafc] px-4 text-[12px] font-semibold text-[#344054] transition hover:text-[#0071bc]"
                >
                  Vendor Info
                  <FiExternalLink size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex min-h-[306px] items-center justify-center px-6 py-16 text-center">
          <div>
            <h2 className="text-[20px] font-bold leading-[1.35] text-[#101828]">
              You currently do not
              <br />
              have any vendors.
            </h2>
            <button
              type="button"
              onClick={() => router.push("/dashboard/create-vendor")}
              className="mt-5 inline-flex h-12 items-center gap-3 rounded-full border border-[#cbd5e1] bg-white px-5 text-[16px] font-semibold text-[#344054] transition hover:border-[#0071bc] hover:text-[#0071bc]"
            >
              <FiPlus size={21} />
              Create a Vendor
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default function CustomerDashboardPage() {
  const router = useRouter();
  const [vendors, setVendors] = React.useState<StoredVendor[] | null>(null);

  React.useEffect(() => {
    function loadVendors() {
      const nextVendors = parseInvitedVendors(window.localStorage.getItem(INVITED_VENDORS_STORAGE_KEY) ?? "[]");

      window.localStorage.setItem(INVITED_VENDORS_STORAGE_KEY, JSON.stringify(nextVendors));
      setVendors(nextVendors);
    }

    loadVendors();

    window.addEventListener("storage", loadVendors);
    window.addEventListener("qcss-vendors-updated", loadVendors);

    return () => {
      window.removeEventListener("storage", loadVendors);
      window.removeEventListener("qcss-vendors-updated", loadVendors);
    };
  }, []);

  const isLoading = vendors === null;

  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[20px] font-bold leading-tight text-[#101828]">Vendor Inventory</h1>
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
          <button
            type="button"
            onClick={() => router.push("/dashboard/create-vendor")}
            className="flex h-10 items-center gap-2 rounded-full bg-[#0071bc] px-5 text-[14px] font-semibold text-white transition hover:bg-[#005f9e]"
          >
            <FiUserPlus size={17} />
            Create Vendor
          </button>
        </div>
      </div>

      {isLoading ? (
        <>
          <MetricsSkeleton />
          <VendorTableSkeleton />
        </>
      ) : (
        <>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Total Vendors" value={String(vendors.length)} />
            <MetricCard label="Avg Risk Score" value="0" mutedValue="/100">
              <div className="ml-auto">
                <span className="mb-5 ml-auto block w-fit rounded-[4px] bg-[#d8fbe8] px-2 py-1 text-[12px] text-[#009e5f]">
                  Low
                </span>
                <RiskScale />
              </div>
            </MetricCard>
            <MetricCard label="Total Open Findings" value="0" />
            <MetricCard label="Active Entitlements" value="0" mutedValue="/5" />
          </div>

          <VendorTable vendors={vendors} />
        </>
      )}
    </>
  );
}
