export type SubdomainKey = "studio" | "digital" | "commerce" | "ventures";
export type BrandKey = "group" | SubdomainKey;
export type LogoLayout =
  | "horizontal"
  | "horizontal_tagline"
  | "stacked"
  | "stacked_tagline";

export interface TaglineParts {
  first: string;
  middle: string;
  last: string;
}

export interface EntityDefinition {
  slug: string;
  name: string;
  badge: string;
  path: string;
  coverImage: string;
  imageAlt: string;
  summary: string;
  deliverables: string[];
  audience: string;
  engagementModel: string;
}

export interface DivisionDefinition {
  key: SubdomainKey;
  name: string;
  descriptor: string;
  shortName: string;
  fqdn: string;
  category: string;
  status: "active" | "provisional";
  statusLabel?: string;
  coverImage: string;
  imageAlt: string;
  tagline: string;
  taglineParts: TaglineParts;
  description: string;
  accentLabel: string;
  heroEyebrow: string;
  metrics: { label: string; value: string }[];
  entities: EntityDefinition[];
}

export const ROOT_DOMAIN =
  process.env.NEXT_PUBLIC_ROOT_DOMAIN?.trim() || "yhkgroup.com";

export const GROUP_IDENTITY = {
  name: "YHK Group",
  descriptor: "GROUP",
  fqdn: ROOT_DOMAIN,
  role: "Corporate umbrella and shared vision",
  tagline: "Ideas. Innovation. Impact.",
  taglineParts: {
    first: "Ideas.",
    middle: "Innovation.",
    last: "Impact.",
  } satisfies TaglineParts,
  heroHeadline: "Building Brands. Creating Opportunities.",
  heroSubtitle:
    "One master corporate identity branching into specialized subdomains and focused operating entities across creative services, digital products, e-commerce, and future ventures.",
} as const;

