"use client";

// src/components/blog/BlogCard.tsx
import Link from "next/link";
import { jsx, jsxs } from "react/jsx-runtime";
function formatDate(date, locale) {
  return new Date(date).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}
function BlogCard({ slug, title, content, heroImageUrl, seoDesc, createdAt, locale, localePrefix, author, imageComponent: Img }) {
  const date = formatDate(createdAt, locale);
  const isoDate2 = new Date(createdAt).toISOString();
  const preview = seoDesc ?? content.replace(/<[^>]*>/g, "").slice(0, 160) + "...";
  const prefix = localePrefix ?? `/${locale}`;
  return /* @__PURE__ */ jsx("article", { itemScope: true, itemType: "https://schema.org/BlogPosting", children: /* @__PURE__ */ jsxs(Link, { href: `${prefix}/blog/${slug}`, className: "card bg-base-100 shadow-sm border border-base-200 hover:shadow-md transition-shadow group", children: [
    heroImageUrl && /* @__PURE__ */ jsx("figure", { className: Img ? "relative aspect-video overflow-hidden" : "aspect-video overflow-hidden", children: Img ? /* @__PURE__ */ jsx(
      Img,
      {
        src: heroImageUrl,
        alt: title,
        fill: true,
        sizes: "(min-width: 1024px) 384px, (min-width: 768px) 50vw, 100vw",
        className: "object-cover group-hover:scale-105 transition-transform duration-300"
      }
    ) : /* @__PURE__ */ jsx(
      "img",
      {
        src: heroImageUrl,
        alt: title,
        className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      }
    ) }),
    /* @__PURE__ */ jsxs("div", { className: "card-body", children: [
      /* @__PURE__ */ jsx("time", { className: "text-xs text-base-content/50", dateTime: isoDate2, children: date }),
      author && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-xs text-base-content/60", children: [
        author.avatarUrl && Img ? /* @__PURE__ */ jsx(
          Img,
          {
            src: author.avatarUrl,
            alt: "",
            width: 20,
            height: 20,
            className: "w-5 h-5 rounded-full object-cover"
          }
        ) : author.avatarUrl ? /* @__PURE__ */ jsx(
          "img",
          {
            src: author.avatarUrl,
            alt: "",
            className: "w-5 h-5 rounded-full object-cover"
          }
        ) : /* @__PURE__ */ jsx("span", { className: "w-5 h-5 rounded-full bg-base-300 text-base-content/70 flex items-center justify-center text-[10px] font-semibold", children: author.name.charAt(0).toUpperCase() }),
        /* @__PURE__ */ jsx("span", { children: author.name })
      ] }),
      /* @__PURE__ */ jsx("h2", { className: "card-title text-lg group-hover:text-primary transition-colors", children: title }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-base-content/70 line-clamp-3", children: preview })
    ] })
  ] }) });
}

// src/components/blog/BlogContent.tsx
import { marked } from "marked";

// ../types/src/json-ld.ts
function normalizeLdKeywords(value) {
  let list = value;
  if (typeof value === "string") {
    const text2 = value.trim();
    if (!text2) return [];
    try {
      list = JSON.parse(text2);
    } catch {
      list = text2.split(",");
    }
    if (typeof list === "string") list = list.split(",");
    else if (!Array.isArray(list)) return [];
  }
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const item of list) {
    if (typeof item !== "string") continue;
    const k = item.trim();
    if (k) out.push(k);
  }
  return out;
}
function omitEmpty(obj) {
  const out = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value == null) continue;
    if (typeof value === "string" && value.trim() === "") continue;
    if (Array.isArray(value) && value.length === 0) continue;
    out[key] = value;
  }
  return out;
}
function isoDate(value) {
  if (value == null) return null;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}
