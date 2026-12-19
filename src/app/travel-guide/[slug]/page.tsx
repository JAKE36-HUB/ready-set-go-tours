import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Calendar, User, Tag, Clock, ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { BLOG_POSTS, COMPANY } from "@/lib/constants";
import { GUIDE_ENHANCEMENTS } from "@/lib/articles/guide-enhancements";
import { GUIDE_RELATED_PACKAGES } from "@/lib/guide-related-packages";
import { buildMetaDescription, guideMetaTitle } from "@/lib/seo";
import {
  ArticleJsonLd,
  BreadcrumbJsonLd,
  FaqJsonLd,
} from "@/components/JsonLd";
import { ArticleContent } from "@/components/ArticleContent";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return {};

  const excerpt = post.excerpt.replace(/\s+/g, " ").trim();
  const description =
    post.metaDescription ??
    buildMetaDescription(
      excerpt,
      158,
      excerpt.length < 130 ? "Plan your safari with us." : undefined
    );

  const title = guideMetaTitle(
    slug,
    GUIDE_ENHANCEMENTS[slug]?.title ?? post.title,
    post.metaTitle
  );
  const published = toIsoDate(post.date);
  const modified = GUIDE_ENHANCEMENTS[slug]?.updated ?? published;

  return {
    title: { absolute: title },
    description,
    openGraph: {
      url: `https://www.readysetgosafaris.com/travel-guide/${slug}`,
      title,
      description,
      images: [{ url: post.image }],
      type: "article",
      publishedTime: published,
      modifiedTime: modified,
      authors: [post.author],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [post.image],
    },
    alternates: {
      canonical: `/travel-guide/${slug}`,
    },
  };
}

