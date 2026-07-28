window.APP_CONFIG = null;
window.GA_INITIALIZED = false;

/**
 * Load application configuration from backend
 */
window.loadAppConfig = async function () {
  if (window.APP_CONFIG) {
    return window.APP_CONFIG;
  }

  const res = await fetch("/api/app-config");

  if (!res.ok) {
    throw new Error("Failed to load app config");
  }

  const config = await res.json();

  window.APP_CONFIG = config;
  return config;
};

/**
 * Initialize Google Analytics using the Measurement ID
 * returned from /api/app-config
 */
window.initGoogleAnalytics = async function () {
  try {
    if (window.GA_INITIALIZED) {
      return;
    }

    const config = await window.loadAppConfig();
    const gaId = config.GA_MEASUREMENT_ID;

    if (!gaId) {
      console.warn("GA_MEASUREMENT_ID not found in app config");
      return;
    }

    window.GA_INITIALIZED = true;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;

    script.onload = () => {
      window.dataLayer = window.dataLayer || [];

      function gtag() {
        window.dataLayer.push(arguments);
      }

      window.gtag = gtag;

      gtag("js", new Date());
      gtag("config", gaId);

      console.log("Google Analytics initialized:", gaId);
    };

    script.onerror = () => {
      console.error("Failed to load Google Analytics script");
      window.GA_INITIALIZED = false;
    };

    document.head.appendChild(script);
  } catch (err) {
    console.error("Failed to initialize Google Analytics:", err);
    window.GA_INITIALIZED = false;
  }
};
