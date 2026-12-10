import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { readDB } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readDB();
  const article = db.news.find((n) => n.slug === slug);
  if (!article) notFound();

  const relatedBusiness = article.businessId
    ? db.businesses.find((b) => b.id === article.businessId)
    : undefined;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3b0a66] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to ZimBusiness News</span>
        </Link>

        <div className="mt-5 flex items-center gap-3 text-xs font-bold">
          <span className="rounded-full bg-[#3b0a66] px-3 py-1 text-white">
            {article.category}
          </span>
          <span className="text-[#5b516a]">
            {new Date(article.publishedAt).toLocaleDateString("en-ZW", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
          <span className="text-[#5b516a]">· {article.readMinutes} min read</span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1a0b2e] sm:text-4xl">
          {article.title}
        </h1>
        <p className="mt-3 text-base font-medium leading-relaxed text-[#5b516a]">
          {article.summary}
        </p>
        <p className="mt-3 text-xs font-bold text-[#3b0a66]">By {article.author}</p>

        <div className="mt-6 aspect-[16/9] overflow-hidden rounded-2xl border border-[#e6e0ee] bg-[#1a0b2e]">
          <img src={article.image} alt={article.title} className="h-full w-full object-cover" />
        </div>

        <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-[#2c1f3d]">
          {article.content.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {relatedBusiness && (
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#e6e0ee] bg-white p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#3b0a66]">
                Featured in this story
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#1a0b2e]">{relatedBusiness.name}</p>
              <p className="text-xs text-[#5b516a]">{relatedBusiness.address}</p>
            </div>
            <Link
              href={`/businesses/${relatedBusiness.slug}`}
              className="rounded-xl bg-[#3b0a66] px-5 py-2.5 text-xs font-bold text-white"
            >
              Visit Storefront →
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
