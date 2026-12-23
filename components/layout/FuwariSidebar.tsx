"use client";

import Link from "next/link";
import { useConfigValue } from "@/components/providers/SiteConfigProvider";
import { siteConfig } from "@/siteConfig";
import { Mail, Camera, MessageSquare } from "lucide-react";

export interface SidebarCategory {
  id: number;
  name: string;
  slug: string;
  post_count: number;
}

export interface SidebarTag {
  id: number;
  name: string;
  slug: string;
  post_count: number;
}

interface FuwariSidebarProps {
  categories: SidebarCategory[];
  tags: SidebarTag[];
  postCount: number;
  chatterCount: number;
  photoCount: number;
  selectedCategory: string | null;
  selectedTag: string | null;
  onSelectCategory: (name: string | null) => void;
  onSelectTag: (name: string | null) => void;
}

export default function FuwariSidebar({
  categories,
  tags,
  postCount,
  chatterCount,
  photoCount,
  selectedCategory,
  selectedTag,
  onSelectCategory,
  onSelectTag,
}: FuwariSidebarProps) {
  const authorName = useConfigValue("authorName", siteConfig.authorName) || "博主";
  const bio = useConfigValue("bio", siteConfig.bio) || "欢迎来到我的博客";
  const avatarUrl = useConfigValue("avatarUrl", siteConfig.avatarUrl);
  const socialGithub = useConfigValue("social_github", siteConfig.social.github);
  const socialEmail = useConfigValue("social_email", siteConfig.social.email);

  const hasValidAvatar = Boolean(
    avatarUrl && avatarUrl.trim() && avatarUrl !== "undefined" && avatarUrl !== "null"
  );

  return (
    <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
      {/* 作者信息卡 */}
      <div className="fuwari-card p-3.5">
        <Link
          href="/about"
          className="block w-28 h-28 lg:w-full lg:h-auto lg:aspect-square mx-auto rounded-xl overflow-hidden transition-transform hover:scale-[1.01]"
          style={{
            background:
              "linear-gradient(135deg, hsl(var(--hue), 65%, 86%), hsl(calc(var(--hue) + 36), 65%, 78%))",
          }}
          title="关于博主"
        >
          {hasValidAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={authorName}
              className="w-full h-full object-cover"
            />
          ) : (
            <svg viewBox="0 0 240 240" className="w-full h-full block" aria-hidden="true">
              <circle cx="188" cy="48" r="28" fill="#ffffff" opacity="0.4" />
              <circle cx="48" cy="194" r="34" fill="#ffffff" opacity="0.28" />
              <path d="M52 240c6-48 34-74 68-74s62 26 68 74" fill="#334155" />
              <circle cx="120" cy="106" r="46" fill="#fef3c7" />
              <path
                d="M74 102c4-36 26-54 50-54 28 0 46 20 46 52-12-16-28-24-50-24-18 0-34 8-46 26Z"
                fill="#1e293b"
              />
              <circle cx="104" cy="110" r="4.5" fill="#1e293b" />
              <circle cx="136" cy="110" r="4.5" fill="#1e293b" />
              <path
                d="M111 128q9 7 18 0"
                fill="none"
                stroke="#1e293b"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </Link>

        <div className="text-center mt-3">
          <div className="text-lg font-bold" style={{ color: "var(--text-90)" }}>
            {authorName}
          </div>
          <div
            className="w-6 h-1 rounded-full mx-auto my-2"
            style={{ backgroundColor: "var(--primary)" }}
          />
          <p className="text-xs sm:text-sm px-1" style={{ color: "var(--text-50)" }}>
            {bio}
          </p>
        </div>

        {/* 精简统计 */}
        <div
          className="grid grid-cols-3 gap-1.5 mt-3.5 pt-3 text-center"
          style={{ borderTop: "1px solid var(--line-divider)" }}
        >
          <Link href="/posts" className="rounded-lg py-1 transition-colors hover:opacity-80">
            <div className="text-sm font-bold tabular-nums" style={{ color: "var(--text-90)" }}>
              {postCount}
            </div>
            <div className="text-xs" style={{ color: "var(--text-50)" }}>
              文章
            </div>
          </Link>
          <Link href="/moments" className="rounded-lg py-1 transition-colors hover:opacity-80">
            <div className="text-sm font-bold tabular-nums" style={{ color: "var(--text-90)" }}>
              {chatterCount}
            </div>
            <div className="text-xs" style={{ color: "var(--text-50)" }}>
              说说
            </div>
          </Link>
          <Link href="/photowall" className="rounded-lg py-1 transition-colors hover:opacity-80">
            <div className="text-sm font-bold tabular-nums" style={{ color: "var(--text-90)" }}>
              {photoCount}
            </div>
            <div className="text-xs" style={{ color: "var(--text-50)" }}>
              照片
            </div>
          </Link>
        </div>

        {/* 社交与快捷图标 */}
        <div className="flex items-center justify-center gap-2 mt-3">
          {socialGithub && (
            <a
              href={socialGithub}
              target="_blank"
              rel="noreferrer"
              title="GitHub"
              className="w-10 h-10 rounded-xl inline-flex items-center justify-center transition-colors"
              style={{
                backgroundColor: "var(--btn-regular-bg)",
                color: "var(--btn-content)",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6a4.7 4.7 0 0 1 1.2-3.2c-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2a4.7 4.7 0 0 1 1.2 3.2c0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" />
              </svg>
            </a>
          )}
          {socialEmail && (
            <a
              href={socialEmail.startsWith("mailto:") ? socialEmail : `mailto:${socialEmail}`}
              title="Email"
              className="w-10 h-10 rounded-xl inline-flex items-center justify-center transition-colors"
              style={{
                backgroundColor: "var(--btn-regular-bg)",
                color: "var(--btn-content)",
              }}
            >
              <Mail className="w-4 h-4" />
            </a>
          )}
          <Link
            href="/photowall"
            title="照片墙"
            className="w-10 h-10 rounded-xl inline-flex items-center justify-center transition-colors"
            style={{
              backgroundColor: "var(--btn-regular-bg)",
              color: "var(--btn-content)",
            }}
          >
            <Camera className="w-4 h-4" />
          </Link>
          <Link
            href="/messages"
            title="留言板"
            className="w-10 h-10 rounded-xl inline-flex items-center justify-center transition-colors"
            style={{
              backgroundColor: "var(--btn-regular-bg)",
              color: "var(--btn-content)",
            }}
          >
            <MessageSquare className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* 分类卡 */}
      <div className="fuwari-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="fuwari-title-bar text-sm font-bold" style={{ color: "var(--text-90)" }}>
            分类
          </h3>
          {(selectedCategory || selectedTag) && (
            <button
              type="button"
              onClick={() => {
                onSelectCategory(null);
                onSelectTag(null);
              }}
              className="text-xs font-semibold cursor-pointer"
              style={{ color: "var(--primary)" }}
            >
              全部
            </button>
          )}
        </div>

        {categories.length === 0 ? (
          <div className="text-xs py-2" style={{ color: "var(--text-50)" }}>
            暂无分类
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {categories.map((cat) => {
              const active = selectedCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(active ? null : cat.name)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-all cursor-pointer min-h-[40px]"
                  style={{
                    backgroundColor: active ? "var(--btn-plain-bg-hover)" : "transparent",
                    color: active ? "var(--primary)" : "var(--text-75)",
                  }}
                >
                  <span className="truncate font-medium">{cat.name}</span>
                  <span
                    className="px-2 py-0.5 rounded-md text-xs font-bold tabular-nums shrink-0"
                    style={{
                      backgroundColor: "var(--btn-regular-bg)",
                      color: "var(--btn-content)",
                    }}
                  >
                    {cat.post_count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 标签卡 */}
      <div className="fuwari-card p-4">
        <h3
          className="fuwari-title-bar text-sm font-bold mb-3"
          style={{ color: "var(--text-90)" }}
        >
          标签
        </h3>
        {tags.length === 0 ? (
          <div className="text-xs py-2" style={{ color: "var(--text-50)" }}>
            暂无标签
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => {
              const active = selectedTag === tag.name;
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => onSelectTag(active ? null : tag.name)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer min-h-[34px]"
                  style={{
                    backgroundColor: active ? "var(--primary)" : "var(--btn-regular-bg)",
                    color: active ? "#ffffff" : "var(--btn-content)",
                  }}
                >
                  {tag.name}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
