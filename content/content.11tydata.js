const fs = require("fs");
const path = require("path");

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

function slugFromUrl(url) {
  const parts = String(url || "").split("/").filter(Boolean);
  return parts[parts.length - 1] || "";
}

function titleFromUrl(url) {
  const slug = slugFromUrl(url);
  if (TITLE_OVERRIDES[slug]) return TITLE_OVERRIDES[slug];
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// Truncate a string to at most maxChars characters, breaking at a word boundary.
function trimChars(s, maxChars) {
  const str = String(s || "").trim();
  if (str.length <= maxChars) return str;
  const cut = str.lastIndexOf(" ", maxChars - 1);
  return str.slice(0, cut > 0 ? cut : maxChars).replace(/[,;:]$/, "") + "…";
}

// Read the source markdown and extract the first paragraph after the H1 as the
// page description. Falls back to the site description when nothing is found.
function descriptionFromSource(inputPath, fallback) {
  try {
    const abs = path.resolve(process.cwd(), inputPath);
    const text = fs.readFileSync(abs, "utf8");
    const lines = text.split("\n");
    let i = 0;
    // Skip the leading H1
    while (i < lines.length && !lines[i].startsWith("# ")) i++;
    i++;
    // Skip blank lines
    while (i < lines.length && lines[i].trim() === "") i++;
    // Collect the first paragraph
    const para = [];
    while (i < lines.length && lines[i].trim() !== "") {
      if (lines[i].startsWith("#")) break;
      if (lines[i].startsWith("```")) break;
      para.push(lines[i].trim());
      i++;
    }
    let plain = para.join(" ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return plain || fallback;
  } catch (e) {
    return fallback;
  }
}

module.exports = {
  layout: "layouts/content.njk",
  permalink: "{{ page.filePathStem | replace('/content/', '/') | replace('/index', '') }}/",
  isContent: true,
  eleventyComputed: {
    title: (data) => titleFromUrl(data.page.url),
    description: (data) => {
      const raw = descriptionFromSource(data.page.inputPath, "");
      const trimmed = trimChars(raw, 155);
      return trimmed || "Production-ready guidance for automating patent docketing, deadline tracking, and IP compliance workflows.";
    },
    sectionTitle: (data) => {
      const parts = String(data.page.url || "").split("/").filter(Boolean);
      if (!parts.length) return "";
      return titleFromUrl("/" + parts[0] + "/");
    },
  },
};
