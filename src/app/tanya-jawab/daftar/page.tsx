import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";

import { getAllPublishedQnaIndex } from "@/db/queries/qna";
import { ArticleSidebar } from "@/components/home/sidebar/article-sidebar";

export const metadata: Metadata = {
  title: "Daftar Seluruh Tanya Jawab",
  description:
    "Daftar lengkap seluruh tanya jawab fiqih Markaz Fiqih, dikelompokkan per tema dan diurutkan sesuai abjad.",
};

// Selalu ambil data terbaru (tanpa ini halaman dibekukan saat build).
export const dynamic = "force-dynamic";

const OTHER_TOPIC = "Lainnya";
const collator = new Intl.Collator("id", { sensitivity: "base", numeric: true });

type Group = {
  name: string;
  anchor: string;
  items: { title: string; slug: string }[];
};

/** Tema diurutkan sesuai abjad; "Lainnya" dan yang tanpa tema selalu di akhir. */
function groupByTopic(
  rows: Awaited<ReturnType<typeof getAllPublishedQnaIndex>>
): Group[] {
  const groups = new Map<string, Group>();

  for (const row of rows) {
    const name = row.topic?.name ?? OTHER_TOPIC;
    const anchor = row.topic?.slug ?? "lainnya";
    const group = groups.get(name) ?? { name, anchor, items: [] };
    group.items.push({ title: row.title, slug: row.slug });
    groups.set(name, group);
  }

  const isOther = (name: string) => collator.compare(name, OTHER_TOPIC) === 0;

  return [...groups.values()]
    .map((group) => ({
      ...group,
      items: group.items.sort((a, b) => collator.compare(a.title, b.title)),
    }))
    .sort((a, b) => {
      if (isOther(a.name) !== isOther(b.name)) return isOther(a.name) ? 1 : -1;
      return collator.compare(a.name, b.name);
    });
}

export default async function QnaIndexPage() {
  const groups = groupByTopic(await getAllPublishedQnaIndex());
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Link
            href="/tanya-jawab"
            className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            Tanya Jawab
          </Link>
          <h1 className="mb-2 font-heading text-2xl font-bold text-foreground">
            Daftar Seluruh Tanya Jawab
          </h1>
          <p className="mb-6 text-sm text-muted-foreground">
            {total} tanya jawab, dikelompokkan per tema dan diurutkan sesuai abjad.
          </p>

          {groups.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada tanya jawab yang dipublikasikan.
            </p>
          ) : (
            <>
              <nav aria-label="Tema" className="mb-8 flex flex-wrap gap-2">
                {groups.map((group) => (
                  <a
                    key={group.anchor}
                    href={`#${group.anchor}`}
                    className="rounded-full border border-border px-3 py-1 text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
                  >
                    {group.name}
                    <span className="ml-1 text-xs text-muted-foreground">
                      {group.items.length}
                    </span>
                  </a>
                ))}
              </nav>

              <div className="flex flex-col gap-8">
                {groups.map((group) => (
                  <section key={group.anchor} id={group.anchor} className="scroll-mt-24">
                    <h2 className="mb-3 border-b border-border pb-2 font-heading text-lg font-bold text-foreground">
                      {group.name}
                    </h2>
                    <ol className="flex list-decimal flex-col gap-1.5 pl-6 marker:text-sm marker:text-muted-foreground">
                      {group.items.map((item) => (
                        <li key={item.slug} className="pl-1">
                          <Link
                            href={`/tanya-jawab/${item.slug}`}
                            className="text-[0.95rem] leading-snug text-foreground hover:text-primary hover:underline"
                          >
                            {item.title}
                          </Link>
                        </li>
                      ))}
                    </ol>
                  </section>
                ))}
              </div>
            </>
          )}
        </div>

        <ArticleSidebar />
      </div>
    </div>
  );
}
