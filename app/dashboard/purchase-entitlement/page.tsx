"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import React from "react";
import { FiDownload, FiInfo, FiMinus, FiPlus, FiX } from "react-icons/fi";

const PURCHASE_STORAGE_KEY = "qcss_purchase_entitlements";
const INVITED_VENDORS_STORAGE_KEY = "qcss_invited_vendors";

type BillingCycle = "monthly" | "annual";
type PurchaseState = Record<string, { status: "pending"; seats: number }>;
type StoredVendor = { status?: "active" | "not_onboarded" };

type Product = {
  label: string;
  description: string;
  icon: string;
  monthlyPrice: number;
  annualPrice: number;
};

const products: Product[] = [
  {
    label: "ShieldWise™",
    description: "External attack surface monitoring",
    icon: "/icons/shieldwise.svg",
    monthlyPrice: 390,
    annualPrice: 3900,
  },
  {
    label: "Deepdive™",
    description: "Reveal your external footprint and services.",
    icon: "/icons/deepdive.svg",
    monthlyPrice: 390,
    annualPrice: 3900,
  },
  {
    label: "HostSight™",
    description: "Map relationships across systems.",
    icon: "/icons/hostsight.svg",
    monthlyPrice: 390,
    annualPrice: 3900,
  },
  {
    label: "PortSweep™",
    description: "Reveal your external footprint and services.",
    icon: "/icons/portsweep.svg",
    monthlyPrice: 390,
    annualPrice: 3900,
  },
  {
    label: "APIWatch™",
    description: "Continuously monitoring API exposure.",
    icon: "/icons/api-watch.svg",
    monthlyPrice: 390,
    annualPrice: 3900,
  },
  {
    label: "AssureProbe™",
    description: "Simulate real-world attacks.",
    icon: "/icons/assure-probe.svg",
    monthlyPrice: 390,
    annualPrice: 3900,
  },
];

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function parsePurchases(snapshot: string | null): PurchaseState {
  try {
    const purchases = JSON.parse(snapshot ?? "{}") as PurchaseState;

    return purchases && typeof purchases === "object" ? purchases : {};
  } catch {
    return {};
  }
}

function parseActiveVendorSnapshot(snapshot: string | null) {
  try {
    const vendors = JSON.parse(snapshot ?? "[]") as StoredVendor[];

    return Array.isArray(vendors) && vendors.some((vendor) => vendor.status === "active");
  } catch {
    return false;
  }
}

function subscribeToPurchaseState(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("qcss-purchases-updated", onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("qcss-purchases-updated", onStoreChange);
  };
}

