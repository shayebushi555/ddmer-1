"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import FuwariSidebar, {
  SidebarCategory,
  SidebarTag,
} from "@/components/layout/FuwariSidebar";
import type { PostItem } from "@/app/api/posts";
import { useConfigValue } from "@/components/providers/SiteConfigProvider";
import { siteConfig } from "@/siteConfig";
import { Calendar, Folder, Hash, ChevronRight, FileText } from "lucide-react";

const PAGE_SIZE = 8;

interface HomeClientProps {
  posts: PostItem[];
  categories: SidebarCategory[];
  tags: SidebarTag[];
  postCount: number;
  chatterCount: number;
  photoCount: number;
}

function formatDate(iso: string | null | undefined) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  } catch {
    return "";
  }
}

export default function HomeClient({
  posts,
  categories,
  tags,
  postCount,
  chatterCount,
  photoCount,
}: HomeClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const authorName = useConfigValue("authorName", siteConfig.authorName) || "博主";
  const icpName = useConfigValue("icp_name", siteConfig.icpConfig.name);
  const icpLink = useConfigValue("icp_link", siteConfig.icpConfig.link);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (selectedCategory && post.category !== selectedCategory) return false;
      if (selectedTag && !post.tags.includes(selectedTag)) return false;
      return true;
    });
  }, [posts, selectedCategory, selectedTag]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedPosts = filteredPosts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleCategoryChange = (cat: string | null) => {
    setSelectedCategory(cat);
    setSelectedTag(null);
    setPage(1);
  };

  const handleTagChange = (tag: string | null) => {
    setSelectedTag(tag);
    setSelectedCategory(null);
    setPage(1);
  };

  return (
    <div
      className="w-full mx-auto px-3 sm:px-4 pt-4 pb-12"
      style={{ maxWidth: "var(--page-width)" }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[17.5rem_minmax(0,1fr)] gap-4 items-start">
        {/* 左侧边栏（移动端自动排在正文下方） */}
        <div className="order-2 lg:order-1">
          <FuwariSidebar
            categories={categories}
            tags={tags}
            postCount={postCount}
            chatterCount={chatterCount}
            photoCount={photoCount}
            selectedCategory={selectedCategory}
            selectedTag={selectedTag}
            onSelectCategory={handleCategoryChange}
            onSelectTag={handleTagChange}
          />
        </div>

        {/* 右侧文章流 + 页脚 */}
        <div className="order-1 lg:order-2 flex flex-col gap-4 min-w-0">
          {(selectedCategory || selectedTag) && (
            <div className="fuwari-card px-4 py-3 flex items-center justify-between gap-2">
              <div className="text-sm font-semibold">
                <span style={{ color: "var(--text-50)" }}>筛选：</span>
                <span style={{ color: "var(--primary)" }}>
                  {selectedCategory || `#${selectedTag}`}
                </span>
                <span
                  className="ml-2 text-xs font-medium tabular-nums"
                  style={{ color: "var(--text-50)" }}
                >
                  {filteredPosts.length} 篇
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedTag(null);
                  setPage(1);
                }}
                className="px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: "var(--btn-regular-bg)",
                  color: "var(--btn-content)",
                }}
              >
                清除
              </button>
            </div>
          )}

          {pagedPosts.length === 0 ? (
            <div className="fuwari-card px-6 py-14 text-center flex flex-col items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl inline-flex items-center justify-center"
                style={{
                  backgroundColor: "var(--btn-regular-bg)",
                  color: "var(--primary)",
                }}
              >
                <FileText className="w-6 h-6" />
              </div>
              <div className="text-base font-bold" style={{ color: "var(--text-90)" }}>
                {posts.length === 0 ? "还没有发布文章" : "当前筛选下暂无文章"}
              </div>
              <div className="flex items-center gap-2.5 mt-1">
                {posts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(null);
                      setSelectedTag(null);
                    }}
                    className="px-4 h-10 rounded-xl text-sm font-semibold cursor-pointer"
                    style={{
                      backgroundColor: "var(--btn-regular-bg)",
                      color: "var(--btn-content)",
                    }}
                  >
                    查看全部
                  </button>
                )}
                <a
                  href="/admin"
                  className="px-4 h-10 rounded-xl text-sm font-semibold inline-flex items-center"
                  style={{
                    backgroundColor: "var(--primary)",
                    color: "#ffffff",
                  }}
                >
                  前往后台写第一篇
                </a>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {pagedPosts.map((post) => {
                const dateStr = formatDate(post.published_at || post.created_at);
                const hasCover = Boolean(
                  post.cover && post.cover.trim() && post.cover !== "undefined"
                );
                return (
                  <Link
                    key={post.id}
                    href={`/posts/${post.slug}`}
                    className="fuwari-card group flex flex-col sm:flex-row items-stretch gap-4 p-4 sm:py-5 sm:pr-5 sm:pl-6 transition-all hover:shadow-md"
                  >
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <h2
                          className="fuwari-title-bar text-lg sm:text-xl font-bold leading-snug mb-2.5 flex items-center gap-2 group-hover:opacity-90"
                          style={{ color: "var(--text-90)" }}
                        >
                          <span className="line-clamp-2">{post.title}</span>
                          {post.is_pinned && (
                            <span
                              className="px-2 py-0.5 rounded-md text-xs font-semibold shrink-0"
                              style={{
                                backgroundColor: "var(--btn-regular-bg)",
                                color: "var(--primary)",
                              }}
                            >
                              置顶
                            </span>
                          )}
                        </h2>

                        {/* 元信息行 */}
                        <div
                          className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs mb-2.5"
                          style={{ color: "var(--text-50)" }}
                        >
                          {dateStr && (
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                              <span
                                className="w-6 h-6 rounded-md inline-flex items-center justify-center"
                                style={{
                                  backgroundColor: "var(--btn-regular-bg)",
                                  color: "var(--btn-content)",
                                }}
                              >
                                <Calendar className="w-3.5 h-3.5" />
                              </span>
                              {dateStr}
                            </span>
                          )}
                          {post.category && (
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="w-6 h-6 rounded-md inline-flex items-center justify-center"
                                style={{
                                  backgroundColor: "var(--btn-regular-bg)",
                                  color: "var(--btn-content)",
                                }}
                              >
                                <Folder className="w-3.5 h-3.5" />
                              </span>
                              {post.category}
                            </span>
                          )}
                          {post.tags.length > 0 && (
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="w-6 h-6 rounded-md inline-flex items-center justify-center"
                                style={{
                                  backgroundColor: "var(--btn-regular-bg)",
                                  color: "var(--btn-content)",
                                }}
                              >
                                <Hash className="w-3.5 h-3.5" />
                              </span>
                              {post.tags.slice(0, 3).join(" / ")}
                            </span>
                          )}
                        </div>

                        {post.description && (
                          <p
                            className="text-sm line-clamp-2 mb-3"
                            style={{ color: "var(--text-75)" }}
                          >
                            {post.description}
                          </p>
                        )}
                      </div>

                      <div
                        className="flex items-center gap-2.5 text-xs tabular-nums"
                        style={{ color: "var(--text-50)" }}
                      >
                        <span>{post.word_count || 0} 字</span>
                        <span>|</span>
                        <span>{post.reading_time || 1} 分钟</span>
                      </div>
                    </div>

                    {/* 右侧封面图 或 Fuwari 浅蓝进入条 */}
                    {hasCover ? (
                      <div className="w-full sm:w-52 h-44 sm:h-auto sm:min-h-[140px] rounded-xl overflow-hidden shrink-0 order-first sm:order-last">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.cover}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div
                        className="hidden sm:flex w-13 rounded-xl items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5"
                        style={{
                          backgroundColor: "var(--enter-btn-bg)",
                          color: "var(--primary)",
                        }}
                        aria-hidden="true"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          )}

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 py-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="fuwari-card w-10 h-10 inline-flex items-center justify-center font-bold text-sm disabled:opacity-40 cursor-pointer"
                style={{ color: "var(--text-75)" }}
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className="w-10 h-10 rounded-xl inline-flex items-center justify-center font-bold text-sm tabular-nums cursor-pointer"
                  style={{
                    backgroundColor: n === safePage ? "var(--primary)" : "var(--card-bg)",
                    color: n === safePage ? "#ffffff" : "var(--text-75)",
                    border: "1px solid var(--line-divider)",
                  }}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="fuwari-card w-10 h-10 inline-flex items-center justify-center font-bold text-sm disabled:opacity-40 cursor-pointer"
                style={{ color: "var(--text-75)" }}
              >
                ›
              </button>
            </div>
          )}

          {/* Fuwari 极简页脚 */}
          <footer
            className="mt-4 pt-5 text-center text-xs leading-6"
            style={{
              borderTop: "1px dashed var(--line-dashed)",
              color: "var(--text-50)",
            }}
          >
            <div>
              © {new Date().getFullYear()} {authorName} ·{" "}
              <Link href="/timeline" style={{ color: "var(--primary)" }} className="font-semibold">
                归档
              </Link>{" "}
              /{" "}
              <a href="/feed" style={{ color: "var(--primary)" }} className="font-semibold">
                RSS
              </a>{" "}
              /{" "}
              <a href="/admin" style={{ color: "var(--primary)" }} className="font-semibold">
                后台管理
              </a>
            </div>
            {icpName && (
              <div>
                <a href={icpLink || "#"} target="_blank" rel="noreferrer">
                  {icpName}
                </a>
              </div>
            )}
          </footer>
        </div>
      </div>
    </div>
  );
}