export const DIVISIONS: DivisionDefinition[] = [
  {
    key: "studio",
    name: "YHK Studio",
    descriptor: "STUDIO",
    shortName: "Studio",
    fqdn: `studio.${ROOT_DOMAIN}`,
    category: "Advertising & Creative Services",
    status: "active",
    coverImage: "/images/studio-hero.jpg",
    imageAlt: "Precision multi-lens mobile and commercial production camera",
    tagline: "Create. Connect. Convert.",
    taglineParts: {
      first: "Create.",
      middle: "Connect.",
      last: "Convert.",
    },
    description:
      "UGC Ads, Video Production, Digital Marketing, Branding & Creative Services.",
    accentLabel: "Creative & Growth Engine",
    heroEyebrow: "studio.yhkgroup.com · Creative Division",
    metrics: [
      { label: "Core Practices", value: "04" },
      { label: "Focus", value: "Paid & Brand" },
      { label: "Delivery", value: "End-to-End" },
    ],
    entities: [
      {
        slug: "ugc-ads",
        name: "UGC Ads Studio",
        badge: "Paid Social",
        path: "/ugc-ads",
        coverImage: "/images/studio-ugc.jpg",
        imageAlt: "Creator capturing short-form mobile video against bokeh lights",
        summary:
          "Creator-led short-form ad concepts scripted, shot, and edited for high-converting paid social campaigns.",
        deliverables: [
          "Hook & angle scripting matrices",
          "Creator casting & shoot direction",
          "9:16 TikTok, Reels & Shorts edits",
          "Modular CTA & thumbstop variations",
        ],
        audience: "D2C consumer brands, mobile apps, and growth teams",
        engagementModel: "Monthly creative sprints or performance retainer",
      },
      {
        slug: "video-production",
        name: "Video Production",
        badge: "Commercial",
        path: "/video-production",
        coverImage: "/images/studio-hero.jpg",
        imageAlt: "Studio camera optics for commercial film production",
        summary:
          "End-to-end commercial shoots, product showcase films, motion graphics, and post-production editing.",
        deliverables: [
          "Hero brand & launch commercials",
          "Studio product macro cinematography",
          "2D/3D motion graphics & sound design",
          "Multi-ratio social & web cutdowns",
        ],
        audience: "Product launches, flagship e-commerce, and corporate campaigns",
        engagementModel: "Turnkey project production from treatment to master",
      },
      {
        slug: "digital-marketing",
        name: "Digital Marketing",
        badge: "Growth",
        path: "/digital-marketing",
        coverImage: "/images/studio-marketing.jpg",
        imageAlt: "Growth strategist analyzing digital marketing charts on laptop",
        summary:
          "Full-funnel digital campaign strategy, paid media management, and conversion-focused creative iteration.",
        deliverables: [
          "Meta, TikTok & Google media buying",
          "Creative testing & ROAS attribution",
          "Landing page CRO recommendations",
          "Weekly performance & cohort reporting",
        ],
        audience: "Scaling online brands seeking profitable customer acquisition",
        engagementModel: "Managed growth partnership aligned to KPIs",
      },
      {
        slug: "branding",
        name: "Branding & Creative Services",
        badge: "Identity",
        path: "/branding",
        coverImage: "/images/studio-branding.jpg",
        imageAlt: "Creative branding desk with sketchbooks and design pencils",
        summary:
          "Visual identity systems, brand guidelines, packaging direction, and cohesive digital design kits.",
        deliverables: [
          "Logo suites & geometric brand marks",
          "Typography, color & layout systems",
          "Packaging & unboxing direction",
          "Figma component & social kits",
        ],
        audience: "New ventures, rebranding businesses, and YHK Group divisions",
        engagementModel: "Fixed-scope identity build or creative direction",
      },
    ],
  },
  {
    key: "digital",
    name: "YHK Digital",
    descriptor: "DIGITAL",
    shortName: "Digital",
    fqdn: `digital.${ROOT_DOMAIN}`,
    category: "Digital Products & Creative Resources",
    status: "active",
    coverImage: "/images/digital-hero.jpg",
    imageAlt: "Minimalist digital creator desk with tablet, laptop, and phone",
    tagline: "Imagine. Create. Inspire.",
    taglineParts: {
      first: "Imagine.",
      middle: "Create.",
      last: "Inspire.",
    },
    description:
      "Etsy, Printable Worksheets, Coloring Books, Templates & Digital Downloads.",
    accentLabel: "Scalable Digital IP",
    heroEyebrow: "digital.yhkgroup.com · Digital Products",
    metrics: [
      { label: "Product Lines", value: "04" },
      { label: "Fulfillment", value: "Instant" },
      { label: "Distribution", value: "Global" },
    ],
    entities: [
      {
        slug: "etsy-storefronts",
        name: "Etsy Digital Storefronts",
        badge: "Marketplace",
        path: "/etsy-storefronts",
        coverImage: "/images/digital-hero.jpg",
        imageAlt: "Digital storefront devices arranged on clean wooden desk",
        summary:
          "Curated multi-niche Etsy shops delivering instant-download creative packs, planners, and seasonal printables.",
        deliverables: [
          "Niche storefront architecture & SEO",
          "High-converting listing mockups",
          "Instant PDF & ZIP delivery bundles",
          "Seasonal catalog refresh cycles",
        ],
        audience: "Global Etsy shoppers, event planners, and hobbyists",
        engagementModel: "Direct marketplace catalog & curated drops",
      },
      {
        slug: "printable-worksheets",
        name: "Printable Worksheets",
        badge: "Education",
        path: "/printable-worksheets",
        coverImage: "/images/digital-worksheets.jpg",
        imageAlt: "Printable planner notebook, pen, and compact keyboard",
        summary:
          "Structured educational activity sheets, learning bundles, and classroom-ready PDF printables.",
        deliverables: [
          "Early-learning & STEM activity packs",
          "US Letter & A4 print-ready layouts",
          "Teacher & homeschool curriculum sets",
          "Answer keys & progress trackers",
        ],
        audience: "Parents, homeschoolers, tutors, and educators",
        engagementModel: "Single packs and multi-grade digital bundles",
      },
      {
        slug: "coloring-books",
        name: "Coloring Books",
        badge: "Publishing",
        path: "/coloring-books",
        coverImage: "/images/studio-branding.jpg",
        imageAlt: "Illustrated sketchbooks, pencils, and creative stationery",
        summary:
          "Illustrated printable and KDP-ready coloring books crafted for kids, mindfulness, and seasonal collections.",
        deliverables: [
          "Original themed line-art collections",
          "Print-ready interior & cover specs",
          "Kids, botanical & mindfulness series",
          "Instant download & paperback editions",
        ],
        audience: "Families, mindfulness readers, and gift buyers",
        engagementModel: "Digital downloads and print-on-demand editions",
      },
      {
        slug: "templates-downloads",
        name: "Templates & Digital Downloads",
        badge: "Toolkits",
        path: "/templates-downloads",
        coverImage: "/images/studio-marketing.jpg",
        imageAlt: "Digital productivity templates displayed on laptop screen",
        summary:
          "Editable Notion, Canva, and productivity templates built for creators, educators, and small businesses.",
        deliverables: [
          "Canva social & brand kit templates",
          "Notion operating workspaces",
          "Business planners & spreadsheet tools",
          "Quick-start video & PDF guides",
        ],
        audience: "Solo creators, freelancers, and digital operators",
        engagementModel: "Self-serve digital toolkits with lifetime access",
      },
    ],
  },
  {
    key: "commerce",
    name: "YHK Commerce",
    descriptor: "COMMERCE",
    shortName: "Commerce",
    fqdn: `commerce.${ROOT_DOMAIN}`,
    category: "Marketplace Retail & E-commerce",
    status: "active",
    coverImage: "/images/commerce-hero.jpg",
    imageAlt: "Curated retail apparel rack in a modern flagship boutique",
    tagline: "Discover. Shop. Experience.",
    taglineParts: {
      first: "Discover.",
      middle: "Shop.",
      last: "Experience.",
    },
    description:
      "Online Shopping, Physical Products, Retail & E-commerce Stores.",
    accentLabel: "Direct & Marketplace Retail",
    heroEyebrow: "commerce.yhkgroup.com · E-commerce",
    metrics: [
      { label: "Retail Channels", value: "04" },
      { label: "Model", value: "D2C & Retail" },
      { label: "Reach", value: "Omnichannel" },
    ],
    entities: [
      {
        slug: "online-flagships",
        name: "Online Shopping Flagships",
        badge: "D2C",
        path: "/online-flagships",
        coverImage: "/images/commerce-hero.jpg",
        imageAlt: "Curated fashion and lifestyle merchandise on retail display",
        summary:
          "Direct-to-consumer flagship storefronts engineered for fast discovery, rich product storytelling, and seamless checkout.",
        deliverables: [
          "High-speed D2C storefront UX",
          "Bundle, subscription & upsell flows",
          "Post-purchase retention journeys",
          "Mobile-first merchandising systems",
        ],
        audience: "Direct online shoppers seeking curated consumer brands",
        engagementModel: "Owned flagship e-commerce storefronts",
      },
      {
        slug: "physical-products",
        name: "Physical Product Lines",
        badge: "Merchandise",
        path: "/physical-products",
        coverImage: "/images/digital-hero.jpg",
        imageAlt: "Sleek modern consumer hardware and everyday product goods",
        summary:
          "Private-label everyday goods designed with quality sourcing, cohesive packaging, and reliable fulfillment.",
        deliverables: [
          "Product sourcing & QC workflows",
          "Custom retail packaging systems",
          "3PL inventory & logistics readiness",
          "Unit-economics driven SKU design",
        ],
        audience: "Everyday consumers across home, lifestyle, and utility",
        engagementModel: "Proprietary private-label product catalogs",
      },
      {
        slug: "marketplace-retail",
        name: "Marketplace Retail",
        badge: "Omnichannel",
        path: "/marketplace-retail",
        coverImage: "/images/commerce-retail.jpg",
        imageAlt: "Architectural glass-vaulted retail arcade gallery",
        summary:
          "Multi-channel retail operations scaling product catalogs across leading global e-commerce marketplaces.",
        deliverables: [
          "Marketplace catalog optimization",
          "A+ brand content & storefronts",
          "Inventory forecasting & replenishment",
          "Marketplace ad & ranking operations",
        ],
        audience: "High-intent marketplace buyers worldwide",
        engagementModel: "Centralized multi-marketplace retail desk",
      },
      {
        slug: "specialized-stores",
        name: "Specialized E-commerce Stores",
        badge: "Niche Retail",
        path: "/specialized-stores",
        coverImage: "/images/commerce-retail.jpg",
        imageAlt: "Boutique storefronts inside glass retail gallery",
        summary:
          "Verticalized niche storefronts tailored to dedicated communities, lifestyle categories, and curated collections.",
        deliverables: [
          "Focused single-category curation",
          "Community-aligned brand voice",
          "Targeted acquisition funnels",
          "Rapid seasonal assortment testing",
        ],
        audience: "Enthusiast and niche category buyers",
        engagementModel: "Specialized vertical storefront portfolio",
      },
    ],
  },
  {
    key: "ventures",
    name: "YHK Ventures",
    descriptor: "VENTURES",
    shortName: "Ventures",
    fqdn: `ventures.${ROOT_DOMAIN}`,
    category: "Future Division · Expansion Pipeline",
    status: "provisional",
    statusLabel: "Provisional · Expansion Pipeline",
    coverImage: "/images/ventures-hero.jpg",
    imageAlt: "Geometric glass corporate dome representing future ventures",
    tagline: "New Projects. Partnerships. Growth.",
    taglineParts: {
      first: "New Projects.",
      middle: "Partnerships.",
      last: "Growth.",
    },
    description:
      "New Business Projects, Partnerships, Investments & New Ventures.",
    accentLabel: "Incubating Next-Gen Entities",
    heroEyebrow: "ventures.yhkgroup.com · Expansion Pipeline",
    metrics: [
      { label: "Tracks", value: "04" },
      { label: "Stage", value: "Provisional" },
      { label: "Mandate", value: "0→1 Growth" },
    ],
    entities: [
      {
        slug: "new-projects",
        name: "New Business Projects",
        badge: "Incubator",
        path: "/new-projects",
        coverImage: "/images/ventures-team.jpg",
        imageAlt: "Founders and operators planning a new venture launch",
        summary:
          "Zero-to-one concept validation, MVP launches, and operational incubation for emerging digital and consumer brands.",
        deliverables: [
          "Market thesis & demand validation",
          "Rapid brand & MVP launch",
          "Shared Studio & Commerce infrastructure",
          "Milestone-gated spinout readiness",
        ],
        audience: "Internal founders, operators, and co-builders",
        engagementModel: "Venture studio incubation track",
      },
      {
        slug: "partnerships",
        name: "Strategic Partnerships",
        badge: "Alliances",
        path: "/partnerships",
        coverImage: "/images/ventures-team.jpg",
        imageAlt: "Strategic partners collaborating over workspace notes",
        summary:
          "Joint ventures, co-branded initiatives, and distribution alliances with complementary operators and creators.",
        deliverables: [
          "Creator & IP co-venture structuring",
          "Distribution & media-for-equity deals",
          "Cross-division execution support",
          "Shared revenue & governance frameworks",
        ],
        audience: "Creators, brand operators, and strategic allies",
        engagementModel: "Co-venture and commercial partnership agreements",
      },
      {
        slug: "investments",
        name: "Investments & Capital",
        badge: "Capital",
        path: "/investments",
        coverImage: "/images/ventures-hero.jpg",
        imageAlt: "Modern geometric glass architecture symbolizing growth capital",
        summary:
          "Selective early-stage backing and growth capital deployment into aligned creative, commerce, and media opportunities.",
        deliverables: [
          "Thesis-aligned opportunity screening",
          "Operational & creative value-add",
          "Portfolio synergy across YHK entities",
          "Long-term compound brand building",
        ],
        audience: "Early-stage founders and cash-flowing digital assets",
        engagementModel: "Direct capital & operational support",
      },
      {
        slug: "pipeline",
        name: "New Ventures Pipeline",
        badge: "Roadmap",
        path: "/pipeline",
        coverImage: "/images/ventures-hero.jpg",
        imageAlt: "Glass dome architecture reflecting expansion roadmap",
        summary:
          "Structured R&D pipeline evaluating upcoming verticals ready to graduate into standalone YHK subdomains.",
        deliverables: [
          "Vertical research & pilot testing",
          "Subdomain architecture onboarding",
          "Brand System v1.0 compliance",
          "Quarterly graduation reviews",
        ],
        audience: "YHK Group leadership & prospective venture leads",
        engagementModel: "Staged pipeline leading to dedicated Tier 2 subdomains",
      },
    ],
  },
];