function subscribeToVendorState(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("qcss-vendors-updated", onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("qcss-vendors-updated", onStoreChange);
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

function SeatControl({
  value,
  disabled = false,
  onChange,
}: {
  value: number;
  disabled?: boolean;
  onChange: (nextValue: number) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e5e7eb] bg-white text-[#667085] transition hover:border-[#0071bc] hover:text-[#0071bc] disabled:cursor-not-allowed disabled:text-[#cbd5e1] disabled:hover:border-[#e5e7eb]"
        aria-label="Decrease seats"
      >
        <FiMinus size={17} />
      </button>
      <div
        className={`flex h-9 w-[62px] items-center justify-center rounded-[8px] border text-[14px] font-semibold ${
          disabled ? "border-[#eef2f6] bg-white text-[#cbd5e1]" : "border-[#cbd5e1] bg-white text-[#101828]"
        }`}
      >
        {value}
      </div>
      <button
        type="button"
        disabled={disabled || value >= 250}
        onClick={() => onChange(value + 1)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#cbd5e1] bg-white text-[#344054] transition hover:border-[#0071bc] hover:text-[#0071bc] disabled:cursor-not-allowed disabled:border-[#e5e7eb] disabled:text-[#cbd5e1]"
        aria-label="Increase seats"
      >
        <FiPlus size={20} />
      </button>
    </div>
  );
}

function ProductRow({
  product,
  seats,
  purchase,
  billingCycle,
  onSeatsChange,
  onBuy,
  onPending,
  priceOverride,
  billingLabel,
}: {
  product: Product;
  seats: number;
  purchase?: { status: "pending"; seats: number };
  billingCycle: BillingCycle;
  onSeatsChange: (seats: number) => void;
  onBuy: () => void;
  onPending: () => void;
  priceOverride?: number;
  billingLabel?: string;
}) {
  const isPending = purchase?.status === "pending";
  const displaySeats = isPending ? purchase.seats : seats;
  const price = priceOverride ?? (billingCycle === "monthly" ? product.monthlyPrice : product.annualPrice);
  const displayBillingLabel = billingLabel ?? (billingCycle === "monthly" ? "/seats/monthly" : "/seats/annually");

  return (
    <section className="grid min-h-[84px] grid-cols-1 overflow-hidden rounded-[18px] border border-[#eef2f6] bg-white lg:grid-cols-[1fr_190px_180px_132px]">
      <div className="flex items-center px-5 py-4">
        <div>
          <h2 className="text-[17px] font-bold text-[#101828]">{product.label}</h2>
          <p className="mt-1 text-[14px] text-[#475467]">{product.description}</p>
        </div>
      </div>
      <div className="flex items-center px-5 py-4 text-right lg:justify-end">
        <div>
          <p className="text-[18px] font-bold text-[#101828]">{formatMoney(price)}</p>
          <p className="text-[14px] text-[#667085]">{displayBillingLabel}</p>
        </div>
      </div>
      <div className="flex items-center px-5 py-4">
        <SeatControl value={displaySeats} disabled={isPending} onChange={onSeatsChange} />
      </div>
      <div className="flex items-center justify-center bg-[#f1f5f9] px-5 py-4">
        {isPending ? (
          <button
            type="button"
            onClick={onPending}
            className="h-10 rounded-full bg-[#cbd5e1] px-5 text-[12px] font-semibold text-[#344054] transition hover:brightness-95"
          >
            Pending
          </button>
        ) : (
          <button
            type="button"
            onClick={onBuy}
            className="h-10 rounded-full bg-[#0071BC] px-5 text-[12px] font-semibold text-white transition hover:bg-[#005f9e]"
          >
            Buy Now
          </button>
        )}
      </div>
    </section>
  );
}

function PurchaseModal({
  product,
  canAssignSeats,
  onClose,
  onAddOverage,
  onInviteVendor,
}: {
  product: Product;
  canAssignSeats: boolean;
  onClose: () => void;
  onAddOverage: () => void;
  onInviteVendor: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#0f172a]/20 px-4 pt-[150px] backdrop-blur-sm">
      <section className="w-full max-w-[400px] overflow-hidden rounded-[12px] bg-white shadow-xl">
        <div className="flex h-10 items-center justify-between bg-[#f8fafc] px-4">
          <h2 className="text-[13px] font-bold text-[#101828]">Congratulations On Your Purchase!</h2>
          <button type="button" onClick={onClose} className="text-[#344054] transition hover:text-[#101828]" aria-label="Close">
            <FiX size={18} />
          </button>
        </div>
        <div className="px-8 py-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <Image src="/logo.png" alt="QCSS" width={39} height={20} className="h-auto w-[39px]" />
            <span className="text-[#98a2b3]">×</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#cbd5e1]">
              <Image src={product.icon} alt="" width={12} height={12} className="h-3 w-3" />
            </span>
          </div>
          <h3 className="text-[13px] font-bold text-[#101828]">All Set, {product.label} Entitlement Confirmed!</h3>
          <p className="mx-auto mt-2 max-w-[300px] text-[11px] leading-[1.45] text-[#667085]">
            You have successfully purchased {product.label} Customer Entitlement. Invite and assign each vendor seat as you
            will.
          </p>
          {canAssignSeats ? (
            <p className="mx-auto mt-4 max-w-[316px] text-[10px] leading-[1.45] text-[#667085]">
              Note: When all <strong>75 included seats</strong> are assigned to vendors, each seat is billed at{" "}
              <strong>$190/seat/month.</strong>
            </p>
          ) : null}
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onInviteVendor}
              className="h-8 rounded-full border border-[#e5e7eb] bg-white px-4 text-[12px] font-semibold text-[#344054] transition hover:border-[#0071bc] hover:text-[#0071bc]"
            >
              Invite Vendor
            </button>
            {canAssignSeats ? (
              <button
                type="button"
                onClick={onAddOverage}
                className="h-8 rounded-full bg-[#0071BC] px-4 text-[12px] font-semibold text-white transition hover:bg-[#005f9e]"
              >
                Add Overage
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="h-8 rounded-full bg-[#eef2f6] px-4 text-[12px] font-semibold text-[#98a2b3]"
              >
                Assign Seats
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function PurchaseEntitlementPage() {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = React.useState<BillingCycle>("annual");
  const [seatsByProduct, setSeatsByProduct] = React.useState<Record<string, number>>(() =>
    Object.fromEntries(products.map((product) => [product.label, 75])),
  );
  const [modalProduct, setModalProduct] = React.useState<Product | null>(null);
  const [pendingToast, setPendingToast] = React.useState(false);
  const [overageProduct, setOverageProduct] = React.useState<Product | null>(null);
  const [overageSeats, setOverageSeats] = React.useState(35);
  const purchaseTimersRef = React.useRef<number[]>([]);
  const purchaseSnapshot = React.useSyncExternalStore(subscribeToPurchaseState, getPurchaseSnapshot, () => "{}");
  const vendorSnapshot = React.useSyncExternalStore(subscribeToVendorState, getVendorSnapshot, () => "[]");
  const purchases = React.useMemo(() => parsePurchases(purchaseSnapshot), [purchaseSnapshot]);
  const canAssignSeats = React.useMemo(() => parseActiveVendorSnapshot(vendorSnapshot), [vendorSnapshot]);

  function persistPurchases(nextPurchases: PurchaseState) {
    window.localStorage.setItem(PURCHASE_STORAGE_KEY, JSON.stringify(nextPurchases));
    window.dispatchEvent(new Event("qcss-purchases-updated"));
  }

  React.useEffect(() => {
    return () => {
      purchaseTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  function queuePurchaseFeedback(product: Product) {
    purchaseTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    purchaseTimersRef.current = [
      window.setTimeout(() => {
        setPendingToast(true);
      }, 900),
      window.setTimeout(() => {
        setPendingToast(false);
        setOverageProduct(product);
        setOverageSeats(35);
        setModalProduct(product);
      }, 3200),
    ];
  }

  function buyProduct(product: Product, seats: number) {
    persistPurchases({
      ...purchases,
      [product.label]: { status: "pending", seats },
    });
    queuePurchaseFeedback(product);
  }

  function showPendingToast() {
    setPendingToast(true);
    window.setTimeout(() => setPendingToast(false), 4000);
  }

  function changeSeats(product: Product, nextSeats: number) {
    setSeatsByProduct((current) => ({
      ...current,
      [product.label]: Math.max(1, Math.min(250, nextSeats)),
    }));
  }

  function addOverage(product: Product) {
    setOverageProduct(product);
    setModalProduct(null);
  }

  const hiddenPurchasedProduct = overageProduct?.label;
  const visibleProducts = products.filter((product) => product.label !== hiddenPurchasedProduct);

  return (
    <>
      {pendingToast ? (
        <div className="fixed left-1/2 top-[110px] z-50 flex -translate-x-1/2 items-center gap-3 rounded-[8px] bg-[#101828] px-4 py-3 text-[13px] font-semibold text-white shadow-lg">
          <FiInfo size={15} className="shrink-0" />
          <span>We are currently verifying your purchase. Please wait...</span>
          <button
            type="button"
            onClick={() => setPendingToast(false)}
            className="text-white/80 transition hover:text-white"
            aria-label="Dismiss notification"
          >
            <FiX size={15} />
          </button>
        </div>
      ) : null}

      <div className="max-w-[888px]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[20px] font-bold leading-tight text-[#101828]">Purchase Entitlement</h1>
            <p className="mt-2 max-w-[850px] text-[15px] leading-[1.45] text-[#475467]">
              Expand vendor coverage with monthly or annual billing. Overage rates apply per extra seat when you exceed
              your plan.
            </p>
          </div>
          {overageProduct ? (
            <div className="flex gap-2">
              <button
                type="button"
                className="flex h-10 items-center gap-2 rounded-full border border-[#e5e7eb] bg-white px-5 text-[14px] font-semibold text-[#344054] transition hover:border-[#0071bc] hover:text-[#0071bc]"
              >
                <FiDownload size={16} />
                Export
              </button>
              <button
                type="button"
                disabled
                className="h-10 rounded-full bg-[#eef2f6] px-5 text-[14px] font-semibold text-[#98a2b3]"
              >
                Save Changes
              </button>
            </div>
          ) : null}
        </div>

        {overageProduct ? (
          <>
            <div className="mt-8 flex items-center justify-between text-[14px] text-[#344054]">
              <p className="inline-flex items-center gap-1">
                Overage Seats Pricing <FiInfo size={14} className="text-[#cbd5e1]" />
              </p>
              <p>
                *For more than 250 seats,{" "}
                <a href="#" className="text-[#0071bc] underline">
                  contact a sales manager.
                </a>
              </p>
            </div>
            <ProductRow
              product={overageProduct}
              seats={overageSeats}
              billingCycle={billingCycle}
              priceOverride={overageSeats * 190}
              billingLabel="/$190 per seat"
              onSeatsChange={setOverageSeats}
              onBuy={() => buyProduct(overageProduct, overageSeats)}
              onPending={showPendingToast}
            />
            <div className="mt-10 border-t border-[#cbd5e1]" />
          </>
        ) : null}

        <div className={overageProduct ? "mt-10" : "mt-7"}>
          <div className="inline-flex rounded-[8px] border border-[#e5e7eb] bg-[#f7f7f8] p-1">
            {[
              ["monthly", "Monthly"],
              ["annual", "Annually (10%)"],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                onClick={() => setBillingCycle(value as BillingCycle)}
                className={`h-8 rounded-[6px] px-3 text-[14px] font-medium transition ${
                  billingCycle === value ? "bg-white text-[#101828] shadow-sm" : "text-[#344054] hover:bg-white/70"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-7 flex items-center justify-between text-[14px] text-[#667085]">
          <p>Choose Entitlement and Seats</p>
          <p>
            *For more than 250 seats,{" "}
            <a href="#" className="text-[#0071bc] underline">
              contact a sales manager.
            </a>
          </p>
        </div>

        <div className="mt-6 space-y-3">
          {visibleProducts.map((product) => (
            <ProductRow
              key={product.label}
              product={product}
              seats={seatsByProduct[product.label] ?? 75}
              billingCycle={billingCycle}
              purchase={purchases[product.label]}
              onSeatsChange={(nextSeats) => changeSeats(product, nextSeats)}
              onBuy={() => buyProduct(product, seatsByProduct[product.label] ?? 75)}
              onPending={showPendingToast}
            />
          ))}
        </div>
      </div>

      {modalProduct ? (
        <PurchaseModal
          product={modalProduct}
          canAssignSeats={canAssignSeats}
          onClose={() => setModalProduct(null)}
          onAddOverage={() => addOverage(modalProduct)}
          onInviteVendor={() => router.push("/dashboard/create-vendor")}
        />
      ) : null}
    </>
  );
}
