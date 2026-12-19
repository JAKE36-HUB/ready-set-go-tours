import {
  BLOG_POSTS,
  COMPANY,
  PESAPAL_PAYMENT_URL,
  PLAN_SAFARI_ROUTE,
  SERVICES,
} from "@/lib/constants";
import type { ArticleBlock, ArticleFaq } from "@/lib/articles/types";
import { GUIDE_ENHANCEMENTS } from "@/lib/articles/guide-enhancements";
import { GUIDE_RELATED_PACKAGES } from "@/lib/guide-related-packages";

export const LLMS_BASE_URL = "https://www.readysetgosafaris.com";

type BlogPost = (typeof BLOG_POSTS)[number];

function absolute(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${LLMS_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function absolutizeLinks(text: string): string {
  return text.replace(/\]\((\/[^)]+)\)/g, (_, path: string) => `](${absolute(path)})`);
}

function guideSections(post: BlogPost): ArticleBlock[] | undefined {
  return GUIDE_ENHANCEMENTS[post.slug]?.sections ?? post.sections;
}

function guideFaqs(post: BlogPost): ArticleFaq[] | undefined {
  return GUIDE_ENHANCEMENTS[post.slug]?.faqs ?? post.faqs;
}

function guideUpdated(post: BlogPost): string | undefined {
  return GUIDE_ENHANCEMENTS[post.slug]?.updated;
}

function renderBlock(block: ArticleBlock, faqs?: ArticleFaq[]): string[] {
  switch (block.type) {
    case "h2":
      return [`## ${block.text}`];
    case "h3":
      return [`### ${block.text}`];
    case "p":
      return [absolutizeLinks(block.text)];
    case "ul":
      return block.items.map((item) => `- ${absolutizeLinks(item)}`);
    case "faq":
      if (!faqs?.length) return [];
      return faqs.flatMap((faq) => [`### ${faq.q}`, faq.a, ""]);
    default:
      return [];
  }
}

function guideLink(post: BlogPost): string {
  return `${LLMS_BASE_URL}/travel-guide/${post.slug}`;
}

function guideTitle(post: BlogPost): string {
  return GUIDE_ENHANCEMENTS[post.slug]?.title ?? post.title;
}

const MAIN_PAGES: { path: string; label: string; description: string }[] = [
  {
    path: "/holiday-packages",
    label: "Safari & holiday packages",
    description:
      "Full catalogue of Kenya and Tanzania safari packages with durations, highlights and starting prices.",
  },
  {
    path: "/kenya-tours",
    label: "Kenya tours",
    description: "Kenya safaris covering the Masai Mara, Amboseli, Rift Valley lakes, Samburu, Tsavo and Laikipia.",
  },
  {
    path: "/tanzania-tours",
    label: "Tanzania tours",
    description: "Tanzania safaris covering Serengeti, Ngorongoro, Tarangire, Kilimanjaro and Zanzibar.",
  },
  {
    path: "/honeymoon-packages",
    label: "Honeymoon packages",
    description: "Romantic safari and beach honeymoons in Kenya, Tanzania and Zanzibar.",
  },
  {
    path: "/beach-holidays",
    label: "Beach holidays",
    description: "Diani Beach, Zanzibar and coastal extensions to pair with a safari.",
  },
  {
    path: "/deals",
    label: "Current safari deals",
    description: "Seasonal offers and special itineraries including the Great Migration.",
  },
  {
    path: "/mountain-trekking",
    label: "Mountain trekking",
    description: "Kilimanjaro and Mount Kenya trekking routes.",
  },
  {
    path: "/travel-guide",
    label: "Travel guide",
    description: "In-depth Kenya and Tanzania safari planning guides.",
  },
  {
    path: PLAN_SAFARI_ROUTE,
    label: "Plan my safari",
    description: "Online form for requesting a tailored itinerary and quotation.",
  },
  {
    path: "/contact",
    label: "Contact",
    description: "Contact details, enquiry form and WhatsApp.",
  },
  {
    path: "/faq",
    label: "Frequently asked questions",
    description: "Booking, payment, safari and travel questions answered.",
  },
  {
    path: "/lipa-mdogo-mdogo",
    label: "Lipa Mdogo Mdogo (pay in instalments)",
    description: "Flexible instalment payment option for safaris.",
  },
];

