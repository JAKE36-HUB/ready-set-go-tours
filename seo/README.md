# Backlink profile action plan

Report reviewed: December 2026 (Ahrefs screenshot for https://www.readysetgosafaris.com/).

## What the report shows

- Domain Rating 1.4, 473 backlinks from 26 linking websites, 100% dofollow.
- The example link is an auto-generated article on `blognody.com` pointing at an
  old `/trip/...` URL. Similar auto-generated directory pages exist on
  `legit-directory.com`, `directoryio.com` and `worlds-directory.com`.
- This is a spam-link pattern, not editorial authority. The low DR mostly
  reflects a young domain and the absence of genuine editorial links.

## On-site fixes completed

- Legacy `/trip/...` links from the old WordPress site redirect to the closest
  matching live safari instead of the generic package listing.
- Organization structured data now lists the verified Tripadvisor,
  SafariBookings, tourHQ and GetYourGuide profiles in `sameAs`, plus a
  `WebSite` entity.
- Every travel guide now links to three relevant safari packages.

## 1. Disavow the confirmed spam sources

1. Open Google Search Console for `https://www.readysetgosafaris.com/`.
2. Go to **Links** and export the list of external links / top linking sites.
3. Compare it with `seo/disavow.txt` and add any other clearly auto-generated
   spam domains (free-blog farms, generic directories, casino/pharma/loan
   pages). Do **not** disavow legitimate profiles such as Tripadvisor,
   SafariBookings, tourHQ, GetYourGuide, Kenyanlist, SafariFind or
   SafariIntelligence.
4. Upload `seo/disavow.txt` at
   <https://search.google.com/search-console/disavow-links>.
5. Disavowing is a hint, not an instant removal; Google normally ignores links
   like these algorithmically. Do not expect DR to jump from disavowing alone.

## Generative AI Features (Search Console report, Dec 2026)

The Search Console "Performance on Search — Generative AI Features" export
showed 6 clicks and 201 impressions from 18 Sep to 17 Dec 2026, mostly on the
homepage and `/travel-guide/maasai-culture-guide`. To improve AI Overviews /
AI Mode visibility:

- All 10 travel guides were refreshed (19 Dec 2026) with a "Key takeaways"
  summary, fuller question-based H2/H3 sections, and FAQ blocks backed by
  `FAQPage` structured data.
- Guide pages expose `dateModified` and Open Graph `article:modified_time`.
- `/llms.txt` gives AI crawlers a concise site index; `/llms-full.txt` contains
  the full guide text and FAQs in Markdown.
- Guides link to three relevant live safari packages for stronger internal
  linking and clearer topical relevance.

AI visibility is driven mainly by authority, citations and content depth, so
the genuine link-building steps below remain the long-term fix.

## 2. Strengthen genuine profiles (quick wins)

Make sure the company name, phone number, website and address are consistent on:

- Tripadvisor (claim/complete the listing)
- SafariBookings (<https://www.safaribookings.com/p7886>)
- tourHQ (<https://www.tourhq.com/guide/KE66736/readyset-go-tours-and-travel>)
- GetYourGuide listing
- Kenyanlist, SafariFind and SafariIntelligence
- Google Business Profile and Bing Places
- Facebook, Instagram, YouTube, LinkedIn and TikTok bios

Add the website link where the platform allows it. These links are usually
nofollow, but they build brand/entity trust and send real referral traffic.

## 3. Earn links that actually raise DR

Target 2–4 genuine links per month rather than bulk directory submissions:

- **Travel guides and blogs**: pitch original safari advice, photography or
  migration updates to Kenya/Tanzania travel bloggers.
- **Local partnerships**: hotels, camps, lodges and conservancies you work with
  can list you as a recommended ground operator.
- **Tourism bodies**: Kenya Tourism Board / Magical Kenya partner listings,
  Tanzania Tourist Board, local county tourism associations.
- **Expert roundups**: offer quotes to journalists writing East Africa travel
  pieces (e.g. travel Q&A and expert-comment requests).
- **Original resources**: a safari cost guide, migration calendar or
  downloadable packing checklist gives writers something worth citing.
- **Guest posts**: contribute to reputable travel publications with a link back
  to a relevant guide or package page.

Avoid paid link packages, PBNs, comment links and "1000 backlinks" offers —
they repeat the exact problem shown in this report.
