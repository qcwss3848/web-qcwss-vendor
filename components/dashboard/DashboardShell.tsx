"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import React from "react";
import {
  FiBell,
  FiChevronDown,
  FiGrid,
  FiHelpCircle,
  FiHome,
  FiLogOut,
  FiSettings,
  FiSidebar,
  FiUser,
  FiX,
} from "react-icons/fi";

type ProductItem = {
  label: string;
  icon: string;
};

const products: ProductItem[] = [
  { label: "ShieldWise™", icon: "/icons/shieldwise.svg" },
  { label: "Deepdive™", icon: "/icons/deepdive.svg" },
  { label: "PortSweep™", icon: "/icons/portsweep.svg" },
  { label: "AssureProbe™", icon: "/icons/assure-probe.svg" },
  { label: "HostSight™", icon: "/icons/hostsight.svg" },
  { label: "APIWatch™", icon: "/icons/api-watch.svg" },
];

function DashboardLoader() {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#FAFAFA]"
      role="status"
      aria-label="Loading QCSS Vendor Assurance and Exposure Intelligence Platform"
    >
      <div className="w-[220px]">
        <Image
          src="/logo.png"
          alt="QCSS"
          width={220}
          height={72}
          className="mx-auto h-auto w-[190px]"
          priority
        />
        <div className="mt-9 h-1 overflow-hidden rounded-full bg-[#dfe3e8]">
          <div className="h-full w-full origin-left animate-[vendor-dashboard-progress_1.8s_ease-in-out_forwards] rounded-full bg-[#087cbd]" />
        </div>
        <p className="mt-4 px-2 text-[14px] font-medium leading-5 text-[#101828]">
          Vendor Assurance &amp; Exposure
          <br />
          Intelligence Platform (VAEIP)
        </p>
      </div>
    </div>
  );
}

function ProductNavigation({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="mt-5">
      {!collapsed ? (
        <p className="mb-2 px-3 text-[10px] uppercase tracking-[0.03em] text-[#475467]">
          Vendor Products
        </p>
      ) : null}
      <div className="space-y-1">
        {products.map((product) => (
          <button
            type="button"
            title={collapsed ? product.label : undefined}
            className={`flex h-10 w-full items-center rounded-lg text-[13px] text-[#1d2939] transition hover:bg-white ${
              collapsed ? "justify-center px-0" : "gap-3 px-4"
            }`}
            key={product.label}
          >
            <Image src={product.icon} alt="" width={15} height={15} className="h-[15px] w-[15px]" />
            {!collapsed ? (
              <>
                <span className="min-w-0 flex-1 truncate text-left">{product.label}</span>
                <FiChevronDown size={15} aria-hidden="true" />
              </>
            ) : null}
          </button>
        ))}
      </div>
    </div>
  );
}

function Sidebar({
  collapsed,
  mobile = false,
  onToggle,
  onNavigate,
}: {
  collapsed: boolean;
  mobile?: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}) {
  const router = useRouter();

  function navigate(href: string) {
    router.push(href);
    onNavigate?.();
  }

  return (
    <aside
      className={`${mobile ? "flex h-full w-[264px]" : "sticky top-0 hidden h-screen lg:flex"} shrink-0 flex-col bg-[#FAFAFA] transition-[width] duration-200 ${
        collapsed && !mobile ? "w-[76px]" : "w-[264px]"
      }`}
    >
      <div
        className={`flex h-[62px] items-center ${
          collapsed && !mobile ? "justify-center px-2" : "justify-between px-5"
        }`}
      >
        <Image
          src="/logo.png"
          alt="QCSS"
          width={86}
          height={32}
          className={`h-auto ${collapsed && !mobile ? "hidden" : "w-[86px]"}`}
          priority
        />
        {mobile ? (
          <button
            type="button"
            onClick={onToggle}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#e4e7ec] bg-white"
            aria-label="Close navigation"
          >
            <FiX size={18} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggle}
            className="flex h-7 w-9 items-center justify-center rounded border border-[#e4e7ec] bg-white text-[#101828]"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <FiSidebar size={15} />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          title={collapsed && !mobile ? "Vendor Dashboard" : undefined}
          className={`flex h-10 w-full items-center rounded-lg border border-[#98a2b3] bg-white text-[13px] text-[#101828] ${
            collapsed && !mobile ? "justify-center px-0" : "gap-3 px-4"
          }`}
        >
          <FiHome size={15} />
          {collapsed && !mobile ? null : <span>Vendor Dashboard</span>}
        </button>

        <ProductNavigation collapsed={collapsed && !mobile} />
      </nav>

      <div className="space-y-1 px-2 pb-4">
        {[
          { label: "Settings", icon: FiSettings, action: () => undefined },
          { label: "Logout", icon: FiLogOut, action: () => navigate("/accept-invite") },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              type="button"
              onClick={item.action}
              title={collapsed && !mobile ? item.label : undefined}
              className={`flex h-10 w-full items-center rounded-lg text-[13px] text-[#1d2939] transition hover:bg-white ${
                collapsed && !mobile ? "justify-center px-0" : "gap-3 px-4"
              }`}
              key={item.label}
            >
              <Icon size={15} />
              {collapsed && !mobile ? null : item.label}
            </button>
          );
        })}
      </div>
    </aside>
  );
}

function TopBar({
  onOpenMobile,
}: {
  onOpenMobile: () => void;
}) {
  return (
    <header className="flex h-[62px] items-center justify-between bg-[#FAFAFA] px-4 sm:px-6 lg:px-11">
      <div className="flex min-w-0 items-center gap-5">
        <button
          type="button"
          onClick={onOpenMobile}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e4e7ec] bg-white lg:hidden"
          aria-label="Open navigation"
        >
          <FiGrid size={17} />
        </button>
        <p className="truncate text-[14px] font-medium text-[#101828] sm:text-[15px]">
          QCSS Vendor Assurance Platform · Dashboard
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e4e7ec] bg-white"
          aria-label="Notifications"
        >
          <FiBell size={17} />
        </button>
        <button
          type="button"
          className="hidden h-9 items-center gap-2 rounded-full border border-[#e4e7ec] bg-white px-4 text-[14px] font-semibold sm:flex"
        >
          <FiHelpCircle size={17} />
          Support
        </button>
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e4e7ec] bg-white"
          aria-label="User profile"
        >
          <FiUser size={19} />
        </button>
      </div>
    </header>
  );
}

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(pathname === "/dashboard");

  React.useEffect(() => {
    if (pathname !== "/dashboard") return;

    const timer = window.setTimeout(() => setLoading(false), 1900);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-[#101828]">
      {loading ? <DashboardLoader /> : null}

      <div className="flex min-h-screen">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((current) => !current)} />
        <div className="min-w-0 flex-1">
          <TopBar
            onOpenMobile={() => setMobileOpen(true)}
          />
          <div className="min-h-[calc(100vh-62px)] bg-[#FAFAFA] px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </div>
        </div>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard navigation">
          <button
            type="button"
            className="absolute inset-0 bg-[#101828]/30"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          />
          <div className="absolute inset-y-0 left-0 shadow-[20px_0_50px_rgba(16,24,40,0.18)]">
            <Sidebar
              collapsed={false}
              mobile
              onToggle={() => setMobileOpen(false)}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </main>
  );
}
