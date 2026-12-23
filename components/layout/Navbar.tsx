"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useConfigValue } from "@/components/providers/SiteConfigProvider";
import { siteConfig } from "@/siteConfig";
import {
  Home,
  Search,
  Palette,
  Sun,
  Moon,
  Menu,
  X,
  RotateCcw,
  ChevronDown,
  Shield,
} from "lucide-react";

interface SearchPostResult {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
}

const primaryNavLinks = [
  { href: "/", label: "主页" },
  { href: "/timeline", label: "归档" },
  { href: "/moments", label: "说说" },
  { href: "/photowall", label: "照片墙" },
  { href: "/messages", label: "留言板" },
  { href: "/about", label: "关于" },
];

const extraNavLinks = [
  { href: "/posts", label: "全部文章" },
  { href: "/projects", label: "项目展示" },
  { href: "/bookmark", label: "收藏夹" },
  { href: "/friends", label: "友情链接" },
  { href: "/music", label: "音乐" },
  { href: "/novel", label: "图书馆" },
];

const huePresets = [
  { label: "天蓝", value: 250 },
  { label: "樱粉", value: 345 },
  { label: "薄荷", value: 160 },
  { label: "紫藤", value: 295 },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme, hue, setHue, resetHue } = useTheme();
  const siteTitleConfig = useConfigValue("title", siteConfig.title);
  const authorName = useConfigValue("authorName", siteConfig.authorName);
  const brandTitle = siteTitleConfig && siteTitleConfig !== "My Blog"
    ? siteTitleConfig
    : `${authorName || "Blog"}小站`;

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [searchResults, setSearchResults] = useState<SearchPostResult[]>([]);
  const [searching, setSearching] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPaletteOpen(false);
    setMoreOpen(false);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setPaletteOpen(false);
        setMoreOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const q = keyword.trim();
        const url = q
          ? `/api/posts?status=published&size=8&keyword=${encodeURIComponent(q)}`
          : `/api/posts?status=published&size=6`;
        const res = await fetch(url, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setSearchResults(Array.isArray(data) ? data : []);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [keyword, searchOpen]);

  if (pathname.startsWith("/garden")) return null;

  const isActivePath = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <div
        ref={navRef}
        className="sticky top-0 z-50 w-full mx-auto px-3 sm:px-4"
        style={{ maxWidth: "var(--page-width)" }}
      >
        <header
          className="relative flex items-center justify-between gap-2 px-3 sm:px-4 h-16 rounded-b-2xl backdrop-blur-md"
          style={{
            backgroundColor: "var(--float-bg)",
            boxShadow: "var(--shadow-card)",
            borderLeft: "1px solid var(--line-divider)",
            borderRight: "1px solid var(--line-divider)",
            borderBottom: "1px solid var(--line-divider)",
          }}
        >
          {/* 左侧站点名 */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-2.5 py-2 rounded-xl font-bold text-base transition-colors shrink-0 min-h-[42px]"
            style={{ color: "var(--primary)" }}
          >
            <Home className="w-5 h-5 shrink-0" />
            <span className="truncate max-w-[160px] sm:max-w-[220px]">{brandTitle}</span>
          </Link>

          {/* 中间桌面端导航 */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="主导航">
            {primaryNavLinks.map((item) => {
              const active = isActivePath(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-3 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap min-h-[40px] inline-flex items-center"
                  style={{
                    color: active ? "var(--primary)" : "var(--text-75)",
                    backgroundColor: active ? "var(--btn-regular-bg)" : "transparent",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* 更多功能下拉 */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen((v) => !v);
                  setPaletteOpen(false);
                  setSearchOpen(false);
                }}
                className="px-3 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap min-h-[40px] inline-flex items-center gap-1 cursor-pointer"
                style={{
                  color: moreOpen ? "var(--primary)" : "var(--text-75)",
                  backgroundColor: moreOpen ? "var(--btn-regular-bg)" : "transparent",
                }}
              >
                <span>更多</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {moreOpen && (
                <div
                  className="absolute left-0 top-[calc(100%+10px)] w-40 rounded-2xl p-1.5 z-50"
                  style={{
                    backgroundColor: "var(--card-bg)",
                    border: "1px solid var(--line-divider)",
                    boxShadow: "var(--shadow-float)",
                  }}
                >
                  {extraNavLinks.map((item) => {
                    const active = isActivePath(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreOpen(false)}
                        className="block px-3 py-2 rounded-xl text-sm font-medium transition-colors"
                        style={{
                          color: active ? "var(--primary)" : "var(--text-75)",
                          backgroundColor: active ? "var(--btn-regular-bg)" : "transparent",
                        }}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* 右侧工具区 */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* 桌面搜索框 */}
            <div
              className="hidden md:flex items-center gap-2 px-3 h-10 rounded-xl w-44 focus-within:w-56 transition-all"
              style={{ backgroundColor: "var(--btn-regular-bg)" }}
            >
              <Search className="w-4 h-4 shrink-0" style={{ color: "var(--text-50)" }} />
              <input
                type="search"
                value={keyword}
                onFocus={() => {
                  setSearchOpen(true);
                  setPaletteOpen(false);
                  setMoreOpen(false);
                }}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="搜索文章..."
                className="w-full bg-transparent outline-none text-sm"
                style={{ color: "var(--text-90)" }}
              />
            </div>

            {/* 移动端搜索按钮 */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen((v) => !v);
                setPaletteOpen(false);
                setMoreOpen(false);
              }}
              aria-label="搜索"
              className="md:hidden w-10 h-10 rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer"
              style={{
                color: searchOpen ? "var(--primary)" : "var(--text-75)",
                backgroundColor: searchOpen ? "var(--btn-regular-bg)" : "transparent",
              }}
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Fuwari 主题色相调节按钮 */}
            <button
              type="button"
              onClick={() => {
                setPaletteOpen((v) => !v);
                setSearchOpen(false);
                setMoreOpen(false);
              }}
              aria-label="主题色调节"
              title="主题色"
              className="w-10 h-10 rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer"
              style={{
                color: paletteOpen ? "var(--primary)" : "var(--text-75)",
                backgroundColor: paletteOpen ? "var(--btn-regular-bg)" : "transparent",
              }}
            >
              <Palette className="w-5 h-5" />
            </button>

            {/* 亮暗主题切换 */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="切换明暗模式"
              title={theme === "dark" ? "切换到亮色模式" : "切换到暗色模式"}
              className="w-10 h-10 rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer"
              style={{ color: "var(--text-75)" }}
            >
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* 后台管理入口 */}
            <a
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 h-10 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap"
              style={{
                backgroundColor: "var(--btn-regular-bg)",
                color: "var(--btn-content)",
              }}
            >
              <Shield className="w-4 h-4" />
              <span>后台</span>
            </a>

            {/* 移动端抽屉按钮 */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="打开菜单"
              className="lg:hidden w-10 h-10 rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer"
              style={{ color: "var(--text-75)" }}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* 主题色相调节面板 */}
          {paletteOpen && (
            <div
              className="absolute right-3 top-[calc(100%+10px)] w-80 max-w-[calc(100vw-24px)] rounded-2xl p-4 z-50"
              style={{
                backgroundColor: "var(--card-bg)",
                border: "1px solid var(--line-divider)",
                boxShadow: "var(--shadow-float)",
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="fuwari-title-bar font-bold text-sm">主题色</span>
                <div className="flex items-center gap-1.5">
                  <span
                    className="px-2 py-0.5 rounded-md text-xs font-bold tabular-nums"
                    style={{
                      backgroundColor: "var(--btn-regular-bg)",
                      color: "var(--btn-content)",
                    }}
                  >
                    {hue}
                  </span>
                  <button
                    type="button"
                    onClick={resetHue}
                    title="恢复默认 250"
                    className="w-7 h-7 rounded-lg inline-flex items-center justify-center cursor-pointer"
                    style={{
                      backgroundColor: "var(--btn-regular-bg)",
                      color: "var(--btn-content)",
                    }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={360}
                value={hue}
                onChange={(e) => setHue(Number(e.target.value))}
                className="fuwari-hue-slider"
                aria-label="主题色相"
              />

              <div className="grid grid-cols-4 gap-1.5 mt-3">
                {huePresets.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setHue(preset.value)}
                    className="py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                    style={{
                      backgroundColor:
                        hue === preset.value ? "var(--primary)" : "var(--btn-regular-bg)",
                      color: hue === preset.value ? "#ffffff" : "var(--btn-content)",
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 搜索下拉浮层 */}
          {searchOpen && (
            <div
              className="absolute right-3 top-[calc(100%+10px)] w-[380px] max-w-[calc(100vw-24px)] max-h-[68vh] overflow-y-auto rounded-2xl p-3 z-50"
              style={{
                backgroundColor: "var(--card-bg)",
                border: "1px solid var(--line-divider)",
                boxShadow: "var(--shadow-float)",
              }}
            >
              <div className="md:hidden mb-2.5">
                <input
                  type="search"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="输入文章标题或关键词..."
                  autoFocus
                  className="w-full h-10 px-3 rounded-xl text-sm outline-none"
                  style={{
                    backgroundColor: "var(--page-bg)",
                    border: "1px solid var(--line-divider)",
                    color: "var(--text-90)",
                  }}
                />
              </div>

              {searching ? (
                <div className="py-6 text-center text-sm" style={{ color: "var(--text-50)" }}>
                  搜索中...
                </div>
              ) : searchResults.length === 0 ? (
                <div className="py-6 text-center text-sm" style={{ color: "var(--text-50)" }}>
                  未找到匹配文章
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {searchResults.map((post) => (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        router.push(`/posts/${post.slug}`);
                      }}
                      className="w-full text-left p-2.5 rounded-xl transition-colors cursor-pointer"
                      style={{ backgroundColor: "var(--page-bg)" }}
                    >
                      <div className="font-semibold text-sm line-clamp-1" style={{ color: "var(--text-90)" }}>
                        {post.title}
                      </div>
                      {post.description && (
                        <div className="text-xs line-clamp-1 mt-0.5" style={{ color: "var(--text-50)" }}>
                          {post.description}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </header>
      </div>

      {/* 移动端右侧抽屉导航 */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            className="absolute top-0 right-0 bottom-0 w-72 max-w-[84vw] p-4 flex flex-col gap-2 overflow-y-auto"
            style={{
              backgroundColor: "var(--card-bg)",
              boxShadow: "var(--shadow-float)",
            }}
          >
            <div
              className="flex items-center justify-between pb-3 mb-1"
              style={{ borderBottom: "1px solid var(--line-divider)" }}
            >
              <span className="font-bold text-base" style={{ color: "var(--primary)" }}>
                {brandTitle}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="关闭菜单"
                className="w-10 h-10 rounded-xl inline-flex items-center justify-center cursor-pointer"
                style={{ color: "var(--text-75)" }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              {[...primaryNavLinks, ...extraNavLinks].map((item) => {
                const active = isActivePath(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3.5 py-2.5 rounded-xl text-sm font-semibold min-h-[44px] flex items-center"
                    style={{
                      color: active ? "var(--primary)" : "var(--text-75)",
                      backgroundColor: active ? "var(--btn-regular-bg)" : "transparent",
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div
              className="mt-auto pt-3"
              style={{ borderTop: "1px solid var(--line-divider)" }}
            >
              <a
                href="/admin"
                className="w-full h-11 rounded-xl font-semibold text-sm flex items-center justify-center gap-2"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "#ffffff",
                }}
              >
                <Shield className="w-4 h-4" />
                <span>进入后台管理</span>
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
