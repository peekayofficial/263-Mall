import Link from "next/link";
import { Newspaper } from "lucide-react";
import { readDB } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function NewsIndexPage() {
  const db = await readDB();
  const articles = [...db.news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="border-b border-[#e6e0ee] pb-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3b0a66]">
            <Newspaper className="h-3.5 w-3.5 text-[#f5a623]" />
            <span>ZimBusiness News</span>
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#1a0b2e]">
            Zimbabwe Commerce, SMEs &amp; Market Updates
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5b516a]">
            Coverage on local retail, digital payments, entrepreneur spotlights, and updates from
            263 Mall partner businesses.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/news/${article.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#e6e0ee] bg-white transition hover:border-[#3b0a66]/50"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#1a0b2e]">
                <img
                  src={article.image}
                  alt={article.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#3b0a66]">{article.category}</span>
                  <span className="text-[#5b516a]">{article.readMinutes} min read</span>
                </div>
                <h2 className="mt-2 text-lg font-extrabold leading-snug text-[#1a0b2e] group-hover:text-[#3b0a66]">
                  {article.title}
                </h2>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#5b516a]">
                  {article.summary}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#e6e0ee] pt-3 text-xs font-semibold text-[#5b516a]">
                  <span>{article.author}</span>
                  <span className="font-bold text-[#3b0a66]">Read →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
