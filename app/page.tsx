import HomeClient from "./HomeClient";
import { prisma } from "@/app/lib/prisma";
import type { PostItem } from "@/app/api/posts";
import type { SidebarCategory, SidebarTag } from "@/components/layout/FuwariSidebar";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function fetchHomeData(): Promise<{
  posts: PostItem[];
  categories: SidebarCategory[];
  tags: SidebarTag[];
  postCount: number;
  chatterCount: number;
  photoCount: number;
}> {
  try {
    const [rawPosts, rawCategories, rawTags, postCount, chatterCount, albums] =
      await Promise.all([
        prisma.post.findMany({
          where: { status: "published" },
          orderBy: [{ is_pinned: "desc" }, { published_at: "desc" }, { created_at: "desc" }],
          take: 50,
          include: {
            category: true,
            tags: { include: { tag: true } },
          },
        }),
        prisma.category.findMany({
          orderBy: { sort: "asc" },
          include: {
            _count: { select: { posts: { where: { status: "published" } } } },
          },
        }),
        prisma.tag.findMany({
          orderBy: { post_count: "desc" },
          take: 30,
        }),
        prisma.post.count({ where: { status: "published" } }),
        prisma.chatter.count({ where: { status: "published" } }),
        prisma.album.findMany({ include: { _count: { select: { photos: true } } } }),
      ]);

    const posts: PostItem[] = rawPosts.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      description: post.description,
      cover: post.cover,
      category: post.category?.name || "",
      tags: post.tags?.map((pt) => pt.tag.name) || [],
      status: post.status,
      is_pinned: post.is_pinned,
      views: post.views,
      likes: post.likes,
      word_count: post.word_count,
      reading_time: post.reading_time,
      published_at: post.published_at ? post.published_at.toISOString() : null,
      created_at: post.created_at.toISOString(),
      updated_at: post.updated_at.toISOString(),
    }));

    const categories: SidebarCategory[] = rawCategories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      post_count: c._count.posts,
    }));

    const tags: SidebarTag[] = rawTags.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      post_count: t.post_count,
    }));

    return {
      posts,
      categories,
      tags,
      postCount,
      chatterCount,
      photoCount: albums.reduce((acc, a) => acc + a._count.photos, 0),
    };
  } catch {
    return {
      posts: [],
      categories: [],
      tags: [],
      postCount: 0,
      chatterCount: 0,
      photoCount: 0,
    };
  }
}

export default async function Home() {
  const data = await fetchHomeData();
  return <HomeClient {...data} />;
}
