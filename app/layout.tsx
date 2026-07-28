import type { Metadata } from "next";
import Script from "next/script";
import { Suspense } from "react";
import "./globals.css";
import Providers from "@/components/Providers";
import GoogleAnalyticsPageView from "@/components/GoogleAnalyticsPageView";

export const metadata: Metadata = {
  title: "QCSS Vendor",
  description: "QCSS vendor portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Script src="/app-config.js" strategy="beforeInteractive" />
        <Script id="init-google-analytics" strategy="afterInteractive">
          {`window.initGoogleAnalytics && window.initGoogleAnalytics();`}
        </Script>
        <Providers>
          <Suspense fallback={null}>
            <GoogleAnalyticsPageView />
          </Suspense>
          {children}
        </Providers>
      </body>
    </html>
  );
}