function toIsoDate(value: string): string | undefined {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

function formatLongDate(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

const READING_TIME: Record<number, string> = {
  1: "8 min read",
  2: "10 min read",
  3: "8 min read",
  4: "6 min read",
  5: "7 min read",
  6: "9 min read",
  7: "7 min read",
  8: "7 min read",
  9: "8 min read",
  10: "6 min read",
  11: "10 min read",
};

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const related = BLOG_POSTS.filter(
    (p) => p.category === post.category && p.id !== post.id
  ).slice(0, 3);
  const relatedPackages = GUIDE_RELATED_PACKAGES[slug] ?? [];
  const enhancement = GUIDE_ENHANCEMENTS[slug];
  const displayTitle = enhancement?.title ?? post.title;
  const sections = enhancement?.sections ?? post.sections;
  const faqs = enhancement?.faqs ?? post.faqs;
  const takeaways = enhancement?.takeaways ?? [];
  const publishedIso = toIsoDate(post.date);
  const modifiedIso = enhancement?.updated ?? publishedIso;
  const publishedLabel = formatLongDate(publishedIso);
  const modifiedLabel = formatLongDate(modifiedIso);

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", item: "/" },
        { name: "Travel Guide", item: "/travel-guide" },
        { name: post.title, item: `/travel-guide/${slug}` },
      ]} />
      <ArticleJsonLd
        title={post.title}
        description={post.excerpt}
        image={post.image}
        url={`/travel-guide/${slug}`}
        datePublished={publishedIso}
        dateModified={modifiedIso}
        authorName={post.author}
      />
      {faqs && faqs.length > 0 && <FaqJsonLd faqs={faqs} />}
      <main className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] flex items-center justify-center overflow-hidden">
        <Image
          src={post.image}
          alt={post.title}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06101C]/65 via-[#06101C]/40 to-[#06101C]/85" />
        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <span className="mb-4 inline-block rounded-full bg-[#F7CE84] px-3 py-1 text-xs font-semibold text-[#0B2A4A]">
            {post.category}
          </span>
          <h1 className="mb-4 font-display text-3xl font-normal leading-tight text-white sm:text-4xl lg:text-5xl">
            {displayTitle}
          </h1>
          <div className="flex items-center justify-center gap-4 text-white/60 text-sm">
            <span className="flex items-center gap-1.5">
              <User className="size-3.5" />
              {post.author}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5" />
              {publishedLabel ?? post.date}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {post.readTime || READING_TIME[post.id] || "8 min read"}
            </span>
          </div>
          {modifiedLabel && modifiedLabel !== publishedLabel && (
            <p className="mt-3 text-xs text-white/60">
              Last updated {modifiedLabel}
            </p>
          )}
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="max-w-3xl mx-auto px-6 pt-6">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="transition-colors hover:text-accent">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <Link href="/travel-guide" className="transition-colors hover:text-accent">
            Travel Guide
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-foreground truncate max-w-[200px]">{post.title}</span>
        </nav>
      </div>

      {/* Content */}
      <article className="max-w-3xl mx-auto px-6 py-12">
        {takeaways.length > 0 && (
          <section
            aria-labelledby="key-takeaways"
            className="mb-10 rounded-2xl bg-muted/40 p-6 ring-1 ring-border sm:p-7"
          >
            <h2
              id="key-takeaways"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-accent"
            >
              Key takeaways
            </h2>
            <ul className="mt-4 space-y-2.5">
              {takeaways.map((point) => (
                <li
                  key={point}
                  className="flex gap-3 text-[15px] leading-relaxed text-foreground/85"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {sections ? (
          <ArticleContent blocks={sections} faqs={faqs} />
        ) : (
          <div className="prose prose-lg dark:prose-invert max-w-none">
            {post.content.map((paragraph, i) => (
              <p key={i} className="text-muted-foreground leading-relaxed mb-6 text-[15px] sm:text-base">
                {paragraph}
              </p>
            ))}
          </div>
        )}

        {/* Tags */}
        <div className="mt-10 flex flex-wrap gap-2 border-t border-border pt-8">
          <Tag className="mt-0.5 size-4 text-muted-foreground" />
          {[post.category, "Kenya", "Safari", "Travel Tips"].map((tag) => (
            <span
              key={tag}
              className="cursor-pointer rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent/10 hover:text-accent"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Author Card */}
        <div className="mt-10 flex items-center gap-4 rounded-2xl bg-card p-6 ring-1 ring-border">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-bold text-white">
            {post.author.split(" ").map((n) => n[0]).join("")}
          </div>
          <div>
            <p className="font-semibold text-foreground">{post.author}</p>
            <p className="text-sm text-muted-foreground">
              Travel Specialist at {COMPANY.shortName}
            </p>
          </div>
        </div>

        {/* Back Link */}
        <div className="mt-10">
          <Link
            href="/travel-guide"
            className="inline-flex items-center gap-2 font-medium text-accent transition-colors hover:text-accent/80"
          >
            <ArrowLeft className="size-4" />
            Back to Travel Guide
          </Link>
        </div>
      </article>

      {/* Related Safaris */}
      {relatedPackages.length > 0 && (
        <section className="mx-auto max-w-3xl px-6 pb-4">
          <div className="rounded-3xl bg-muted/40 p-6 ring-1 ring-border sm:p-8">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Safari ideas
            </span>
            <h2 className="mt-2 font-display text-2xl font-normal leading-tight text-foreground">
              Safaris that pair with this guide
            </h2>
            <div className="mt-6 grid gap-3">
              {relatedPackages.map((pkg) => (
                <Link
                  key={pkg.href}
                  href={pkg.href}
                  className="group flex items-start justify-between gap-4 rounded-2xl bg-card p-4 ring-1 ring-border transition-all duration-300 hover:-translate-y-0.5 hover:ring-primary/40"
                >
                  <span>
                    <span className="block text-sm font-semibold text-foreground transition-colors group-hover:text-accent">
                      {pkg.name}
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {pkg.blurb}
                    </span>
                  </span>
                  <ArrowRight
                    className="mt-0.5 size-4 shrink-0 text-accent transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related Posts */}
      {related.length > 0 && (
        <section className="bg-muted/30 py-16">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="mb-8 text-center font-display text-2xl font-normal text-foreground">
              Related Articles
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link key={r.id} href={`/travel-guide/${r.slug}`}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border transition-all hover:shadow-lg">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        src={r.image}
                        alt={r.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                      <div className="absolute top-3 left-3">
                        <span className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold text-white">
                          {r.category}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col flex-1 p-5">
                      <h3 className="mb-2 line-clamp-2 text-sm font-bold text-foreground transition-colors group-hover:text-accent">
                        {r.title}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 flex-1">
                        {r.excerpt}
                      </p>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
    </>
  );
}