export const DIVISION_MAP: Record<SubdomainKey, DivisionDefinition> = {
  studio: DIVISIONS[0],
  digital: DIVISIONS[1],
  commerce: DIVISIONS[2],
  ventures: DIVISIONS[3],
};

export function isSubdomainKey(value: string): value is SubdomainKey {
  return value in DIVISION_MAP;
}

export function getDivisionByKey(key: string): DivisionDefinition | undefined {
  return isSubdomainKey(key) ? DIVISION_MAP[key] : undefined;
}

export function getEntityBySlug(
  divisionKey: SubdomainKey,
  slug: string
): EntityDefinition | undefined {
  return DIVISION_MAP[divisionKey].entities.find((e) => e.slug === slug);
}

export const BRAND_PILLARS = [
  {
    code: "01 · UNITY",
    title: "Unity",
    description:
      "The interconnected YHK mark expresses the shared identity of the business family. The master geometry never changes.",
  },
  {
    code: "02 · CLARITY",
    title: "Clarity",
    description:
      "A single descriptor identifies each business. Taglines explain the intended promise without adding visual clutter.",
  },
  {
    code: "03 · VERSATILITY",
    title: "Versatility",
    description:
      "A digital-first palette and scalable artwork support corporate communications, creative services, digital products and retail.",
  },
] as const;

