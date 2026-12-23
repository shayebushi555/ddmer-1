"use client";

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback, useRef } from "react";

export type SiteConfigContextType = {
  config: Record<string, string>;
  loading: boolean;
  refreshConfig: () => Promise<void>;
};

const SiteConfigContext = createContext<SiteConfigContextType>({
  config: {},
  loading: true,
  refreshConfig: async () => {},
});

export function SiteConfigProvider({
  children,
  initialConfig = {},
}: {
  children: React.ReactNode;
  initialConfig?: Record<string, string>;
}) {
  const [config, setConfig] = useState<Record<string, string>>(initialConfig);
  const [loading, setLoading] = useState(Object.keys(initialConfig).length === 0);
  const lastFetchedRef = useRef<number>(Object.keys(initialConfig).length > 0 ? Date.now() : 0);

  const fetchConfig = useCallback(async () => {
    try {
      lastFetchedRef.current = Date.now();
      const res = await fetch(`/api/site-config?_t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) {
        return;
      }
      const data = await res.json();
      if (typeof data === "object" && data !== null && !Array.isArray(data) && Object.keys(data).length > 0) {
        setConfig(data);
      }
    } catch {
      // ignore network error and keep current config
    }
  }, []);

  const refreshConfig = useCallback(async () => {
    setLoading(true);
    await fetchConfig();
    setLoading(false);
  }, [fetchConfig]);

  useEffect(() => {
    // 若服务端未注入初始配置，则在客户端补拉一次；否则直接使用 SSR 配置，避免重复查库
    if (Object.keys(initialConfig).length === 0) {
      fetchConfig().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }

    // 仅在从后台/其他标签页切回且距上次拉取超过 60 秒时刷新，不再每 15 秒轮询，让 Neon 数据库可正常休眠
    const handleVisibility = () => {
      if (document.visibilityState === "visible" && Date.now() - lastFetchedRef.current > 60_000) {
        fetchConfig();
      }
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        fetchConfig();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [fetchConfig, initialConfig]);

  return (
    <SiteConfigContext.Provider value={{ config, loading, refreshConfig }}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}

export function useConfigValue(key: string, defaultValue = ""): string {
  const { config } = useContext(SiteConfigContext);
  return config[key] ?? defaultValue;
}

/** 从站点配置读取 JSON 数组（如 bgImages、themeColors），解析失败返回 fallback */
export function useConfigJson<T>(key: string, fallback: T): T {
  const raw = useConfigValue(key, "");
  return useMemo(() => {
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as T;
    } catch {
      // ignore
    }
    return fallback;
  }, [raw, fallback]);
}
