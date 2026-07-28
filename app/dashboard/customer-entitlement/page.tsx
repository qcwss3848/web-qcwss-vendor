"use client";

import { useRouter } from "next/navigation";
import React from "react";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiChevronDown,
  FiCheck,
  FiDownload,
  FiExternalLink,
  FiMinus,
  FiPlus,
  FiX,
} from "react-icons/fi";

const PURCHASE_STORAGE_KEY = "qcss_purchase_entitlements";
const INVITED_VENDORS_STORAGE_KEY = "qcss_invited_vendors";

type PurchaseState = Record<string, { status: "pending"; seats: number }>;
type VendorStatus = "active" | "not_onboarded";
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
  status?: VendorStatus;
};

const productTabs = [
  { label: "ShieldWise™", icon: "/icons/shieldwise.svg", bg: "#e0f2fe", color: "#0071bc" },
  { label: "Deepdive™", icon: "/icons/deepdive.svg", bg: "#e0f2fe", color: "#0071bc" },
  { label: "HostSight™", icon: "/icons/hostsight.svg", bg: "#F8931F1A", color: "#A35A05" },
  { label: "PortSweep™", icon: "/icons/portsweep.svg", bg: "rgba(0, 27, 54, 0.1)", color: "#001B36" },
  { label: "APIWatch™", icon: "/icons/api-watch.svg", bg: "rgba(255, 204, 6, 0.1)", color: "#957600" },
  { label: "AssureProbe™", icon: "/icons/assure-probe.svg", bg: "rgba(120, 77, 239, 0.1)", color: "#7D52F4" },
];

function subscribeToStorage(key: "qcss-purchases-updated" | "qcss-vendors-updated") {
  return (onStoreChange: () => void) => {
    window.addEventListener("storage", onStoreChange);
    window.addEventListener(key, onStoreChange);

    return () => {
      window.removeEventListener("storage", onStoreChange);
      window.removeEventListener(key, onStoreChange);
    };
  };
}

function getPurchaseSnapshot() {
  if (typeof window === "undefined") {
    return "{}";
  }

  return window.localStorage.getItem(PURCHASE_STORAGE_KEY) ?? "{}";
}

function getVendorSnapshot() {
  if (typeof window === "undefined") {
    return "[]";
  }

  return window.localStorage.getItem(INVITED_VENDORS_STORAGE_KEY) ?? "[]";
}

function parsePurchases(snapshot: string): PurchaseState {
  try {
    const purchases = JSON.parse(snapshot) as PurchaseState;

    return purchases && typeof purchases === "object" ? purchases : {};
  } catch {
    return {};
  }
}

function parseVendors(snapshot: string): StoredVendor[] {
  try {
    const vendors = JSON.parse(snapshot) as StoredVendor[];

    return Array.isArray(vendors)
      ? vendors.map((vendor) => ({ ...vendor, status: vendor.status ?? "not_onboarded" }))
      : [];
  } catch {
    return [];
  }
}

