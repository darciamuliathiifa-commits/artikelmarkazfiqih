import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getLatestArticles } from "@/lib/data/articles";
import { BreakingNewsList } from "@/components/home/breaking-news-list";
import { TopAuthors } from "@/components/home/sidebar/top-authors";
import { FollowUs } from "@/components/home/sidebar/follow-us";
import { TrendingTopics } from "@/components/home/sidebar/trending-topics";
import { SidebarAdBanner } from "@/components/home/sidebar/sidebar-ad-banner";

/**
 * `belowList` dirender di kolom kiri tepat di bawah daftar artikel (dipakai
 * untuk Tanya Jawab), supaya tidak ada ruang kosong panjang di samping
 * sidebar desktop yang lebih tinggi dari daftar artikel.
 */
export async function BreakingNews({ belowList }: { belowList?: ReactNode }) {
  let articles: any[] = [];
  try {
    articles = await getLatestArticles(4);
  } catch (err) {
    console.warn("BreakingNews DB query fallback:", err);
  }

  if (articles.length === 0) {
    return belowList ? (
      <section className="mx-auto w-full max-w-5xl px-4 py-4">{belowList}</section>
    ) : null;
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 pt-3 pb-6">
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-border pb-3">
        <h2 className="font-heading text-lg font-bold text-foreground">
          # Artikel Terbaru
        </h2>
        <Link
          href="/artikel"
          className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          Lihat Semua
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-8 lg:col-span-2">
          <BreakingNewsList articles={articles} />
          {belowList}
        </div>

        <aside className="hidden lg:flex lg:flex-col lg:gap-8">
          <TopAuthors />
          <FollowUs />
          <TrendingTopics />
          <SidebarAdBanner />
        </aside>
      </div>
    </section>
  );
}
