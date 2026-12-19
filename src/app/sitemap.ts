import type { MetadataRoute } from "next";
import { BLOG_POSTS, SERVICES } from "@/lib/constants";
import { GUIDE_ENHANCEMENTS } from "@/lib/articles/guide-enhancements";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { isPackageHidden } from "@/lib/hidden-packages";
import { isDuplicateDeal } from "@/lib/deal-package-map";

export const revalidate = 3600;

const baseUrl = "https://www.readysetgosafaris.com";

async function fetchDynamicUrls(): Promise<
  { url: string; lastModified?: string }[]
> {
  try {
    const sb = getSupabaseAdmin();
    const [pkgs, deals, honeymoons] = await Promise.all([
      sb.from("tour_packages").select("slug,updated_at"),
      sb.from("deals").select("slug,updated_at"),
      sb.from("honeymoon_packages").select("slug,updated_at"),
    ]);

    const map = (rows: { slug: string; updated_at?: string }[] | null, prefix: string) =>
      (rows ?? []).map((r) => ({
        url: `${baseUrl}/${prefix}/${r.slug}`,
        lastModified: r.updated_at,
      }));

    return [
      ...map((pkgs.data ?? []).filter((r) => !isPackageHidden(r.slug)), "holiday-packages"),
      // Duplicate deal slugs 308-redirect to their holiday package page, so
      // they must not be listed as separate canonical URLs in the sitemap.
      ...map((deals.data ?? []).filter((r) => !isDuplicateDeal(r.slug)), "deals"),
      ...map(honeymoons.data, "honeymoon-packages"),
    ];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const dynamic = await fetchDynamicUrls();

  const blogEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => {
    const lastModified = GUIDE_ENHANCEMENTS[post.slug]?.updated ?? post.date;
    const parsed = new Date(lastModified);
    return {
      url: `${baseUrl}/travel-guide/${post.slug}`,
      lastModified: Number.isNaN(parsed.getTime()) ? new Date() : parsed,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    };
  });

  const serviceEntries: MetadataRoute.Sitemap = SERVICES.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/kenya-tours`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tanzania-tours`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/holiday-packages`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/beach-holidays`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/deals`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/honeymoon-packages`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/gallery`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/travel-guide`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    ...blogEntries,
    ...serviceEntries,
    ...dynamic,
    {
      url: `${baseUrl}/mountain-trekking`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/testimonials`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/plan-my-safari`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/lipa-mdogo-mdogo`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    },
  ];
}