function ProductIcon({
  product,
  className = "h-4 w-4",
}: {
  product: (typeof productTabs)[number];
  className?: string;
}) {
  return (
    <span
      className={className}
      style={{
        backgroundColor: product.color,
        maskImage: `url(${product.icon})`,
        maskRepeat: "no-repeat",
        maskPosition: "center",
        maskSize: "contain",
        WebkitMaskImage: `url(${product.icon})`,
        WebkitMaskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        WebkitMaskSize: "contain",
      }}
    />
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

function StatusBadge({ status }: { status?: VendorStatus }) {
  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#e5e7eb] bg-white px-2 py-1 text-[10px] text-[#344054]">
        <FiCheckCircle size={10} className="text-[#1fc16b]" />
        Active
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#e5e7eb] bg-white px-2 py-1 text-[10px] text-[#344054]">
      <FiAlertTriangle size={10} className="text-[#ff8a00]" />
      Not Onboarded
    </span>
  );
}

function AllocationRail({ value, active }: { value: number; active: boolean }) {
  const tickCount = 50;

  return (
    <div className="relative mt-7 h-12">
      <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-between">
        {Array.from({ length: tickCount }).map((_, index) => {
          const tickValue = (index / (tickCount - 1)) * 100;
          const distance = Math.abs(tickValue - value);
          const lift = Math.max(0, 1 - distance / 24);
          const height = 28 + lift * 22;

          return (
            <span
              key={index}
              className="w-[2px] rounded-full transition-[height,background-color] duration-150"
              style={{
                height,
                backgroundColor: active && tickValue <= value ? "#0071BC" : "#cbd5e1",
              }}
            />
          );
        })}
      </div>
      <span
        className={`pointer-events-none absolute top-1/2 z-10 flex h-[50px] w-[8px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${
          active ? "bg-[#0071BC]" : "bg-[#eef2f6]"
        }`}
        style={{ left: `${value}%` }}
      />
    </div>
  );
}

function DeactivationModal({
  stage,
  progress,
  onCancel,
  onProceed,
  onStop,
}: {
  stage: "confirm" | "progress";
  progress: number;
  onCancel: () => void;
  onProceed: () => void;
  onStop: () => void;
}) {
  const isProgress = stage === "progress";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#344054]/35 px-5 backdrop-blur-[6px]">
      <section className="w-full max-w-[652px] overflow-hidden rounded-[16px] bg-white shadow-[0_24px_60px_rgba(16,24,40,0.18)]">
        <div className="flex h-14 items-center justify-between border-b border-[#eef2f6] px-5">
          <h2 className="text-[18px] font-bold text-[#101828]">You&apos;re about to deactivate a vendor!</h2>
          <button
            type="button"
            onClick={isProgress ? onStop : onCancel}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#344054] transition hover:bg-[#f2f4f7]"
            aria-label="Close deactivation modal"
          >
            <FiX size={22} />
          </button>
        </div>

        <div className="flex min-h-[300px] flex-col items-center justify-center px-8 py-12 text-center">
          <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#f93d51] text-white">
            <FiAlertTriangle size={26} fill="currentColor" />
          </span>
          <h3 className="text-[18px] font-bold text-[#101828]">
            {isProgress ? "Deactivating Vendor..." : "Deactivate Vendor?"}
          </h3>

          {isProgress ? (
            <>
              <div className="mt-8 flex w-full max-w-[280px] items-center gap-2">
                <span className="w-8 text-right text-[12px] font-semibold text-[#101828]">{progress}%</span>
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#e4e7ec]">
                  <div
                    className="h-full rounded-full bg-[#0071BC] transition-[width] duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={onStop}
                className="mt-9 h-10 rounded-full border border-[#e5e7eb] bg-white px-6 text-[13px] font-bold text-[#344054] transition hover:border-[#0071bc] hover:text-[#0071bc]"
              >
                Stop Deactivation
              </button>
            </>
          ) : (
            <>
              <p className="mt-3 max-w-[360px] text-[12px] leading-5 text-[#667085]">
                Deactivating this vendor will prevent you from adding more seats to them. Click &quot;Proceed&quot; to
                confirm, or &quot;Cancel&quot; to return without making changes.
              </p>
              <div className="mt-7 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onCancel}
                  className="h-9 rounded-full border border-[#e5e7eb] bg-white px-5 text-[12px] font-bold text-[#344054] transition hover:border-[#0071bc] hover:text-[#0071bc]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onProceed}
                  className="h-9 rounded-full bg-[#0071BC] px-5 text-[12px] font-bold text-white transition hover:bg-[#005f9f]"
                >
                  Proceed
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function VendorAllocationCard({
  vendor,
  seats,
  allocatedSeats,
  isDeactivated,
  onCommit,
  onRequestDeactivate,
}: {
  vendor: StoredVendor;
  seats: number;
  allocatedSeats: number;
  isDeactivated: boolean;
  onCommit: (seats: number) => void;
  onRequestDeactivate: () => void;
}) {
  const isActive = vendor.status === "active" && !isDeactivated;
  const [draftSeats, setDraftSeats] = React.useState(allocatedSeats);
  const [isEditing, setIsEditing] = React.useState(false);

  function changeAllocation(nextValue: number) {
    if (!isActive) {
      return;
    }

    setIsEditing(true);
    setDraftSeats(Math.max(0, Math.min(seats, nextValue)));
  }

  function confirmAllocation() {
    onCommit(draftSeats);
    setIsEditing(false);
  }

  const displayRailValue = isEditing ? draftSeats : allocatedSeats;
  const canDeactivate = isActive && allocatedSeats > 0;

  return (
    <section className="w-full overflow-hidden rounded-[14px] border border-[#eef2f6] bg-white">
      <div className="flex items-start justify-between gap-3 bg-[#f1f5f9] px-4 py-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[12px] font-bold text-[#101828]">{vendor.vendorName}</h3>
            <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${severityBadgeClass(vendor.severity)}`}>
              {vendor.severity}
            </span>
            <StatusBadge status={vendor.status} />
          </div>
          <p className="mt-1 text-[11px] text-[#667085]">
            {vendor.relationshipType} · {vendor.contactName}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={!canDeactivate}
            onClick={onRequestDeactivate}
            className={`rounded-full border px-4 py-1 text-[10px] font-semibold ${
              isActive
                ? "border-[#0071BC] bg-[#0071BC] text-white"
                : "border-[#cbd5e1] bg-[#f8fafc] text-[#98a2b3]"
            } ${canDeactivate ? "transition hover:bg-[#005f9f]" : "cursor-default"}`}
          >
            {isActive ? "Enabled" : "Disabled"}
          </button>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#cbd5e1] bg-white text-[#344054] transition hover:border-[#0071bc] hover:text-[#0071bc]"
            aria-label="Open vendor"
          >
            <FiExternalLink size={15} />
          </button>
        </div>
      </div>

      <div className={`px-6 py-5 ${isDeactivated ? "opacity-30" : ""}`}>
        <div className="flex items-center justify-between gap-5">
          <div className="flex items-end gap-2">
            <span className="text-[48px] font-semibold leading-none text-[#101828]">{allocatedSeats}</span>
            <span className="pb-2 text-[13px] text-[#667085]">
              Seats Out Of <strong>{seats}</strong> Allocated
            </span>
          </div>

          <div className="flex items-center gap-3">
            {isEditing && isActive ? (
              <button
                type="button"
                onClick={() => changeAllocation(draftSeats - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#cbd5e1] bg-white text-[#667085] transition hover:border-[#0071bc] hover:text-[#0071bc]"
                aria-label="Decrease allocation"
              >
                <FiMinus size={20} />
              </button>
            ) : null}
            {isEditing && isActive ? (
              <input
                type="number"
                min={0}
                max={seats}
                value={draftSeats}
                onChange={(event) => changeAllocation(Number(event.target.value) || 0)}
                className="h-9 w-16 rounded-[8px] border border-[#101828] bg-white text-center text-[14px] font-semibold text-[#101828] outline-none"
                aria-label="Allocation seats"
              />
            ) : (
              <div className="flex h-9 w-16 items-center justify-center rounded-[8px] bg-[#f8fafc] text-[14px] font-semibold text-[#667085]">
                {allocatedSeats}
              </div>
            )}
            <button
              type="button"
              disabled={!isActive}
              onClick={() => changeAllocation((isEditing ? draftSeats : allocatedSeats) + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#cbd5e1] bg-white text-[#667085] transition hover:border-[#0071bc] hover:text-[#0071bc] disabled:cursor-not-allowed disabled:bg-[#eef2f6] disabled:text-[#98a2b3] disabled:hover:border-[#cbd5e1]"
              aria-label="Increase allocation"
            >
              <FiPlus size={22} />
            </button>
            {isEditing && isActive ? (
              <button
                type="button"
                onClick={confirmAllocation}
                className="flex h-9 min-w-14 items-center justify-center rounded-full bg-[#25bf6b] px-5 text-white transition hover:bg-[#1da75c]"
                aria-label="Confirm allocation"
              >
                <FiCheck size={21} strokeWidth={3} />
              </button>
            ) : null}
          </div>
        </div>
        <AllocationRail value={displayRailValue} active={isActive} />
      </div>
    </section>
  );
}

export default function CustomerEntitlementPage() {
  const router = useRouter();
  const [activeProduct, setActiveProduct] = React.useState(productTabs[0]);
  const purchaseSnapshot = React.useSyncExternalStore(
    subscribeToStorage("qcss-purchases-updated"),
    getPurchaseSnapshot,
    () => "{}",
  );
  const vendorSnapshot = React.useSyncExternalStore(
    subscribeToStorage("qcss-vendors-updated"),
    getVendorSnapshot,
    () => "[]",
  );
  const purchases = React.useMemo(() => parsePurchases(purchaseSnapshot), [purchaseSnapshot]);
  const vendors = React.useMemo(() => parseVendors(vendorSnapshot), [vendorSnapshot]);
  const [allocations, setAllocations] = React.useState<Record<string, number>>({});
  const [deactivatedVendors, setDeactivatedVendors] = React.useState<Record<string, boolean>>({});
  const [deactivationTarget, setDeactivationTarget] = React.useState<{ key: string; name: string } | null>(null);
  const [deactivationStage, setDeactivationStage] = React.useState<"confirm" | "progress">("confirm");
  const [deactivationProgress, setDeactivationProgress] = React.useState(0);
  const [showDeactivatedToast, setShowDeactivatedToast] = React.useState(false);
  const activePurchase = purchases[activeProduct.label];
  const purchasedSeats = activePurchase?.seats ?? 0;
  const totalAllocatedSeats = vendors.reduce(
    (total, vendor) => total + (allocations[`${activeProduct.label}:${vendor.id}`] ?? 0),
    0,
  );
  const allocatedVendorCount = vendors.filter(
    (vendor) => (allocations[`${activeProduct.label}:${vendor.id}`] ?? 0) > 0,
  ).length;
  const availableSeats = Math.max(0, purchasedSeats - totalAllocatedSeats);

  React.useEffect(() => {
    if (deactivationStage !== "progress" || !deactivationTarget) {
      return;
    }

    const progressTimer = window.setInterval(() => {
      setDeactivationProgress((currentProgress) => {
        const nextProgress = Math.min(100, currentProgress + 4);

        if (nextProgress >= 100) {
          window.clearInterval(progressTimer);
          setDeactivatedVendors((current) => ({ ...current, [deactivationTarget.key]: true }));
          setDeactivationTarget(null);
          setDeactivationStage("confirm");
          setShowDeactivatedToast(true);
          window.setTimeout(() => setShowDeactivatedToast(false), 3500);
        }

        return nextProgress;
      });
    }, 120);

    return () => window.clearInterval(progressTimer);
  }, [deactivationStage, deactivationTarget]);

  function closeDeactivationModal() {
    setDeactivationTarget(null);
    setDeactivationStage("confirm");
    setDeactivationProgress(0);
  }

  function proceedWithDeactivation() {
    setDeactivationProgress(0);
    setDeactivationStage("progress");
  }

  return (
    <>
      {showDeactivatedToast ? (
        <div className="fixed left-1/2 top-[96px] z-40 flex -translate-x-1/2 items-center gap-3 rounded-[8px] bg-[#1fc16b] px-4 py-3 text-[14px] font-bold text-white shadow-[0_18px_40px_rgba(16,24,40,0.16)]">
          <FiCheckCircle size={16} fill="currentColor" />
          Vendor has been deactivated.
          <button
            type="button"
            onClick={() => setShowDeactivatedToast(false)}
            className="ml-2 flex h-5 w-5 items-center justify-center rounded-full text-white/90 hover:bg-white/15"
            aria-label="Dismiss deactivation toast"
          >
            <FiX size={15} />
          </button>
        </div>
      ) : null}

      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[20px] font-bold leading-tight text-[#101828]">Entitlement Allocation</h1>
          <p className="mt-2 text-[15px] text-[#475467]">
            View and allocate vendor access based on available customer entitlement.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 sm:justify-end">
          <button
            type="button"
            className="flex h-10 items-center gap-2 rounded-full border border-[#e5e7eb] bg-white px-5 text-[14px] font-semibold text-[#344054] transition hover:border-[#0071bc] hover:text-[#0071bc]"
          >
            <FiDownload size={17} />
            Export
          </button>
          {activePurchase ? null : (
            <button
              type="button"
              disabled
              className="flex h-10 items-center rounded-full bg-[#eef2f6] px-5 text-[14px] font-semibold text-[#98a2b3]"
            >
              Save Changes
            </button>
          )}
        </div>
      </div>

      <div className="mt-7 inline-flex max-w-full overflow-x-auto rounded-[8px] border border-[#e5e7eb] bg-[#f7f7f8] p-1">
        {productTabs.map((product) => (
          <button
            type="button"
            key={product.label}
            onClick={() => setActiveProduct(product)}
            className={`h-8 shrink-0 rounded-[6px] px-3 text-[14px] font-medium transition ${
              activeProduct.label === product.label
                ? "bg-white text-[#101828] shadow-sm"
                : "text-[#344054] hover:bg-white/70 hover:text-[#101828]"
            }`}
          >
            {product.label}
          </button>
        ))}
      </div>

      {activePurchase ? (
        <>
          <section className="mt-8 flex min-h-[78px] items-center justify-between gap-5 rounded-[12px] border border-[#e5e7eb] bg-white px-6 py-4">
            <div className="flex items-center gap-4">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full"
                style={{ backgroundColor: activeProduct.bg }}
              >
                <ProductIcon product={activeProduct} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[15px] font-bold text-[#101828]">{activeProduct.label}</h2>
                  <span className="rounded-full bg-[#1fc16b] px-2 py-1 text-[10px] font-bold text-white">ANNUAL</span>
                </div>
                <p className="mt-1 text-[13px] text-[#344054]">
                  <strong>{totalAllocatedSeats}</strong> of {purchasedSeats} seats allocated across{" "}
                  <strong>{allocatedVendorCount}</strong> vendors.
                </p>
              </div>
            </div>
            <button type="button" className="flex items-center gap-4 text-right" aria-label="Expand entitlement">
              <span>
                <span className="block text-[15px] font-bold text-[#101828]">{availableSeats}</span>
                <span className="text-[12px] text-[#667085]">Available seats</span>
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5e7eb]">
                <FiChevronDown size={16} />
              </span>
            </button>
          </section>

          <div className="mt-12 flex items-center justify-between">
            <h2 className="text-[20px] font-bold text-[#101828]">Allocated Vendors</h2>
            <div className="flex items-center gap-8 text-[14px] text-[#667085]">
              <button type="button" className="inline-flex items-center gap-2">
                Filter By <FiChevronDown size={16} />
              </button>
              <button type="button" className="inline-flex items-center gap-2">
                Sort By <FiChevronDown size={16} />
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-2 xl:grid-cols-2">
            {vendors.length > 0 ? (
              vendors.map((vendor) => {
                const allocationKey = `${activeProduct.label}:${vendor.id}`;

                return (
                  <VendorAllocationCard
                    key={vendor.id}
                    vendor={vendor}
                    seats={purchasedSeats}
                    allocatedSeats={allocations[allocationKey] ?? 0}
                    isDeactivated={Boolean(deactivatedVendors[allocationKey])}
                    onCommit={(nextSeats) =>
                      setAllocations((current) => ({
                        ...current,
                        [allocationKey]: nextSeats,
                      }))
                    }
                    onRequestDeactivate={() => {
                      setDeactivationTarget({ key: allocationKey, name: vendor.vendorName });
                      setDeactivationStage("confirm");
                      setDeactivationProgress(0);
                    }}
                  />
                );
              })
            ) : (
              <p className="text-[14px] text-[#667085]">No vendors have been invited yet.</p>
            )}
          </div>
        </>
      ) : (
        <section className="mt-8 flex min-h-[306px] items-center justify-center rounded-[12px] border border-[#e5e7eb] bg-white px-6 py-16 text-center">
          <div>
            <h2 className="text-[18px] font-bold leading-[1.45] text-[#101828]">
              You currently do not have any
              <br />
              {activeProduct.label} entitlement.
            </h2>
            <button
              type="button"
              onClick={() => router.push(`/dashboard/purchase-entitlement?product=${encodeURIComponent(activeProduct.label)}`)}
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition brightness-100 hover:brightness-95"
              style={{ backgroundColor: activeProduct.bg, color: activeProduct.color }}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full border"
                style={{ borderColor: activeProduct.color }}
              >
                <ProductIcon product={activeProduct} className="h-3 w-3" />
              </span>
              Purchase {activeProduct.label}
            </button>
          </div>
        </section>
      )}

      {deactivationTarget ? (
        <DeactivationModal
          stage={deactivationStage}
          progress={deactivationProgress}
          onCancel={closeDeactivationModal}
          onProceed={proceedWithDeactivation}
          onStop={closeDeactivationModal}
        />
      ) : null}
    </>
  );
}