var CJK_CHAR = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff66-\uff9f\uac00-\ud7af]/;
function countLdWords(text2) {
  let cjk = 0;
  let plain = "";
  for (const ch of text2) {
    if (CJK_CHAR.test(ch)) cjk += 1;
    else plain += ch;
  }
  const latin = plain.trim() === "" ? 0 : plain.trim().split(/\s+/).length;
  return cjk + latin;
}
function stripMarkdown(md) {
  return md.replace(/```[\s\S]*?```/g, " ").replace(/`([^`]*)`/g, "$1").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/^\s{0,3}>\s?/gm, "").replace(/^\s{0,3}[-*+]\s+/gm, "").replace(/^\s{0,3}\d+\.\s+/gm, "").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/__([^_]+)__/g, "$1").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
var LD_JSON_SCRIPT_RAW = /<script\b[^>]*application\/ld\+json[^>]*>[\s\S]*?<\/script\s*>/gi;
var LD_JSON_SCRIPT_ESCAPED = /&lt;script\b(?:(?!&gt;)[\s\S])*?application\/ld\+json(?:(?!&gt;)[\s\S])*?&gt;[\s\S]*?&lt;\/script\s*&gt;/gi;
var FENCE_LINE = /^\s{0,3}(```|~~~)/;
function stripJsonLdScriptBlocks(markdown) {
  if (!markdown) return { content: markdown ?? "", removed: 0 };
  const segments = [];
  let inFence = false;
  for (const line of markdown.split("\n")) {
    const isFenceMarker = FENCE_LINE.test(line);
    const fenced = inFence || isFenceMarker;
    const last = segments[segments.length - 1];
    if (last && last.fenced === fenced) last.lines.push(line);
    else segments.push({ fenced, lines: [line] });
    if (isFenceMarker) inFence = !inFence;
  }
  let removed = 0;
  const count = () => {
    removed += 1;
    return "";
  };
  const rebuilt = segments.map((segment) => {
    const text2 = segment.lines.join("\n");
    if (segment.fenced) return text2;
    return text2.replace(LD_JSON_SCRIPT_RAW, count).replace(LD_JSON_SCRIPT_ESCAPED, count);
  }).join("\n");
  if (removed === 0) return { content: markdown, removed: 0 };
  return { content: rebuilt.replace(/\n{3,}/g, "\n\n").trimEnd(), removed };
}
var INTERROGATIVE_OPENERS = /^(how|what|why|when|where|who|whom|whose|which|can|could|should|shall|do|does|did|is|are|was|were|will|would|may|might|must|am)\b/i;
var MIN_ANSWER_CHARS = 40;
var MAX_ANSWER_CHARS = 1200;
var MIN_FAQ_PAIRS = 2;
var MAX_FAQ_PAIRS = 20;
function isQuestionHeading(text2) {
  const t = text2.trim();
  if (t.length < 8 || t.length > 200) return false;
  if (t.endsWith("?") || t.endsWith("\uFF1F")) return true;
  return INTERROGATIVE_OPENERS.test(t);
}
function extractFaqPairs(markdown) {
  if (!markdown) return [];
  const { content } = stripJsonLdScriptBlocks(markdown);
  const lines = content.split(/\r?\n/);
  const pairs = [];
  let current = null;
  let inFence = false;
  const flush = () => {
    if (!current) return;
    const answer = stripMarkdown(current.body.join("\n"));
    if (answer.length >= MIN_ANSWER_CHARS) {
      pairs.push({
        question: current.question,
        answer: answer.length > MAX_ANSWER_CHARS ? `${answer.slice(0, MAX_ANSWER_CHARS).replace(/\s+\S*$/, "")}\u2026` : answer
      });
    }
    current = null;
  };
  for (const line of lines) {
    if (/^\s{0,3}```/.test(line)) {
      inFence = !inFence;
      if (current) current.body.push(line);
      continue;
    }
    if (inFence) {
      if (current) current.body.push(line);
      continue;
    }
    const heading = /^\s{0,3}(#{2,4})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const text2 = stripMarkdown(heading[2]);
      if (current && level <= current.level) flush();
      if (isQuestionHeading(text2)) {
        current = { question: text2, level, body: [] };
      }
      continue;
    }
    if (current) current.body.push(line);
  }
  flush();
  return pairs.length >= MIN_FAQ_PAIRS ? pairs.slice(0, MAX_FAQ_PAIRS) : [];
}
var CONTEXT = "https://schema.org";
function buildPostalAddressLd(address) {
  if (!address) return null;
  if (typeof address === "string") {
    const trimmed = address.trim();
    if (!trimmed) return null;
    return { "@type": "PostalAddress", streetAddress: trimmed };
  }
  const street = [address.street, address.street2].filter((p) => p && p.trim()).join(", ");
  const node = omitEmpty({
    "@type": "PostalAddress",
    streetAddress: street || address.streetAddress || null,
    addressLocality: address.city ?? address.addressLocality ?? null,
    addressRegion: address.region ?? address.addressRegion ?? null,
    postalCode: address.postalCode ?? null,
    addressCountry: address.country ?? address.addressCountry ?? null
  });
  return Object.keys(node).length > 1 ? node : null;
}
function buildOrganizationLd(business) {
  const name = business.name?.trim();
  if (!name) return null;
  const sameAs = (business.sameAs ?? []).filter((u) => typeof u === "string" && u.trim() !== "").map((u) => u.trim());
  const node = {
    "@context": CONTEXT,
    "@type": business.localBusiness ? "LocalBusiness" : "Organization",
    ...omitEmpty({
      name,
      description: business.description ?? null,
      url: business.url ?? null,
      telephone: business.telephone ?? null,
      email: business.email ?? null,
      logo: business.logo ?? null,
      sameAs: sameAs.length > 0 ? Array.from(new Set(sameAs)) : null
    })
  };
  const address = buildPostalAddressLd(business.address);
  if (address) node.address = address;
  if (business.localBusiness) {
    const hours = buildOpeningHoursSpecificationLd(business.openingHours);
    if (hours.length > 0) node.openingHoursSpecification = hours;
  }
  return node;
}
var LD_DAYS = [
  ["mon", "Monday"],
  ["tue", "Tuesday"],
  ["wed", "Wednesday"],
  ["thu", "Thursday"],
  ["fri", "Friday"],
  ["sat", "Saturday"],
  ["sun", "Sunday"]
];
function buildOpeningHoursSpecificationLd(hours) {
  if (!hours) return [];
  const groups = [];
  for (const [key, label] of LD_DAYS) {
    const day = hours[key];
    const opens = day?.open?.trim();
    const closes = day?.close?.trim();
    if (!day || day.closed || !opens || !closes) continue;
    const group = groups.find((g) => g.opens === opens && g.closes === closes);
    if (group) group.days.push(label);
    else groups.push({ days: [label], opens, closes });
  }
  return groups.map((g) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: g.days,
    opens: g.opens,
    closes: g.closes
  }));
}
function buildLocalBusinessLd(business) {
  return buildOrganizationLd({ ...business, localBusiness: true });
}
function buildArticleLd(article) {
  const node = {
    "@context": CONTEXT,
    "@type": article.type ?? "BlogPosting",
    ...omitEmpty({
      headline: article.headline ?? null,
      description: article.description ?? null,
      image: article.image ?? null,
      url: article.url ?? null,
      datePublished: isoDate(article.datePublished),
      dateModified: isoDate(article.dateModified) ?? isoDate(article.datePublished),
      inLanguage: article.inLanguage ?? null,
      keywords: normalizeLdKeywords(article.keywords).join(", ") || null
    })
  };
  if (article.url) {
    node.mainEntityOfPage = { "@type": "WebPage", "@id": article.url };
  }
  if (article.body) {
    const words = countLdWords(stripMarkdown(article.body));
    if (words > 0) node.wordCount = words;
  }
  if (article.author?.name) {
    node.author = omitEmpty({
      "@type": "Person",
      name: article.author.name,
      url: article.author.url ?? null,
      image: article.author.image ?? null
    });
  }
  if (article.publisher?.name) {
    node.publisher = omitEmpty({
      "@type": "Organization",
      name: article.publisher.name.trim(),
      url: article.publisher.url ?? null,
      logo: article.publisher.logo ?? null
    });
  }
  return node;
}
function buildFaqPageLd(pairs) {
  const usable = pairs.filter((p) => p.question.trim() && p.answer.trim());
  if (usable.length < MIN_FAQ_PAIRS) return null;
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    mainEntity: usable.slice(0, MAX_FAQ_PAIRS).map((p) => ({
      "@type": "Question",
      name: p.question.trim(),
      acceptedAnswer: { "@type": "Answer", text: p.answer.trim() }
    }))
  };
}
function buildBreadcrumbListLd(items) {
  const usable = items.filter((i) => i.name.trim());
  if (usable.length < 2) return null;
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: usable.map((item, index2) => ({
      "@type": "ListItem",
      position: index2 + 1,
      name: item.name.trim(),
      ...item.url ? { item: item.url } : {}
    }))
  };
}
function buildBlogPostingGraph(input) {
  const nodes = [
    buildArticleLd({ ...input, body: input.body ?? input.content ?? null })
  ];
  const pairs = input.faqPairs ?? (input.content ? extractFaqPairs(input.content) : []);
  const faq = buildFaqPageLd(pairs);
  if (faq) nodes.push(faq);
  const crumbs = buildBreadcrumbListLd(input.breadcrumbs ?? []);
  if (crumbs) nodes.push(crumbs);
  return nodes;
}
function blogBreadcrumbs(options) {
  const { siteName, siteUrl, postTitle, postUrl } = options;
  if (!siteUrl || !postTitle) return [];
  let origin;
  let blogUrl;
  try {
    const parsed = new URL(siteUrl);
    origin = parsed.origin;
    if (postUrl) {
      const p = new URL(postUrl);
      const segments = p.pathname.split("/").filter(Boolean);
      segments.pop();
      blogUrl = `${p.origin}/${segments.join("/")}`.replace(/\/+$/, "") || p.origin;
    } else {
      blogUrl = `${origin}/blog`;
    }
  } catch {
    return [];
  }
  if (blogUrl === origin) {
    return [
      { name: siteName?.trim() || "Home", url: origin },
      { name: postTitle.trim(), ...postUrl ? { url: postUrl } : {} }
    ];
  }
  return [
    { name: siteName?.trim() || "Home", url: origin },
    { name: options.blogLabel ?? "Blog", url: blogUrl },
    { name: postTitle.trim(), ...postUrl ? { url: postUrl } : {} }
  ];
}
function serializeJsonLd(data, pretty = false) {
  const payload = Array.isArray(data) && data.length === 1 ? data[0] : data;
  return JSON.stringify(payload, null, pretty ? 2 : 0).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

// src/seo/json-ld.ts
function toBusinessInput(config) {
  return {
    name: config.name,
    description: config.description,
    url: config.website,
    telephone: config.phone,
    email: config.email,
    // The Turso column already stores schema.org-shaped keys; the builder
    // accepts both that and the platform's typed PostalAddress parts.
    address: config.address ?? null
  };
}
function buildBlogPostingNodes(post, author, business, options) {
  const siteUrl = options?.siteUrl ?? business?.website ?? null;
  const breadcrumbs = blogBreadcrumbs({
    siteName: options?.siteName ?? business?.name ?? null,
    siteUrl,
    postTitle: post.title,
    postUrl: options?.url ?? null
  });
  return buildBlogPostingGraph({
    headline: post.seoTitle ?? post.title,
    description: post.seoDesc,
    image: post.heroImageUrl,
    url: options?.url ?? null,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: post.language,
    keywords: post.keywords,
    content: post.content,
    breadcrumbs,
    ...author ? { author: { name: author.name, url: author.websiteUrl, image: author.avatarUrl } } : {},
    ...business ? { publisher: toBusinessInput(business) } : {}
  });
}
function buildLocalBusinessLd2(config) {
  return buildOrganizationLd({ ...toBusinessInput(config), localBusiness: true });
}
function buildOrganizationLdFromConfig(config) {
  return buildOrganizationLd(toBusinessInput(config));
}

// src/seo/JsonLd.tsx
import { jsx as jsx2 } from "react/jsx-runtime";
function JsonLd({ data }) {
  if (Array.isArray(data) && data.length === 0) return null;
  return /* @__PURE__ */ jsx2(
    "script",
    {
      type: "application/ld+json",
      dangerouslySetInnerHTML: { __html: serializeJsonLd(data) }
    }
  );
}

// src/seo/MetaTags.tsx
import Head from "next/head";
import { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
function MetaTags({ title, description, image, url, type = "article" }) {
  return /* @__PURE__ */ jsxs2(Head, { children: [
    title && /* @__PURE__ */ jsx3("meta", { property: "og:title", content: title }),
    description && /* @__PURE__ */ jsx3("meta", { property: "og:description", content: description }),
    image && /* @__PURE__ */ jsx3("meta", { property: "og:image", content: image }),
    url && /* @__PURE__ */ jsx3("meta", { property: "og:url", content: url }),
    /* @__PURE__ */ jsx3("meta", { property: "og:type", content: type }),
    /* @__PURE__ */ jsx3("meta", { name: "twitter:card", content: image ? "summary_large_image" : "summary" }),
    title && /* @__PURE__ */ jsx3("meta", { name: "twitter:title", content: title }),
    description && /* @__PURE__ */ jsx3("meta", { name: "twitter:description", content: description }),
    image && /* @__PURE__ */ jsx3("meta", { name: "twitter:image", content: image })
  ] });
}

// src/components/blog/BlogContent.tsx
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
function BlogContent({
  html,
  post,
  author,
  business,
  canonicalUrl,
  siteUrl,
  siteName,
  disableMeta,
  disableJsonLd,
  articleLdOnly
}) {
  const nodes = post && !disableJsonLd ? buildBlogPostingNodes(post, author, business, {
    ...canonicalUrl ? { url: canonicalUrl } : {},
    ...siteUrl !== void 0 ? { siteUrl } : {},
    ...siteName !== void 0 ? { siteName } : {}
  }) : [];
  const jsonLd = articleLdOnly ? nodes.slice(0, 1) : nodes;
  const body = stripJsonLdScriptBlocks(html).content;
  return /* @__PURE__ */ jsxs3("article", { itemScope: true, itemType: "https://schema.org/BlogPosting", children: [
    jsonLd.length > 0 && /* @__PURE__ */ jsx4(JsonLd, { data: jsonLd }),
    post && !disableMeta && /* @__PURE__ */ jsx4(
      MetaTags,
      {
        title: post.seoTitle ?? post.title,
        description: post.seoDesc,
        image: post.heroImageUrl,
        ...canonicalUrl ? { url: canonicalUrl } : {},
        type: "article"
      }
    ),
    /* @__PURE__ */ jsx4(
      "div",
      {
        className: "prose prose-lg max-w-none",
        dangerouslySetInnerHTML: { __html: marked.parse(body, { async: false }) }
      }
    )
  ] });
}

// src/components/blog/BlogList.tsx
import { useState, useMemo } from "react";
import Link2 from "next/link";

// src/components/blog/BlogSearch.tsx
import { jsx as jsx5, jsxs as jsxs4 } from "react/jsx-runtime";
function BlogSearch({
  value,
  onChange,
  placeholder
}) {
  return /* @__PURE__ */ jsx5("div", { className: "mb-8", children: /* @__PURE__ */ jsx5("search", { children: /* @__PURE__ */ jsxs4("div", { className: "relative max-w-md mx-auto", children: [
    /* @__PURE__ */ jsx5(
      "input",
      {
        type: "search",
        role: "searchbox",
        "aria-label": "Search blog posts",
        placeholder,
        value,
        onChange: (e) => onChange(e.target.value),
        className: "input input-bordered w-full pl-10"
      }
    ),
    /* @__PURE__ */ jsx5(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        strokeWidth: 1.5,
        stroke: "currentColor",
        className: "w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40",
        "aria-hidden": "true",
        children: /* @__PURE__ */ jsx5(
          "path",
          {
            strokeLinecap: "round",
            strokeLinejoin: "round",
            d: "m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607z"
          }
        )
      }
    )
  ] }) }) });
}

// src/components/blog/BlogList.tsx
import { Fragment, jsx as jsx6, jsxs as jsxs5 } from "react/jsx-runtime";
var BLOG_POSTS_PER_PAGE = 9;
function BlogList({
  posts,
  locale,
  localePrefix,
  translations,
  authors,
  page,
  paginationBasePath,
  postsPerPage,
  imageComponent
}) {
  const perPage = postsPerPage ?? BLOG_POSTS_PER_PAGE;
  const [search, setSearch] = useState("");
  const [clientPage, setClientPage] = useState(1);
  const searching = search.trim().length > 0;
  const linkMode = paginationBasePath !== void 0 && !searching;
  const currentPage = linkMode ? Math.max(1, page ?? 1) : clientPage;
  const authorMap = useMemo(() => {
    if (!authors) return null;
    const map = /* @__PURE__ */ new Map();
    for (const a of authors) map.set(a.id, a);
    return map;
  }, [authors]);
  const filtered = useMemo(() => {
    if (!search.trim()) return posts;
    const q = search.toLowerCase();
    return posts.filter(
      (p) => p.title.toLowerCase().includes(q) || p.seoDesc && p.seoDesc.toLowerCase().includes(q)
    );
  }, [posts, search]);
  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);
  const pageHref = (p) => p <= 1 ? paginationBasePath : `${paginationBasePath}/page/${p}`;
  return /* @__PURE__ */ jsxs5("section", { "aria-label": "Blog posts", children: [
    /* @__PURE__ */ jsx6(
      BlogSearch,
      {
        value: search,
        onChange: (v) => {
          setSearch(v);
          setClientPage(1);
        },
        placeholder: translations.searchPlaceholder
      }
    ),
    paginated.length === 0 ? /* @__PURE__ */ jsxs5("div", { className: "text-center py-16 text-base-content/50", children: [
      /* @__PURE__ */ jsx6("p", { className: "text-lg", children: translations.noPostsMessage }),
      search && /* @__PURE__ */ jsx6(
        "button",
        {
          onClick: () => setSearch(""),
          className: "btn btn-ghost btn-sm mt-2",
          children: translations.clearSearchLabel
        }
      )
    ] }) : /* @__PURE__ */ jsx6("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: paginated.map((post) => {
      const author = authorMap && post.authorId ? authorMap.get(post.authorId) ?? null : null;
      const cardAuthor = author ? { name: author.name, slug: author.slug, avatarUrl: author.avatarUrl } : null;
      return /* @__PURE__ */ jsx6(
        BlogCard,
        {
          ...post,
          locale,
          ...localePrefix !== void 0 ? { localePrefix } : {},
          author: cardAuthor,
          ...imageComponent ? { imageComponent } : {}
        },
        post.slug
      );
    }) }),
    totalPages > 1 && /* @__PURE__ */ jsx6("div", { className: "flex justify-center mt-8", children: /* @__PURE__ */ jsx6("nav", { "aria-label": "Blog pagination", className: "join", children: linkMode ? /* @__PURE__ */ jsxs5(Fragment, { children: [
      currentPage > 1 ? /* @__PURE__ */ jsx6(
        Link2,
        {
          className: "join-item btn btn-sm",
          href: pageHref(currentPage - 1),
          rel: "prev",
          "aria-label": "Previous page",
          children: "\xAB"
        }
      ) : /* @__PURE__ */ jsx6("span", { className: "join-item btn btn-sm btn-disabled", "aria-disabled": "true", children: "\xAB" }),
      Array.from({ length: totalPages }, (_, i) => i + 1).map(
        (p) => p === currentPage ? /* @__PURE__ */ jsx6(
          "span",
          {
            className: "join-item btn btn-sm btn-active",
            "aria-current": "page",
            children: p
          },
          p
        ) : /* @__PURE__ */ jsx6(
          Link2,
          {
            className: "join-item btn btn-sm",
            href: pageHref(p),
            "aria-label": `Page ${p}`,
            children: p
          },
          p
        )
      ),
      currentPage < totalPages ? /* @__PURE__ */ jsx6(
        Link2,
        {
          className: "join-item btn btn-sm",
          href: pageHref(currentPage + 1),
          rel: "next",
          "aria-label": "Next page",
          children: "\xBB"
        }
      ) : /* @__PURE__ */ jsx6("span", { className: "join-item btn btn-sm btn-disabled", "aria-disabled": "true", children: "\xBB" })
    ] }) : /* @__PURE__ */ jsxs5(Fragment, { children: [
      /* @__PURE__ */ jsx6(
        "button",
        {
          className: "join-item btn btn-sm",
          disabled: clientPage <= 1,
          onClick: () => setClientPage(clientPage - 1),
          "aria-label": "Previous page",
          children: "\xAB"
        }
      ),
      Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => /* @__PURE__ */ jsx6(
        "button",
        {
          className: `join-item btn btn-sm ${p === clientPage ? "btn-active" : ""}`,
          onClick: () => setClientPage(p),
          "aria-label": `Page ${p}`,
          "aria-current": p === clientPage ? "page" : void 0,
          children: p
        },
        p
      )),
      /* @__PURE__ */ jsx6(
        "button",
        {
          className: "join-item btn btn-sm",
          disabled: clientPage >= totalPages,
          onClick: () => setClientPage(clientPage + 1),
          "aria-label": "Next page",
          children: "\xBB"
        }
      )
    ] }) }) })
  ] });
}

// src/components/blog/RelatedPosts.tsx
import { jsx as jsx7, jsxs as jsxs6 } from "react/jsx-runtime";
function RelatedPosts({ posts, currentSlug, locale, localePrefix, heading, imageComponent }) {
  const related = posts.filter((p) => p.slug !== currentSlug).slice(0, 3);
  if (related.length === 0) return null;
  return /* @__PURE__ */ jsxs6("aside", { "aria-label": "Related posts", className: "mt-16", children: [
    /* @__PURE__ */ jsx7("h2", { className: "text-2xl font-bold mb-6", children: heading }),
    /* @__PURE__ */ jsx7("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: related.map((post) => /* @__PURE__ */ jsx7(
      BlogCard,
      {
        ...post,
        locale,
        ...localePrefix !== void 0 ? { localePrefix } : {},
        ...imageComponent ? { imageComponent } : {}
      },
      post.slug
    )) })
  ] });
}

// src/components/blog/RelatedArticles.tsx
import Link3 from "next/link";

// ../types/src/booking-cta.ts
var INQUIRY_WORDS = /(party|parties|inquir|enquir|quote|estimate)/i;
function bookingDestinationKind(dest) {
  const href = dest.href.trim();
  const lower = href.toLowerCase();
  if (lower.startsWith("tel:")) return "phone";
  if (lower.startsWith("mailto:")) return "email";
  const text2 = `${dest.name ?? ""} ${href}`;
  if (lower.startsWith("/forms/")) return INQUIRY_WORDS.test(text2) ? "inquiry" : "contact";
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(href)) return "booking";
  return INQUIRY_WORDS.test(text2) ? "inquiry" : "booking";
}
function defaultBookingWording(dest) {
  switch (bookingDestinationKind(dest)) {
    case "phone": {
      const phone = dest.href.trim().slice(4).trim();
      return { lead: "Prefer to talk?", label: phone ? `Call ${phone}` : "Call us" };
    }
    case "email":
      return { lead: "Prefer email?", label: "Email us" };
    case "inquiry":
      return { lead: "Planning something?", label: "Send an inquiry" };
    case "contact":
      return { lead: "Have a question?", label: "Send us a message" };
    default:
      return { lead: "Ready to visit?", label: "Book now" };
  }
}

// src/components/blog/RelatedArticles.tsx
import { Fragment as Fragment2, jsx as jsx8, jsxs as jsxs7 } from "react/jsx-runtime";
function RelatedArticles({
  posts,
  locale,
  localePrefix,
  heading,
  cta,
  ctaLabel,
  ctaDescription,
  imageComponent
}) {
  if (posts.length === 0 && !cta) return null;
  const columns = posts.length >= 4 ? "lg:grid-cols-4" : "md:grid-cols-3";
  const label = cta?.buttonLabel || ctaLabel || (cta ? defaultBookingWording({ href: cta.href, name: cta.label }).label : "");
  const description = cta?.lead || ctaDescription;
  return /* @__PURE__ */ jsxs7("aside", { "aria-label": heading, className: "mt-16", children: [
    posts.length > 0 && /* @__PURE__ */ jsxs7(Fragment2, { children: [
      /* @__PURE__ */ jsx8("h2", { className: "text-2xl font-bold mb-6", children: heading }),
      /* @__PURE__ */ jsx8("div", { className: `grid grid-cols-1 sm:grid-cols-2 ${columns} gap-6`, children: posts.map((post) => /* @__PURE__ */ jsx8(
        BlogCard,
        {
          ...post,
          locale,
          ...localePrefix !== void 0 ? { localePrefix } : {},
          ...imageComponent ? { imageComponent } : {}
        },
        post.slug
      )) })
    ] }),
    cta && /* @__PURE__ */ jsxs7("div", { className: "mt-10 rounded-xl border border-base-200 bg-base-100 p-6 sm:p-8 text-center shadow-sm", children: [
      description && /* @__PURE__ */ jsx8("p", { className: "text-base-content/70 mb-4", children: description }),
      cta.href.startsWith("/") ? /* @__PURE__ */ jsx8(Link3, { href: cta.href, className: "btn btn-primary btn-lg", children: label }) : /* @__PURE__ */ jsx8("a", { href: cta.href, className: "btn btn-primary btn-lg", children: label })
    ] })
  ] });
}

// src/components/blog/TopicChips.tsx
import Link4 from "next/link";

// ../types/src/blog-linking.ts
var BLOG_TOPIC_PATH = "/blog/topic";

// src/components/blog/TopicChips.tsx
import { jsx as jsx9, jsxs as jsxs8 } from "react/jsx-runtime";
function TopicChips({
  topics,
  locale,
  localePrefix,
  label,
  showCounts = true,
  currentSlug,
  className
}) {
  if (topics.length === 0) return null;
  const prefix = localePrefix ?? `/${locale}`;
  return /* @__PURE__ */ jsxs8("nav", { "aria-label": label, className: className ?? "mb-6", children: [
    /* @__PURE__ */ jsx9("p", { className: "text-xs uppercase tracking-wider text-base-content/50 mb-2", children: label }),
    /* @__PURE__ */ jsx9("div", { className: "flex flex-wrap gap-2", children: topics.map((topic) => {
      const text2 = showCounts ? `${topic.label} (${topic.postCount})` : topic.label;
      if (topic.slug === currentSlug) {
        return /* @__PURE__ */ jsx9("span", { className: "badge badge-primary badge-lg", "aria-current": "page", children: text2 }, topic.slug);
      }
      return /* @__PURE__ */ jsx9(
        Link4,
        {
          href: `${prefix}${BLOG_TOPIC_PATH}/${encodeURIComponent(topic.slug)}`,
          className: "badge badge-outline badge-lg hover:badge-primary transition-colors",
          children: text2
        },
        topic.slug
      );
    }) })
  ] });
}

// src/components/landing/LandingPageContent.tsx
import { marked as marked2 } from "marked";
import { jsx as jsx10, jsxs as jsxs9 } from "react/jsx-runtime";
function addressFromConfig(business) {
  if (!business) return null;
  const raw = business.address;
  if (!raw) return null;
  if (typeof raw === "string") return raw.trim() || null;
  const parts = {
    street: typeof raw.street === "string" ? raw.street : void 0,
    city: typeof raw.city === "string" ? raw.city : void 0,
    region: typeof raw.region === "string" ? raw.region : void 0,
    postalCode: typeof raw.postalCode === "string" ? raw.postalCode : void 0,
    country: typeof raw.country === "string" ? raw.country : void 0
  };
  return Object.values(parts).some(Boolean) ? parts : null;
}
function LandingPageContent({
  page,
  business,
  canonicalUrl,
  siteUrl,
  siteName,
  disableMeta,
  disableJsonLd
}) {
  const nodes = [];
  if (!disableJsonLd) {
    const address = addressFromConfig(business);
    const localBusiness = buildLocalBusinessLd({
      name: business?.name ?? null,
      description: business?.description ?? null,
      url: siteUrl ?? business?.website ?? null,
      telephone: business?.phone ?? null,
      email: business?.email ?? null,
      address,
      localBusiness: Boolean(address)
    });
    if (localBusiness) nodes.push(localBusiness);
    const faq = buildFaqPageLd(extractFaqPairs(page.content));
    if (faq) nodes.push(faq);
    const home = siteUrl ?? business?.website ?? null;
    const breadcrumb = buildBreadcrumbListLd([
      { name: siteName ?? business?.name ?? "Home", ...home ? { url: home } : {} },
      { name: page.title, ...canonicalUrl ? { url: canonicalUrl } : {} }
    ]);
    if (breadcrumb) nodes.push(breadcrumb);
  }
  const body = stripJsonLdScriptBlocks(page.content).content;
  return /* @__PURE__ */ jsxs9("article", { children: [
    nodes.length > 0 && /* @__PURE__ */ jsx10(JsonLd, { data: nodes }),
    !disableMeta && /* @__PURE__ */ jsx10(
      MetaTags,
      {
        title: page.seoTitle ?? page.title,
        description: page.seoDesc,
        image: page.heroImageUrl,
        ...canonicalUrl ? { url: canonicalUrl } : {},
        type: "website"
      }
    ),
    /* @__PURE__ */ jsx10(
      "div",
      {
        className: "prose prose-lg max-w-none",
        dangerouslySetInnerHTML: { __html: marked2.parse(body, { async: false }) }
      }
    )
  ] });
}

// src/seo/BusinessJsonLd.tsx
import { jsx as jsx11 } from "react/jsx-runtime";
function BusinessJsonLd({ config, organization }) {
  const ld = organization ? buildOrganizationLdFromConfig(config) : buildLocalBusinessLd2(config);
  if (!ld) return null;
  return /* @__PURE__ */ jsx11(JsonLd, { data: ld });
}

// src/components/forms/FormCard.tsx
import Link5 from "next/link";
import { jsx as jsx12, jsxs as jsxs10 } from "react/jsx-runtime";
function FormCard({ slug, name, description, locale, localePrefix }) {
  const prefix = localePrefix ?? `/${locale}`;
  return /* @__PURE__ */ jsx12(
    Link5,
    {
      href: `${prefix}/forms/${slug}`,
      className: "card bg-base-100 border border-base-200 shadow-sm hover:shadow-md transition-shadow",
      children: /* @__PURE__ */ jsxs10("div", { className: "card-body", children: [
        /* @__PURE__ */ jsx12("h2", { className: "card-title", children: name }),
        description && /* @__PURE__ */ jsx12("p", { className: "text-base-content/60", children: description })
      ] })
    }
  );
}

// src/components/forms/FormRenderer.tsx
import { useState as useState3, useEffect as useEffect2, useRef } from "react";

// ../types/src/form.ts
var NEWSLETTER_OPT_IN_FIELD = "__newsletterOptIn";
var DEFAULT_NEWSLETTER_OPT_IN_LABEL = "Email me your newsletter";

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/entity.js
var entityKind = /* @__PURE__ */ Symbol.for("drizzle:entityKind");
function is(value, type) {
  if (!value || typeof value !== "object") {
    return false;
  }
  if (value instanceof type) {
    return true;
  }
  if (!Object.prototype.hasOwnProperty.call(type, entityKind)) {
    throw new Error(
      `Class "${type.name ?? "<unknown>"}" doesn't look like a Drizzle entity. If this is incorrect and the class is provided by Drizzle, please report this as a bug.`
    );
  }
  let cls = Object.getPrototypeOf(value).constructor;
  if (cls) {
    while (cls) {
      if (entityKind in cls && cls[entityKind] === type[entityKind]) {
        return true;
      }
      cls = Object.getPrototypeOf(cls);
    }
  }
  return false;
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/column.js
var Column = class {
  constructor(table, config) {
    this.table = table;
    this.config = config;
    this.name = config.name;
    this.keyAsName = config.keyAsName;
    this.notNull = config.notNull;
    this.default = config.default;
    this.defaultFn = config.defaultFn;
    this.onUpdateFn = config.onUpdateFn;
    this.hasDefault = config.hasDefault;
    this.primary = config.primaryKey;
    this.isUnique = config.isUnique;
    this.uniqueName = config.uniqueName;
    this.uniqueType = config.uniqueType;
    this.dataType = config.dataType;
    this.columnType = config.columnType;
    this.generated = config.generated;
    this.generatedIdentity = config.generatedIdentity;
  }
  static [entityKind] = "Column";
  name;
  keyAsName;
  primary;
  notNull;
  default;
  defaultFn;
  onUpdateFn;
  hasDefault;
  isUnique;
  uniqueName;
  uniqueType;
  dataType;
  columnType;
  enumValues = void 0;
  generated = void 0;
  generatedIdentity = void 0;
  config;
  mapFromDriverValue(value) {
    return value;
  }
  mapToDriverValue(value) {
    return value;
  }
  // ** @internal */
  shouldDisableInsert() {
    return this.config.generated !== void 0 && this.config.generated.type !== "byDefault";
  }
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/column-builder.js
var ColumnBuilder = class {
  static [entityKind] = "ColumnBuilder";
  config;
  constructor(name, dataType, columnType) {
    this.config = {
      name,
      keyAsName: name === "",
      notNull: false,
      default: void 0,
      hasDefault: false,
      primaryKey: false,
      isUnique: false,
      uniqueName: void 0,
      uniqueType: void 0,
      dataType,
      columnType,
      generated: void 0
    };
  }
  /**
   * Changes the data type of the column. Commonly used with `json` columns. Also, useful for branded types.
   *
   * @example
   * ```ts
   * const users = pgTable('users', {
   * 	id: integer('id').$type<UserId>().primaryKey(),
   * 	details: json('details').$type<UserDetails>().notNull(),
   * });
   * ```
   */
  $type() {
    return this;
  }
  /**
   * Adds a `not null` clause to the column definition.
   *
   * Affects the `select` model of the table - columns *without* `not null` will be nullable on select.
   */
  notNull() {
    this.config.notNull = true;
    return this;
  }
  /**
   * Adds a `default <value>` clause to the column definition.
   *
   * Affects the `insert` model of the table - columns *with* `default` are optional on insert.
   *
   * If you need to set a dynamic default value, use {@link $defaultFn} instead.
   */
  default(value) {
    this.config.default = value;
    this.config.hasDefault = true;
    return this;
  }
  /**
   * Adds a dynamic default value to the column.
   * The function will be called when the row is inserted, and the returned value will be used as the column value.
   *
   * **Note:** This value does not affect the `drizzle-kit` behavior, it is only used at runtime in `drizzle-orm`.
   */
  $defaultFn(fn) {
    this.config.defaultFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  /**
   * Alias for {@link $defaultFn}.
   */
  $default = this.$defaultFn;
  /**
   * Adds a dynamic update value to the column.
   * The function will be called when the row is updated, and the returned value will be used as the column value if none is provided.
   * If no `default` (or `$defaultFn`) value is provided, the function will be called when the row is inserted as well, and the returned value will be used as the column value.
   *
   * **Note:** This value does not affect the `drizzle-kit` behavior, it is only used at runtime in `drizzle-orm`.
   */
  $onUpdateFn(fn) {
    this.config.onUpdateFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  /**
   * Alias for {@link $onUpdateFn}.
   */
  $onUpdate = this.$onUpdateFn;
  /**
   * Adds a `primary key` clause to the column definition. This implicitly makes the column `not null`.
   *
   * In SQLite, `integer primary key` implicitly makes the column auto-incrementing.
   */
  primaryKey() {
    this.config.primaryKey = true;
    this.config.notNull = true;
    return this;
  }
  /** @internal Sets the name of the column to the key within the table definition if a name was not given. */
  setName(name) {
    if (this.config.name !== "") return;
    this.config.name = name;
  }
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/table.utils.js
var TableName = /* @__PURE__ */ Symbol.for("drizzle:Name");

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/pg-core/foreign-keys.js
var ForeignKeyBuilder = class {
  static [entityKind] = "PgForeignKeyBuilder";
  /** @internal */
  reference;
  /** @internal */
  _onUpdate = "no action";
  /** @internal */
  _onDelete = "no action";
  constructor(config, actions) {
    this.reference = () => {
      const { name, columns, foreignColumns } = config();
      return { name, columns, foreignTable: foreignColumns[0].table, foreignColumns };
    };
    if (actions) {
      this._onUpdate = actions.onUpdate;
      this._onDelete = actions.onDelete;
    }
  }
  onUpdate(action) {
    this._onUpdate = action === void 0 ? "no action" : action;
    return this;
  }
  onDelete(action) {
    this._onDelete = action === void 0 ? "no action" : action;
    return this;
  }
  /** @internal */
  build(table) {
    return new ForeignKey(table, this);
  }
};
var ForeignKey = class {
  constructor(table, builder) {
    this.table = table;
    this.reference = builder.reference;
    this.onUpdate = builder._onUpdate;
    this.onDelete = builder._onDelete;
  }
  static [entityKind] = "PgForeignKey";
  reference;
  onUpdate;
  onDelete;
  getName() {
    const { name, columns, foreignColumns } = this.reference();
    const columnNames = columns.map((column) => column.name);
    const foreignColumnNames = foreignColumns.map((column) => column.name);
    const chunks = [
      this.table[TableName],
      ...columnNames,
      foreignColumns[0].table[TableName],
      ...foreignColumnNames
    ];
    return name ?? `${chunks.join("_")}_fk`;
  }
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/tracing-utils.js
function iife(fn, ...args) {
  return fn(...args);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/pg-core/unique-constraint.js
function uniqueKeyName(table, columns) {
  return `${table[TableName]}_${columns.join("_")}_unique`;
}
var UniqueConstraintBuilder = class {
  constructor(columns, name) {
    this.name = name;
    this.columns = columns;
  }
  static [entityKind] = "PgUniqueConstraintBuilder";
  /** @internal */
  columns;
  /** @internal */
  nullsNotDistinctConfig = false;
  nullsNotDistinct() {
    this.nullsNotDistinctConfig = true;
    return this;
  }
  /** @internal */
  build(table) {
    return new UniqueConstraint(table, this.columns, this.nullsNotDistinctConfig, this.name);
  }
};
var UniqueOnConstraintBuilder = class {
  static [entityKind] = "PgUniqueOnConstraintBuilder";
  /** @internal */
  name;
  constructor(name) {
    this.name = name;
  }
  on(...columns) {
    return new UniqueConstraintBuilder(columns, this.name);
  }
};
var UniqueConstraint = class {
  constructor(table, columns, nullsNotDistinct, name) {
    this.table = table;
    this.columns = columns;
    this.name = name ?? uniqueKeyName(this.table, this.columns.map((column) => column.name));
    this.nullsNotDistinct = nullsNotDistinct;
  }
  static [entityKind] = "PgUniqueConstraint";
  columns;
  name;
  nullsNotDistinct = false;
  getName() {
    return this.name;
  }
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/pg-core/utils/array.js
function parsePgArrayValue(arrayString, startFrom, inQuotes) {
  for (let i = startFrom; i < arrayString.length; i++) {
    const char = arrayString[i];
    if (char === "\\") {
      i++;
      continue;
    }
    if (char === '"') {
      return [arrayString.slice(startFrom, i).replace(/\\/g, ""), i + 1];
    }
    if (inQuotes) {
      continue;
    }
    if (char === "," || char === "}") {
      return [arrayString.slice(startFrom, i).replace(/\\/g, ""), i];
    }
  }
  return [arrayString.slice(startFrom).replace(/\\/g, ""), arrayString.length];
}
function parsePgNestedArray(arrayString, startFrom = 0) {
  const result = [];
  let i = startFrom;
  let lastCharIsComma = false;
  while (i < arrayString.length) {
    const char = arrayString[i];
    if (char === ",") {
      if (lastCharIsComma || i === startFrom) {
        result.push("");
      }
      lastCharIsComma = true;
      i++;
      continue;
    }
    lastCharIsComma = false;
    if (char === "\\") {
      i += 2;
      continue;
    }
    if (char === '"') {
      const [value2, startFrom2] = parsePgArrayValue(arrayString, i + 1, true);
      result.push(value2);
      i = startFrom2;
      continue;
    }
    if (char === "}") {
      return [result, i + 1];
    }
    if (char === "{") {
      const [value2, startFrom2] = parsePgNestedArray(arrayString, i + 1);
      result.push(value2);
      i = startFrom2;
      continue;
    }
    const [value, newStartFrom] = parsePgArrayValue(arrayString, i, false);
    result.push(value);
    i = newStartFrom;
  }
  return [result, i];
}
function parsePgArray(arrayString) {
  const [result] = parsePgNestedArray(arrayString, 1);
  return result;
}
function makePgArray(array) {
  return `{${array.map((item) => {
    if (Array.isArray(item)) {
      return makePgArray(item);
    }
    if (typeof item === "string") {
      return `"${item.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
    }
    return `${item}`;
  }).join(",")}}`;
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/pg-core/columns/common.js
var PgColumnBuilder = class extends ColumnBuilder {
  foreignKeyConfigs = [];
  static [entityKind] = "PgColumnBuilder";
  array(size) {
    return new PgArrayBuilder(this.config.name, this, size);
  }
  references(ref, actions = {}) {
    this.foreignKeyConfigs.push({ ref, actions });
    return this;
  }
  unique(name, config) {
    this.config.isUnique = true;
    this.config.uniqueName = name;
    this.config.uniqueType = config?.nulls;
    return this;
  }
  generatedAlwaysAs(as) {
    this.config.generated = {
      as,
      type: "always",
      mode: "stored"
    };
    return this;
  }
  /** @internal */
  buildForeignKeys(column, table) {
    return this.foreignKeyConfigs.map(({ ref, actions }) => {
      return iife(
        (ref2, actions2) => {
          const builder = new ForeignKeyBuilder(() => {
            const foreignColumn = ref2();
            return { columns: [column], foreignColumns: [foreignColumn] };
          });
          if (actions2.onUpdate) {
            builder.onUpdate(actions2.onUpdate);
          }
          if (actions2.onDelete) {
            builder.onDelete(actions2.onDelete);
          }
          return builder.build(table);
        },
        ref,
        actions
      );
    });
  }
  /** @internal */
  buildExtraConfigColumn(table) {
    return new ExtraConfigColumn(table, this.config);
  }
};
var PgColumn = class extends Column {
  constructor(table, config) {
    if (!config.uniqueName) {
      config.uniqueName = uniqueKeyName(table, [config.name]);
    }
    super(table, config);
    this.table = table;
  }
  static [entityKind] = "PgColumn";
};
var ExtraConfigColumn = class extends PgColumn {
  static [entityKind] = "ExtraConfigColumn";
  getSQLType() {
    return this.getSQLType();
  }
  indexConfig = {
    order: this.config.order ?? "asc",
    nulls: this.config.nulls ?? "last",
    opClass: this.config.opClass
  };
  defaultConfig = {
    order: "asc",
    nulls: "last",
    opClass: void 0
  };
  asc() {
    this.indexConfig.order = "asc";
    return this;
  }
  desc() {
    this.indexConfig.order = "desc";
    return this;
  }
  nullsFirst() {
    this.indexConfig.nulls = "first";
    return this;
  }
  nullsLast() {
    this.indexConfig.nulls = "last";
    return this;
  }
  /**
   * ### PostgreSQL documentation quote
   *
   * > An operator class with optional parameters can be specified for each column of an index.
   * The operator class identifies the operators to be used by the index for that column.
   * For example, a B-tree index on four-byte integers would use the int4_ops class;
   * this operator class includes comparison functions for four-byte integers.
   * In practice the default operator class for the column's data type is usually sufficient.
   * The main point of having operator classes is that for some data types, there could be more than one meaningful ordering.
   * For example, we might want to sort a complex-number data type either by absolute value or by real part.
   * We could do this by defining two operator classes for the data type and then selecting the proper class when creating an index.
   * More information about operator classes check:
   *
   * ### Useful links
   * https://www.postgresql.org/docs/current/sql-createindex.html
   *
   * https://www.postgresql.org/docs/current/indexes-opclass.html
   *
   * https://www.postgresql.org/docs/current/xindex.html
   *
   * ### Additional types
   * If you have the `pg_vector` extension installed in your database, you can use the
   * `vector_l2_ops`, `vector_ip_ops`, `vector_cosine_ops`, `vector_l1_ops`, `bit_hamming_ops`, `bit_jaccard_ops`, `halfvec_l2_ops`, `sparsevec_l2_ops` options, which are predefined types.
   *
   * **You can always specify any string you want in the operator class, in case Drizzle doesn't have it natively in its types**
   *
   * @param opClass
   * @returns
   */
  op(opClass) {
    this.indexConfig.opClass = opClass;
    return this;
  }
};
var IndexedColumn = class {
  static [entityKind] = "IndexedColumn";
  constructor(name, keyAsName, type, indexConfig) {
    this.name = name;
    this.keyAsName = keyAsName;
    this.type = type;
    this.indexConfig = indexConfig;
  }
  name;
  keyAsName;
  type;
  indexConfig;
};
var PgArrayBuilder = class extends PgColumnBuilder {
  static [entityKind] = "PgArrayBuilder";
  constructor(name, baseBuilder, size) {
    super(name, "array", "PgArray");
    this.config.baseBuilder = baseBuilder;
    this.config.size = size;
  }
  /** @internal */
  build(table) {
    const baseColumn = this.config.baseBuilder.build(table);
    return new PgArray(
      table,
      this.config,
      baseColumn
    );
  }
};
var PgArray = class _PgArray extends PgColumn {
  constructor(table, config, baseColumn, range) {
    super(table, config);
    this.baseColumn = baseColumn;
    this.range = range;
    this.size = config.size;
  }
  size;
  static [entityKind] = "PgArray";
  getSQLType() {
    return `${this.baseColumn.getSQLType()}[${typeof this.size === "number" ? this.size : ""}]`;
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") {
      value = parsePgArray(value);
    }
    return value.map((v) => this.baseColumn.mapFromDriverValue(v));
  }
  mapToDriverValue(value, isNestedArray = false) {
    const a = value.map(
      (v) => v === null ? null : is(this.baseColumn, _PgArray) ? this.baseColumn.mapToDriverValue(v, true) : this.baseColumn.mapToDriverValue(v)
    );
    if (isNestedArray) return a;
    return makePgArray(a);
  }
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/pg-core/columns/enum.js
var PgEnumObjectColumnBuilder = class extends PgColumnBuilder {
  static [entityKind] = "PgEnumObjectColumnBuilder";
  constructor(name, enumInstance) {
    super(name, "string", "PgEnumObjectColumn");
    this.config.enum = enumInstance;
  }
  /** @internal */
  build(table) {
    return new PgEnumObjectColumn(
      table,
      this.config
    );
  }
};
var PgEnumObjectColumn = class extends PgColumn {
  static [entityKind] = "PgEnumObjectColumn";
  enum;
  enumValues = this.config.enum.enumValues;
  constructor(table, config) {
    super(table, config);
    this.enum = config.enum;
  }
  getSQLType() {
    return this.enum.enumName;
  }
};
var isPgEnumSym = /* @__PURE__ */ Symbol.for("drizzle:isPgEnum");
function isPgEnum(obj) {
  return !!obj && typeof obj === "function" && isPgEnumSym in obj && obj[isPgEnumSym] === true;
}
var PgEnumColumnBuilder = class extends PgColumnBuilder {
  static [entityKind] = "PgEnumColumnBuilder";
  constructor(name, enumInstance) {
    super(name, "string", "PgEnumColumn");
    this.config.enum = enumInstance;
  }
  /** @internal */
  build(table) {
    return new PgEnumColumn(
      table,
      this.config
    );
  }
};
var PgEnumColumn = class extends PgColumn {
  static [entityKind] = "PgEnumColumn";
  enum = this.config.enum;
  enumValues = this.config.enum.enumValues;
  constructor(table, config) {
    super(table, config);
    this.enum = config.enum;
  }
  getSQLType() {
    return this.enum.enumName;
  }
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/subquery.js
var Subquery = class {
  static [entityKind] = "Subquery";
  constructor(sql2, fields, alias, isWith = false, usedTables = []) {
    this._ = {
      brand: "Subquery",
      sql: sql2,
      selectedFields: fields,
      alias,
      isWith,
      usedTables
    };
  }
  // getSQL(): SQL<unknown> {
  // 	return new SQL([this]);
  // }
};
var WithSubquery = class extends Subquery {
  static [entityKind] = "WithSubquery";
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/version.js
var version = "0.45.4";

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/tracing.js
var otel;
var rawTracer;
var tracer = {
  startActiveSpan(name, fn) {
    if (!otel) {
      return fn();
    }
    if (!rawTracer) {
      rawTracer = otel.trace.getTracer("drizzle-orm", version);
    }
    return iife(
      (otel2, rawTracer2) => rawTracer2.startActiveSpan(
        name,
        (span) => {
          try {
            return fn(span);
          } catch (e) {
            span.setStatus({
              code: otel2.SpanStatusCode.ERROR,
              message: e instanceof Error ? e.message : "Unknown error"
              // eslint-disable-line no-instanceof/no-instanceof
            });
            throw e;
          } finally {
            span.end();
          }
        }
      ),
      otel,
      rawTracer
    );
  }
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/view-common.js
var ViewBaseConfig = /* @__PURE__ */ Symbol.for("drizzle:ViewBaseConfig");

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/table.js
var Schema = /* @__PURE__ */ Symbol.for("drizzle:Schema");
var Columns = /* @__PURE__ */ Symbol.for("drizzle:Columns");
var ExtraConfigColumns = /* @__PURE__ */ Symbol.for("drizzle:ExtraConfigColumns");
var OriginalName = /* @__PURE__ */ Symbol.for("drizzle:OriginalName");
var BaseName = /* @__PURE__ */ Symbol.for("drizzle:BaseName");
var IsAlias = /* @__PURE__ */ Symbol.for("drizzle:IsAlias");
var ExtraConfigBuilder = /* @__PURE__ */ Symbol.for("drizzle:ExtraConfigBuilder");
var IsDrizzleTable = /* @__PURE__ */ Symbol.for("drizzle:IsDrizzleTable");
var Table = class {
  static [entityKind] = "Table";
  /** @internal */
  static Symbol = {
    Name: TableName,
    Schema,
    OriginalName,
    Columns,
    ExtraConfigColumns,
    BaseName,
    IsAlias,
    ExtraConfigBuilder
  };
  /**
   * @internal
   * Can be changed if the table is aliased.
   */
  [TableName];
  /**
   * @internal
   * Used to store the original name of the table, before any aliasing.
   */
  [OriginalName];
  /** @internal */
  [Schema];
  /** @internal */
  [Columns];
  /** @internal */
  [ExtraConfigColumns];
  /**
   *  @internal
   * Used to store the table name before the transformation via the `tableCreator` functions.
   */
  [BaseName];
  /** @internal */
  [IsAlias] = false;
  /** @internal */
  [IsDrizzleTable] = true;
  /** @internal */
  [ExtraConfigBuilder] = void 0;
  constructor(name, schema, baseName) {
    this[TableName] = this[OriginalName] = name;
    this[Schema] = schema;
    this[BaseName] = baseName;
  }
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sql/sql.js
var FakePrimitiveParam = class {
  static [entityKind] = "FakePrimitiveParam";
};
function isSQLWrapper(value) {
  return value !== null && value !== void 0 && typeof value.getSQL === "function";
}
function mergeQueries(queries) {
  const result = { sql: "", params: [] };
  for (const query of queries) {
    result.sql += query.sql;
    result.params.push(...query.params);
    if (query.typings?.length) {
      if (!result.typings) {
        result.typings = [];
      }
      result.typings.push(...query.typings);
    }
  }
  return result;
}
var StringChunk = class {
  static [entityKind] = "StringChunk";
  value;
  constructor(value) {
    this.value = Array.isArray(value) ? value : [value];
  }
  getSQL() {
    return new SQL([this]);
  }
};
var SQL = class _SQL {
  constructor(queryChunks) {
    this.queryChunks = queryChunks;
    for (const chunk of queryChunks) {
      if (is(chunk, Table)) {
        const schemaName = chunk[Table.Symbol.Schema];
        this.usedTables.push(
          schemaName === void 0 ? chunk[Table.Symbol.Name] : schemaName + "." + chunk[Table.Symbol.Name]
        );
      }
    }
  }
  static [entityKind] = "SQL";
  /** @internal */
  decoder = noopDecoder;
  shouldInlineParams = false;
  /** @internal */
  usedTables = [];
  append(query) {
    this.queryChunks.push(...query.queryChunks);
    return this;
  }
  toQuery(config) {
    return tracer.startActiveSpan("drizzle.buildSQL", (span) => {
      const query = this.buildQueryFromSourceParams(this.queryChunks, config);
      span?.setAttributes({
        "drizzle.query.text": query.sql,
        "drizzle.query.params": JSON.stringify(query.params)
      });
      return query;
    });
  }
  buildQueryFromSourceParams(chunks, _config) {
    const config = Object.assign({}, _config, {
      inlineParams: _config.inlineParams || this.shouldInlineParams,
      paramStartIndex: _config.paramStartIndex || { value: 0 }
    });
    const {
      casing,
      escapeName,
      escapeParam,
      prepareTyping,
      inlineParams,
      paramStartIndex
    } = config;
    return mergeQueries(chunks.map((chunk) => {
      if (is(chunk, StringChunk)) {
        return { sql: chunk.value.join(""), params: [] };
      }
      if (is(chunk, Name)) {
        return { sql: escapeName(chunk.value), params: [] };
      }
      if (chunk === void 0) {
        return { sql: "", params: [] };
      }
      if (Array.isArray(chunk)) {
        const result = [new StringChunk("(")];
        for (const [i, p] of chunk.entries()) {
          result.push(p);
          if (i < chunk.length - 1) {
            result.push(new StringChunk(", "));
          }
        }
        result.push(new StringChunk(")"));
        return this.buildQueryFromSourceParams(result, config);
      }
      if (is(chunk, _SQL)) {
        return this.buildQueryFromSourceParams(chunk.queryChunks, {
          ...config,
          inlineParams: inlineParams || chunk.shouldInlineParams
        });
      }
      if (is(chunk, Table)) {
        const schemaName = chunk[Table.Symbol.Schema];
        const tableName = chunk[Table.Symbol.Name];
        return {
          sql: schemaName === void 0 || chunk[IsAlias] ? escapeName(tableName) : escapeName(schemaName) + "." + escapeName(tableName),
          params: []
        };
      }
      if (is(chunk, Column)) {
        const columnName = casing.getColumnCasing(chunk);
        if (_config.invokeSource === "indexes") {
          return { sql: escapeName(columnName), params: [] };
        }
        const schemaName = chunk.table[Table.Symbol.Schema];
        return {
          sql: chunk.table[IsAlias] || schemaName === void 0 ? escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName) : escapeName(schemaName) + "." + escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName),
          params: []
        };
      }
      if (is(chunk, View)) {
        const schemaName = chunk[ViewBaseConfig].schema;
        const viewName = chunk[ViewBaseConfig].name;
        return {
          sql: schemaName === void 0 || chunk[ViewBaseConfig].isAlias ? escapeName(viewName) : escapeName(schemaName) + "." + escapeName(viewName),
          params: []
        };
      }
      if (is(chunk, Param)) {
        if (is(chunk.value, Placeholder)) {
          return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
        }
        const mappedValue = chunk.value === null ? null : chunk.encoder.mapToDriverValue(chunk.value);
        if (is(mappedValue, _SQL)) {
          return this.buildQueryFromSourceParams([mappedValue], config);
        }
        if (inlineParams) {
          return { sql: this.mapInlineParam(mappedValue, config), params: [] };
        }
        let typings = ["none"];
        if (prepareTyping) {
          typings = [prepareTyping(chunk.encoder)];
        }
        return { sql: escapeParam(paramStartIndex.value++, mappedValue), params: [mappedValue], typings };
      }
      if (is(chunk, Placeholder)) {
        return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
      }
      if (is(chunk, _SQL.Aliased) && chunk.fieldAlias !== void 0) {
        return { sql: escapeName(chunk.fieldAlias), params: [] };
      }
      if (is(chunk, Subquery)) {
        if (chunk._.isWith) {
          return { sql: escapeName(chunk._.alias), params: [] };
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk._.sql,
          new StringChunk(") "),
          new Name(chunk._.alias)
        ], config);
      }
      if (isPgEnum(chunk)) {
        if (chunk.schema) {
          return { sql: escapeName(chunk.schema) + "." + escapeName(chunk.enumName), params: [] };
        }
        return { sql: escapeName(chunk.enumName), params: [] };
      }
      if (isSQLWrapper(chunk)) {
        if (chunk.shouldOmitSQLParens?.()) {
          return this.buildQueryFromSourceParams([chunk.getSQL()], config);
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk.getSQL(),
          new StringChunk(")")
        ], config);
      }
      if (inlineParams) {
        return { sql: this.mapInlineParam(chunk, config), params: [] };
      }
      return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
    }));
  }
  mapInlineParam(chunk, { escapeString }) {
    if (chunk === null) {
      return "null";
    }
    if (typeof chunk === "number" || typeof chunk === "boolean") {
      return chunk.toString();
    }
    if (typeof chunk === "string") {
      return escapeString(chunk);
    }
    if (typeof chunk === "object") {
      const mappedValueAsString = chunk.toString();
      if (mappedValueAsString === "[object Object]") {
        return escapeString(JSON.stringify(chunk));
      }
      return escapeString(mappedValueAsString);
    }
    throw new Error("Unexpected param value: " + chunk);
  }
  getSQL() {
    return this;
  }
  as(alias) {
    if (alias === void 0) {
      return this;
    }
    return new _SQL.Aliased(this, alias);
  }
  mapWith(decoder) {
    this.decoder = typeof decoder === "function" ? { mapFromDriverValue: decoder } : decoder;
    return this;
  }
  inlineParams() {
    this.shouldInlineParams = true;
    return this;
  }
  /**
   * This method is used to conditionally include a part of the query.
   *
   * @param condition - Condition to check
   * @returns itself if the condition is `true`, otherwise `undefined`
   */
  if(condition) {
    return condition ? this : void 0;
  }
};
var Name = class {
  constructor(value) {
    this.value = value;
  }
  static [entityKind] = "Name";
  brand;
  getSQL() {
    return new SQL([this]);
  }
};
var noopDecoder = {
  mapFromDriverValue: (value) => value
};
var noopEncoder = {
  mapToDriverValue: (value) => value
};
var noopMapper = {
  ...noopDecoder,
  ...noopEncoder
};
var Param = class {
  /**
   * @param value - Parameter value
   * @param encoder - Encoder to convert the value to a driver parameter
   */
  constructor(value, encoder = noopEncoder) {
    this.value = value;
    this.encoder = encoder;
  }
  static [entityKind] = "Param";
  brand;
  getSQL() {
    return new SQL([this]);
  }
};
function sql(strings, ...params) {
  const queryChunks = [];
  if (params.length > 0 || strings.length > 0 && strings[0] !== "") {
    queryChunks.push(new StringChunk(strings[0]));
  }
  for (const [paramIndex, param2] of params.entries()) {
    queryChunks.push(param2, new StringChunk(strings[paramIndex + 1]));
  }
  return new SQL(queryChunks);
}
((sql2) => {
  function empty() {
    return new SQL([]);
  }
  sql2.empty = empty;
  function fromList(list) {
    return new SQL(list);
  }
  sql2.fromList = fromList;
  function raw(str) {
    return new SQL([new StringChunk(str)]);
  }
  sql2.raw = raw;
  function join(chunks, separator) {
    const result = [];
    for (const [i, chunk] of chunks.entries()) {
      if (i > 0 && separator !== void 0) {
        result.push(separator);
      }
      result.push(chunk);
    }
    return new SQL(result);
  }
  sql2.join = join;
  function identifier(value) {
    return new Name(value);
  }
  sql2.identifier = identifier;
  function placeholder2(name2) {
    return new Placeholder(name2);
  }
  sql2.placeholder = placeholder2;
  function param2(value, encoder) {
    return new Param(value, encoder);
  }
  sql2.param = param2;
})(sql || (sql = {}));
((SQL2) => {
  class Aliased {
    constructor(sql2, fieldAlias) {
      this.sql = sql2;
      this.fieldAlias = fieldAlias;
    }
    static [entityKind] = "SQL.Aliased";
    /** @internal */
    isSelectionField = false;
    getSQL() {
      return this.sql;
    }
    /** @internal */
    clone() {
      return new Aliased(this.sql, this.fieldAlias);
    }
  }
  SQL2.Aliased = Aliased;
})(SQL || (SQL = {}));
var Placeholder = class {
  constructor(name2) {
    this.name = name2;
  }
  static [entityKind] = "Placeholder";
  getSQL() {
    return new SQL([this]);
  }
};
var IsDrizzleView = /* @__PURE__ */ Symbol.for("drizzle:IsDrizzleView");
var View = class {
  static [entityKind] = "View";
  /** @internal */
  [ViewBaseConfig];
  /** @internal */
  [IsDrizzleView] = true;
  constructor({ name: name2, schema, selectedFields, query }) {
    this[ViewBaseConfig] = {
      name: name2,
      originalName: name2,
      schema,
      selectedFields,
      query,
      isExisting: !query,
      isAlias: false
    };
  }
  getSQL() {
    return new SQL([this]);
  }
};
Column.prototype.getSQL = function() {
  return new SQL([this]);
};
Table.prototype.getSQL = function() {
  return new SQL([this]);
};
Subquery.prototype.getSQL = function() {
  return new SQL([this]);
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/utils.js
function getColumnNameAndConfig(a, b) {
  return {
    name: typeof a === "string" && a.length > 0 ? a : "",
    config: typeof a === "object" ? a : b
  };
}
var textDecoder = typeof TextDecoder === "undefined" ? null : new TextDecoder();

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/foreign-keys.js
var ForeignKeyBuilder2 = class {
  static [entityKind] = "SQLiteForeignKeyBuilder";
  /** @internal */
  reference;
  /** @internal */
  _onUpdate;
  /** @internal */
  _onDelete;
  constructor(config, actions) {
    this.reference = () => {
      const { name, columns, foreignColumns } = config();
      return { name, columns, foreignTable: foreignColumns[0].table, foreignColumns };
    };
    if (actions) {
      this._onUpdate = actions.onUpdate;
      this._onDelete = actions.onDelete;
    }
  }
  onUpdate(action) {
    this._onUpdate = action;
    return this;
  }
  onDelete(action) {
    this._onDelete = action;
    return this;
  }
  /** @internal */
  build(table) {
    return new ForeignKey2(table, this);
  }
};
var ForeignKey2 = class {
  constructor(table, builder) {
    this.table = table;
    this.reference = builder.reference;
    this.onUpdate = builder._onUpdate;
    this.onDelete = builder._onDelete;
  }
  static [entityKind] = "SQLiteForeignKey";
  reference;
  onUpdate;
  onDelete;
  getName() {
    const { name, columns, foreignColumns } = this.reference();
    const columnNames = columns.map((column) => column.name);
    const foreignColumnNames = foreignColumns.map((column) => column.name);
    const chunks = [
      this.table[TableName],
      ...columnNames,
      foreignColumns[0].table[TableName],
      ...foreignColumnNames
    ];
    return name ?? `${chunks.join("_")}_fk`;
  }
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/unique-constraint.js
function uniqueKeyName2(table, columns) {
  return `${table[TableName]}_${columns.join("_")}_unique`;
}
var UniqueConstraintBuilder2 = class {
  constructor(columns, name) {
    this.name = name;
    this.columns = columns;
  }
  static [entityKind] = "SQLiteUniqueConstraintBuilder";
  /** @internal */
  columns;
  /** @internal */
  build(table) {
    return new UniqueConstraint2(table, this.columns, this.name);
  }
};
var UniqueOnConstraintBuilder2 = class {
  static [entityKind] = "SQLiteUniqueOnConstraintBuilder";
  /** @internal */
  name;
  constructor(name) {
    this.name = name;
  }
  on(...columns) {
    return new UniqueConstraintBuilder2(columns, this.name);
  }
};
var UniqueConstraint2 = class {
  constructor(table, columns, name) {
    this.table = table;
    this.columns = columns;
    this.name = name ?? uniqueKeyName2(this.table, this.columns.map((column) => column.name));
  }
  static [entityKind] = "SQLiteUniqueConstraint";
  columns;
  name;
  getName() {
    return this.name;
  }
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/columns/common.js
var SQLiteColumnBuilder = class extends ColumnBuilder {
  static [entityKind] = "SQLiteColumnBuilder";
  foreignKeyConfigs = [];
  references(ref, actions = {}) {
    this.foreignKeyConfigs.push({ ref, actions });
    return this;
  }
  unique(name) {
    this.config.isUnique = true;
    this.config.uniqueName = name;
    return this;
  }
  generatedAlwaysAs(as, config) {
    this.config.generated = {
      as,
      type: "always",
      mode: config?.mode ?? "virtual"
    };
    return this;
  }
  /** @internal */
  buildForeignKeys(column, table) {
    return this.foreignKeyConfigs.map(({ ref, actions }) => {
      return ((ref2, actions2) => {
        const builder = new ForeignKeyBuilder2(() => {
          const foreignColumn = ref2();
          return { columns: [column], foreignColumns: [foreignColumn] };
        });
        if (actions2.onUpdate) {
          builder.onUpdate(actions2.onUpdate);
        }
        if (actions2.onDelete) {
          builder.onDelete(actions2.onDelete);
        }
        return builder.build(table);
      })(ref, actions);
    });
  }
};
var SQLiteColumn = class extends Column {
  constructor(table, config) {
    if (!config.uniqueName) {
      config.uniqueName = uniqueKeyName2(table, [config.name]);
    }
    super(table, config);
    this.table = table;
  }
  static [entityKind] = "SQLiteColumn";
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/columns/blob.js
var SQLiteBigIntBuilder = class extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBigIntBuilder";
  constructor(name) {
    super(name, "bigint", "SQLiteBigInt");
  }
  /** @internal */
  build(table) {
    return new SQLiteBigInt(table, this.config);
  }
};
var SQLiteBigInt = class extends SQLiteColumn {
  static [entityKind] = "SQLiteBigInt";
  getSQLType() {
    return "blob";
  }
  mapFromDriverValue(value) {
    if (typeof Buffer !== "undefined" && Buffer.from) {
      const buf = Buffer.isBuffer(value) ? value : value instanceof ArrayBuffer ? Buffer.from(value) : value.buffer ? Buffer.from(value.buffer, value.byteOffset, value.byteLength) : Buffer.from(value);
      return BigInt(buf.toString("utf8"));
    }
    return BigInt(textDecoder.decode(value));
  }
  mapToDriverValue(value) {
    return Buffer.from(value.toString());
  }
};
var SQLiteBlobJsonBuilder = class extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBlobJsonBuilder";
  constructor(name) {
    super(name, "json", "SQLiteBlobJson");
  }
  /** @internal */
  build(table) {
    return new SQLiteBlobJson(
      table,
      this.config
    );
  }
};
var SQLiteBlobJson = class extends SQLiteColumn {
  static [entityKind] = "SQLiteBlobJson";
  getSQLType() {
    return "blob";
  }
  mapFromDriverValue(value) {
    if (typeof Buffer !== "undefined" && Buffer.from) {
      const buf = Buffer.isBuffer(value) ? value : value instanceof ArrayBuffer ? Buffer.from(value) : value.buffer ? Buffer.from(value.buffer, value.byteOffset, value.byteLength) : Buffer.from(value);
      return JSON.parse(buf.toString("utf8"));
    }
    return JSON.parse(textDecoder.decode(value));
  }
  mapToDriverValue(value) {
    return Buffer.from(JSON.stringify(value));
  }
};
var SQLiteBlobBufferBuilder = class extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBlobBufferBuilder";
  constructor(name) {
    super(name, "buffer", "SQLiteBlobBuffer");
  }
  /** @internal */
  build(table) {
    return new SQLiteBlobBuffer(table, this.config);
  }
};
var SQLiteBlobBuffer = class extends SQLiteColumn {
  static [entityKind] = "SQLiteBlobBuffer";
  mapFromDriverValue(value) {
    if (Buffer.isBuffer(value)) {
      return value;
    }
    return Buffer.from(value);
  }
  getSQLType() {
    return "blob";
  }
};
function blob(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config?.mode === "json") {
    return new SQLiteBlobJsonBuilder(name);
  }
  if (config?.mode === "bigint") {
    return new SQLiteBigIntBuilder(name);
  }
  return new SQLiteBlobBufferBuilder(name);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/columns/custom.js
var SQLiteCustomColumnBuilder = class extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteCustomColumnBuilder";
  constructor(name, fieldConfig, customTypeParams) {
    super(name, "custom", "SQLiteCustomColumn");
    this.config.fieldConfig = fieldConfig;
    this.config.customTypeParams = customTypeParams;
  }
  /** @internal */
  build(table) {
    return new SQLiteCustomColumn(
      table,
      this.config
    );
  }
};
var SQLiteCustomColumn = class extends SQLiteColumn {
  static [entityKind] = "SQLiteCustomColumn";
  sqlName;
  mapTo;
  mapFrom;
  constructor(table, config) {
    super(table, config);
    this.sqlName = config.customTypeParams.dataType(config.fieldConfig);
    this.mapTo = config.customTypeParams.toDriver;
    this.mapFrom = config.customTypeParams.fromDriver;
  }
  getSQLType() {
    return this.sqlName;
  }
  mapFromDriverValue(value) {
    return typeof this.mapFrom === "function" ? this.mapFrom(value) : value;
  }
  mapToDriverValue(value) {
    return typeof this.mapTo === "function" ? this.mapTo(value) : value;
  }
};
function customType(customTypeParams) {
  return (a, b) => {
    const { name, config } = getColumnNameAndConfig(a, b);
    return new SQLiteCustomColumnBuilder(
      name,
      config,
      customTypeParams
    );
  };
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/columns/integer.js
var SQLiteBaseIntegerBuilder = class extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBaseIntegerBuilder";
  constructor(name, dataType, columnType) {
    super(name, dataType, columnType);
    this.config.autoIncrement = false;
  }
  primaryKey(config) {
    if (config?.autoIncrement) {
      this.config.autoIncrement = true;
    }
    this.config.hasDefault = true;
    return super.primaryKey();
  }
};
var SQLiteBaseInteger = class extends SQLiteColumn {
  static [entityKind] = "SQLiteBaseInteger";
  autoIncrement = this.config.autoIncrement;
  getSQLType() {
    return "integer";
  }
};
var SQLiteIntegerBuilder = class extends SQLiteBaseIntegerBuilder {
  static [entityKind] = "SQLiteIntegerBuilder";
  constructor(name) {
    super(name, "number", "SQLiteInteger");
  }
  build(table) {
    return new SQLiteInteger(
      table,
      this.config
    );
  }
};
var SQLiteInteger = class extends SQLiteBaseInteger {
  static [entityKind] = "SQLiteInteger";
};
var SQLiteTimestampBuilder = class extends SQLiteBaseIntegerBuilder {
  static [entityKind] = "SQLiteTimestampBuilder";
  constructor(name, mode) {
    super(name, "date", "SQLiteTimestamp");
    this.config.mode = mode;
  }
  /**
   * @deprecated Use `default()` with your own expression instead.
   *
   * Adds `DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer))` to the column, which is the current epoch timestamp in milliseconds.
   */
  defaultNow() {
    return this.default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`);
  }
  build(table) {
    return new SQLiteTimestamp(
      table,
      this.config
    );
  }
};
var SQLiteTimestamp = class extends SQLiteBaseInteger {
  static [entityKind] = "SQLiteTimestamp";
  mode = this.config.mode;
  mapFromDriverValue(value) {
    if (this.config.mode === "timestamp") {
      return new Date(value * 1e3);
    }
    return new Date(value);
  }
  mapToDriverValue(value) {
    const unix = value.getTime();
    if (this.config.mode === "timestamp") {
      return Math.floor(unix / 1e3);
    }
    return unix;
  }
};
var SQLiteBooleanBuilder = class extends SQLiteBaseIntegerBuilder {
  static [entityKind] = "SQLiteBooleanBuilder";
  constructor(name, mode) {
    super(name, "boolean", "SQLiteBoolean");
    this.config.mode = mode;
  }
  build(table) {
    return new SQLiteBoolean(
      table,
      this.config
    );
  }
};
var SQLiteBoolean = class extends SQLiteBaseInteger {
  static [entityKind] = "SQLiteBoolean";
  mode = this.config.mode;
  mapFromDriverValue(value) {
    return Number(value) === 1;
  }
  mapToDriverValue(value) {
    return value ? 1 : 0;
  }
};
function integer(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config?.mode === "timestamp" || config?.mode === "timestamp_ms") {
    return new SQLiteTimestampBuilder(name, config.mode);
  }
  if (config?.mode === "boolean") {
    return new SQLiteBooleanBuilder(name, config.mode);
  }
  return new SQLiteIntegerBuilder(name);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/columns/numeric.js
