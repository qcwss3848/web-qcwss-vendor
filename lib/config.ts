export interface AppConfig {
  API_BASE_URL?: string;
  APP_BASE_URL?: string;
  GA_MEASUREMENT_ID?: string;
}

type ConfigWindow = Window &
  typeof globalThis & {
    APP_CONFIG?: AppConfig | null;
    loadAppConfig?: () => Promise<AppConfig>;
  };

export const DEFAULT_API_BASE_URL =
  (typeof window === "undefined"
    ? process.env.API_BASE_URL
    : process.env.NEXT_PUBLIC_API_BASE_URL) ?? "https://dev.qcwss.com/api";

export const API_BASE_URL = DEFAULT_API_BASE_URL;

function deriveAppBaseUrl(apiBaseUrl: string) {
  return apiBaseUrl.replace(/\/api\/?$/, "");
}

export async function getRuntimeApiBaseUrl() {
  if (typeof window === "undefined") {
    return DEFAULT_API_BASE_URL;
  }

  const configWindow = window as ConfigWindow;

  if (configWindow.APP_CONFIG?.API_BASE_URL) {
    return configWindow.APP_CONFIG.API_BASE_URL;
  }

  if (typeof configWindow.loadAppConfig === "function") {
    try {
      const config = await configWindow.loadAppConfig();
      return config.API_BASE_URL || DEFAULT_API_BASE_URL;
    } catch (error) {
      console.error("Failed to load runtime API config:", error);
    }
  }

  return DEFAULT_API_BASE_URL;
}

export async function getRuntimeAppBaseUrl() {
  const fallbackAppBaseUrl =
    (typeof window === "undefined"
      ? process.env.APP_BASE_URL
      : process.env.NEXT_PUBLIC_APP_BASE_URL) ?? deriveAppBaseUrl(DEFAULT_API_BASE_URL);

  if (typeof window === "undefined") {
    return fallbackAppBaseUrl;
  }

  const configWindow = window as ConfigWindow;

  if (configWindow.APP_CONFIG?.APP_BASE_URL) {
    return configWindow.APP_CONFIG.APP_BASE_URL;
  }

  if (configWindow.APP_CONFIG?.API_BASE_URL) {
    return deriveAppBaseUrl(configWindow.APP_CONFIG.API_BASE_URL);
  }

  if (typeof configWindow.loadAppConfig === "function") {
    try {
      const config = await configWindow.loadAppConfig();
      return config.APP_BASE_URL || deriveAppBaseUrl(config.API_BASE_URL || DEFAULT_API_BASE_URL);
    } catch (error) {
      console.error("Failed to load runtime app config:", error);
    }
  }

  return fallbackAppBaseUrl;
}

