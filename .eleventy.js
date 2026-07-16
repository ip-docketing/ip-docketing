const syntaxHighlight = require("@11ty/eleventy-plugin-syntaxhighlight");
const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");
const markdownItAttrs = require("markdown-it-attrs");
const markdownItTaskLists = require("markdown-it-task-lists");
const markdownItKatex = require("markdown-it-katex");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

module.exports = function (eleventyConfig) {
  // Syntax highlight plugin (Prism)
  eleventyConfig.addPlugin(syntaxHighlight, {
    preAttributes: { tabindex: 0 },
  });

  // Passthrough copy
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/manifest.webmanifest": "manifest.webmanifest" });
  eleventyConfig.addPassthroughCopy({ "src/sw.js": "sw.js" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });
  eleventyConfig.addPassthroughCopy({ "src/_headers": "_headers" });
  eleventyConfig.addPassthroughCopy({ "src/static": "." });

  // Watch CSS / JS
  eleventyConfig.addWatchTarget("src/assets/");

  // -----------------------------------------------------------------
  // Markdown configuration
  // -----------------------------------------------------------------
  const md = markdownIt({
    html: true,
    linkify: true,
    typographer: true,
    breaks: false,
  })
    .use(markdownItAnchor, {
      permalink: markdownItAnchor.permalink.headerLink({
        safariReaderFix: true,
        class: "heading-anchor",
      }),
      level: [2, 3, 4],
      slugify: (s) =>
        String(s)
          .trim()
          .toLowerCase()
          .replace(/[^\w\s-]/g, "")
          .replace(/\s+/g, "-"),
    })
    .use(markdownItAttrs)
    .use(markdownItTaskLists, { enabled: true, label: true, lineNumber: false })
    .use(markdownItKatex, { throwOnError: false, errorColor: "#cc0000" });

  // Wrap every table in a responsive container.
  const defaultTableOpen =
    md.renderer.rules.table_open ||
    function (tokens, idx, options, env, self) {
      return self.renderToken(tokens, idx, options);
    };
  const defaultTableClose =
    md.renderer.rules.table_close ||
    function (tokens, idx, options, env, self) {
      return self.renderToken(tokens, idx, options);
    };
  md.renderer.rules.table_open = function (tokens, idx, options, env, self) {
    return '<div class="table-wrap">' + defaultTableOpen(tokens, idx, options, env, self);
  };
  md.renderer.rules.table_close = function (tokens, idx, options, env, self) {
    return defaultTableClose(tokens, idx, options, env, self) + "</div>";
  };

  // Mermaid fenced blocks => <pre class="mermaid">.
  // For other fenced code blocks, QA-check indentation (no mixed tabs/spaces, no
  // trailing whitespace lines) and wrap in a shell for the Copy button.
  const defaultFence = md.renderer.rules.fence;
  md.renderer.rules.fence = function (tokens, idx, options, env, self) {
    const token = tokens[idx];
    const info = (token.info || "").trim();
    if (info === "mermaid") {
      return `<pre class="mermaid">${md.utils.escapeHtml(token.content)}</pre>\n`;
    }
    const lang = info.split(/\s+/)[0] || "";
    // Indentation QA: normalize trailing whitespace, warn on mixed tabs+spaces.
    const lines = token.content.split("\n");
    const hasTabs = lines.some((l) => /^\t+/.test(l));
    const hasLeadingSpaces = lines.some((l) => /^ {2,}/.test(l));
    if (hasTabs && hasLeadingSpaces) {
      console.warn(`[code-block QA] mixed tab/space indentation in ${lang} block at ${env && env.page && env.page.url || "?"}`);
    }
    token.content = lines.map((l) => l.replace(/[ \t]+$/g, "")).join("\n");
    const inner = defaultFence(tokens, idx, options, env, self);
    return `<div class="code-block" data-lang="${md.utils.escapeHtml(lang)}">${inner}</div>`;
  };

  eleventyConfig.setLibrary("md", md);

  // -----------------------------------------------------------------
  // Filters
  // -----------------------------------------------------------------
  // Append a short content hash as ?v=<hash> so that immutable/long-cached
  // assets are cache-busted whenever their content changes.
  // URL /assets/X → src/assets/X on disk.
  eleventyConfig.addFilter("assetHash", (url) => {
    try {
      const relativePath = url.replace(/^\//, "").split("?")[0];
      const filePath = path.join(__dirname, "src", relativePath);
      const hash = crypto
        .createHash("md5")
        .update(fs.readFileSync(filePath))
        .digest("hex")
        .slice(0, 8);
      return `${url}?v=${hash}`;
    } catch {
      return url;
    }
  });

  eleventyConfig.addFilter("breadcrumbs", (url) => {
    if (!url || url === "/") return [];
    const parts = url.split("/").filter(Boolean);
    const crumbs = [];
    let acc = "";
    for (const part of parts) {
      acc += "/" + part;
      crumbs.push({
        url: acc + "/",
        label: part.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      });
    }
    return crumbs;
  });

  eleventyConfig.addFilter("excerpt", (content, words = 30) => {
    if (!content) return "";
    const text = String(content)
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/<h1[\s\S]*?<\/h1>/i, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, " ")
      .replace(/[#>*_`~]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const parts = text.split(" ").filter(Boolean);
    return parts.slice(0, words).join(" ") + (parts.length > words ? "…" : "");
  });

  eleventyConfig.addFilter("hasMermaid", (content) => {
    return typeof content === "string" && /<pre class="mermaid">/.test(content);
  });

  eleventyConfig.addFilter("hasKatex", (content) => {
    return typeof content === "string" && /class="katex/.test(content);
  });

  const TITLE_OVERRIDES = {
    "patent-office-portal-sync-data-ingestion": "Patent Office Portal Sync & Data Ingestion",
    "core-docketing-architecture-deadline-taxonomy": "Core Docketing Architecture & Deadline Types",
    "automated-deadline-calculation-rule-engines": "Automated Deadline Calculation & Rule Engines",
    "uspto-patent-center-web-scraping": "USPTO Patent Center Web Scraping",
    "epo-register-headless-browser-fallback": "EPO Register Headless Browser Fallback",
    "wipo-api-async-polling-patterns": "WIPO API Async Polling Patterns",
    "schema-validation-error-categorization": "Schema Validation & Error Categorization",
    "ocr-for-legacy-patent-documents": "OCR for Legacy Patent Documents",
    "uspto-data-schema-mapping": "USPTO Data Schema Mapping",
    "uspto-pair-vs-patent-center-data-structures": "USPTO PAIR vs Patent Center Data Structures",
    "epo-register-sync-architecture": "EPO Register Sync Architecture",
    "epo-register-api-rate-limiting-strategies": "EPO Register API Rate Limiting Strategies",
    "wipo-patentscope-integration": "WIPO PATENTSCOPE Integration",
    "wipo-sequence-listing-format-parsing-guide": "WIPO Sequence Listing Format Parsing Guide",
    "wipo-priority-document-sync-with-python-requests": "WIPO Priority Document Sync with Python Requests",
    "pct-national-phase-entry-rules": "PCT National Phase Entry Rules",
    "how-to-map-pct-rule-47-deadlines-to-national-phase": "How to Map PCT Rule 47 Deadlines to National Phase",
    "pct-3031-month-deadline-calculators": "PCT 30/31 Month Deadline Calculators",
    "national-phase-entry-date-logic": "National Phase Entry Date Logic",
    "security-access-control-boundaries": "Security & Access Control Boundaries",
    "building-a-fallback-routing-system-for-patent-dockets": "Patent Docket Fallback Routing System",
    "automating-epo-bulletin-pdf-extraction": "Automating EPO Bulletin PDF Extraction",
    "validating-xml-patent-filings-against-xsd-schemas": "Validating XML Patent Filings against XSD Schemas",
    "implementing-exponential-backoff-for-patent-apis": "Implementing Exponential Backoff for Patent APIs",
    "handling-uspto-maintenance-fee-notification-parsing": "USPTO Maintenance Fee Notification Parsing",
    "docket-alerting-escalation-reporting": "Docket Alerting, Escalation & Compliance Reporting",
    "maintenance-fee-docketing": "Maintenance Fee Docketing",
    "continuation-cip-deadline-tracking": "Continuation & CIP Deadline Tracking",
    "priority-claim-chain-validation": "Priority Claim Chain Validation",
    "patent-term-adjustment-calculation": "Patent Term Adjustment Calculation",
    "deadline-reminder-cadence-engines": "Deadline Reminder Cadence Engines",
    "escalation-routing-workflows": "Escalation Routing Workflows",
    "malpractice-compliance-reporting": "Malpractice Compliance Reporting",
    "docket-audit-dashboards": "Docket Audit Dashboards & Metrics",
    "uspto-maintenance-fees-vs-epo-annuities": "USPTO Maintenance Fees vs EPO Annuities",
    "uspto-maintenance-fee-grace-period-calculation": "USPTO Maintenance Fee Grace-Period Calculation",
    "reviving-a-lapsed-patent-uspto-unintentional-delay-petition": "Reviving a Lapsed Patent: USPTO Unintentional-Delay Petition",
    "tracking-terminal-disclaimer-deadlines": "Tracking Terminal Disclaimer Deadlines",
    "copendency-requirements-for-continuation-applications": "Copendency Requirements for Continuation Applications",
    "detecting-broken-priority-chains-in-pct-filings": "Detecting Broken Priority Chains in PCT Filings",
    "calculating-pta-b-delay-with-applicant-deductions": "Calculating PTA B-Delay with Applicant Deductions",
    "configuring-tiered-reminder-schedules-for-patent-deadlines": "Configuring Tiered Reminder Schedules for Patent Deadlines",
    "building-a-docket-escalation-ladder-in-python": "Building a Docket Escalation Ladder in Python",
    "generating-a-docket-audit-report-for-malpractice-review": "Generating a Docket Audit Report for Malpractice Review",
    "docket-health-metrics-and-slas": "Docket Health Metrics & SLAs",
    "uspto-vs-epo-national-phase-entry-differences": "USPTO vs EPO National Phase Entry Differences",
    "pct-chapter-i-vs-chapter-ii-national-phase-timing": "PCT Chapter I vs Chapter II National Phase Timing",
    "recovering-missed-pct-national-phase-via-uspto-restoration-petition": "Recovering a Missed PCT National Phase Entry via USPTO Restoration Petition",
    "epo-further-processing-vs-reestablishment-of-rights": "EPO Further Processing vs Re-establishment of Rights",
    "uspto-patent-center-vs-epo-register-status-codes": "USPTO Patent Center vs EPO Register Status Codes",
    "implementing-rbac-for-patent-docketing-systems": "Implementing RBAC for Patent Docketing Systems",
    "exporting-compliance-reports-csv-xml-for-malpractice-insurers": "Exporting Compliance Reports (CSV/XML) for Malpractice Insurers",
  };

  eleventyConfig.addFilter("titleFromUrl", (url) => {
    if (!url) return "";
    const parts = url.split("/").filter(Boolean);
    const last = parts[parts.length - 1] || "";
    if (TITLE_OVERRIDES[last]) return TITLE_OVERRIDES[last];
    return last.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  });

  eleventyConfig.addShortcode("year", () => String(new Date().getFullYear()));

  // JSON-encode a string for safe inclusion inside JSON-LD string fields.
  // Decodes HTML entities first so JSON-LD carries literal characters,
  // then returns the inner contents of the JSON string (no surrounding quotes).
  eleventyConfig.addFilter("jsonString", (s) => {
    if (s == null) return "";
    const decoded = String(s)
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, " ");
    const encoded = JSON.stringify(decoded);
    return encoded.slice(1, -1);
  });

  eleventyConfig.addFilter("topSectionUrl", (url) => {
    if (!url || url === "/") return "/";
    const parts = url.split("/").filter(Boolean);
    if (!parts.length) return "/";
    return "/" + parts[0] + "/";
  });

  eleventyConfig.addFilter("parentUrl", (url) => {
    if (!url || url === "/") return null;
    const parts = url.split("/").filter(Boolean);
    if (parts.length <= 1) return "/";
    parts.pop();
    return "/" + parts.join("/") + "/";
  });

  eleventyConfig.addFilter("dateToFormat", (date, fmt) => {
    if (!date) return "";
    const d = new Date(date);
    if (isNaN(d)) return "";
    // Only "yyyy-MM-dd" is needed for sitemap lastmod
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  });

  eleventyConfig.addFilter("siblings", (collection, currentUrl) => {
    if (!collection || !currentUrl) return [];
    const parentOf = (u) => {
      const parts = u.split("/").filter(Boolean);
      if (parts.length <= 1) return "/";
      parts.pop();
      return "/" + parts.join("/") + "/";
    };
    const parent = parentOf(currentUrl);
    return collection.filter(
      (item) => item.url !== currentUrl && parentOf(item.url) === parent
    );
  });

  // -----------------------------------------------------------------
  // Collections
  // -----------------------------------------------------------------
  // All content pages (everything under /content/)
  eleventyConfig.addCollection("contentPages", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("content/**/*.md")
      .sort((a, b) => a.url.localeCompare(b.url));
  });

  // Top-level sections (immediate children of /content/)
  eleventyConfig.addCollection("topSections", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("content/*/index.md")
      .sort((a, b) => a.url.localeCompare(b.url));
  });

  return {
    dir: {
      input: ".",
      includes: "src/_includes",
      data: "src/_data",
      output: "_site",
    },
    templateFormats: ["md", "njk", "html", "11ty.js"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk",
  };
};