var SQLiteNumericBuilder = class extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteNumericBuilder";
  constructor(name) {
    super(name, "string", "SQLiteNumeric");
  }
  /** @internal */
  build(table) {
    return new SQLiteNumeric(
      table,
      this.config
    );
  }
};
var SQLiteNumeric = class extends SQLiteColumn {
  static [entityKind] = "SQLiteNumeric";
  mapFromDriverValue(value) {
    if (typeof value === "string") return value;
    return String(value);
  }
  getSQLType() {
    return "numeric";
  }
};
var SQLiteNumericNumberBuilder = class extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteNumericNumberBuilder";
  constructor(name) {
    super(name, "number", "SQLiteNumericNumber");
  }
  /** @internal */
  build(table) {
    return new SQLiteNumericNumber(
      table,
      this.config
    );
  }
};
var SQLiteNumericNumber = class extends SQLiteColumn {
  static [entityKind] = "SQLiteNumericNumber";
  mapFromDriverValue(value) {
    if (typeof value === "number") return value;
    return Number(value);
  }
  mapToDriverValue = String;
  getSQLType() {
    return "numeric";
  }
};
var SQLiteNumericBigIntBuilder = class extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteNumericBigIntBuilder";
  constructor(name) {
    super(name, "bigint", "SQLiteNumericBigInt");
  }
  /** @internal */
  build(table) {
    return new SQLiteNumericBigInt(
      table,
      this.config
    );
  }
};
var SQLiteNumericBigInt = class extends SQLiteColumn {
  static [entityKind] = "SQLiteNumericBigInt";
  mapFromDriverValue = BigInt;
  mapToDriverValue = String;
  getSQLType() {
    return "numeric";
  }
};
function numeric(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  const mode = config?.mode;
  return mode === "number" ? new SQLiteNumericNumberBuilder(name) : mode === "bigint" ? new SQLiteNumericBigIntBuilder(name) : new SQLiteNumericBuilder(name);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/columns/real.js
var SQLiteRealBuilder = class extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteRealBuilder";
  constructor(name) {
    super(name, "number", "SQLiteReal");
  }
  /** @internal */
  build(table) {
    return new SQLiteReal(table, this.config);
  }
};
var SQLiteReal = class extends SQLiteColumn {
  static [entityKind] = "SQLiteReal";
  getSQLType() {
    return "real";
  }
};
function real(name) {
  return new SQLiteRealBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/columns/text.js
var SQLiteTextBuilder = class extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteTextBuilder";
  constructor(name, config) {
    super(name, "string", "SQLiteText");
    this.config.enumValues = config.enum;
    this.config.length = config.length;
  }
  /** @internal */
  build(table) {
    return new SQLiteText(
      table,
      this.config
    );
  }
};
var SQLiteText = class extends SQLiteColumn {
  static [entityKind] = "SQLiteText";
  enumValues = this.config.enumValues;
  length = this.config.length;
  constructor(table, config) {
    super(table, config);
  }
  getSQLType() {
    return `text${this.config.length ? `(${this.config.length})` : ""}`;
  }
};
var SQLiteTextJsonBuilder = class extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteTextJsonBuilder";
  constructor(name) {
    super(name, "json", "SQLiteTextJson");
  }
  /** @internal */
  build(table) {
    return new SQLiteTextJson(
      table,
      this.config
    );
  }
};
var SQLiteTextJson = class extends SQLiteColumn {
  static [entityKind] = "SQLiteTextJson";
  getSQLType() {
    return "text";
  }
  mapFromDriverValue(value) {
    return JSON.parse(value);
  }
  mapToDriverValue(value) {
    return JSON.stringify(value);
  }
};
function text(a, b = {}) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config.mode === "json") {
    return new SQLiteTextJsonBuilder(name);
  }
  return new SQLiteTextBuilder(name, config);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/columns/all.js
