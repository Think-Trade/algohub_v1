import {
  Activity,
  BadgeCheck,
  BarChart3,
  Bot,
  CandlestickChart,
  Download,
  FileCode2,
  Gauge,
  LifeBuoy,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

export const product = {
  name: "AlgoHub",
  slug: "alphagrid-ea",
  version: "v1.0",
  price: "$149",
  currency: "USD",
  fileName: "AlphaGrid-EA.ex5",
  bucket: process.env.SUPABASE_BOT_BUCKET ?? "ea-bot-files",
  filePath: process.env.SUPABASE_BOT_FILE_PATH ?? "mql5/alphagrid-ea.ex5",
};

export const navItems = [
  { label: "Bots", href: "/bots" },
  { label: "Indicators", href: "/indicators" },
  { label: "Why Us", href: "/why-us" },
];

export const stats = [
  { label: "Platform", value: "MT5" },
  { label: "Language", value: "MQL5" },
  { label: "Delivery", value: "Bucket" },
];

export const features = [
  {
    title: "Automated execution",
    description:
      "Runs your predefined entry, exit, and risk rules inside MetaTrader 5 without manual clicking.",
    icon: Bot,
    tone: "bg-[#ff90e8]",
  },
  {
    title: "Risk controls",
    description:
      "Lot caps, spread checks, trade windows, and drawdown guard settings keep the robot inside your rules.",
    icon: ShieldCheck,
    tone: "bg-[#23a094]",
  },
  {
    title: "MQL5 native file",
    description:
      "Deliver a compiled EA file from secure private storage with signed download links after purchase.",
    icon: FileCode2,
    tone: "bg-[#ffc900]",
  },
  {
    title: "Performance view",
    description:
      "A simple product surface for equity curve screenshots, settings notes, changelog, and setup files.",
    icon: BarChart3,
    tone: "bg-[#90a8ed]",
  },
];

export const installSteps = [
  {
    title: "Buy the EA",
    description:
      "Checkout creates a paid order and stores the buyer record securely.",
    icon: LockKeyhole,
  },
  {
    title: "Download securely",
    description:
      "The app generates a short-lived signed URL for your private bot file.",
    icon: Download,
  },
  {
    title: "Install on MT5",
    description:
      "Copy the EX5 file into the Experts folder, restart MT5, then attach the EA to your chart.",
    icon: CandlestickChart,
  },
];

export const includes = [
  { label: "Compiled MQL5 EA file", icon: FileCode2 },
  { label: "Recommended settings sheet", icon: Gauge },
  { label: "Lifetime product updates", icon: Sparkles },
  { label: "Private buyer download link", icon: BadgeCheck },
  { label: "Setup support by email", icon: LifeBuoy },
  { label: "Risk-first trade filters", icon: Activity },
];

export const faqs = [
  {
    question: "Does this guarantee profit?",
    answer:
      "No. Trading carries risk, and this storefront avoids profit guarantees. The EA helps automate rules; buyers are responsible for testing, risk settings, broker conditions, and live usage.",
  },
  {
    question: "Where is the bot file stored?",
    answer:
      "The compiled MQL5 file lives in a private cloud storage bucket. After payment, the download route creates a temporary signed URL instead of exposing the file publicly.",
  },
  {
    question: "Can I change the product name and price?",
    answer:
      "Yes. Update src/lib/site.ts for display content and set STRIPE_PRICE_ID in your environment for the live checkout price.",
  },
  {
    question: "How do I pay?",
    answer:
      "Submit a purchase request with your email. We will send you payment instructions and a private download link once confirmed.",
  },
];

export const riskNotes = [
  "Backtest before live trading.",
  "Start with a demo account.",
  "Use low risk until you understand the settings.",
  "Market conditions can change quickly.",
];

export const checkoutBenefits = [
  "Instant signed download link after confirmed payment",
  "Private cloud bucket delivery",
  "No public file URLs",
  "Buyer record stored for support and re-downloads",
];

export const accentCards = [
  { label: "Spread filter", value: "ON", color: "bg-[#23a094]" },
  { label: "Max trades", value: "03", color: "bg-[#ff90e8]" },
  { label: "Equity guard", value: "8%", color: "bg-[#ffc900]" },
];

export const checkoutEmail =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@example.com";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";


export const botFilePath = product.filePath;

export const botBucket = product.bucket;

export const productMetadata = {
  productSlug: product.slug,
  productName: product.name,
  productVersion: product.version,
};

export const setupWarnings = {
  supabase:
    "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
};

export const checkoutModes = [
  "Scalping",
  "Trend",
  "Grid",
  "News-off",
  "Demo test",
];

export const productBadges = ["MQL5", "MetaTrader 5", "Private Delivery"];

export const heroBullets = [
  "Private EA file delivery",
  "Secure order management",
  "Secure order records",
];

export const legalCopy =
  "This product is trading automation software. It is not financial advice, does not guarantee returns, and should be tested carefully before live use.";

export const quickMetrics = [
  { label: "File", value: ".ex5" },
  { label: "Access", value: "Signed URL" },
  { label: "Orders", value: "Encrypted" },
];

export const checkoutCopy =
  "After payment, the app stores your order and unlocks a private download link for the EA file.";

export const supportCopy =
  "Need help with setup? Send your order email and MT5 build number to support.";

export const primaryCta = "Buy AlgoHub";

export const secondaryCta = "View setup";

export const manualSetupHref = "/download";

export const checkoutHref = "/checkout";

export const adminHref = "/admin";

export const githubSafeNote =
  "Never expose SUPABASE_SERVICE_ROLE_KEY in client components or browser code.";

export const automationLine =
  "Built for sellers who want a clean bot storefront, paid access, and private MQL5 file delivery.";

export const IconZap = Zap;