export const BRAND_TOKENS = [
  {
    name: "Midnight Slate",
    hex: "#0F172A",
    rgb: "RGB 15 / 23 / 42",
    share: "60%",
    role: "Foundation: backgrounds and dark text.",
  },
  {
    name: "Pure White",
    hex: "#FFFFFF",
    rgb: "RGB 255 / 255 / 255",
    share: "30%",
    role: "Complement: space and light text.",
  },
  {
    name: "Royal Indigo",
    hex: "#6366F1",
    rgb: "RGB 99 / 102 / 241",
    share: "10%",
    role: "Accent: brand signature, middle tagline word and emphasis.",
  },
] as const;

export const LOGO_CONFIGURATIONS: {
  id: string;
  title: string;
  layout: LogoLayout;
  useCase: string;
}[] = [
  {
    id: "01 / Primary signature",
    title: "Stacked + Tagline",
    layout: "stacked_tagline",
    useCase: "Website hero, brand presentations and marketing.",
  },
  {
    id: "02 / Standard corporate mark",
    title: "Stacked",
    layout: "stacked",
    useCase: "Documents, compact layouts and general use.",
  },
  {
    id: "03 / Secondary horizontal",
    title: "Horizontal + Tagline",
    layout: "horizontal_tagline",
    useCase: "Wide banners and signatures; tagline at the lower edge.",
  },
  {
    id: "04 / Compact horizontal",
    title: "Horizontal",
    layout: "horizontal",
    useCase: "Navigation and narrow-height layouts; descriptor at the lower edge.",
  },
];

export const REPRODUCTION_MINIMUMS = [
  { config: "Master mark only", width: "64 px / 16 mm" },
  { config: "Stacked, no tagline", width: "120 px / 30 mm" },
  { config: "Stacked, with tagline", width: "240 px / 60 mm" },
  { config: "Horizontal, no tagline", width: "160 px / 40 mm" },
  { config: "Horizontal, with tagline", width: "280 px / 70 mm" },
] as const;