function getSQLiteColumnBuilders() {
  return {
    blob,
    customType,
    integer,
    numeric,
    real,
    text
  };
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/table.js
var InlineForeignKeys = /* @__PURE__ */ Symbol.for("drizzle:SQLiteInlineForeignKeys");
var SQLiteTable = class extends Table {
  static [entityKind] = "SQLiteTable";
  /** @internal */
  static Symbol = Object.assign({}, Table.Symbol, {
    InlineForeignKeys
  });
  /** @internal */
  [Table.Symbol.Columns];
  /** @internal */
  [InlineForeignKeys] = [];
  /** @internal */
  [Table.Symbol.ExtraConfigBuilder] = void 0;
};
function sqliteTableBase(name, columns, extraConfig, schema, baseName = name) {
  const rawTable = new SQLiteTable(name, schema, baseName);
  const parsedColumns = typeof columns === "function" ? columns(getSQLiteColumnBuilders()) : columns;
  const builtColumns = Object.fromEntries(
    Object.entries(parsedColumns).map(([name2, colBuilderBase]) => {
      const colBuilder = colBuilderBase;
      colBuilder.setName(name2);
      const column = colBuilder.build(rawTable);
      rawTable[InlineForeignKeys].push(...colBuilder.buildForeignKeys(column, rawTable));
      return [name2, column];
    })
  );
  const table = Object.assign(rawTable, builtColumns);
  table[Table.Symbol.Columns] = builtColumns;
  table[Table.Symbol.ExtraConfigColumns] = builtColumns;
  if (extraConfig) {
    table[SQLiteTable.Symbol.ExtraConfigBuilder] = extraConfig;
  }
  return table;
}
var sqliteTable = (name, columns, extraConfig) => {
  return sqliteTableBase(name, columns, extraConfig);
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/indexes.js
var IndexBuilderOn = class {
  constructor(name, unique) {
    this.name = name;
    this.unique = unique;
  }
  static [entityKind] = "SQLiteIndexBuilderOn";
  on(...columns) {
    return new IndexBuilder(this.name, columns, this.unique);
  }
};
var IndexBuilder = class {
  static [entityKind] = "SQLiteIndexBuilder";
  /** @internal */
  config;
  constructor(name, columns, unique) {
    this.config = {
      name,
      columns,
      unique,
      where: void 0
    };
  }
  /**
   * Condition for partial index.
   */
  where(condition) {
    this.config.where = condition;
    return this;
  }
  /** @internal */
  build(table) {
    return new Index(this.config, table);
  }
};
var Index = class {
  static [entityKind] = "SQLiteIndex";
  config;
  constructor(config, table) {
    this.config = { ...config, table };
  }
};
function index(name) {
  return new IndexBuilderOn(name, false);
}
function uniqueIndex(name) {
  return new IndexBuilderOn(name, true);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.4_@libsql+client@0.15.15_@opentelemetry+api@1.9.0_@upstash+redis@1.37.0_gel@2.2.0/node_modules/drizzle-orm/sqlite-core/primary-keys.js
function primaryKey(...config) {
  if (config[0].columns) {
    return new PrimaryKeyBuilder(config[0].columns, config[0].name);
  }
  return new PrimaryKeyBuilder(config);
}
var PrimaryKeyBuilder = class {
  static [entityKind] = "SQLitePrimaryKeyBuilder";
  /** @internal */
  columns;
  /** @internal */
  name;
  constructor(columns, name) {
    this.columns = columns;
    this.name = name;
  }
  /** @internal */
  build(table) {
    return new PrimaryKey(table, this.columns, this.name);
  }
};
var PrimaryKey = class {
  constructor(table, columns, name) {
    this.table = table;
    this.columns = columns;
    this.name = name;
  }
  static [entityKind] = "SQLitePrimaryKey";
  columns;
  name;
  getName() {
    return this.name ?? `${this.table[SQLiteTable.Symbol.Name]}_${this.columns.map((column) => column.name).join("_")}_pk`;
  }
};

// ../types/src/schema.ts
var blogAuthors = sqliteTable("blog_authors", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  email: text("email"),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  websiteUrl: text("website_url"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var blogPosts = sqliteTable("blog_posts", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  urlPath: text("url_path"),
  title: text("title").notNull(),
  content: text("content").notNull(),
  language: text("language").notNull().default("en"),
  parentPostId: text("parent_post_id"),
  authorId: text("author_id"),
  status: text("status", { enum: ["draft", "published", "archived"] }).notNull().default("draft"),
  heroImageUrl: text("hero_image_url"),
  seoTitle: text("seo_title"),
  seoDesc: text("seo_desc"),
  keywords: text("keywords"),
  // JSON string[]
  // Label of the business location this post is localized for (e.g. "San Diego
  // Office"). Null for global/non-local posts. Set by the blog-writing agent.
  locationLabel: text("location_label"),
  // Fingerprint of the SOURCE post's translatable fields at the moment this
  // translation was produced. Only ever set on a translation (a row with
  // parent_post_id). When the original is edited its fingerprint moves on, and
  // the mismatch is what makes "this French page is out of date" a fact rather
  // than a guess. NULL = not a translation, or translated before tracking
  // existed (treated as "unknown", never as stale).
  sourceContentHash: text("source_content_hash"),
  // The source fields themselves (JSON: title, content, seoTitle, seoDesc,
  // keywords) at that same moment, written in the same statement as the hash.
  // What lets a drifted translation be RECONCILED (only the changed passages
  // patched in) instead of re-translated wholesale over somebody's edits. NULL
  // on translations made before it existed; see blog-translation-reconcile.ts.
  sourceSnapshot: text("source_snapshot"),
  publishedAt: integer("published_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var BLOG_REDIRECT_REASONS = ["slug_changed", "unpublished", "deleted", "repaired"];
var blogRedirects = sqliteTable(
  "blog_redirects",
  {
    id: text("id").primaryKey(),
    language: text("language").notNull(),
    slug: text("slug").notNull(),
    targetPostId: text("target_post_id"),
    targetPath: text("target_path"),
    reason: text("reason", { enum: BLOG_REDIRECT_REASONS }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull()
  },
  (t) => ({
    addressIdx: uniqueIndex("uq_blog_redirects_language_slug").on(t.language, t.slug),
    targetPostIdx: index("idx_blog_redirects_target_post_id").on(t.targetPostId)
  })
);
var landingPages = sqliteTable("landing_pages", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  // The language this page is written in, same shape as `blogPosts.language`.
  // Without it a translated money page was invisible to the per-language payoff
  // breakdown and its visits went missing from every language row, so the table
  // could not reconcile with the site totals. Guessing it from the URL prefix
  // was rejected: a guessed denominator silently moves the visits-per-page
  // figure the keep-or-stop translation decision rests on.
  language: text("language").notNull().default("en"),
  // The service + city this page targets (city null for non-local pages).
  service: text("service"),
  city: text("city"),
  status: text("status", { enum: ["draft", "published", "archived"] }).notNull().default("draft"),
  heroImageUrl: text("hero_image_url"),
  seoTitle: text("seo_title"),
  seoDesc: text("seo_desc"),
  keywords: text("keywords"),
  // JSON string[]
  publishedAt: integer("published_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var socialPosts = sqliteTable("social_posts", {
  id: text("id").primaryKey(),
  platform: text("platform", { enum: ["instagram", "linkedin", "facebook"] }).notNull(),
  content: text("content").notNull(),
  scheduledAt: integer("scheduled_at", { mode: "timestamp" }),
  status: text("status", { enum: ["pending", "published", "cancelled"] }).notNull().default("pending"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var socialPersonas = sqliteTable("social_personas", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  type: text("type", { enum: ["company", "personal"] }).notNull(),
  platforms: text("platforms").notNull().default("[]"),
  // JSON: SocialPlatform[]
  profileUrls: text("profile_urls").notNull().default("{}"),
  // JSON: Partial<Record<SocialPlatform,string>>
  voiceGuidance: text("voice_guidance"),
  // Standing guidance for AI-drafted comment replies (tone, escalation rules).
  replyGuidance: text("reply_guidance"),
  avatarUrl: text("avatar_url"),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  // Default number of post variations to generate per platform for this persona.
  // Overridable per-run (one-off) and per-schedule. Defaults to 3.
  variationCount: integer("variation_count").notNull().default(3),
  // JSON: PersonaCarouselConfig — carousel design + branding preferences.
  // Null = library defaults.
  carouselConfig: text("carousel_config"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var socialIdeas = sqliteTable("social_ideas", {
  id: text("id").primaryKey(),
  personaId: text("persona_id").notNull(),
  platform: text("platform", { enum: ["linkedin", "x", "instagram", "facebook", "google"] }).notNull(),
  content: text("content").notNull(),
  variationIndex: integer("variation_index").notNull(),
  assets: text("assets").notNull().default("[]"),
  // JSON: SocialAsset[]
  status: text("status", { enum: ["draft", "approved", "archived"] }).notNull().default("draft"),
  // Why the post shipped without a visual asset (generate_social_asset failed
  // during the run). NULL = nothing recorded. Cleared when an asset is applied.
  assetFailure: text("asset_failure"),
  // JSON: GoogleIdeaMeta — platform 'google' only (button + publish receipt).
  // NULL for every other platform. Column added in migration 0053.
  platformMeta: text("platform_meta"),
  workflowRunId: text("workflow_run_id"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var socialComments = sqliteTable("social_comments", {
  id: text("id").primaryKey(),
  personaId: text("persona_id"),
  platform: text("platform", { enum: ["linkedin", "x", "instagram", "facebook", "google"] }).notNull(),
  authorName: text("author_name"),
  commentText: text("comment_text").notNull(),
  postContext: text("post_context"),
  // One-off guidance for this reply; layers on the persona's reply_guidance.
  note: text("note"),
  sourceUrl: text("source_url"),
  draftReply: text("draft_reply"),
  status: text("status", { enum: ["new", "drafted", "replied", "archived"] }).notNull().default("new"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var businessConfig = sqliteTable("business_config", {
  id: text("id").primaryKey().default("config"),
  name: text("name"),
  description: text("description"),
  hours: text("hours"),
  contact: text("contact"),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  seo: text("seo"),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var variables = sqliteTable("variables", {
  id: text("id").primaryKey(),
  key: text("key").notNull(),
  value: text("value").notNull(),
  note: text("note"),
  scope: text("scope", { enum: ["company", "user"] }).notNull().default("company"),
  userId: text("user_id"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var analytics = sqliteTable("analytics", {
  id: text("id").primaryKey(),
  eventType: text("event_type").notNull(),
  page: text("page"),
  sessionId: text("session_id"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var forms = sqliteTable("forms", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  fields: text("fields").notNull(),
  // JSON array of FormField[]
  settings: text("settings"),
  // JSON FormSettings object
  status: text("status", { enum: ["active", "archived"] }).notNull().default("active"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var formSubmissions = sqliteTable("form_submissions", {
  id: text("id").primaryKey(),
  formId: text("form_id").notNull(),
  data: text("data").notNull(),
  // JSON object of field values
  metadata: text("metadata"),
  // JSON: IP, user agent, referrer
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var contactClicks = sqliteTable(
  "contact_clicks",
  {
    id: text("id").primaryKey(),
    // `conversion` = a site-marked action (`data-rs-conversion` / `trackConversion`),
    // named in `href` as `conversion:<name>`. The column is plain TEXT with no
    // CHECK constraint, so widening this enum needs no migration.
    kind: text("kind", { enum: ["phone", "email", "booking", "conversion"] }).notNull(),
    href: text("href").notNull(),
    pagePath: text("page_path").notNull(),
    sessionId: text("session_id"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date())
  },
  (t) => ({
    createdIdx: index("idx_contact_clicks_created").on(t.createdAt),
    pagePathIdx: index("idx_contact_clicks_page_path").on(t.pagePath)
  })
);
var shortLinks = sqliteTable("short_links", {
  token: text("token").primaryKey(),
  targetUrl: text("target_url").notNull(),
  source: text("source").notNull(),
  sourceId: text("source_id"),
  platform: text("platform"),
  clickCount: integer("click_count").notNull().default(0),
  lastClickedAt: text("last_clicked_at"),
  createdAt: text("created_at").notNull().$defaultFn(() => (/* @__PURE__ */ new Date()).toISOString())
});
var shortLinkClicks = sqliteTable(
  "short_link_clicks",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    token: text("token").notNull(),
    clickedAt: text("clicked_at").notNull()
  },
  (t) => ({
    tokenIdx: index("idx_short_link_clicks_token").on(t.token),
    clickedIdx: index("idx_short_link_clicks_clicked_at").on(t.clickedAt)
  })
);
var files = sqliteTable("files", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  // Human caption. Load-bearing for image files: the blog agent picks reference
  // photos by reading these, and "IMG_4821.jpg" tells it nothing. See
  // packages/domain/src/brand-images.ts.
  description: text("description"),
  gcsPath: text("gcs_path").notNull(),
  visibility: text("visibility", { enum: ["public", "private", "password"] }).notNull().default("private"),
  passwordHash: text("password_hash"),
  contentType: text("content_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  category: text("category", { enum: ["blog", "brand", "document", "general"] }).notNull().default("general"),
  blogPostId: text("blog_post_id"),
  uploadedBy: text("uploaded_by"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var crmOrganizations = sqliteTable("crm_organizations", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  website: text("website"),
  industry: text("industry"),
  size: text("size", { enum: ["1-10", "11-50", "51-200", "201-500", "500+"] }),
  phone: text("phone"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  country: text("country"),
  notes: text("notes"),
  customFields: text("custom_fields"),
  // JSON Record<string, unknown>
  status: text("status", { enum: ["active", "archived"] }).notNull().default("active"),
  globalOrgDomain: text("global_org_domain"),
  globalSyncedAt: integer("global_synced_at", { mode: "timestamp" }),
  globalAutoRefresh: integer("global_auto_refresh", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var crmContacts = sqliteTable("crm_contacts", {
  id: text("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  company: text("company"),
  organizationId: text("organization_id"),
  jobTitle: text("job_title"),
  source: text("source", { enum: ["form", "manual", "import", "sdk", "lead_finder", "embed", "api", "email", "agent"] }).notNull().default("manual"),
  sourceId: text("source_id"),
  ownerId: text("owner_id"),
  tags: text("tags"),
  // JSON string[]
  notes: text("notes"),
  status: text("status", { enum: ["active", "archived"] }).notNull().default("active"),
  customFields: text("custom_fields"),
  // JSON Record<string, unknown>
  globalPersonId: text("global_person_id"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var crmPipelines = sqliteTable("crm_pipelines", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  order: integer("order").notNull().default(0),
  isDefault: integer("is_default", { mode: "boolean" }).notNull().default(false),
  status: text("status", { enum: ["active", "archived"] }).notNull().default("active"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var crmPipelineStages = sqliteTable("crm_pipeline_stages", {
  id: text("id").primaryKey(),
  pipelineId: text("pipeline_id"),
  name: text("name").notNull(),
  order: integer("order").notNull(),
  color: text("color"),
  isDefault: integer("is_default", { mode: "boolean" }).notNull().default(false),
  isClosed: integer("is_closed", { mode: "boolean" }).notNull().default(false),
  rottingThresholdDays: integer("rotting_threshold_days"),
  // deprecated, see rottingThresholdHours
  rottingThresholdHours: integer("rotting_threshold_hours"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var crmDeals = sqliteTable("crm_deals", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  contactId: text("contact_id").notNull(),
  stageId: text("stage_id").notNull(),
  pipelineId: text("pipeline_id"),
  value: integer("value"),
  // in cents
  currency: text("currency").notNull().default("USD"),
  expectedCloseDate: integer("expected_close_date", { mode: "timestamp" }),
  closedAt: integer("closed_at", { mode: "timestamp" }),
  ownerId: text("owner_id"),
  tags: text("tags"),
  // JSON string[]
  notes: text("notes"),
  status: text("status", { enum: ["open", "won", "lost"] }).notNull().default("open"),
  customFields: text("custom_fields"),
  // JSON Record<string, unknown>
  stageEnteredAt: integer("stage_entered_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var crmActivities = sqliteTable("crm_activities", {
  id: text("id").primaryKey(),
  type: text("type", { enum: ["call", "email", "email_received", "meeting", "note", "task", "form_submission", "pipeline_change", "status_change", "deal_created", "website_visit", "embed_chat"] }).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  contactId: text("contact_id"),
  dealId: text("deal_id"),
  userId: text("user_id"),
  assigneeId: text("assignee_id"),
  dueDate: integer("due_date", { mode: "timestamp" }),
  completedAt: integer("completed_at", { mode: "timestamp" }),
  metadata: text("metadata"),
  // JSON Record<string, unknown>
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var entityNotes = sqliteTable(
  "entity_notes",
  {
    id: text("id").primaryKey(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    body: text("body").notNull(),
    // User email, 'lucy', or 'loop:<loopId>'.
    author: text("author").notNull(),
    // 'portal' | 'operator' | 'loop' | 'mcp'
    source: text("source").notNull(),
    // Milliseconds, not seconds like most tables here: two notes written in the
    // same second (a note added right after another) must still sort in order.
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull()
  },
  (t) => ({
    entityIdx: index("idx_entity_notes_entity").on(t.entityType, t.entityId, t.createdAt)
  })
);
var crmDealStageHistory = sqliteTable("crm_deal_stage_history", {
  id: text("id").primaryKey(),
  dealId: text("deal_id").notNull(),
  fromStageId: text("from_stage_id"),
  toStageId: text("to_stage_id").notNull(),
  changedBy: text("changed_by"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var crmDealSuggestions = sqliteTable(
  "crm_deal_suggestions",
  {
    id: text("id").primaryKey(),
    contactId: text("contact_id").notNull(),
    // Widening this list is type-only: the table carries no CHECK constraint,
    // so a new source needs no migration — only a label in the two
    // `Record<CrmDealSuggestionSource, string>` maps, which fail to compile
    // without it.
    sourceType: text("source_type", {
      enum: ["form", "lead_finder", "checklist_promote", "nurture_stop", "nurture_reply_unclear"]
    }).notNull(),
    sourceId: text("source_id"),
    suggestedTitle: text("suggested_title").notNull(),
    suggestedValue: integer("suggested_value"),
    // cents
    status: text("status", { enum: ["pending", "approved", "dismissed"] }).notNull().default("pending"),
    dismissReason: text("dismiss_reason"),
    createdDealId: text("created_deal_id"),
    payloadSnapshot: text("payload_snapshot"),
    // JSON Record<string, unknown>
    reviewedBy: text("reviewed_by"),
    reviewedAt: integer("reviewed_at", { mode: "timestamp" }),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
  },
  (t) => ({
    statusIdx: index("idx_deal_suggestions_status").on(t.status),
    contactIdx: index("idx_deal_suggestions_contact").on(t.contactId)
  })
);
var nurtureFlows = sqliteTable("nurture_flows", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  // JSON NurtureTrigger[] (array). Legacy rows may contain a single object —
  // parseFlow normalizes both shapes to an array.
  trigger: text("trigger").notNull().default("[]"),
  nodes: text("nodes").notNull().default("[]"),
  // JSON NurtureNode[]
  edges: text("edges").notNull().default("[]"),
  // JSON NurtureEdge[]
  stopConditions: text("stop_conditions").notNull().default("[]"),
  // JSON NurtureStopCondition[]
  onStop: text("on_stop").notNull().default("{}"),
  // JSON NurtureOnStop
  senderRef: text("sender_ref"),
  // JSON SenderRef — who sends this flow's emails (null → tenant default)
  deliveryMode: text("delivery_mode", { enum: ["simulation", "live"] }).notNull().default("live"),
  // 'paused' is type-level only (SQLite has no CHECK constraint here, so no
  // migration was needed). The DB default stays 'active' for legacy rows;
  // createNurtureFlow writes 'paused' explicitly for new flows.
  status: text("status", { enum: ["active", "paused", "archived"] }).notNull().default("active"),
  // How many people from the backlog get their FIRST email per UTC day (0059).
  // NULL → DEFAULT_DAILY_NEW_CONTACT_LIMIT. Follow-up steps never count.
  dailyNewContactLimit: integer("daily_new_contact_limit"),
  // JSON SendWindow — emails only go out inside this window in the business time zone
  // (0064). NULL → DEFAULT_SEND_WINDOW (Mon-Fri 08:00-17:00, on).
  sendWindow: text("send_window"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var nurtureApiTokens = sqliteTable("nurture_api_tokens", {
  id: text("id").primaryKey(),
  flowId: text("flow_id").notNull(),
  name: text("name").notNull(),
  tokenHash: text("token_hash").notNull(),
  prefix: text("prefix").notNull(),
  // First 12 chars of raw token, for display
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  lastUsedAt: integer("last_used_at", { mode: "timestamp" }),
  revokedAt: integer("revoked_at", { mode: "timestamp" })
});
var nurtureRuns = sqliteTable(
  "nurture_runs",
  {
    id: text("id").primaryKey(),
    flowId: text("flow_id").notNull(),
    contactId: text("contact_id").notNull(),
    contactName: text("contact_name").notNull(),
    contactEmail: text("contact_email"),
    contactCompany: text("contact_company"),
    currentNodeId: text("current_node_id"),
    nodeState: text("node_state").notNull().default("{}"),
    // JSON Record<nodeId, NurtureNodeState>
    // Run-scoped key→value blob populated by `workflow` nodes (outputKey → workflow output).
    // Referenced by downstream emails via {{workflow.<outputKey>.<field>}} merge expressions
    // and surfaced to personalizeEmailWithAi as structured context.
    runContext: text("run_context").notNull().default("{}"),
    // 'queued' = in the flow's backlog: created, nothing sent, no current node.
    // The backlog tick releases queued runs FIFO at the flow's daily pace. Type
    // level only — the column has no CHECK constraint, so no migration (0059).
    // 'stalled' = frozen after the flow sat paused for over 30 days (no migration either).
    status: text("status", { enum: ["queued", "active", "stopped", "completed", "stalled"] }).notNull().default("active"),
    stopReason: text("stop_reason"),
    // When a queued run left the backlog (0059). NULL for runs that never queued.
    releasedAt: integer("released_at", { mode: "timestamp" }),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
  },
  (t) => ({
    flowStatusCreatedIdx: index("idx_nurture_runs_flow_status_created").on(
      t.flowId,
      t.status,
      t.createdAt
    )
  })
);
var contactSignals = sqliteTable("contact_signals", {
  id: text("id").primaryKey(),
  contactId: text("contact_id").notNull(),
  type: text("type").notNull(),
  // CompletionCriterionType
  source: text("source").notNull(),
  externalId: text("external_id"),
  payload: text("payload").notNull().default("{}"),
  // JSON
  occurredAt: integer("occurred_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var signalBindings = sqliteTable("signal_bindings", {
  id: text("id").primaryKey(),
  contactId: text("contact_id").notNull(),
  criterionType: text("criterion_type").notNull(),
  // CompletionCriterionType
  externalId: text("external_id").notNull(),
  consumerKind: text("consumer_kind", { enum: ["nurture_run"] }).notNull(),
  nurtureRunId: text("nurture_run_id"),
  expiresAt: integer("expires_at", { mode: "timestamp" }),
  status: text("status", { enum: ["active", "resolved", "expired"] }).notNull().default("active"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var schemaVersion = sqliteTable("_schema_version", {
  id: text("id").primaryKey().default("version"),
  version: integer("version").notNull(),
  migratedAt: integer("migrated_at", { mode: "timestamp" }).notNull()
});
var auditLogs = sqliteTable("audit_logs", {
  id: text("id").primaryKey(),
  actorType: text("actor_type", { enum: ["user", "worker", "sdk", "system"] }).notNull(),
  actorId: text("actor_id"),
  actorEmail: text("actor_email"),
  action: text("action").notNull(),
  resourceType: text("resource_type").notNull(),
  resourceId: text("resource_id"),
  traceId: text("trace_id"),
  metadata: text("metadata"),
  // JSON Record<string, unknown>
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var experts = sqliteTable("experts", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  systemPrompt: text("system_prompt").notNull().default(""),
  model: text("model").notNull(),
  temperature: integer("temperature").notNull().default(70),
  // stored as int * 100
  toolsEnabled: text("tools_enabled", { mode: "json" }).$type().notNull().default(["search_kb", "flag_missing_knowledge"]),
  maxContextTokens: integer("max_context_tokens").notNull().default(8e3),
  fallbackBehavior: text("fallback_behavior", {
    enum: ["flag_gap", "best_effort", "refuse"]
  }).notNull().default("flag_gap"),
  variableRefs: text("variable_refs", { mode: "json" }).$type().notNull().default([]),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var kbSources = sqliteTable("kb_sources", {
  id: text("id").primaryKey(),
  // 'blog' reads this tenant's blog_posts directly — no crawl, never stale.
  // 'url'  discovers + scrapes pages under a hub URL via Firecrawl.
  type: text("type", { enum: ["blog", "url"] }).notNull(),
  label: text("label").notNull(),
  url: text("url"),
  // 'hub' follows same-origin links beneath `url`; 'single' scrapes only `url`.
  crawlMode: text("crawl_mode", { enum: ["hub", "single"] }).notNull().default("hub"),
  maxPages: integer("max_pages").notNull().default(50),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  status: text("status", { enum: ["idle", "syncing", "error"] }).notNull().default("idle"),
  lastSyncedAt: integer("last_synced_at", { mode: "timestamp" }),
  lastError: text("last_error"),
  entryCount: integer("entry_count").notNull().default(0),
  createdBy: text("created_by"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var kbEntries = sqliteTable("kb_entries", {
  id: text("id").primaryKey(),
  type: text("type", { enum: ["document", "qa", "procedure", "policy"] }).notNull().default("document"),
  title: text("title").notNull(),
  description: text("description"),
  body: text("body").notNull().default(""),
  // Text extracted from attached files (PDF/txt/md/csv…) by the kb.embed worker.
  // Concatenated, file-name-headed. Appended to the embedding input and returned
  // by search_kb so the Expert can actually read uploaded documents.
  extractedText: text("extracted_text"),
  // Set when the entry was produced by a kb_source sync rather than typed by a
  // human. Such entries are read-only in the editor and are replaced wholesale
  // on the next sync.
  sourceId: text("source_id").references(() => kbSources.id, { onDelete: "cascade" }),
  // Stable identity WITHIN the source (blog post id, or the scraped page URL) so
  // a re-sync updates the same row instead of duplicating it.
  sourceRef: text("source_ref"),
  // Where a human can read the original — surfaced so the Expert can cite it.
  sourceUrl: text("source_url"),
  createdBy: text("created_by"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var kbTags = sqliteTable("kb_tags", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  isSystem: integer("is_system", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var kbEntryTags = sqliteTable(
  "kb_entry_tags",
  {
    entryId: text("entry_id").notNull().references(() => kbEntries.id, { onDelete: "cascade" }),
    tagId: text("tag_id").notNull().references(() => kbTags.id, { onDelete: "cascade" })
  },
  (t) => ({
    pk: primaryKey({ columns: [t.entryId, t.tagId] })
  })
);
var kbEntryFiles = sqliteTable(
  "kb_entry_files",
  {
    entryId: text("entry_id").notNull().references(() => kbEntries.id, { onDelete: "cascade" }),
    fileId: text("file_id").notNull().references(() => files.id, { onDelete: "cascade" })
  },
  (t) => ({
    pk: primaryKey({ columns: [t.entryId, t.fileId] })
  })
);
var kbEntryEmbeddings = sqliteTable("kb_entry_embeddings", {
  entryId: text("entry_id").primaryKey().references(() => kbEntries.id, { onDelete: "cascade" }),
  model: text("model").notNull(),
  vector: text("vector").notNull(),
  // base64-encoded float32 array
  dim: integer("dim").notNull(),
  bodyHash: text("body_hash").notNull(),
  generatedAt: integer("generated_at", { mode: "timestamp" }).notNull()
});
var kbEntryChunks = sqliteTable("kb_entry_chunks", {
  id: text("id").primaryKey(),
  entryId: text("entry_id").notNull().references(() => kbEntries.id, { onDelete: "cascade" }),
  chunkIndex: integer("chunk_index").notNull(),
  text: text("text").notNull(),
  model: text("model").notNull(),
  vector: text("vector").notNull(),
  // base64-encoded float32 array
  dim: integer("dim").notNull(),
  bodyHash: text("body_hash").notNull(),
  generatedAt: integer("generated_at", { mode: "timestamp" }).notNull()
});
var embeds = sqliteTable("embeds", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  expertId: text("expert_id").notNull().references(() => experts.id, { onDelete: "cascade" }),
  mode: text("mode", { enum: ["anonymous", "email", "portal", "password"] }).notNull(),
  requirePassword: integer("require_password", { mode: "boolean" }).notNull().default(false),
  passwordHash: text("password_hash"),
  allowedDomains: text("allowed_domains", { mode: "json" }).$type().notNull().default([]),
  primaryColor: text("primary_color").notNull().default("#000000"),
  theme: text("theme", { enum: ["light", "dark", "auto"] }).notNull().default("auto"),
  avatarUrl: text("avatar_url"),
  position: text("position", {
    enum: [
      "bottom-right",
      "bottom-left",
      "top-right",
      "top-left",
      "bottom-center",
      "top-center"
    ]
  }).notNull().default("bottom-right"),
  headerTitle: text("header_title"),
  autoOpenDelaySeconds: integer("auto_open_delay_seconds"),
  welcomeMessage: text("welcome_message"),
  suggestedQuestions: text("suggested_questions", { mode: "json" }).$type().notNull().default([]),
  maxMessagesPerDay: integer("max_messages_per_day").notNull().default(1e3),
  maxMessagesPerVisitorPerHour: integer("max_messages_per_visitor_per_hour").notNull().default(30),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  createdBy: text("created_by"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var embedSettings = sqliteTable("embed_settings", {
  id: text("id").primaryKey().default("config"),
  monthlyCostBudgetCents: integer("monthly_cost_budget_cents").notNull().default(5e3),
  currentMonthSpendCents: integer("current_month_spend_cents").notNull().default(0),
  currentMonthResetAt: integer("current_month_reset_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var expertChatSessions = sqliteTable("expert_chat_sessions", {
  id: text("id").primaryKey(),
  expertId: text("expert_id").notNull().references(() => experts.id, { onDelete: "cascade" }),
  title: text("title"),
  startedBy: text("started_by"),
  source: text("source", { enum: ["portal", "embed", "api"] }).notNull().default("portal"),
  visitorEmail: text("visitor_email"),
  startedAt: integer("started_at", { mode: "timestamp" }).notNull(),
  lastMessageAt: integer("last_message_at", { mode: "timestamp" }).notNull(),
  isTest: integer("is_test", { mode: "boolean" }).notNull().default(false),
  messageCount: integer("message_count").notNull().default(0),
  embedId: text("embed_id").references(() => embeds.id, { onDelete: "set null" }),
  visitorId: text("visitor_id"),
  visitorContactId: text("visitor_contact_id").references(() => crmContacts.id, {
    onDelete: "set null"
  })
});
var expertChatMessages = sqliteTable("expert_chat_messages", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull().references(() => expertChatSessions.id, { onDelete: "cascade" }),
  role: text("role", { enum: ["user", "assistant", "tool", "system"] }).notNull(),
  content: text("content", { mode: "json" }).notNull(),
  tokensIn: integer("tokens_in").notNull().default(0),
  tokensOut: integer("tokens_out").notNull().default(0),
  costCents: integer("cost_cents").notNull().default(0),
  errorMessage: text("error_message"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var kbGaps = sqliteTable("kb_gaps", {
  id: text("id").primaryKey(),
  expertId: text("expert_id").notNull().references(() => experts.id, { onDelete: "cascade" }),
  sessionId: text("session_id").references(() => expertChatSessions.id, { onDelete: "set null" }),
  messageId: text("message_id"),
  question: text("question").notNull(),
  source: text("source", { enum: ["auto", "user_reported"] }).notNull(),
  status: text("status", { enum: ["open", "answered", "dismissed"] }).notNull().default("open"),
  resolvedEntryId: text("resolved_entry_id").references(() => kbEntries.id, {
    onDelete: "set null"
  }),
  resolvedBy: text("resolved_by"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  resolvedAt: integer("resolved_at", { mode: "timestamp" })
});
var operatorSessions = sqliteTable("operator_sessions", {
  id: text("id").primaryKey(),
  title: text("title"),
  startedBy: text("started_by").notNull(),
  // lowercased user email
  startedAt: integer("started_at", { mode: "timestamp" }).notNull(),
  lastMessageAt: integer("last_message_at", { mode: "timestamp" }).notNull(),
  messageCount: integer("message_count").notNull().default(0)
});
var operatorMessages = sqliteTable("operator_messages", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull().references(() => operatorSessions.id, { onDelete: "cascade" }),
  role: text("role", { enum: ["user", "assistant", "tool"] }).notNull(),
  content: text("content", { mode: "json" }).notNull(),
  tokensIn: integer("tokens_in").notNull().default(0),
  tokensOut: integer("tokens_out").notNull().default(0),
  costCents: integer("cost_cents").notNull().default(0),
  errorMessage: text("error_message"),
  confirmedAt: integer("confirmed_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var operatorPermissions = sqliteTable("operator_permissions", {
  id: text("id").primaryKey(),
  userEmail: text("user_email").notNull().unique(),
  // lowercased; unique per tenant DB
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
  // Record<DomainKey, 'none' | 'read' | 'write' | 'destructive'>
  domains: text("domains", { mode: "json" }).$type().notNull(),
  // Record<toolName, 'allow' | 'deny'>
  toolOverrides: text("tool_overrides", { mode: "json" }).$type().notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  updatedBy: text("updated_by")
});
var operatorChannelThreads = sqliteTable(
  "operator_channel_threads",
  {
    id: text("id").primaryKey(),
    provider: text("provider").notNull(),
    bindingId: text("binding_id").notNull(),
    integrationInstanceId: text("integration_instance_id").notNull(),
    externalThreadId: text("external_thread_id").notNull(),
    externalConversationId: text("external_conversation_id"),
    operatorSessionId: text("operator_session_id").notNull().references(() => operatorSessions.id, { onDelete: "cascade" }),
    startedByExternalUserId: text("started_by_external_user_id"),
    lastMessageAt: integer("last_message_at", { mode: "timestamp" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull()
  },
  (t) => [uniqueIndex("operator_channel_threads_provider_binding_thread_unique").on(t.provider, t.bindingId, t.externalThreadId)]
);
var operatorChannelMessages = sqliteTable("operator_channel_messages", {
  id: text("id").primaryKey(),
  threadId: text("thread_id").notNull().references(() => operatorChannelThreads.id, { onDelete: "cascade" }),
  direction: text("direction", { enum: ["inbound", "outbound"] }).notNull(),
  providerMessageId: text("provider_message_id"),
  operatorMessageId: text("operator_message_id").references(() => operatorMessages.id, {
    onDelete: "set null"
  }),
  externalUserId: text("external_user_id"),
  externalUserLabel: text("external_user_label"),
  text: text("text").notNull(),
  status: text("status", {
    enum: ["received", "ignored", "queued", "sent", "drafted", "failed"]
  }).notNull(),
  reason: text("reason"),
  rawSummary: text("raw_summary", { mode: "json" }).$type(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});
var newsletterSubscribers = sqliteTable(
  "newsletter_subscribers",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    // stored lowercased
    name: text("name"),
    status: text("status", { enum: ["subscribed", "unsubscribed"] }).notNull().default("subscribed"),
    source: text("source", { enum: ["sdk", "manual", "import"] }).notNull().default("sdk"),
    unsubscribedAt: integer("unsubscribed_at", { mode: "timestamp" }),
    // Which issue's email triggered the unsubscribe. Plain text (no FK) so
    // subscriber rows survive issue deletion.
    unsubscribeIssueId: text("unsubscribe_issue_id"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
  },
  (t) => [uniqueIndex("newsletter_subscribers_email_unique").on(t.email)]
);
var newsletterIssues = sqliteTable("newsletter_issues", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  subject: text("subject").notNull(),
  previewText: text("preview_text"),
  content: text("content").notNull(),
  // markdown source
  status: text("status", { enum: ["draft", "scheduled", "sending", "sent", "failed"] }).notNull().default("draft"),
  senderRef: text("sender_ref"),
  // JSON SenderRef
  scheduledAt: integer("scheduled_at", { mode: "timestamp" }),
  scheduledJobId: text("scheduled_job_id"),
  sentAt: integer("sent_at", { mode: "timestamp" }),
  recipientCount: integer("recipient_count").notNull().default(0),
  sentCount: integer("sent_count").notNull().default(0),
  failedCount: integer("failed_count").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var newsletterSends = sqliteTable(
  "newsletter_sends",
  {
    id: text("id").primaryKey(),
    issueId: text("issue_id").notNull().references(() => newsletterIssues.id, { onDelete: "cascade" }),
    subscriberId: text("subscriber_id").notNull().references(() => newsletterSubscribers.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    // snapshot at send time
    status: text("status", { enum: ["pending", "sent", "failed", "skipped"] }).notNull().default("pending"),
    messageId: text("message_id"),
    error: text("error"),
    openedAt: integer("opened_at", { mode: "timestamp" }),
    openCount: integer("open_count").notNull().default(0),
    clickedAt: integer("clicked_at", { mode: "timestamp" }),
    clickCount: integer("click_count").notNull().default(0),
    sentAt: integer("sent_at", { mode: "timestamp" }),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull()
  },
  (t) => [uniqueIndex("newsletter_sends_issue_subscriber_unique").on(t.issueId, t.subscriberId)]
);
var updateLists = sqliteTable(
  "update_lists",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    // Per-language overrides for `name` / `description`, as a JSON object keyed
    // by language code: {"fr":{"name":"…","description":"…"}}. The columns above
    // stay the tenant's default language and are the fallback for any language
    // nobody has written yet.
    translations: text("translations"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
  },
  (t) => [uniqueIndex("update_lists_slug_unique").on(t.slug)]
);
var updateItems = sqliteTable("update_items", {
  id: text("id").primaryKey(),
  listId: text("list_id").notNull().references(() => updateLists.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  // markdown source
  imageUrl: text("image_url"),
  eventDate: integer("event_date", { mode: "timestamp" }),
  // Per-language overrides for `title` / `body`, as a JSON object keyed by
  // language code: {"fr":{"title":"…","body":"…"}}. The columns above stay the
  // tenant's default language and are the fallback for any language nobody has
  // written yet.
  translations: text("translations"),
  /**
   * @deprecated Vestigial. Updates are short-lived notices — retiring one means
   * deleting it — so draft/published was retired in migration 0055, which set
   * every row to 'published'. Nothing reads this; the column stays because
   * dropping it would be destructive, and the DB default stays 'draft' so the
   * TypeScript schema and the SQLite table do not drift. Every write path
   * passes 'published' explicitly. Do not reintroduce a filter on it.
   */
  status: text("status", { enum: ["draft", "published"] }).notNull().default("draft"),
  // When the item went live. Kept as the item's own date for ordering and for
  // the "Posted" column; no longer gates visibility.
  publishedAt: integer("published_at", { mode: "timestamp" }),
  // Manual ordering override; null falls back to the natural date order.
  sortOrder: integer("sort_order"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});
var emailSuppressions = sqliteTable(
  "email_suppressions",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    // stored lowercased
    reason: text("reason", { enum: ["unsubscribe", "bounce", "complaint", "manual"] }).notNull().default("unsubscribe"),
    // Which surface produced it, e.g. 'nurture' | 'newsletter' | 'portal'.
    source: text("source"),
    contactId: text("contact_id"),
    flowId: text("flow_id"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull()
  },
  (t) => [uniqueIndex("email_suppressions_email_unique").on(t.email)]
);

// ../types/src/form-spam.ts
var FORM_HONEYPOT_FIELD = "company_website";

// ../types/src/form-spam-screen.ts
var FORM_ACCEPTED_HEADER = "X-Form-Accepted";

// ../types/src/website.ts
var WEBSITE_FILE_MAX_BYTES = 400 * 1024;

// ../types/src/mailbox-connection.ts
var MAILBOX_PROVIDER_PRESETS = [
  {
    id: "gmail",
    label: "Gmail or Google Workspace",
    imap: { host: "imap.gmail.com", port: 993, security: "ssl" },
    smtp: { host: "smtp.gmail.com", port: 465, security: "ssl" },
    passwordHelp: 'Google will not accept your normal password here. Turn on 2-step verification on the account, then create an "app password" and paste that instead. It is a 16-character code that only this connection uses, and you can revoke it at any time without changing your real password.',
    helpUrl: "https://support.google.com/accounts/answer/185833",
    createUrl: "https://myaccount.google.com/apppasswords"
  },
  {
    id: "office365",
    label: "Outlook.com or Microsoft 365",
    imap: { host: "outlook.office365.com", port: 993, security: "ssl" },
    smtp: { host: "smtp.office365.com", port: 587, security: "starttls" },
    passwordHelp: 'Be aware that many Microsoft 365 accounts cannot be connected this way at all. Microsoft switched off password-based IMAP and SMTP for most business accounts, and only your own IT administrator can turn it back on for a mailbox. If the connection fails with "your provider has switched this off", that is what happened. On a personal Outlook.com account, create an app password and use that instead of your normal password.',
    helpUrl: "https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/authenticated-client-smtp-submission",
    createUrl: null
  },
  {
    id: "yahoo",
    label: "Yahoo Mail",
    imap: { host: "imap.mail.yahoo.com", port: 993, security: "ssl" },
    smtp: { host: "smtp.mail.yahoo.com", port: 465, security: "ssl" },
    passwordHelp: 'Yahoo will not accept your normal password here. Generate an "app password" in your Yahoo account security settings and paste that instead.',
    helpUrl: "https://help.yahoo.com/kb/SLN15241.html",
    createUrl: "https://login.yahoo.com/account/security/app-passwords"
  },
  {
    id: "icloud",
    label: "iCloud Mail",
    imap: { host: "imap.mail.me.com", port: 993, security: "ssl" },
    smtp: { host: "smtp.mail.me.com", port: 587, security: "starttls" },
    passwordHelp: 'Apple will not accept your normal password here. Create an "app-specific password" on your Apple Account page and paste that instead. Your username is usually the full iCloud address.',
    helpUrl: "https://support.apple.com/en-us/102654",
    createUrl: "https://account.apple.com/account/manage"
  },
  {
    id: "zoho",
    label: "Zoho Mail",
    imap: { host: "imap.zoho.com", port: 993, security: "ssl" },
    smtp: { host: "smtp.zoho.com", port: 465, security: "ssl" },
    passwordHelp: "If the account has two-factor authentication turned on, Zoho needs an application password rather than your normal one. You can create one in Zoho account security. Check too that IMAP is enabled under Mail Settings, because Zoho ships it off on some plans.",
    helpUrl: "https://www.zoho.com/mail/help/imap-access.html",
    createUrl: "https://accounts.zoho.com/home#security/app_password"
  },
  {
    id: "fastmail",
    label: "Fastmail",
    imap: { host: "imap.fastmail.com", port: 993, security: "ssl" },
    smtp: { host: "smtp.fastmail.com", port: 465, security: "ssl" },
    passwordHelp: "Fastmail requires an app password for mail apps. Create one in Settings, Privacy and Security, with access to Mail, and paste it here.",
    helpUrl: "https://www.fastmail.help/hc/en-us/articles/360058752854",
    createUrl: "https://app.fastmail.com/settings/security/devicekeys/new"
  },
  {
    id: "custom",
    label: "Something else",
    imap: { host: "", port: 993, security: "ssl" },
    smtp: { host: "", port: 587, security: "starttls" },
    passwordHelp: 'Your email provider or whoever set up your email can give you these settings. Look for a page called "IMAP and SMTP settings" or "mail app settings". Most providers use port 993 for reading and 465 or 587 for sending.',
    helpUrl: null,
    createUrl: null
  }
];
var MAILBOX_PRESET_MAP = new Map(
  MAILBOX_PROVIDER_PRESETS.map((p) => [p.id, p])
);

// ../types/src/review-kits.ts
var REVIEW_PLATFORM_CONFIG = {
  google: {
    id: "google",
    label: "Google Business Profile",
    whyItMatters: "Google reviews are the biggest single factor in whether you show up in the local map results when someone nearby searches for what you do.",
    policy: "ask_freely",
    policyNote: 'Google is fine with you asking customers for reviews \u2014 as long as you ask everyone, not just the happy ones, and never offer a discount or freebie in exchange. Asking only satisfied customers ("review gating") is against Google policy and can get your reviews removed.',
    promptGuidance: [
      "Google allows direct requests. Short asks work best: one sentence of thanks, one clear link, no pressure.",
      "Google reviews are read by both people and the local ranking algorithm, so the angles should nudge the customer to name the specific service and the city or neighbourhood in their own words.",
      "Never suggest offering an incentive, and never suggest asking only customers who seemed happy \u2014 say plainly that the ask goes to everyone.",
      "The ask should mention that it takes about a minute, because that is the objection."
    ].join(" "),
    channels: ["sms", "email", "in_person", "printed", "social"],
    countSource: "google_profile"
  },
  yelp: {
    id: "yelp",
    label: "Yelp",
    whyItMatters: 'Yelp still ranks high for "near me" searches in a lot of categories, and its own search sends buyers who are ready to call.',
    policy: "no_direct_asks",
    policyNote: "Yelp does NOT allow you to ask for reviews \u2014 not by text, not by email, not in person. Reviews that look solicited get filtered out of your rating, so asking actively hurts you. What is allowed: showing that you are on Yelp (a window sticker, a link in your footer, your Yelp page in your email signature) and letting people find it themselves.",
    promptGuidance: [
      "Yelp PROHIBITS soliciting reviews. Do NOT produce any message that asks a customer to leave a review, however softly worded.",
      "Produce only passive-presence copy: signage/sticker wording, a website footer line, an email-signature line, a social post that mentions the Yelp page exists without requesting anything.",
      "The angles here are NOT things to tell a customer to say. Frame them instead as the topics the business should make sure it does well and talks about publicly, because those are the things Yelp reviewers tend to mention on their own.",
      "Say explicitly in the playbook that asking directly is against Yelp policy and gets reviews filtered."
    ].join(" "),
    channels: ["printed", "social"],
    countSource: "social_snapshot"
  },
  facebook: {
    id: "facebook",
    label: "Facebook",
    whyItMatters: "Facebook recommendations show up when people ask their local group for a referral, which is how a lot of neighbourhood businesses get found.",
    policy: "ask_freely",
    policyNote: "Facebook allows you to ask for recommendations. Keep it genuine and never pay for one. Recommendations are a yes/no plus a comment, so the comment is what does the work.",
    promptGuidance: [
      "Facebook recommendations are a yes/no plus a short comment, so the ask should nudge toward a specific sentence rather than a long review.",
      "The audience is often local friends-of-friends, so angles should lean on neighbourhood and word-of-mouth language over search phrases.",
      "Never suggest paying for or incentivising a recommendation."
    ].join(" "),
    channels: ["sms", "email", "in_person", "social"],
    countSource: "social_snapshot"
  },
  tripadvisor: {
    id: "tripadvisor",
    label: "TripAdvisor",
    whyItMatters: "For anywhere people eat, stay, or visit, TripAdvisor ranking is close to a booking engine.",
    policy: "ask_freely",
    policyNote: "TripAdvisor allows you to ask, but only if you ask every guest the same way. You may not offer anything in return, and you may not ask only the guests who seemed pleased.",
    promptGuidance: [
      "TripAdvisor reviewers write longer, experience-led reviews, so the angles should be about moments in the visit rather than service keywords.",
      "The ask works best shortly after the visit ends, while the detail is fresh \u2014 reflect that in the timing advice.",
      "Never suggest an incentive or selective asking."
    ].join(" "),
    channels: ["email", "in_person", "printed"],
    countSource: "social_snapshot"
  },
  general: {
    id: "general",
    label: "General / any site",
    whyItMatters: "The same ask works on any review site you end up on \u2014 industry directories, a booking platform, or your own site testimonials.",
    policy: "ask_freely",
    policyNote: "These are platform-neutral. Before you use them anywhere, check that site's own rules on asking for reviews \u2014 some (like Yelp) forbid it entirely.",
    promptGuidance: [
      'Keep every message platform-neutral: refer to "leaving a review" and use a placeholder link, never name a specific site.',
      "This kit is the fallback for review sites we do not have a dedicated profile for, including industry directories and booking platforms.",
      "Because the destination is unknown, include a line in the playbook telling the owner to check that site's solicitation rules first."
    ].join(" "),
    channels: ["sms", "email", "in_person", "printed", "social"],
    countSource: null
  }
};

// ../types/src/email-lookup.ts
var EMAIL_LOOKUP_RETRY_DAYS = 30;
var EMAIL_LOOKUP_OUTCOMES = [
  "found",
  "found_catch_all",
  "not_found",
  "no_domain",
  "no_provider",
  "duplicate",
  "unconfirmed",
  "out_of_credits",
  "cache_miss"
];
var EMAIL_LOOKUP_NEXT_STEP = {
  found: "Lucy saved this address",
  found_catch_all: "Lucy saved this address but could not confirm it works, because the company accepts mail for any address",
  no_domain: "Add the company website and Lucy will retry",
  unconfirmed: "The domain accepts any address, so Lucy did not save the guess",
  not_found: `No provider had it. Lucy will retry in ${EMAIL_LOOKUP_RETRY_DAYS} days`,
  out_of_credits: "Email finding credits ran out, so some sources were never asked. Top up and use Find email again",
  duplicate: "Another active contact already has this address",
  no_provider: "No email finding service is set up on this account, so nobody was searched",
  cache_miss: "Only Lucy's saved lead data was checked. Use Find email to search the lead sources"
};
var OUTCOME_SET = new Set(EMAIL_LOOKUP_OUTCOMES);

// src/hooks/useForms.ts
import { useState as useState2, useEffect, useMemo as useMemo2 } from "react";

// src/client.ts
var BASE_PATH = "/api/rs";
async function sdkFetch(path, options) {
  const url = `${BASE_PATH}${path}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers
      }
    });
    if (!res.ok) {
      return {
        data: null,
        error: `Request failed with status ${res.status}`,
        status: res.status
      };
    }
    const data = await res.json();
    return { data, error: null, status: res.status, headers: res.headers };
  } catch {
    return {
      data: null,
      error: "SDK unavailable",
      status: 0
    };
  }
}

// src/lib/buildFormSchema.ts
import { z } from "zod";
function buildFormSchema(fields) {
  const shape = {};
  for (const field of fields) {
    let schema;
    switch (field.type) {
      case "email":
        schema = z.string().email();
        break;
      case "url":
        schema = z.string().url();
        break;
      case "number":
        schema = z.coerce.number();
        break;
      case "checkbox":
        schema = z.boolean();
        break;
      case "select":
        if (field.options && field.options.length > 0) {
          schema = z.enum(field.options);
        } else {
          schema = z.string();
        }
        break;
      default:
        schema = z.string();
        break;
    }
    if (field.required) {
      if (field.type === "text" || field.type === "tel" || field.type === "textarea") {
        schema = z.string().min(1);
      }
    } else {
      schema = schema.optional();
    }
    shape[field.name] = schema;
  }
  return z.object(shape);
}

// src/lib/form-analytics.ts
var FORM_CONVERSION_EVENT = "generate_lead";
function reportFormConversion(formSlug) {
  try {
    if (typeof window === "undefined") return;
    const w = window;
    const params = { form_slug: formSlug, page_path: w.location?.pathname ?? "" };
    if (typeof w.gtag === "function") {
      ;
      w.gtag("event", FORM_CONVERSION_EVENT, params);
      return;
    }
    if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push({ event: FORM_CONVERSION_EVENT, ...params });
    }
  } catch (err) {
    console.error("[GrowthEngine] form conversion analytics event failed:", err);
  }
}

// src/hooks/useForms.ts
async function submitForm(slug, data, guard) {
  const formRes = await sdkFetch(
    `/forms?action=get&slug=${encodeURIComponent(slug)}`
  );
  if (formRes.error || !formRes.data) {
    return { ok: false, error: formRes.error ?? "Form not found" };
  }
  const schema = buildFormSchema(formRes.data.fields);
  const result = schema.safeParse(data);
  if (!result.success) {
    return { ok: false, error: "Validation failed", validationErrors: result.error.issues };
  }
  const sourcePath = typeof window !== "undefined" ? window.location.pathname : void 0;
  const res = await sdkFetch(
    `/forms?action=submit&slug=${encodeURIComponent(slug)}`,
    {
      method: "POST",
      body: JSON.stringify({
        data,
        ...sourcePath ? { sourcePath } : {},
        // Always sent (even empty) so the server can tell a guarded form.
        ...guard ? { company_website: guard.honeypot ?? "" } : {},
        ...guard?.renderedAt ? { renderedAt: guard.renderedAt, submittedAt: Date.now() } : {}
      })
    }
  );
  if (res.error) {
    return { ok: false, error: res.error };
  }
  if (res.data?.ok && res.headers?.get(FORM_ACCEPTED_HEADER) !== "0") reportFormConversion(slug);
  return res.data;
}

// src/lib/form-spam-guard.ts
var FORM_HONEYPOT_STYLE = {
  position: "absolute",
  left: "-10000px",
  top: "auto",
  width: "1px",
  height: "1px",
  overflow: "hidden"
};

// src/components/forms/FormRenderer.tsx
import { jsx as jsx13, jsxs as jsxs11 } from "react/jsx-runtime";
function readSettings(settings) {
  if (!settings) return null;
  if (typeof settings === "string") {
    try {
      return JSON.parse(settings);
    } catch {
      return null;
    }
  }
  return settings;
}
function FormRenderer({ form, translations, onSubmitSuccess }) {
  const [formData, setFormData] = useState3({});
  const [submitting, setSubmitting] = useState3(false);
  const [submitted, setSubmitted] = useState3(false);
  const [error, setError] = useState3("");
  const [initialized, setInitialized] = useState3(false);
  const [honeypot, setHoneypot] = useState3("");
  const renderedAt = useRef(0);
  if (renderedAt.current === 0) renderedAt.current = Date.now();
  const formSettings = readSettings(form.settings);
  const showNewsletterOptIn = formSettings?.kind !== "newsletter" && formSettings?.newsletterOptIn?.enabled === true;
  useEffect2(() => {
    if (initialized) return;
    const initial = {};
    for (const field of form.fields) {
      if (field.type === "checkbox") {
        initial[field.name] = false;
      } else {
        initial[field.name] = "";
      }
    }
    if (showNewsletterOptIn) initial[NEWSLETTER_OPT_IN_FIELD] = false;
    setFormData(initial);
    setInitialized(true);
  }, [form.fields, initialized, showNewsletterOptIn]);
  function updateField(name, value) {
    setFormData((prev) => ({ ...prev, [name]: value }));
  }
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await submitForm(form.slug, formData, {
        honeypot,
        renderedAt: renderedAt.current
      });
      if (!result.ok) {
        if (result.validationErrors) {
          setError(result.validationErrors.map((ve) => ve.message).join(", "));
        } else {
          setError(result.error ?? "Something went wrong");
        }
        return;
      }
      setSubmitted(true);
      if (result.id && onSubmitSuccess) {
        onSubmitSuccess(result.id);
      }
    } catch {
      setError("Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }
  if (submitted) {
    const settings2 = formSettings;
    return /* @__PURE__ */ jsxs11("div", { className: "mx-auto max-w-lg rounded-xl border bg-base-100 p-8 text-center shadow-lg", children: [
      /* @__PURE__ */ jsx13("div", { className: "mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-success/20", children: /* @__PURE__ */ jsx13("svg", { className: "h-6 w-6 text-success", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", children: /* @__PURE__ */ jsx13("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 13l4 4L19 7" }) }) }),
      /* @__PURE__ */ jsx13("h2", { className: "text-xl font-semibold", children: settings2?.successMessage ?? translations?.defaultSuccessMessage ?? "Thank you for your submission!" })
    ] });
  }
  const sortedFields = [...form.fields].sort((a, b) => a.order - b.order);
  const settings = formSettings;
  return /* @__PURE__ */ jsxs11("div", { className: "mx-auto max-w-lg", children: [
    /* @__PURE__ */ jsx13("h1", { className: "text-3xl font-bold", children: form.name }),
    form.description && /* @__PURE__ */ jsx13("p", { className: "mt-2 text-base-content/60", children: form.description }),
    /* @__PURE__ */ jsxs11("form", { onSubmit: handleSubmit, className: "mt-8 space-y-4", children: [
      sortedFields.map((field) => /* @__PURE__ */ jsxs11("div", { className: "form-control w-full", children: [
        /* @__PURE__ */ jsx13("label", { htmlFor: field.name, className: "label", children: /* @__PURE__ */ jsxs11("span", { className: "label-text", children: [
          field.label,
          field.required && /* @__PURE__ */ jsx13("span", { className: "ml-1 text-error", children: "*" })
        ] }) }),
        field.type === "textarea" ? /* @__PURE__ */ jsx13(
          "textarea",
          {
            id: field.name,
            required: field.required,
            placeholder: field.placeholder,
            rows: 4,
            value: String(formData[field.name] ?? ""),
            onChange: (e) => updateField(field.name, e.target.value),
            className: "textarea textarea-bordered w-full"
          }
        ) : field.type === "select" ? /* @__PURE__ */ jsxs11(
          "select",
          {
            id: field.name,
            required: field.required,
            value: String(formData[field.name] ?? ""),
            onChange: (e) => updateField(field.name, e.target.value),
            className: "select select-bordered w-full",
            children: [
              /* @__PURE__ */ jsx13("option", { value: "", children: field.placeholder ?? "Select..." }),
              (field.options ?? []).map((opt) => /* @__PURE__ */ jsx13("option", { value: opt, children: opt }, opt))
            ]
          }
        ) : field.type === "checkbox" ? /* @__PURE__ */ jsxs11("label", { className: "label cursor-pointer justify-start gap-3", children: [
          /* @__PURE__ */ jsx13(
            "input",
            {
              type: "checkbox",
              id: field.name,
              required: field.required,
              checked: Boolean(formData[field.name]),
              onChange: (e) => updateField(field.name, e.target.checked),
              className: "checkbox"
            }
          ),
          /* @__PURE__ */ jsx13("span", { className: "label-text", children: field.placeholder })
        ] }) : /* @__PURE__ */ jsx13(
          "input",
          {
            type: field.type,
            id: field.name,
            required: field.required,
            placeholder: field.placeholder,
            value: String(formData[field.name] ?? ""),
            onChange: (e) => updateField(field.name, e.target.value),
            className: "input input-bordered w-full"
          }
        )
      ] }, field.name)),
      showNewsletterOptIn && /* @__PURE__ */ jsx13("div", { className: "form-control w-full", children: /* @__PURE__ */ jsxs11("label", { className: "label cursor-pointer justify-start gap-3", children: [
        /* @__PURE__ */ jsx13(
          "input",
          {
            type: "checkbox",
            id: NEWSLETTER_OPT_IN_FIELD,
            checked: Boolean(formData[NEWSLETTER_OPT_IN_FIELD]),
            onChange: (e) => updateField(NEWSLETTER_OPT_IN_FIELD, e.target.checked),
            className: "checkbox"
          }
        ),
        /* @__PURE__ */ jsx13("span", { className: "label-text", children: formSettings?.newsletterOptIn?.label ?? DEFAULT_NEWSLETTER_OPT_IN_LABEL })
      ] }) }),
      /* @__PURE__ */ jsxs11("div", { "aria-hidden": "true", style: FORM_HONEYPOT_STYLE, children: [
        /* @__PURE__ */ jsx13("label", { htmlFor: FORM_HONEYPOT_FIELD, children: "Leave this field empty" }),
        /* @__PURE__ */ jsx13(
          "input",
          {
            type: "text",
            id: FORM_HONEYPOT_FIELD,
            name: FORM_HONEYPOT_FIELD,
            tabIndex: -1,
            autoComplete: "off",
            value: honeypot,
            onChange: (e) => setHoneypot(e.target.value)
          }
        )
      ] }),
      error && /* @__PURE__ */ jsx13("div", { className: "alert alert-error", children: /* @__PURE__ */ jsx13("span", { children: error }) }),
      /* @__PURE__ */ jsx13(
        "button",
        {
          type: "submit",
          disabled: submitting,
          className: "btn btn-primary w-full",
          children: submitting ? translations?.submittingLabel ?? "Submitting..." : settings?.submitButtonText ?? translations?.defaultSubmitLabel ?? "Submit"
        }
      )
    ] })
  ] });
}

// src/components/newsletter/NewsletterSignup.tsx
import { useState as useState4 } from "react";

// src/hooks/useNewsletter.ts
async function subscribeToNewsletter(data) {
  const res = await sdkFetch(
    "/newsletter?action=subscribe",
    {
      method: "POST",
      body: JSON.stringify(data)
    }
  );
  return res.error ? { ok: false, error: res.error } : { ok: res.data.ok };
}
async function unsubscribeFromNewsletter(data) {
  const res = await sdkFetch(
    "/newsletter?action=unsubscribe",
    {
      method: "POST",
      body: JSON.stringify(data)
    }
  );
  return res.error ? { ok: false, error: res.error } : { ok: res.data.ok };
}

// src/components/newsletter/NewsletterSignup.tsx
import { jsx as jsx14, jsxs as jsxs12 } from "react/jsx-runtime";
function NewsletterSignup({
  title = "Subscribe to our newsletter",
  description,
  buttonLabel = "Subscribe",
  placeholder = "you@example.com",
  namePlaceholder = "Your name",
  collectName = false,
  successMessage = "Thanks for subscribing!",
  className,
  onSuccess
}) {
  const [email, setEmail] = useState4("");
  const [name, setName] = useState4("");
  const [submitting, setSubmitting] = useState4(false);
  const [subscribed, setSubscribed] = useState4(false);
  const [error, setError] = useState4("");
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await subscribeToNewsletter({
        email,
        ...collectName && name.trim() ? { name: name.trim() } : {}
      });
      if (!result.ok) {
        setError(result.error ?? "Something went wrong. Please try again.");
        return;
      }
      setSubscribed(true);
      onSuccess?.(email);
    } catch {
      setError("Failed to subscribe. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }
  if (subscribed) {
    return /* @__PURE__ */ jsxs12("div", { className: `rounded-xl border bg-base-100 p-6 text-center ${className ?? ""}`.trim(), children: [
      /* @__PURE__ */ jsx14("div", { className: "mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-success/20", children: /* @__PURE__ */ jsx14("svg", { className: "h-5 w-5 text-success", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", children: /* @__PURE__ */ jsx14("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 13l4 4L19 7" }) }) }),
      /* @__PURE__ */ jsx14("p", { className: "font-semibold", children: successMessage })
    ] });
  }
  return /* @__PURE__ */ jsxs12("div", { className: `rounded-xl border bg-base-100 p-6 ${className ?? ""}`.trim(), children: [
    title && /* @__PURE__ */ jsx14("h2", { className: "text-xl font-semibold", children: title }),
    description && /* @__PURE__ */ jsx14("p", { className: "mt-1 text-base-content/60", children: description }),
    /* @__PURE__ */ jsxs12("form", { onSubmit: handleSubmit, className: "mt-4 space-y-3", children: [
      collectName && /* @__PURE__ */ jsx14(
        "input",
        {
          type: "text",
          value: name,
          onChange: (e) => setName(e.target.value),
          placeholder: namePlaceholder,
          "aria-label": namePlaceholder,
          className: "input input-bordered w-full"
        }
      ),
      /* @__PURE__ */ jsx14(
        "input",
        {
          type: "email",
          required: true,
          value: email,
          onChange: (e) => setEmail(e.target.value),
          placeholder,
          "aria-label": "Email address",
          className: "input input-bordered w-full"
        }
      ),
      error && /* @__PURE__ */ jsx14("p", { className: "text-sm text-error", children: error }),
      /* @__PURE__ */ jsx14("button", { type: "submit", disabled: submitting, className: "btn btn-primary w-full", children: submitting ? "Subscribing..." : buttonLabel })
    ] })
  ] });
}

// src/components/newsletter/NewsletterUnsubscribe.tsx
import { useState as useState5 } from "react";
import { jsx as jsx15, jsxs as jsxs13 } from "react/jsx-runtime";
function NewsletterUnsubscribe({
  title = "Unsubscribe",
  description = "Enter the email address you want removed from our newsletter.",
  buttonLabel = "Unsubscribe",
  placeholder = "you@example.com",
  successMessage = "If that address was on our list, it has been removed.",
  successHint,
  className,
  onSuccess
}) {
  const [email, setEmail] = useState5("");
  const [submitting, setSubmitting] = useState5(false);
  const [done, setDone] = useState5(false);
  const [error, setError] = useState5("");
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await unsubscribeFromNewsletter({ email });
      if (!result.ok) {
        setError(result.error ?? "Something went wrong. Please try again.");
        return;
      }
      setDone(true);
      onSuccess?.(email);
    } catch {
      setError("Failed to unsubscribe. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }
  if (done) {
    return /* @__PURE__ */ jsxs13("div", { className: `rounded-xl border bg-base-100 p-6 text-center ${className ?? ""}`.trim(), children: [
      /* @__PURE__ */ jsx15("div", { className: "mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-success/20", children: /* @__PURE__ */ jsx15("svg", { className: "h-5 w-5 text-success", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", children: /* @__PURE__ */ jsx15("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 13l4 4L19 7" }) }) }),
      /* @__PURE__ */ jsx15("p", { className: "font-semibold", children: successMessage }),
      successHint && /* @__PURE__ */ jsx15("p", { className: "mt-1 text-sm text-base-content/60", children: successHint })
    ] });
  }
  return /* @__PURE__ */ jsxs13("div", { className: `rounded-xl border bg-base-100 p-6 ${className ?? ""}`.trim(), children: [
    title && /* @__PURE__ */ jsx15("h2", { className: "text-xl font-semibold", children: title }),
    description && /* @__PURE__ */ jsx15("p", { className: "mt-1 text-base-content/60", children: description }),
    /* @__PURE__ */ jsxs13("form", { onSubmit: handleSubmit, className: "mt-4 space-y-3", children: [
      /* @__PURE__ */ jsx15(
        "input",
        {
          type: "email",
          required: true,
          value: email,
          onChange: (e) => setEmail(e.target.value),
          placeholder,
          "aria-label": "Email address",
          className: "input input-bordered w-full"
        }
      ),
      error && /* @__PURE__ */ jsx15("p", { className: "text-sm text-error", children: error }),
      /* @__PURE__ */ jsx15("button", { type: "submit", disabled: submitting, className: "btn btn-primary w-full", children: submitting ? "Removing..." : buttonLabel })
    ] })
  ] });
}

// src/components/newsletter/NewsletterContent.tsx
import { marked as marked3 } from "marked";
import { jsx as jsx16, jsxs as jsxs14 } from "react/jsx-runtime";
function NewsletterContent({ issue, date }) {
  const displayDate2 = date ?? (issue.sentAt ? new Date(issue.sentAt).toLocaleDateString() : null);
  return /* @__PURE__ */ jsxs14("article", { children: [
    /* @__PURE__ */ jsx16("h1", { className: "text-4xl font-bold mb-2", children: issue.subject }),
    displayDate2 && /* @__PURE__ */ jsx16("time", { className: "text-sm text-base-content/50", children: displayDate2 }),
    /* @__PURE__ */ jsx16(
      "div",
      {
        className: "prose prose-lg max-w-none mt-6",
        dangerouslySetInnerHTML: {
          __html: marked3.parse(issue.content, { async: false })
        }
      }
    )
  ] });
}

// src/components/updates/UpdatesFeed.tsx
import { marked as marked4 } from "marked";

// src/hooks/useUpdates.ts
import { useState as useState6, useEffect as useEffect3 } from "react";
function useUpdates(listSlug, options) {
  const [items, setItems] = useState6([]);
  const [list, setList] = useState6(null);
  const [loading, setLoading] = useState6(true);
  const [error, setError] = useState6(null);
  const limit = options?.limit;
  const language = options?.language;
  useEffect3(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const params = new URLSearchParams({ action: "items", list: listSlug });
      if (limit !== void 0) params.set("limit", String(limit));
      if (language) params.set("lang", language);
      const res = await sdkFetch(
        `/updates?${params.toString()}`
      );
      if (cancelled) return;
      if (res.error) {
        setError(res.error);
      } else {
        setError(null);
        setList(res.data?.list ?? null);
        setItems(res.data?.items ?? []);
      }
      setLoading(false);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [listSlug, limit, language]);
  return { items, list, loading, error };
}

// src/components/updates/UpdatesFeed.tsx
import { jsx as jsx17, jsxs as jsxs15 } from "react/jsx-runtime";
var DEFAULT_TRANSLATIONS = {
  loadingLabel: "Loading updates\u2026",
  emptyMessage: "No updates yet."
};
function displayDate(item) {
  return item.eventDate ?? item.publishedAt;
}
function formatDate2(value, locale) {
  return new Date(value).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}
function UpdatesFeed({
  listSlug,
  limit,
  className,
  renderItem,
  locale,
  language,
  translations
}) {
  const contentLanguage = language ?? locale;
  const { items, list, loading, error } = useUpdates(listSlug, {
    ...limit !== void 0 ? { limit } : {},
    ...contentLanguage !== void 0 ? { language: contentLanguage } : {}
  });
  const t = translations ?? DEFAULT_TRANSLATIONS;
  if (error) {
    return /* @__PURE__ */ jsx17("section", { className, "aria-label": list?.name ?? "Updates", children: /* @__PURE__ */ jsx17("p", { className: "text-error", role: "alert", children: error }) });
  }
  return /* @__PURE__ */ jsxs15("section", { className, "aria-label": list?.name ?? "Updates", "aria-busy": loading, children: [
    loading && /* @__PURE__ */ jsx17("p", { className: "text-base-content/50", children: t.loadingLabel }),
    !loading && items.length === 0 && /* @__PURE__ */ jsx17("p", { className: "text-base-content/50", children: t.emptyMessage }),
    items.length > 0 && /* @__PURE__ */ jsx17("ul", { className: "flex flex-col gap-8 list-none p-0 m-0", children: items.map((item) => /* @__PURE__ */ jsx17("li", { children: renderItem ? renderItem(item) : /* @__PURE__ */ jsx17(UpdateItemCard, { item, locale }) }, item.id)) })
  ] });
}
function UpdateItemCard({ item, locale }) {
  const date = displayDate(item);
  return /* @__PURE__ */ jsxs15("article", { children: [
    item.imageUrl && /* @__PURE__ */ jsx17("figure", { className: "aspect-video overflow-hidden mb-3", children: /* @__PURE__ */ jsx17("img", { src: item.imageUrl, alt: item.title, className: "w-full h-full object-cover" }) }),
    /* @__PURE__ */ jsx17("h3", { className: "text-xl font-semibold", children: item.title }),
    date && /* @__PURE__ */ jsx17("time", { className: "text-sm text-base-content/50", dateTime: new Date(date).toISOString(), children: formatDate2(date, locale) }),
    item.body && /* @__PURE__ */ jsx17(
      "div",
      {
        className: "prose max-w-none mt-2",
        dangerouslySetInnerHTML: {
          __html: marked4.parse(item.body, { async: false })
        }
      }
    )
  ] });
}

// src/components/branding/PoweredByLucy.tsx
import { useEffect as useEffect4, useRef as useRef2, useState as useState7 } from "react";
import { Fragment as Fragment3, jsx as jsx18, jsxs as jsxs16 } from "react/jsx-runtime";
var POWERED_BY_LUCY_URL = "https://recursive-solutions.com/";
var TITLE = "Powered by Lucy by Recursive Solutions";
var WAVE_MS = 3300;
var CSS = `
.lucy-pb{--lucy-pb-fg:#4b5563;--lucy-pb-strong:#2e3a55;--lucy-pb-border:#d9dde5;--lucy-pb-border-hover:#ff6f8e;--lucy-pb-bg:#ffffff;--lucy-pb-tile:#ff6f8e;--lucy-pb-tile-fg:#ffffff;display:inline-flex;align-items:center;gap:8px;box-sizing:border-box;font:400 13px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--lucy-pb-fg);text-decoration:none;transition:border-color .15s ease,color .15s ease}
.lucy-pb *{box-sizing:border-box}
.lucy-pb[data-variant="chip"]{padding:4px 12px 4px 4px;border:1px solid var(--lucy-pb-border);border-radius:9999px;background:var(--lucy-pb-bg)}
.lucy-pb[data-variant="inline"]{padding:0;border:0;background:none}
.lucy-pb__mark{display:block;flex:none;width:24px;height:24px;border-radius:9999px;overflow:hidden;background:#fde8ee}
.lucy-pb__arm{transform-origin:86px 112px}
.lucy-pb__hand{transform-origin:92px 70px}
.lucy-pb[data-waving="true"] .lucy-pb__arm,.lucy-pb:hover .lucy-pb__arm{animation:lucy-pb-wave 1.6s ease-in-out 2}
.lucy-pb[data-waving="true"] .lucy-pb__hand,.lucy-pb:hover .lucy-pb__hand{animation:lucy-pb-flap .8s ease-in-out 4}
@keyframes lucy-pb-wave{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(10deg)}}
@keyframes lucy-pb-flap{0%,100%{transform:rotate(-16deg)}50%{transform:rotate(16deg)}}
@media (prefers-reduced-motion:reduce){.lucy-pb *{animation:none!important}}
.lucy-pb__label{color:var(--lucy-pb-fg)}
.lucy-pb__name{font-weight:700;color:var(--lucy-pb-strong)}
.lucy-pb:hover{border-color:var(--lucy-pb-border-hover)}
.lucy-pb:hover .lucy-pb__name{color:var(--lucy-pb-border-hover)}
.lucy-pb:focus-visible{outline:2px solid var(--lucy-pb-border-hover);outline-offset:2px}
.lucy-pb[data-theme="dark"]{--lucy-pb-fg:#a8b0c0;--lucy-pb-strong:#f3f4f6;--lucy-pb-border:#3a4358;--lucy-pb-bg:#171c28;--lucy-pb-border-hover:#ff8fa6}
@media (prefers-color-scheme:dark){.lucy-pb[data-theme="auto"]{--lucy-pb-fg:#a8b0c0;--lucy-pb-strong:#f3f4f6;--lucy-pb-border:#3a4358;--lucy-pb-bg:#171c28;--lucy-pb-border-hover:#ff8fa6}}
`.replace(/\n/g, "").trim();
function PoweredByLucy({
  label = "Powered by",
  variant = "chip",
  theme = "auto",
  rel = "noopener",
  className
}) {
  const ref = useRef2(null);
  const [waving, setWaving] = useState7(false);
  useEffect4(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let timer;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        setWaving(true);
        timer = setTimeout(() => setWaving(false), WAVE_MS);
      },
      { threshold: 0.6 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, []);
  return /* @__PURE__ */ jsxs16(Fragment3, { children: [
    /* @__PURE__ */ jsx18("style", { dangerouslySetInnerHTML: { __html: CSS } }),
    /* @__PURE__ */ jsxs16(
      "a",
      {
        ref,
        href: POWERED_BY_LUCY_URL,
        target: "_blank",
        rel,
        title: TITLE,
        "data-variant": variant,
        "data-theme": theme,
        ...waving ? { "data-waving": "true" } : {},
        className: className ? `lucy-pb ${className}` : "lucy-pb",
        children: [
          /* @__PURE__ */ jsxs16(
            "svg",
            {
              className: "lucy-pb__mark",
              viewBox: "0 0 120 120",
              width: "24",
              height: "24",
              role: "img",
              xmlns: "http://www.w3.org/2000/svg",
              children: [
                /* @__PURE__ */ jsx18("title", { children: "Recursive Solutions" }),
                /* @__PURE__ */ jsx18("rect", { x: "54", y: "84", width: "12", height: "14", fill: "#EDB891" }),
                /* @__PURE__ */ jsx18("path", { d: "M26,120 Q28,100 60,96 Q92,100 94,120 Z", fill: "#6DB8F2" }),
                /* @__PURE__ */ jsx18(
                  "path",
                  {
                    d: "M34,104 Q28,114 30,124",
                    fill: "none",
                    stroke: "#4E9BD8",
                    strokeWidth: "11",
                    strokeLinecap: "round"
                  }
                ),
                /* @__PURE__ */ jsx18("path", { d: "M80,38 Q108,42 104,74 Q102,90 94,98 Q98,74 84,56 Z", fill: "#C98F2E" }),
                /* @__PURE__ */ jsx18("circle", { cx: "83", cy: "40", r: "4", fill: "#F08A6E" }),
                /* @__PURE__ */ jsx18("ellipse", { cx: "60", cy: "62", rx: "26", ry: "29", fill: "#EDB891" }),
                /* @__PURE__ */ jsx18("path", { d: "M33,62 Q30,33 60,32 Q90,33 87,62 Q82,44 66,42 Q46,46 33,62 Z", fill: "#D9A441" }),
                /* @__PURE__ */ jsx18("circle", { cx: "42", cy: "74", r: "5", fill: "#FF6F8E", opacity: ".3" }),
                /* @__PURE__ */ jsx18("circle", { cx: "78", cy: "74", r: "5", fill: "#FF6F8E", opacity: ".3" }),
                /* @__PURE__ */ jsxs16("g", { stroke: "#A8792A", strokeWidth: "2.8", strokeLinecap: "round", fill: "none", children: [
                  /* @__PURE__ */ jsx18("path", { d: "M44,53 Q50,50 55,53" }),
                  /* @__PURE__ */ jsx18("path", { d: "M65,53 Q70,50 76,53" })
                ] }),
                /* @__PURE__ */ jsx18("ellipse", { cx: "50", cy: "65", rx: "4.6", ry: "6.4", fill: "#2E3A55" }),
                /* @__PURE__ */ jsx18("ellipse", { cx: "70", cy: "65", rx: "4.6", ry: "6.4", fill: "#2E3A55" }),
                /* @__PURE__ */ jsx18("circle", { cx: "51.4", cy: "62.6", r: "1.4", fill: "#fff" }),
                /* @__PURE__ */ jsx18("circle", { cx: "71.4", cy: "62.6", r: "1.4", fill: "#fff" }),
                /* @__PURE__ */ jsx18(
                  "path",
                  {
                    d: "M52,76 Q60,86 68,76",
                    fill: "none",
                    stroke: "#C0526A",
                    strokeWidth: "3.6",
                    strokeLinecap: "round"
                  }
                ),
                /* @__PURE__ */ jsxs16("g", { className: "lucy-pb__arm", children: [
                  /* @__PURE__ */ jsx18(
                    "path",
                    {
                      d: "M86,122 Q94,100 92,76",
                      fill: "none",
                      stroke: "#4E9BD8",
                      strokeWidth: "11",
                      strokeLinecap: "round"
                    }
                  ),
                  /* @__PURE__ */ jsxs16("g", { className: "lucy-pb__hand", children: [
                    /* @__PURE__ */ jsx18("rect", { x: "85", y: "48", width: "14", height: "24", rx: "7", fill: "#EDB891" }),
                    /* @__PURE__ */ jsx18(
                      "rect",
                      {
                        x: "80",
                        y: "58",
                        width: "7",
                        height: "12",
                        rx: "3.5",
                        fill: "#EDB891",
                        stroke: "#D39A74",
                        strokeWidth: "1"
                      }
                    )
                  ] })
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxs16("span", { children: [
            /* @__PURE__ */ jsx18("span", { className: "lucy-pb__label", children: label }),
            " ",
            /* @__PURE__ */ jsx18("span", { className: "lucy-pb__name", children: "Lucy" })
          ] })
        ]
      }
    )
  ] });
}
export {
  BLOG_POSTS_PER_PAGE,
  BlogCard,
  BlogContent,
  BlogList,
  BlogSearch,
  BusinessJsonLd,
  FormCard,
  FormRenderer,
  JsonLd,
  LandingPageContent,
  NewsletterContent,
  NewsletterSignup,
  NewsletterUnsubscribe,
  PoweredByLucy,
  RelatedArticles,
  RelatedPosts,
  TopicChips,
  UpdatesFeed
};
//# sourceMappingURL=components.js.map