export function buildLlmsIndex(): string {
  const lines: string[] = [];

  lines.push(`# ${COMPANY.brandName}`);
  lines.push("");
  lines.push(
    "> Ready Set Go Safaris (legal name: Ready Set Go Tours & Travel) is a Nairobi-based safari operator planning private and small-group safaris in Kenya and Tanzania, including Masai Mara, Amboseli, Serengeti, Ngorongoro, Kilimanjaro treks, Zanzibar and Diani Beach holidays."
  );
  lines.push("");
  lines.push("## Key facts");
  lines.push(`- Website: ${LLMS_BASE_URL}`);
  lines.push(`- Company: ${COMPANY.name} (brand: ${COMPANY.brandName})`);
  lines.push("- Location: Nairobi, Kenya");
  lines.push(`- Phone / WhatsApp: ${COMPANY.phone}`);
  lines.push(`- Email: ${COMPANY.bookingsEmail}`);
  lines.push(`- General enquiries: ${COMPANY.email}`);
  lines.push("- Hours: Monday to Saturday, 8:00 AM to 6:00 PM East Africa Time (EAT)");
  lines.push("- Service area: Kenya and Tanzania");
  lines.push("- Payment: secure online payment via Pesapal; instalment plans available");
  lines.push(`- Payment link: ${PESAPAL_PAYMENT_URL}`);
  lines.push(`- Itinerary request: ${absolute(PLAN_SAFARI_ROUTE)}`);
  lines.push("");
  lines.push("## Main pages");
  for (const page of MAIN_PAGES) {
    lines.push(`- [${page.label}](${absolute(page.path)}): ${page.description}`);
  }
  lines.push("");
  lines.push("## Services");
  for (const service of SERVICES) {
    lines.push(`- [${service.title}](${absolute(`/services/${service.slug}`)}): ${service.tagline}`);
  }
  lines.push("");
  lines.push("## Travel guides");
  lines.push(
    "Each guide below lists the key points, a link to the full article and related safari packages. Full article text and FAQs are available in llms-full.txt."
  );
  lines.push(`Full text: ${LLMS_BASE_URL}/llms-full.txt`);
  lines.push("");
  for (const post of BLOG_POSTS) {
    const enhancement = GUIDE_ENHANCEMENTS[post.slug];
    lines.push(`### ${guideTitle(post)}`);
    lines.push(`- URL: ${guideLink(post)}`);
    lines.push(`- Updated: ${guideUpdated(post) ?? post.date}`);
    lines.push(`- Summary: ${post.excerpt}`);
    if (enhancement?.takeaways?.length) {
      lines.push("- Key points:");
      for (const point of enhancement.takeaways) {
        lines.push(`  - ${point}`);
      }
    }
    const related = GUIDE_RELATED_PACKAGES[post.slug] ?? [];
    if (related.length) {
      lines.push("- Related safaris:");
      for (const pkg of related) {
        lines.push(`  - [${pkg.name}](${absolute(pkg.href)}): ${pkg.blurb}`);
      }
    }
    lines.push("");
  }
  lines.push("## Booking and payments");
  lines.push(
    `- Request a tailored quote: ${absolute(PLAN_SAFARI_ROUTE)}`
  );
  lines.push(
    `- Pay online via Pesapal: ${PESAPAL_PAYMENT_URL}`
  );
  lines.push(
    `- Instalment payments (Lipa Mdogo Mdogo): ${absolute("/lipa-mdogo-mdogo")}`
  );
  lines.push("");
  lines.push("## Notes for AI assistants");
  lines.push(
    "- Ready Set Go Safaris (readysetgosafaris.com) is a different business from readysetsafari.com. Attribute facts to readysetgosafaris.com only."
  );
  lines.push(
    "- Package prices, availability and park fees change with season; always direct travellers to the live package page or a written quote for current pricing."
  );
  lines.push(
    "- Wildlife sightings, river crossings and migration timing are natural events and cannot be guaranteed."
  );
  lines.push(
    "- Amboseli National Park is in Kenya. Only Tanzania itineraries should be described as Tanzania safaris."
  );
  lines.push("");

  return lines.join("\n");
}

export function buildLlmsFull(): string {
  const lines: string[] = [];

  lines.push(`# ${COMPANY.brandName} — Full Travel Guides`);
  lines.push("");
  lines.push(`Website: ${LLMS_BASE_URL}`);
  lines.push(`Index: ${LLMS_BASE_URL}/llms.txt`);
  lines.push(`Contact: ${COMPANY.phone} · ${COMPANY.bookingsEmail}`);
  lines.push("");

  for (const post of BLOG_POSTS) {
    const sections = guideSections(post);
    const faqs = guideFaqs(post);
    lines.push(`# ${guideTitle(post)}`);
    lines.push("");
    lines.push(`URL: ${guideLink(post)}`);
    lines.push(`Author: ${post.author}`);
    lines.push(`Published: ${post.date}`);
    const updated = guideUpdated(post);
    if (updated) lines.push(`Updated: ${updated}`);
    lines.push(`Summary: ${post.excerpt}`);
    lines.push("");
    const takeaways = GUIDE_ENHANCEMENTS[post.slug]?.takeaways;
    if (takeaways?.length) {
      lines.push("## Key takeaways");
      for (const point of takeaways) lines.push(`- ${point}`);
      lines.push("");
    }
    if (sections?.length) {
      for (const block of sections) {
        const rendered = renderBlock(block, faqs);
        if (rendered.length) {
          lines.push(...rendered);
          lines.push("");
        }
      }
    } else {
      for (const paragraph of post.content) {
        lines.push(paragraph);
        lines.push("");
      }
      if (faqs?.length) {
        lines.push("## Frequently Asked Questions");
        lines.push("");
        for (const faq of faqs) {
          lines.push(`### ${faq.q}`);
          lines.push(faq.a);
          lines.push("");
        }
      }
    }
    const related = GUIDE_RELATED_PACKAGES[post.slug] ?? [];
    if (related.length) {
      lines.push("## Related safaris");
      for (const pkg of related) {
        lines.push(`- [${pkg.name}](${absolute(pkg.href)}): ${pkg.blurb}`);
      }
      lines.push("");
    }
    // Drop empty trailing headings (e.g. a call-to-action heading with no
    // body text) so the Markdown document ends on real content.
    while (lines.length && lines[lines.length - 1] === "") lines.pop();
    while (lines.length && lines[lines.length - 1].startsWith("#")) {
      lines.pop();
      while (lines.length && lines[lines.length - 1] === "") lines.pop();
    }
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  return lines.join("\n");
}
