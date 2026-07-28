"use client";

import { usePathname, useSearchParams } from "next/navigation";
import React from "react";

type AnalyticsWindow = Window &
  typeof globalThis & {
    APP_CONFIG?: {
      GA_MEASUREMENT_ID?: string;
    } | null;
    loadAppConfig?: () => Promise<{ GA_MEASUREMENT_ID?: string }>;
    initGoogleAnalytics?: () => Promise<void>;
    gtag?: (...args: unknown[]) => void;
  };

export default function GoogleAnalyticsPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  React.useEffect(() => {
    async function trackPageView() {
      const analyticsWindow = window as AnalyticsWindow;

      await analyticsWindow.initGoogleAnalytics?.();

      const config =
        analyticsWindow.APP_CONFIG || (await analyticsWindow.loadAppConfig?.().catch(() => null));
      const gaId = config?.GA_MEASUREMENT_ID;

      if (!gaId || typeof analyticsWindow.gtag !== "function") {
        return;
      }

      const queryString = searchParams.toString();
      const pagePath = queryString ? `${pathname}?${queryString}` : pathname;

      analyticsWindow.gtag("config", gaId, {
        page_path: pagePath,
      });
    }

    trackPageView();
  }, [pathname, searchParams]);

  return null;
}
