var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/server/vercel.ts
var vercel_exports = {};
__export(vercel_exports, {
  default: () => vercel_default
});
module.exports = __toCommonJS(vercel_exports);

// src/server/app.ts
var import_express = __toESM(require("express"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_genai = require("@google/genai");
var import_crypto = __toESM(require("crypto"), 1);
var import_nanoid = require("nanoid");
var import_drizzle_orm3 = require("drizzle-orm");

// src/db/index.ts
var import_config = require("dotenv/config");
var import_node_postgres = require("drizzle-orm/node-postgres");
var import_pg = __toESM(require("pg"), 1);

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  aboutCards: () => aboutCards,
  analyticsSnapshots: () => analyticsSnapshots,
  announcements: () => announcements,
  certificates: () => certificates,
  certificatesRelations: () => certificatesRelations,
  communityMembers: () => communityMembers,
  events: () => events,
  eventsRelations: () => eventsRelations,
  founderContent: () => founderContent,
  gallery: () => gallery,
  heroContent: () => heroContent,
  homepageSettings: () => homepageSettings,
  kbChunks: () => kbChunks,
  mediaLibrary: () => mediaLibrary,
  offerings: () => offerings,
  registrations: () => registrations,
  registrationsRelations: () => registrationsRelations,
  seoSettings: () => seoSettings,
  sessions: () => sessions,
  siteSettings: () => siteSettings,
  sponsors: () => sponsors,
  testimonials: () => testimonials,
  users: () => users,
  usersRelations: () => usersRelations
});
var import_drizzle_orm = require("drizzle-orm");
var import_pg_core = require("drizzle-orm/pg-core");
var users = (0, import_pg_core.pgTable)("users", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  // Stores u-* IDs
  name: (0, import_pg_core.text)("name").notNull(),
  email: (0, import_pg_core.text)("email").notNull().unique(),
  role: (0, import_pg_core.text)("role").$type().default("visitor").notNull(),
  github: (0, import_pg_core.text)("github"),
  joinedAt: (0, import_pg_core.timestamp)("joined_at").defaultNow().notNull()
});
var sessions = (0, import_pg_core.pgTable)("sessions", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  // sess_nanoid
  userId: (0, import_pg_core.text)("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  token: (0, import_pg_core.text)("token").unique().notNull(),
  // Hashed OTP or session token
  expiresAt: (0, import_pg_core.timestamp)("expires_at").notNull(),
  type: (0, import_pg_core.text)("type").notNull(),
  // 'otp' | 'session'
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});
var communityMembers = (0, import_pg_core.pgTable)("community_members", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  // mem_nanoid
  name: (0, import_pg_core.text)("name").notNull(),
  email: (0, import_pg_core.text)("email").notNull().unique(),
  github: (0, import_pg_core.text)("github"),
  message: (0, import_pg_core.text)("message"),
  status: (0, import_pg_core.text)("status").$type().default("pending").notNull(),
  userId: (0, import_pg_core.text)("user_id").references(() => users.id, { onDelete: "set null" }),
  // linked if they login
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});
var events = (0, import_pg_core.pgTable)("events", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  title: (0, import_pg_core.text)("title").notNull(),
  category: (0, import_pg_core.text)("category").$type().notNull(),
  date: (0, import_pg_core.date)("date").notNull(),
  rawDate: (0, import_pg_core.text)("raw_date").notNull(),
  time: (0, import_pg_core.text)("time").notNull(),
  venue: (0, import_pg_core.text)("venue").notNull(),
  tags: (0, import_pg_core.text)("tags").array().notNull(),
  description: (0, import_pg_core.text)("description").notNull(),
  status: (0, import_pg_core.text)("status").$type().default("upcoming").notNull(),
  externalLink: (0, import_pg_core.text)("external_link"),
  image: (0, import_pg_core.text)("image"),
  spotsTotal: (0, import_pg_core.integer)("spots_total").default(50).notNull(),
  spotsLeft: (0, import_pg_core.integer)("spots_left").default(50).notNull(),
  featured: (0, import_pg_core.boolean)("featured").default(false).notNull(),
  metadata: (0, import_pg_core.jsonb)("metadata"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow().notNull()
});
var registrations = (0, import_pg_core.pgTable)("registrations", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  eventId: (0, import_pg_core.text)("event_id").references(() => events.id, { onDelete: "cascade" }).notNull(),
  userId: (0, import_pg_core.text)("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  name: (0, import_pg_core.text)("name").notNull(),
  email: (0, import_pg_core.text)("email").notNull(),
  github: (0, import_pg_core.text)("github").notNull(),
  teamSize: (0, import_pg_core.integer)("team_size").default(1).notNull(),
  techFocus: (0, import_pg_core.text)("tech_focus").notNull(),
  registeredAt: (0, import_pg_core.timestamp)("registered_at").defaultNow().notNull(),
  attended: (0, import_pg_core.boolean)("attended").default(false).notNull()
});
var certificates = (0, import_pg_core.pgTable)("certificates", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  registrationId: (0, import_pg_core.text)("registration_id").references(() => registrations.id, { onDelete: "cascade" }).notNull(),
  eventId: (0, import_pg_core.text)("event_id").references(() => events.id, { onDelete: "cascade" }).notNull(),
  userId: (0, import_pg_core.text)("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  recipientName: (0, import_pg_core.text)("recipient_name").notNull(),
  eventTitle: (0, import_pg_core.text)("event_title").notNull(),
  issueDate: (0, import_pg_core.timestamp)("issue_date").defaultNow().notNull(),
  verificationCode: (0, import_pg_core.text)("verification_code").notNull().unique()
});
var usersRelations = (0, import_drizzle_orm.relations)(users, ({ many }) => ({
  registrations: many(registrations),
  certificates: many(certificates)
}));
var eventsRelations = (0, import_drizzle_orm.relations)(events, ({ many }) => ({
  registrations: many(registrations),
  certificates: many(certificates)
}));
var registrationsRelations = (0, import_drizzle_orm.relations)(registrations, ({ one }) => ({
  user: one(users, {
    fields: [registrations.userId],
    references: [users.id]
  }),
  event: one(events, {
    fields: [registrations.eventId],
    references: [events.id]
  })
}));
var certificatesRelations = (0, import_drizzle_orm.relations)(certificates, ({ one }) => ({
  user: one(users, {
    fields: [certificates.userId],
    references: [users.id]
  }),
  event: one(events, {
    fields: [certificates.eventId],
    references: [events.id]
  }),
  registration: one(registrations, {
    fields: [certificates.registrationId],
    references: [registrations.id]
  })
}));
var kbChunks = (0, import_pg_core.pgTable)("kb_chunks", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  title: (0, import_pg_core.text)("title").notNull(),
  category: (0, import_pg_core.text)("category").notNull(),
  // 'about' | 'events' | 'vision' | 'registration' | 'sponsors' | 'community'
  content: (0, import_pg_core.text)("content").notNull(),
  embedding: (0, import_pg_core.vector)("embedding", { dimensions: 768 })
});
var siteSettings = (0, import_pg_core.pgTable)("site_settings", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  // 'global'
  communityName: (0, import_pg_core.text)("community_name").notNull(),
  logo: (0, import_pg_core.text)("logo").notNull(),
  themeColors: (0, import_pg_core.jsonb)("theme_colors").notNull(),
  // JSON representing primary, secondary, backgrounds etc.
  contactEmail: (0, import_pg_core.text)("contact_email").notNull(),
  contactPhone: (0, import_pg_core.text)("contact_phone").notNull(),
  contactAddress: (0, import_pg_core.text)("contact_address").notNull(),
  socialLinks: (0, import_pg_core.jsonb)("social_links").notNull(),
  // JSON for social URLs
  footerText: (0, import_pg_core.text)("footer_text").notNull(),
  registrationToggle: (0, import_pg_core.boolean)("registration_toggle").default(true).notNull(),
  maintenanceMode: (0, import_pg_core.boolean)("maintenance_mode").default(false).notNull()
});
var seoSettings = (0, import_pg_core.pgTable)("seo_settings", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  // 'global'
  metaTitle: (0, import_pg_core.text)("meta_title").notNull(),
  metaDescription: (0, import_pg_core.text)("meta_description").notNull(),
  ogImage: (0, import_pg_core.text)("og_image").notNull(),
  keywords: (0, import_pg_core.text)("keywords").notNull(),
  canonicalUrl: (0, import_pg_core.text)("canonical_url").notNull(),
  jsonLd: (0, import_pg_core.text)("json_ld")
  // Optional custom JSON-LD schema
});
var heroContent = (0, import_pg_core.pgTable)("hero_content", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  // 'global'
  badge: (0, import_pg_core.text)("badge").notNull(),
  title: (0, import_pg_core.text)("title").notNull(),
  subtitle: (0, import_pg_core.text)("subtitle").notNull(),
  description: (0, import_pg_core.text)("description").notNull(),
  ctaButton1Text: (0, import_pg_core.text)("cta_button1_text").notNull(),
  ctaButton1Link: (0, import_pg_core.text)("cta_button1_link").notNull(),
  ctaButton2Text: (0, import_pg_core.text)("cta_button2_text").notNull(),
  ctaButton2Link: (0, import_pg_core.text)("cta_button2_link").notNull(),
  announcementBanner: (0, import_pg_core.text)("announcement_banner"),
  stats: (0, import_pg_core.jsonb)("stats").notNull(),
  // JSON representing stats array [{ label, value }]
  mediaUrl: (0, import_pg_core.text)("media_url"),
  terminalCode: (0, import_pg_core.text)("terminal_code").notNull()
});
var founderContent = (0, import_pg_core.pgTable)("founder_content", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  // 'global'
  name: (0, import_pg_core.text)("name").notNull(),
  role: (0, import_pg_core.text)("role").notNull(),
  photo: (0, import_pg_core.text)("photo").notNull(),
  introVideo: (0, import_pg_core.text)("intro_video"),
  quote: (0, import_pg_core.text)("quote").notNull(),
  biography: (0, import_pg_core.text)("biography").notNull()
});
var homepageSettings = (0, import_pg_core.pgTable)("homepage_settings", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  // 'global'
  heroContentId: (0, import_pg_core.text)("hero_content_id").references(() => heroContent.id, { onDelete: "set null" }),
  founderContentId: (0, import_pg_core.text)("founder_content_id").references(() => founderContent.id, { onDelete: "set null" }),
  seoSettingsId: (0, import_pg_core.text)("seo_settings_id").references(() => seoSettings.id, { onDelete: "set null" }),
  siteSettingsId: (0, import_pg_core.text)("site_settings_id").references(() => siteSettings.id, { onDelete: "set null" })
});
var aboutCards = (0, import_pg_core.pgTable)("about_cards", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  heading: (0, import_pg_core.text)("heading").notNull(),
  description: (0, import_pg_core.text)("description").notNull(),
  icon: (0, import_pg_core.text)("icon").notNull(),
  // lucide icon name
  displayOrder: (0, import_pg_core.integer)("display_order").default(0).notNull(),
  image: (0, import_pg_core.text)("image")
});
var offerings = (0, import_pg_core.pgTable)("offerings", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  title: (0, import_pg_core.text)("title").notNull(),
  description: (0, import_pg_core.text)("description").notNull(),
  icon: (0, import_pg_core.text)("icon").notNull(),
  // lucide icon name
  displayOrder: (0, import_pg_core.integer)("display_order").default(0).notNull(),
  status: (0, import_pg_core.text)("status").$type().default("active").notNull()
});
var gallery = (0, import_pg_core.pgTable)("gallery", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  title: (0, import_pg_core.text)("title").notNull(),
  mediaUrl: (0, import_pg_core.text)("media_url").notNull(),
  mediaType: (0, import_pg_core.text)("media_type").$type().default("image").notNull(),
  category: (0, import_pg_core.text)("category").notNull(),
  statLabel: (0, import_pg_core.text)("stat_label").notNull(),
  statValue: (0, import_pg_core.text)("stat_value").notNull(),
  highlightText: (0, import_pg_core.text)("highlight_text").notNull(),
  featured: (0, import_pg_core.boolean)("featured").default(false).notNull(),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});
var sponsors = (0, import_pg_core.pgTable)("sponsors", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  name: (0, import_pg_core.text)("name").notNull(),
  logo: (0, import_pg_core.text)("logo").notNull(),
  website: (0, import_pg_core.text)("website").notNull(),
  tier: (0, import_pg_core.text)("tier").$type().default("partner").notNull(),
  displayOrder: (0, import_pg_core.integer)("display_order").default(0).notNull(),
  featured: (0, import_pg_core.boolean)("featured").default(false).notNull(),
  statusText: (0, import_pg_core.text)("status_text").notNull(),
  contribution: (0, import_pg_core.text)("contribution").notNull(),
  domain: (0, import_pg_core.text)("domain").notNull()
});
var testimonials = (0, import_pg_core.pgTable)("testimonials", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  name: (0, import_pg_core.text)("name").notNull(),
  role: (0, import_pg_core.text)("role").notNull(),
  organization: (0, import_pg_core.text)("organization").notNull(),
  rating: (0, import_pg_core.integer)("rating").default(5).notNull(),
  quote: (0, import_pg_core.text)("quote").notNull(),
  avatar: (0, import_pg_core.text)("avatar").notNull(),
  approved: (0, import_pg_core.boolean)("approved").default(true).notNull(),
  displayOrder: (0, import_pg_core.integer)("display_order").default(0).notNull(),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});
var announcements = (0, import_pg_core.pgTable)("announcements", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  title: (0, import_pg_core.text)("title").notNull(),
  message: (0, import_pg_core.text)("message").notNull(),
  enabled: (0, import_pg_core.boolean)("enabled").default(true).notNull(),
  type: (0, import_pg_core.text)("type").$type().default("info").notNull(),
  scheduledStart: (0, import_pg_core.timestamp)("scheduled_start"),
  scheduledEnd: (0, import_pg_core.timestamp)("scheduled_end"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});
var mediaLibrary = (0, import_pg_core.pgTable)("media_library", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  fileName: (0, import_pg_core.text)("file_name").notNull(),
  fileUrl: (0, import_pg_core.text)("file_url").notNull(),
  fileType: (0, import_pg_core.text)("file_type").notNull(),
  fileSize: (0, import_pg_core.integer)("file_size").notNull(),
  thumbnailUrl: (0, import_pg_core.text)("thumbnail_url"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});
var analyticsSnapshots = (0, import_pg_core.pgTable)("analytics_snapshots", {
  id: (0, import_pg_core.text)("id").primaryKey().notNull(),
  date: (0, import_pg_core.text)("date").notNull(),
  // e.g. "2026-07-09"
  visitorsCount: (0, import_pg_core.integer)("visitors_count").default(0).notNull(),
  registrationsCount: (0, import_pg_core.integer)("registrations_count").default(0).notNull(),
  activeMembersCount: (0, import_pg_core.integer)("active_members_count").default(0).notNull(),
  eventsCount: (0, import_pg_core.integer)("events_count").default(0).notNull(),
  certificatesCount: (0, import_pg_core.integer)("certificates_count").default(0).notNull(),
  sponsorsCount: (0, import_pg_core.integer)("sponsors_count").default(0).notNull(),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow().notNull()
});

// src/db/index.ts
var { Pool } = import_pg.default;
function isDbConfigured() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return false;
  if (url.includes("user:password@endpoint.neon.tech")) return false;
  return true;
}
var createPool = () => {
  const isServerless = Boolean(process.env.VERCEL);
  const url = process.env.DATABASE_URL?.trim();
  const isLocal = url ? /@(localhost|127\.0\.0\.1)(:|\/|$)/.test(url) : true;
  return new Pool({
    connectionString: url || void 0,
    max: isServerless ? 5 : 10,
    idleTimeoutMillis: isServerless ? 15e3 : 3e4,
    connectionTimeoutMillis: 8e3,
    allowExitOnIdle: isServerless,
    ssl: isLocal ? false : { rejectUnauthorized: false }
  });
};
var pool = createPool();
pool.on("error", (err) => {
  console.error("Unexpected error on idle SQL pool client:", err);
});
var db = (0, import_node_postgres.drizzle)(pool, { schema: schema_exports });

// src/db/rag.ts
var import_drizzle_orm2 = require("drizzle-orm");
var DEFAULT_KNOWLEDGE_BASE = [
  {
    id: "kb-about-1",
    title: "About Tech Yuva Community",
    category: "about",
    content: "Tech Yuva is an elite, high-quality technology community and accelerator led entirely by young developers and students.\nTagline: 'Where Youth Meet To Build Future Tech'.\nActive Builders: 500+ active youth software engineers, researchers, and product designers.\nEcosystem Accomplishments: 20+ premium tech sprints, hackathons, and physical bootcamps executed.\nTotal Impact: 1000+ student developers equipped with actual production deployment credentials.\nCore Niches: Hackathons, interactive software-craft workshops, competitive algorithms, artificial intelligence agent systems, Web3 infrastructure, and startup incubators."
  },
  {
    id: "kb-vision-1",
    title: "Founder Vision & Leadership Council",
    category: "vision",
    content: "Tech Yuva is led by a visionary council of students and young innovators.\nFounder & Visionary Council Lead: Lakshay Soni guides the community vision, cohort curation, and mission direction.\nTechnical Head & Site Architect: Daksh Chaudhary coordinates the overall technology infrastructure, aesthetic design language, and platform engineering, bringing Silicon Valley product quality to youth tech hubs.\nThe Founder Vision is to bypass low-effort academic coding tasks and expose student builders to actual startup-grade product design, vector databases, and scalable serverless patterns (using the Vercel/Linear quality model)."
  },
  {
    id: "kb-events-how",
    title: "How Tech Yuva events work",
    category: "events",
    content: "Tech Yuva runs hackathons, hands-on workshops, industry visits, tech talks and pitch nights.\nUpcoming events, dates, venues and registration buttons are listed on the Events page of the website and are always the source of truth.\nNew events are announced first in the WhatsApp community. Registration is done from the event page with name, email and GitHub profile. Participants who complete an event can receive a certificate that anyone can verify with the certificate code on the website."
  },
  {
    id: "kb-past-codesprints",
    title: "Past Legendary event: CodeSprints 2025",
    category: "events",
    content: "CodeSprints 2025 was Tech Yuva's premier regional algorithmic competition.\nOver 200 developers solved high-complexity Data Structures and Algorithms obstacles in a competitive arena.\nSponsored by leading computational startups, it successfully transitioned 5 high-performing participants into active backend engineering roles."
  },
  {
    id: "kb-past-devcon",
    title: "Past landmark event: DevCon 2025",
    category: "events",
    content: "DevCon 2025 was Tech Yuva's cornerstone developer summit, bringing together 400+ attendees.\nKeynote sessions covered highly scalable serverless architectures, custom vector caches, and UI interactive physics. It established Tech Yuva as the fastest-growing youth tech cell in the territory."
  },
  {
    id: "kb-past-web3zero",
    title: "Past sprint: Web3 Zero Blockchain Bootcamp",
    category: "events",
    content: "Web3 Zero was an intensive blockchain developer bootcamp.\nBuilders deployed testnet decentralized applications, audited smart contracts, and constructed frontend integrations. It trained over 80 developers who successfully built decentralized governance mechanisms."
  },
  {
    id: "kb-sponsors-list",
    title: "Ecosystem Corporate Sponsors",
    category: "sponsors",
    content: "Tech Yuva's modern workspace and premium events are thoroughly backed by world-class technology sponsors.\nLead Corporate Sponsors: Vercel, Linear, Supabase, Cloudflare, GitHub, and DigitalOcean.\nSponsor Commitment: These sponsors provide student builders with full-year SaaS credits, hardware gear, physical servers, API keys, and incubator rooms. This ensures all workshops, sprints, and amenities are 100% free and fully inclusive."
  },
  {
    id: "kb-registration-proc",
    title: "Direct Registration Pass & Certificate Verification System",
    category: "registration",
    content: "How the Tech Yuva Event Passport and Certificate verification work:\n1. Direct registrations are completed dynamically via the Upcoming Events panel in our dashboard (requires Name, Email, GitHub, and Technology Focus).\n2. Registrants receive an active Ticket ID to access sprints physically.\n3. Community Admins check attendance checkboxes using DB-backed panels.\n4. Marking attended automatically triggers our server-side canvas to compile a cryptographically signed Certificate of Completion.\n5. Earned certificates are allocated to user IDs and verifiable from the certificates panel or globally via the URL signature structure: `/api/certificates/verify/:code`."
  }
];
async function generateEmbedding(text2, aiClient2) {
  if (!aiClient2) return null;
  try {
    const res = await aiClient2.models.embedContent({
      model: "gemini-embedding-2-preview",
      contents: text2
    });
    return res.embedding?.values || null;
  } catch (err) {
    console.error(`[RAG] Error generating embedding with Gemini:`, err);
    return null;
  }
}
async function searchKnowledgeBase(query, aiClient2) {
  try {
    const queryEmbedding = await generateEmbedding(query, aiClient2);
    if (queryEmbedding && queryEmbedding.length === 768) {
      const serializedVector = JSON.stringify(queryEmbedding);
      const querySql = import_drizzle_orm2.sql`
        SELECT title, category, content,
               (1 - (embedding <=> ${serializedVector}::vector)) AS similarity
        FROM kb_chunks
        WHERE embedding IS NOT NULL
        ORDER BY embedding <=> ${serializedVector}::vector
        LIMIT 3
      `;
      const results = await db.execute(querySql);
      const searchHits = results.rows.map((row) => ({
        title: String(row.title),
        category: String(row.category),
        content: String(row.content),
        similarity: parseFloat(row.similarity ?? "0")
      }));
      if (searchHits.length > 0 && searchHits[0].similarity > 0.45) {
        console.log(`[RAG] Vector search found matches. Best score: ${searchHits[0].similarity}`);
        return searchHits;
      }
    }
    console.log(`[RAG] Falling back to high-fidelity keyword filtering.`);
    const allChunks = await db.execute(import_drizzle_orm2.sql`SELECT title, category, content FROM kb_chunks`);
    const keywords = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    if (keywords.length === 0) {
      return allChunks.rows.slice(0, 3).map((row) => ({
        title: String(row.title),
        category: String(row.category),
        content: String(row.content),
        similarity: 0.5
      }));
    }
    const matches = allChunks.rows.map((row) => {
      let score = 0;
      const titleLower = String(row.title).toLowerCase();
      const contentLower = String(row.content).toLowerCase();
      for (const word of keywords) {
        if (titleLower.includes(word)) score += 3;
        if (contentLower.includes(word)) score += 1;
      }
      return {
        title: String(row.title),
        category: String(row.category),
        content: String(row.content),
        similarity: score > 0 ? 0.4 + score * 0.05 : 0
      };
    }).filter((item) => item.similarity > 0).sort((a, b) => b.similarity - a.similarity).slice(0, 3);
    return matches;
  } catch (err) {
    console.error(`[RAG] Search failure:`, err);
    return [];
  }
}

// src/server/app.ts
import_dotenv.default.config();
var aiClient = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new import_genai.GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: { "User-Agent": "tech-yuva-platform" }
        }
      });
    }
  }
  return aiClient;
}
var cmsCache = { homepage: null };
var eventsCache = {
  list: null,
  byId: /* @__PURE__ */ new Map()
};
var CMS_TTL_MS = 6e4;
var EVENTS_TTL_MS = 3e4;
function invalidateCmsCache() {
  cmsCache.homepage = null;
}
function invalidateEventsCache(id) {
  eventsCache.list = null;
  if (id) eventsCache.byId.delete(id);
  else eventsCache.byId.clear();
}
function getAdminEmails() {
  return (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}
function categoryCode(category) {
  switch (category) {
    case "hackathon":
      return "HACK";
    case "workshop":
      return "WKSH";
    case "bootcamp":
      return "BTCP";
    case "startup":
      return "STRT";
    default:
      return "TALK";
  }
}
function searchLocalKnowledgeBase(query) {
  const keywords = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  if (keywords.length === 0) {
    return DEFAULT_KNOWLEDGE_BASE.slice(0, 3).map((c) => ({
      title: c.title,
      category: c.category,
      content: c.content,
      similarity: 0.5
    }));
  }
  return DEFAULT_KNOWLEDGE_BASE.map((c) => {
    let score = 0;
    const t = c.title.toLowerCase();
    const body = c.content.toLowerCase();
    for (const word of keywords) {
      if (t.includes(word)) score += 3;
      if (body.includes(word)) score += 1;
    }
    return { title: c.title, category: c.category, content: c.content, similarity: score > 0 ? 0.4 + score * 0.05 : 0 };
  }).filter((item) => item.similarity > 0).sort((a, b) => b.similarity - a.similarity).slice(0, 3);
}
var BASE_INSTRUCTION = `You are "YuvaAI", the assistant for Tech Yuva, a student-led technology community in Delhi-NCR, India.
Tone: friendly, clear and practical. Keep answers short. Use simple words and short lists when they help. Light markdown is fine.

TECH YUVA INFORMATION:
- Tagline: "Where Youth Meet to Build Future Tech"
- What we run: hackathons, hands-on workshops, industry visits, tech talks and pitch nights.
- Founder: Lakshay Soni. For other team members, use only names found in the knowledge base below. Never invent names.
- Core statistics: 500+ active members, 20+ events hosted, 1000+ builders reached.
- Frequently asked questions:
  - Is it free? Yes. Joining is free and most workshops are sponsored. Any fee is stated on the event page.
  - Can beginners join? Yes. Tech Yuva is for anyone who wants to learn and build.
  - How do I join? Use the WhatsApp community link and the application form in the "Join" section of the website.
  - How do I register for an event? Open the event page on the website and use its registration button.

Rules: Only state event dates, venues and links that appear in the schedule or knowledge base. If nothing is scheduled, say the next event is being planned and point people to the WhatsApp community. If you do not know, say so.`;
async function buildSystemInstruction() {
  let schedule = "\n\nCURRENT EVENT SCHEDULE: no upcoming events are scheduled right now.";
  if (isDbConfigured()) {
    try {
      const rows = eventsCache.list && eventsCache.list.expiresAt > Date.now() ? eventsCache.list.value : await db.select().from(events);
      const now = Date.now();
      const upcoming = rows.filter((e) => !["draft", "cancelled", "past", "completed"].includes(e.status)).filter((e) => {
        const t = Date.parse(e.date);
        return isNaN(t) || t + 24 * 3600 * 1e3 > now;
      }).slice(0, 8);
      if (upcoming.length) {
        schedule = "\n\nCURRENT EVENT SCHEDULE (from the database):\n" + upcoming.map((e) => {
          let slug = "";
          try {
            const m = typeof e.metadata === "string" ? JSON.parse(e.metadata) : e.metadata;
            slug = m?.slug || "";
          } catch {
          }
          const where = e.externalLink || (slug ? `https://www.techyuva.org/events/${slug}` : "https://www.techyuva.org/events");
          return `- ${e.title} (${e.category}): ${e.rawDate || e.date}, ${e.time}, ${e.venue}. Register: ${where}`;
        }).join("\n");
      }
    } catch (err) {
      console.error("Could not load events for the assistant:", err);
    }
  }
  return BASE_INSTRUCTION + schedule;
}
function createApp() {
  const app2 = (0, import_express.default)();
  app2.disable("x-powered-by");
  app2.use(import_express.default.json({ limit: "2mb" }));
  app2.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    next();
  });
  if (process.env.NODE_ENV !== "production" || process.env.API_LOG === "true") {
    app2.use((req, res, next) => {
      const start = Date.now();
      res.on("finish", () => {
        if (req.path.startsWith("/api/")) {
          console.log(`[API] ${req.method} ${req.path} ${res.statusCode} ${Date.now() - start}ms`);
        }
      });
      next();
    });
  }
  app2.get("/api/health", (_req, res) => {
    const adminCode = process.env.ADMIN_LOGIN_CODE;
    res.setHeader("Cache-Control", "no-store");
    res.json({
      status: "ok",
      runtime: process.env.VERCEL ? "vercel-serverless" : "node",
      dbConfigured: isDbConfigured(),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"),
      adminConfigured: Boolean(getAdminEmails().length > 0 && adminCode && adminCode.length >= 8),
      uptimeSec: Math.round(process.uptime())
    });
  });
  const requireDb = (_req, res, next) => {
    if (!isDbConfigured()) {
      return res.status(503).json({
        error: "Database is not configured on this server.",
        hint: "Set DATABASE_URL in environment variables to enable live data."
      });
    }
    next();
  };
  const requireAuth = async (req, res, next) => {
    if (!isDbConfigured()) {
      return res.status(503).json({ error: "Database is not configured on this server." });
    }
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "UNAUTHENTICATED" });
      }
      const token = authHeader.split(" ")[1];
      if (!token) return res.status(401).json({ error: "UNAUTHENTICATED" });
      const tokenHash = import_crypto.default.createHash("sha256").update(token).digest("hex");
      const activeSessions = await db.select().from(sessions).where((0, import_drizzle_orm3.eq)(sessions.token, tokenHash)).limit(1);
      if (activeSessions.length === 0 || new Date(activeSessions[0].expiresAt) < /* @__PURE__ */ new Date()) {
        return res.status(401).json({ error: "UNAUTHENTICATED" });
      }
      const userResult = await db.select().from(users).where((0, import_drizzle_orm3.eq)(users.id, activeSessions[0].userId)).limit(1);
      if (userResult.length === 0) {
        return res.status(401).json({ error: "UNAUTHENTICATED" });
      }
      req.user = userResult[0];
      next();
    } catch (error) {
      console.error("Auth middleware failure:", error);
      return res.status(503).json({ error: "Authentication service temporarily unavailable." });
    }
  };
  const requireAdmin = (req, res, next) => {
    requireAuth(req, res, async () => {
      try {
        const isExplicitAdmin = getAdminEmails().includes(req.user.email.toLowerCase());
        if (isExplicitAdmin && req.user.role !== "admin") {
          await db.update(users).set({ role: "admin" }).where((0, import_drizzle_orm3.eq)(users.id, req.user.id));
          req.user.role = "admin";
        }
        if (req.user.role !== "admin") {
          return res.status(403).json({ error: "FORBIDDEN" });
        }
        next();
      } catch (error) {
        console.error("Admin check failure:", error);
        return res.status(500).json({ error: "Authorization check failed." });
      }
    });
  };
  app2.post("/api/auth/login", requireDb, async (req, res) => {
    try {
      const { email } = req.body;
      if (!email || typeof email !== "string") {
        return res.status(400).json({ error: "Email is required." });
      }
      const normalized = email.trim().toLowerCase();
      const existingUsers = await db.select().from(users).where((0, import_drizzle_orm3.eq)(users.email, normalized)).limit(1);
      let user = existingUsers[0];
      if (!user) {
        const emailParts = normalized.split("@");
        const guessName = emailParts[0].charAt(0).toUpperCase() + emailParts[0].slice(1);
        const [newUser] = await db.insert(users).values({
          id: `u-${Date.now()}-${(0, import_nanoid.nanoid)(4)}`,
          name: guessName,
          email: normalized,
          role: "visitor",
          github: emailParts[0]
        }).returning();
        user = newUser;
      }
      return res.json({ success: true, user });
    } catch (error) {
      console.error("Auth login failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.post("/api/auth/verify", requireDb, async (req, res) => {
    try {
      const { email, otp } = req.body;
      if (!email || !otp) {
        return res.status(400).json({ error: "Email and OTP are required." });
      }
      const normalized = String(email).trim().toLowerCase();
      const existingUsers = await db.select().from(users).where((0, import_drizzle_orm3.eq)(users.email, normalized)).limit(1);
      const user = existingUsers[0];
      if (!user) {
        return res.status(404).json({ error: "User not found." });
      }
      const isAdminAccount = user.role === "admin" || getAdminEmails().includes(user.email.toLowerCase());
      if (isAdminAccount) {
        const adminCode = process.env.ADMIN_LOGIN_CODE;
        if (!adminCode || adminCode.length < 8) {
          return res.status(503).json({ error: "Admin sign-in is not configured on this server." });
        }
        const a = Buffer.from(String(otp)), b = Buffer.from(adminCode);
        if (a.length !== b.length || !import_crypto.default.timingSafeEqual(a, b)) {
          return res.status(401).json({ error: "Invalid sign-in code." });
        }
      } else if (otp !== "123456") {
        return res.status(401).json({ error: "Invalid OTP code." });
      }
      const token = (0, import_nanoid.nanoid)(64);
      await db.insert(sessions).values({
        id: `sess-${Date.now()}-${(0, import_nanoid.nanoid)(6)}`,
        userId: user.id,
        token: import_crypto.default.createHash("sha256").update(token).digest("hex"),
        type: "session",
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1e3)
      });
      return res.json({ user, token });
    } catch (error) {
      console.error("Auth verify failure:", error);
      return res.status(500).json({ error: "Server error during verification." });
    }
  });
  app2.post("/api/auth/register", requireDb, async (req, res) => {
    try {
      const { name, email, role, github } = req.body;
      if (!name || !email || !github) {
        return res.status(400).json({ error: "Name, email, and github details are required." });
      }
      const normalized = String(email).trim().toLowerCase();
      const existingUsers = await db.select().from(users).where((0, import_drizzle_orm3.eq)(users.email, normalized)).limit(1);
      if (existingUsers.length > 0) {
        return res.status(400).json({ error: "User already exists with this email address." });
      }
      const [user] = await db.insert(users).values({
        id: `u-${Date.now()}-${(0, import_nanoid.nanoid)(4)}`,
        name: String(name).trim(),
        email: normalized,
        role: role === "member" ? "member" : "visitor",
        github: String(github).trim()
      }).returning();
      return res.status(201).json({ success: true, user });
    } catch (error) {
      console.error("Auth register failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.get("/api/users", requireAdmin, async (_req, res) => {
    try {
      const allUsers = await db.select().from(users);
      return res.json(allUsers);
    } catch (error) {
      console.error("Fetch users failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.get("/api/events", requireDb, async (_req, res) => {
    try {
      res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
      const now = Date.now();
      if (eventsCache.list && eventsCache.list.expiresAt > now) {
        return res.json(eventsCache.list.value);
      }
      const allEvents = await db.select().from(events);
      eventsCache.list = { value: allEvents, expiresAt: now + EVENTS_TTL_MS };
      return res.json(allEvents);
    } catch (error) {
      console.error("Fetch events failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.get("/api/events/:id", requireDb, async (req, res) => {
    try {
      const { id } = req.params;
      res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
      const now = Date.now();
      const hit = eventsCache.byId.get(id);
      if (hit && hit.expiresAt > now) {
        return res.json(hit.value);
      }
      const getEvent = await db.select().from(events).where((0, import_drizzle_orm3.eq)(events.id, id)).limit(1);
      if (getEvent.length === 0) {
        return res.status(404).json({ error: "Event not found." });
      }
      eventsCache.byId.set(id, { value: getEvent[0], expiresAt: now + EVENTS_TTL_MS });
      return res.json(getEvent[0]);
    } catch (error) {
      console.error("Fetch single event failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.post("/api/events", requireAdmin, async (req, res) => {
    try {
      const { title, category, rawDate, date: date2, time, venue, description, tags, status, spotsLeft, featured, image, externalLink, metadata } = req.body;
      if (!title || !category || !rawDate || !date2 || !time || !venue || !description) {
        return res.status(400).json({ error: "Essential event fields are missing." });
      }
      const [newEvent] = await db.insert(events).values({
        id: req.body.id || `e-${Date.now()}`,
        title,
        category,
        rawDate,
        date: date2,
        time,
        venue,
        description,
        tags: tags || [],
        status: status || "upcoming",
        spotsLeft: spotsLeft !== void 0 ? Number(spotsLeft) : 50,
        featured: !!featured,
        image: image || null,
        externalLink: externalLink || null,
        metadata: metadata || null
      }).returning();
      invalidateEventsCache();
      return res.status(201).json({ success: true, event: newEvent });
    } catch (error) {
      console.error("Create event failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.put("/api/events/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const getEvent = await db.select().from(events).where((0, import_drizzle_orm3.eq)(events.id, id)).limit(1);
      if (getEvent.length === 0) {
        return res.status(404).json({ error: "Event not found." });
      }
      const oldEvent = getEvent[0];
      const updatedData = {
        title: req.body.title !== void 0 ? req.body.title : oldEvent.title,
        category: req.body.category !== void 0 ? req.body.category : oldEvent.category,
        rawDate: req.body.rawDate !== void 0 ? req.body.rawDate : oldEvent.rawDate,
        date: req.body.date !== void 0 ? req.body.date : oldEvent.date,
        time: req.body.time !== void 0 ? req.body.time : oldEvent.time,
        venue: req.body.venue !== void 0 ? req.body.venue : oldEvent.venue,
        description: req.body.description !== void 0 ? req.body.description : oldEvent.description,
        tags: req.body.tags !== void 0 ? req.body.tags : oldEvent.tags,
        status: req.body.status !== void 0 ? req.body.status : oldEvent.status,
        spotsLeft: req.body.spotsLeft !== void 0 ? Number(req.body.spotsLeft) : oldEvent.spotsLeft,
        featured: req.body.featured !== void 0 ? !!req.body.featured : oldEvent.featured,
        image: req.body.image !== void 0 ? req.body.image : oldEvent.image,
        externalLink: req.body.externalLink !== void 0 ? req.body.externalLink : oldEvent.externalLink,
        metadata: req.body.metadata !== void 0 ? req.body.metadata : oldEvent.metadata
      };
      const [updatedEvent] = await db.update(events).set(updatedData).where((0, import_drizzle_orm3.eq)(events.id, id)).returning();
      invalidateEventsCache(id);
      const transitionedToComplete = (req.body.status === "completed" || req.body.status === "past") && (oldEvent.status === "upcoming" || oldEvent.status === "draft");
      if (transitionedToComplete) {
        const relatedRegistrations = await db.select().from(registrations).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(registrations.eventId, id), (0, import_drizzle_orm3.eq)(registrations.attended, true)));
        for (const reg of relatedRegistrations) {
          const existingCerts = await db.select().from(certificates).where((0, import_drizzle_orm3.eq)(certificates.registrationId, reg.id)).limit(1);
          if (existingCerts.length === 0) {
            const certCode = `TY-${categoryCode(updatedEvent.category)}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
            await db.insert(certificates).values({
              id: `cert-${Date.now()}-${Math.floor(Math.random() * 900)}`,
              registrationId: reg.id,
              eventId: id,
              userId: reg.userId,
              recipientName: reg.name,
              eventTitle: updatedEvent.title,
              verificationCode: certCode
            }).onConflictDoNothing();
          }
        }
      }
      return res.json({ success: true, event: updatedEvent });
    } catch (error) {
      console.error("Update event failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.delete("/api/events/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(events).where((0, import_drizzle_orm3.eq)(events.id, req.params.id));
      invalidateEventsCache(req.params.id);
      return res.json({ success: true, message: "Event structure deleted successfully." });
    } catch (error) {
      console.error("Delete event failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.get("/api/registrations", requireAuth, async (req, res) => {
    try {
      let { email, userId } = req.query;
      if (req.user.role !== "admin") {
        email = req.user.email;
        userId = void 0;
      }
      let filtered;
      if (email) {
        filtered = await db.select().from(registrations).where((0, import_drizzle_orm3.eq)(registrations.email, String(email).toLowerCase().trim()));
      } else if (userId) {
        filtered = await db.select().from(registrations).where((0, import_drizzle_orm3.eq)(registrations.userId, String(userId)));
      } else {
        filtered = await db.select().from(registrations);
      }
      return res.json(filtered);
    } catch (error) {
      console.error("Fetch registrations failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.post("/api/registrations", requireDb, async (req, res) => {
    try {
      const { eventId, userId, name, email, github, teamSize, techFocus } = req.body;
      if (!eventId || !email || !name || !github) {
        return res.status(400).json({ error: "Missing essential registration metadata params." });
      }
      const normalizedEmail = String(email).trim().toLowerCase();
      const duplicates = await db.select().from(registrations).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(registrations.eventId, eventId), (0, import_drizzle_orm3.eq)(registrations.email, normalizedEmail))).limit(1);
      if (duplicates.length > 0) {
        return res.status(400).json({ error: "You are already registered for this innovation sprint!" });
      }
      const updatedEvents = await db.update(events).set({ spotsLeft: import_drizzle_orm3.sql`${events.spotsLeft} - 1` }).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(events.id, eventId), import_drizzle_orm3.sql`${events.spotsLeft} > 0`)).returning();
      if (updatedEvents.length === 0) {
        const getEvent = await db.select().from(events).where((0, import_drizzle_orm3.eq)(events.id, eventId)).limit(1);
        if (getEvent.length === 0) return res.status(404).json({ error: "Target event does not exist." });
        return res.status(400).json({ error: "This event has reached maximum capacity limits." });
      }
      invalidateEventsCache(eventId);
      let resolvedUserId = userId;
      if (!resolvedUserId) {
        const lookupUsers = await db.select().from(users).where((0, import_drizzle_orm3.eq)(users.email, normalizedEmail)).limit(1);
        if (lookupUsers.length > 0) {
          resolvedUserId = lookupUsers[0].id;
        } else {
          const [newUser] = await db.insert(users).values({
            id: `u-${(0, import_nanoid.nanoid)(15)}`,
            name: String(name).trim(),
            email: normalizedEmail,
            role: "visitor",
            github: String(github).trim()
          }).returning();
          resolvedUserId = newUser.id;
        }
      }
      const [newRegistration] = await db.insert(registrations).values({
        id: `r-${(0, import_nanoid.nanoid)(15)}`,
        eventId,
        userId: resolvedUserId,
        name: String(name).trim(),
        email: normalizedEmail,
        github: String(github).trim(),
        teamSize: Number(teamSize) || 1,
        techFocus: techFocus || "General Fullstack",
        attended: false
      }).returning();
      return res.status(201).json({ success: true, registration: newRegistration });
    } catch (error) {
      console.error("Register developer failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.post("/api/registrations/:id/attend", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { attended } = req.body;
      const [registration] = await db.update(registrations).set({ attended: !!attended }).where((0, import_drizzle_orm3.eq)(registrations.id, id)).returning();
      if (!registration) {
        return res.status(404).json({ error: "Registration not found." });
      }
      const matchingEvents = await db.select().from(events).where((0, import_drizzle_orm3.eq)(events.id, registration.eventId)).limit(1);
      const event = matchingEvents[0];
      if (event && (event.status === "completed" || event.status === "past") && attended) {
        const existingCerts = await db.select().from(certificates).where((0, import_drizzle_orm3.eq)(certificates.registrationId, id)).limit(1);
        if (existingCerts.length === 0) {
          const certCode = `TY-${categoryCode(event.category)}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
          await db.insert(certificates).values({
            id: `cert-${Date.now()}`,
            registrationId: id,
            eventId: event.id,
            userId: registration.userId,
            recipientName: registration.name,
            eventTitle: event.title,
            verificationCode: certCode
          }).onConflictDoNothing();
        }
      } else if (!attended) {
        await db.delete(certificates).where((0, import_drizzle_orm3.eq)(certificates.registrationId, id));
      }
      return res.json({ success: true, registration });
    } catch (error) {
      console.error("Set attendance failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.get("/api/certificates", requireAuth, async (req, res) => {
    try {
      let { userId } = req.query;
      if (req.user.role !== "admin") userId = req.user.id;
      const results = userId ? await db.select().from(certificates).where((0, import_drizzle_orm3.eq)(certificates.userId, String(userId))) : await db.select().from(certificates);
      return res.json(results);
    } catch (error) {
      console.error("Fetch certificates failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.get("/api/certificates/verify/:code", requireDb, async (req, res) => {
    try {
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
      const lookupCerts = await db.select().from(certificates).where((0, import_drizzle_orm3.eq)(certificates.verificationCode, req.params.code.toUpperCase().trim())).limit(1);
      const cert = lookupCerts[0];
      if (!cert) {
        return res.status(404).json({ verified: false, error: "Invalid certificate verification signature." });
      }
      return res.json({ verified: true, certificate: cert });
    } catch (error) {
      console.error("Verify certificate failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });
  app2.post("/api/chat", async (req, res) => {
    try {
      const { message } = req.body;
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required." });
      }
      const trimmed = message.slice(0, 1e3).trim();
      if (!trimmed) {
        return res.status(400).json({ error: "Message is required." });
      }
      const ai = getGeminiClient();
      const matchedChunks = isDbConfigured() ? await searchKnowledgeBase(trimmed, ai) : searchLocalKnowledgeBase(trimmed);
      const groundingGroundedData = matchedChunks.length > 0 ? "\n\nFACTUAL KNOWLEDGE BASE MATCHES:\n" + matchedChunks.map((chunk, idx) => `[Document ${idx + 1}: ${chunk.title}] (Category: ${chunk.category})
${chunk.content}`).join("\n\n") + "\n\nInstructions: Synthesize a highly customized and intelligent answer using the factual records above. Do not hallucinate. Use only facts from the records above. For upcoming events trust only the CURRENT EVENT SCHEDULE, because event dates inside the knowledge base can be out of date. If a detail is not in the records, say you do not know." : "";
      if (!ai) {
        if (matchedChunks.length > 0) {
          const best = matchedChunks[0];
          const matchesList = matchedChunks.map((c) => `- **${c.title}** (${c.category})`).join("\n");
          return res.json({ text: `${best.content}

---
Related topics:
${matchesList}`, isMock: true });
        }
        return res.json({
          text: "Hi, I am **YuvaAI**. I can answer questions about Tech Yuva: how to join, upcoming events, certificates and partnerships. What would you like to know?",
          isMock: true
        });
      }
      const promptText = `
System Instruction:
${await buildSystemInstruction()}${groundingGroundedData}

User message: ${trimmed}
`;
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: { temperature: 0.7 }
      });
      return res.json({
        text: response.text || "I was unable to synthesize a proper response. Let's try again!",
        isMock: false,
        groundedHits: matchedChunks.length
      });
    } catch (err) {
      console.error("Error in Gemini API call:", err);
      return res.status(500).json({
        error: "Internal Server Error in Tech Yuva AI engine.",
        details: err?.message || String(err)
      });
    }
  });
  app2.get("/api/cms/homepage", requireDb, async (_req, res) => {
    try {
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
      const now = Date.now();
      if (cmsCache.homepage && cmsCache.homepage.expiresAt > now) {
        return res.json(cmsCache.homepage.value);
      }
      const [
        siteRows,
        seoRows,
        heroRows,
        founderRows,
        about,
        offers,
        gal,
        sps,
        tes,
        anns
      ] = await Promise.all([
        db.select().from(siteSettings).where((0, import_drizzle_orm3.eq)(siteSettings.id, "global")).limit(1),
        db.select().from(seoSettings).where((0, import_drizzle_orm3.eq)(seoSettings.id, "global")).limit(1),
        db.select().from(heroContent).where((0, import_drizzle_orm3.eq)(heroContent.id, "global")).limit(1),
        db.select().from(founderContent).where((0, import_drizzle_orm3.eq)(founderContent.id, "global")).limit(1),
        db.select().from(aboutCards).orderBy(aboutCards.displayOrder),
        db.select().from(offerings).orderBy(offerings.displayOrder),
        db.select().from(gallery).orderBy(gallery.createdAt),
        db.select().from(sponsors).orderBy(sponsors.displayOrder),
        db.select().from(testimonials).orderBy(testimonials.displayOrder),
        db.select().from(announcements).orderBy(announcements.createdAt)
      ]);
      const payload = {
        siteSettings: siteRows[0] || null,
        seoSettings: seoRows[0] || null,
        heroContent: heroRows[0] || null,
        founderContent: founderRows[0] || null,
        aboutCards: about,
        offerings: offers,
        gallery: gal,
        sponsors: sps,
        testimonials: tes,
        announcements: anns
      };
      cmsCache.homepage = { value: payload, expiresAt: now + CMS_TTL_MS };
      return res.json(payload);
    } catch (err) {
      console.error("Fetch homepage settings failed:", err);
      return res.status(500).json({ error: "Failed to read homepage dynamic components." });
    }
  });
  app2.patch("/api/cms/hero", requireAdmin, async (req, res) => {
    try {
      const [existing] = await db.select().from(heroContent).where((0, import_drizzle_orm3.eq)(heroContent.id, "global")).limit(1);
      const updated = {
        badge: req.body.badge !== void 0 ? req.body.badge : existing?.badge || "",
        title: req.body.title !== void 0 ? req.body.title : existing?.title || "",
        subtitle: req.body.subtitle !== void 0 ? req.body.subtitle : existing?.subtitle || "",
        description: req.body.description !== void 0 ? req.body.description : existing?.description || "",
        ctaButton1Text: req.body.ctaButton1Text !== void 0 ? req.body.ctaButton1Text : existing?.ctaButton1Text || "",
        ctaButton1Link: req.body.ctaButton1Link !== void 0 ? req.body.ctaButton1Link : existing?.ctaButton1Link || "",
        ctaButton2Text: req.body.ctaButton2Text !== void 0 ? req.body.ctaButton2Text : existing?.ctaButton2Text || "",
        ctaButton2Link: req.body.ctaButton2Link !== void 0 ? req.body.ctaButton2Link : existing?.ctaButton2Link || "",
        announcementBanner: req.body.announcementBanner !== void 0 ? req.body.announcementBanner : existing?.announcementBanner || null,
        stats: req.body.stats !== void 0 ? typeof req.body.stats === "string" ? req.body.stats : JSON.stringify(req.body.stats) : existing?.stats || "[]",
        mediaUrl: req.body.mediaUrl !== void 0 ? req.body.mediaUrl : existing?.mediaUrl || null,
        terminalCode: req.body.terminalCode !== void 0 ? req.body.terminalCode : existing?.terminalCode || ""
      };
      const [resRow] = await db.insert(heroContent).values({ id: "global", ...updated }).onConflictDoUpdate({ target: heroContent.id, set: updated }).returning();
      invalidateCmsCache();
      return res.json({ success: true, heroContent: resRow });
    } catch (err) {
      console.error("Update hero failure:", err);
      return res.status(500).json({ error: "Failed to compile hero updates." });
    }
  });
  app2.patch("/api/cms/founder", requireAdmin, async (req, res) => {
    try {
      const [existing] = await db.select().from(founderContent).where((0, import_drizzle_orm3.eq)(founderContent.id, "global")).limit(1);
      const updated = {
        name: req.body.name !== void 0 ? req.body.name : existing?.name || "",
        role: req.body.role !== void 0 ? req.body.role : existing?.role || "",
        photo: req.body.photo !== void 0 ? req.body.photo : existing?.photo || "",
        introVideo: req.body.introVideo !== void 0 ? req.body.introVideo : existing?.introVideo || null,
        quote: req.body.quote !== void 0 ? req.body.quote : existing?.quote || "",
        biography: req.body.biography !== void 0 ? req.body.biography : existing?.biography || ""
      };
      const [resRow] = await db.insert(founderContent).values({ id: "global", ...updated }).onConflictDoUpdate({ target: founderContent.id, set: updated }).returning();
      invalidateCmsCache();
      return res.json({ success: true, founderContent: resRow });
    } catch (err) {
      console.error("Update founder failure:", err);
      return res.status(500).json({ error: "Failed to compile founder vision updates." });
    }
  });
  app2.patch("/api/cms/seo", requireAdmin, async (req, res) => {
    try {
      const [existing] = await db.select().from(seoSettings).where((0, import_drizzle_orm3.eq)(seoSettings.id, "global")).limit(1);
      const updated = {
        metaTitle: req.body.metaTitle !== void 0 ? req.body.metaTitle : existing?.metaTitle || "",
        metaDescription: req.body.metaDescription !== void 0 ? req.body.metaDescription : existing?.metaDescription || "",
        ogImage: req.body.ogImage !== void 0 ? req.body.ogImage : existing?.ogImage || "",
        keywords: req.body.keywords !== void 0 ? req.body.keywords : existing?.keywords || "",
        canonicalUrl: req.body.canonicalUrl !== void 0 ? req.body.canonicalUrl : existing?.canonicalUrl || "",
        jsonLd: req.body.jsonLd !== void 0 ? req.body.jsonLd : existing?.jsonLd || "{}"
      };
      const [resRow] = await db.insert(seoSettings).values({ id: "global", ...updated }).onConflictDoUpdate({ target: seoSettings.id, set: updated }).returning();
      invalidateCmsCache();
      return res.json({ success: true, seoSettings: resRow });
    } catch (err) {
      console.error("Update SEO failure:", err);
      return res.status(500).json({ error: "Failed to sync SEO controls." });
    }
  });
  app2.patch("/api/cms/site", requireAdmin, async (req, res) => {
    try {
      const [existing] = await db.select().from(siteSettings).where((0, import_drizzle_orm3.eq)(siteSettings.id, "global")).limit(1);
      const updated = {
        communityName: req.body.communityName !== void 0 ? req.body.communityName : existing?.communityName || "",
        logo: req.body.logo !== void 0 ? req.body.logo : existing?.logo || "",
        themeColors: req.body.themeColors !== void 0 ? typeof req.body.themeColors === "string" ? req.body.themeColors : JSON.stringify(req.body.themeColors) : existing?.themeColors || "{}",
        contactEmail: req.body.contactEmail !== void 0 ? req.body.contactEmail : existing?.contactEmail || "",
        contactPhone: req.body.contactPhone !== void 0 ? req.body.contactPhone : existing?.contactPhone || "",
        contactAddress: req.body.contactAddress !== void 0 ? req.body.contactAddress : existing?.contactAddress || "",
        socialLinks: req.body.socialLinks !== void 0 ? typeof req.body.socialLinks === "string" ? req.body.socialLinks : JSON.stringify(req.body.socialLinks) : existing?.socialLinks || "{}",
        footerText: req.body.footerText !== void 0 ? req.body.footerText : existing?.footerText || "",
        registrationToggle: req.body.registrationToggle !== void 0 ? !!req.body.registrationToggle : existing?.registrationToggle ?? true,
        maintenanceMode: req.body.maintenanceMode !== void 0 ? !!req.body.maintenanceMode : existing?.maintenanceMode ?? false
      };
      const [resRow] = await db.insert(siteSettings).values({ id: "global", ...updated }).onConflictDoUpdate({ target: siteSettings.id, set: updated }).returning();
      invalidateCmsCache();
      return res.json({ success: true, siteSettings: resRow });
    } catch (err) {
      console.error("Update site settings failure:", err);
      return res.status(500).json({ error: "Failed to compile site config." });
    }
  });
  app2.post("/api/cms/about", requireAdmin, async (req, res) => {
    try {
      const { heading, description, icon, displayOrder, image } = req.body;
      const [newCard] = await db.insert(aboutCards).values({ id: `a-${Date.now()}`, heading, description, icon: icon || "cpu", displayOrder: displayOrder !== void 0 ? Number(displayOrder) : 0, image: image || null }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, aboutCard: newCard });
    } catch {
      return res.status(500).json({ error: "Failed to craft about item." });
    }
  });
  app2.patch("/api/cms/about/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(aboutCards).where((0, import_drizzle_orm3.eq)(aboutCards.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Card not found." });
      const updated = {
        heading: req.body.heading !== void 0 ? req.body.heading : match.heading,
        description: req.body.description !== void 0 ? req.body.description : match.description,
        icon: req.body.icon !== void 0 ? req.body.icon : match.icon,
        displayOrder: req.body.displayOrder !== void 0 ? Number(req.body.displayOrder) : match.displayOrder,
        image: req.body.image !== void 0 ? req.body.image : match.image
      };
      const [resRow] = await db.update(aboutCards).set(updated).where((0, import_drizzle_orm3.eq)(aboutCards.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, aboutCard: resRow });
    } catch {
      return res.status(500).json({ error: "Failed to edit about item." });
    }
  });
  app2.delete("/api/cms/about/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(aboutCards).where((0, import_drizzle_orm3.eq)(aboutCards.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "About card deleted." });
    } catch {
      return res.status(500).json({ error: "Failed to wipe about card." });
    }
  });
  app2.post("/api/cms/offerings", requireAdmin, async (req, res) => {
    try {
      const { title, description, icon, displayOrder, status } = req.body;
      const [newRow] = await db.insert(offerings).values({ id: `off-${Date.now()}`, title, description, icon: icon || "code", displayOrder: displayOrder !== void 0 ? Number(displayOrder) : 0, status: status || "active" }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, offering: newRow });
    } catch {
      return res.status(500).json({ error: "Failed to construct offering." });
    }
  });
  app2.patch("/api/cms/offerings/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(offerings).where((0, import_drizzle_orm3.eq)(offerings.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Offering not found." });
      const updated = {
        title: req.body.title !== void 0 ? req.body.title : match.title,
        description: req.body.description !== void 0 ? req.body.description : match.description,
        icon: req.body.icon !== void 0 ? req.body.icon : match.icon,
        displayOrder: req.body.displayOrder !== void 0 ? Number(req.body.displayOrder) : match.displayOrder,
        status: req.body.status !== void 0 ? req.body.status : match.status
      };
      const [resRow] = await db.update(offerings).set(updated).where((0, import_drizzle_orm3.eq)(offerings.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, offering: resRow });
    } catch {
      return res.status(500).json({ error: "Failed to modify offering." });
    }
  });
  app2.delete("/api/cms/offerings/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(offerings).where((0, import_drizzle_orm3.eq)(offerings.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "Offering deleted." });
    } catch {
      return res.status(500).json({ error: "Failed to wipe offering." });
    }
  });
  app2.post("/api/cms/gallery", requireAdmin, async (req, res) => {
    try {
      const { title, mediaUrl, mediaType, category, statLabel, statValue, highlightText, featured } = req.body;
      const [newRow] = await db.insert(gallery).values({ id: `gal-${Date.now()}`, title, mediaUrl, mediaType: mediaType || "image", category, statLabel, statValue, highlightText, featured: !!featured }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, galleryItem: newRow });
    } catch {
      return res.status(500).json({ error: "Failed to host gallery element." });
    }
  });
  app2.patch("/api/cms/gallery/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(gallery).where((0, import_drizzle_orm3.eq)(gallery.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Gallery item not found." });
      const updated = {
        title: req.body.title !== void 0 ? req.body.title : match.title,
        mediaUrl: req.body.mediaUrl !== void 0 ? req.body.mediaUrl : match.mediaUrl,
        mediaType: req.body.mediaType !== void 0 ? req.body.mediaType : match.mediaType,
        category: req.body.category !== void 0 ? req.body.category : match.category,
        statLabel: req.body.statLabel !== void 0 ? req.body.statLabel : match.statLabel,
        statValue: req.body.statValue !== void 0 ? req.body.statValue : match.statValue,
        highlightText: req.body.highlightText !== void 0 ? req.body.highlightText : match.highlightText,
        featured: req.body.featured !== void 0 ? !!req.body.featured : match.featured
      };
      const [resRow] = await db.update(gallery).set(updated).where((0, import_drizzle_orm3.eq)(gallery.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, galleryItem: resRow });
    } catch {
      return res.status(500).json({ error: "Failed to edit gallery snapshot." });
    }
  });
  app2.delete("/api/cms/gallery/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(gallery).where((0, import_drizzle_orm3.eq)(gallery.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "Gallery item deleted." });
    } catch {
      return res.status(500).json({ error: "Failed to erase gallery snapshot." });
    }
  });
  app2.post("/api/cms/sponsors", requireAdmin, async (req, res) => {
    try {
      const { name, logo, website, tier, displayOrder, featured, statusText, contribution, domain } = req.body;
      const [newRow] = await db.insert(sponsors).values({ id: `sps-${Date.now()}`, name, logo, website, tier: tier || "partner", displayOrder: displayOrder !== void 0 ? Number(displayOrder) : 0, featured: !!featured, statusText: statusText || "Partner", contribution: contribution || "Ecosystem integration", domain: domain || "techyuva.org" }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, sponsor: newRow });
    } catch {
      return res.status(500).json({ error: "Failed to incorporate partner." });
    }
  });
  app2.patch("/api/cms/sponsors/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(sponsors).where((0, import_drizzle_orm3.eq)(sponsors.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Partner not found." });
      const updated = {
        name: req.body.name !== void 0 ? req.body.name : match.name,
        logo: req.body.logo !== void 0 ? req.body.logo : match.logo,
        website: req.body.website !== void 0 ? req.body.website : match.website,
        tier: req.body.tier !== void 0 ? req.body.tier : match.tier,
        displayOrder: req.body.displayOrder !== void 0 ? Number(req.body.displayOrder) : match.displayOrder,
        featured: req.body.featured !== void 0 ? !!req.body.featured : match.featured,
        statusText: req.body.statusText !== void 0 ? req.body.statusText : match.statusText,
        contribution: req.body.contribution !== void 0 ? req.body.contribution : match.contribution,
        domain: req.body.domain !== void 0 ? req.body.domain : match.domain
      };
      const [resRow] = await db.update(sponsors).set(updated).where((0, import_drizzle_orm3.eq)(sponsors.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, sponsor: resRow });
    } catch {
      return res.status(500).json({ error: "Failed to modify partner." });
    }
  });
  app2.delete("/api/cms/sponsors/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(sponsors).where((0, import_drizzle_orm3.eq)(sponsors.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "Sponsor deleted." });
    } catch {
      return res.status(500).json({ error: "Failed to revoke partner." });
    }
  });
  app2.post("/api/cms/testimonials", requireAdmin, async (req, res) => {
    try {
      const { name, role, organization, rating, quote, avatar, approved, displayOrder } = req.body;
      const [newRow] = await db.insert(testimonials).values({ id: `tes-${Date.now()}`, name, role, organization, rating: rating !== void 0 ? Number(rating) : 5, quote, avatar: avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop", approved: approved !== void 0 ? !!approved : true, displayOrder: displayOrder !== void 0 ? Number(displayOrder) : 0 }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, testimonial: newRow });
    } catch {
      return res.status(500).json({ error: "Failed to upload feedback." });
    }
  });
  app2.patch("/api/cms/testimonials/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(testimonials).where((0, import_drizzle_orm3.eq)(testimonials.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Testimonial not found." });
      const updated = {
        name: req.body.name !== void 0 ? req.body.name : match.name,
        role: req.body.role !== void 0 ? req.body.role : match.role,
        organization: req.body.organization !== void 0 ? req.body.organization : match.organization,
        rating: req.body.rating !== void 0 ? Number(req.body.rating) : match.rating,
        quote: req.body.quote !== void 0 ? req.body.quote : match.quote,
        avatar: req.body.avatar !== void 0 ? req.body.avatar : match.avatar,
        approved: req.body.approved !== void 0 ? !!req.body.approved : match.approved,
        displayOrder: req.body.displayOrder !== void 0 ? Number(req.body.displayOrder) : match.displayOrder
      };
      const [resRow] = await db.update(testimonials).set(updated).where((0, import_drizzle_orm3.eq)(testimonials.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, testimonial: resRow });
    } catch {
      return res.status(500).json({ error: "Failed to edit feedback." });
    }
  });
  app2.delete("/api/cms/testimonials/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(testimonials).where((0, import_drizzle_orm3.eq)(testimonials.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "Testimonial deleted." });
    } catch {
      return res.status(500).json({ error: "Failed to purge feedback." });
    }
  });
  app2.post("/api/cms/announcements", requireAdmin, async (req, res) => {
    try {
      const { title, message, enabled, type, scheduledStart, scheduledEnd } = req.body;
      const [newRow] = await db.insert(announcements).values({ id: `ann-${Date.now()}`, title, message, enabled: enabled !== void 0 ? !!enabled : true, type: type || "info", scheduledStart: scheduledStart ? new Date(scheduledStart) : null, scheduledEnd: scheduledEnd ? new Date(scheduledEnd) : null }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, announcement: newRow });
    } catch {
      return res.status(500).json({ error: "Failed to sound announcement." });
    }
  });
  app2.patch("/api/cms/announcements/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(announcements).where((0, import_drizzle_orm3.eq)(announcements.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Announcement not found." });
      const updated = {
        title: req.body.title !== void 0 ? req.body.title : match.title,
        message: req.body.message !== void 0 ? req.body.message : match.message,
        enabled: req.body.enabled !== void 0 ? !!req.body.enabled : match.enabled,
        type: req.body.type !== void 0 ? req.body.type : match.type,
        scheduledStart: req.body.scheduledStart !== void 0 ? req.body.scheduledStart ? new Date(req.body.scheduledStart) : null : match.scheduledStart,
        scheduledEnd: req.body.scheduledEnd !== void 0 ? req.body.scheduledEnd ? new Date(req.body.scheduledEnd) : null : match.scheduledEnd
      };
      const [resRow] = await db.update(announcements).set(updated).where((0, import_drizzle_orm3.eq)(announcements.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, announcement: resRow });
    } catch {
      return res.status(500).json({ error: "Failed to shift announcement parameters." });
    }
  });
  app2.delete("/api/cms/announcements/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(announcements).where((0, import_drizzle_orm3.eq)(announcements.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "Announcement silenced." });
    } catch {
      return res.status(500).json({ error: "Failed to erase announcement." });
    }
  });
  app2.get("/api/cms/media", requireAdmin, async (_req, res) => {
    try {
      const items = await db.select().from(mediaLibrary).orderBy(mediaLibrary.createdAt);
      return res.json(items);
    } catch {
      return res.status(500).json({ error: "Failed to read media library." });
    }
  });
  app2.post("/api/cms/media", requireAdmin, async (req, res) => {
    try {
      const { fileName, fileUrl, fileType, fileSize } = req.body;
      if (!fileName || !fileUrl) {
        return res.status(400).json({ error: "File name and url references are required." });
      }
      const thumb = fileType && !fileType.startsWith("image") ? "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=150&auto=format&fit=crop" : fileUrl;
      const [newFile] = await db.insert(mediaLibrary).values({ id: `med-${Date.now()}`, fileName, fileUrl, fileType: fileType || "image/jpeg", fileSize: fileSize !== void 0 ? Number(fileSize) : 124e3, thumbnailUrl: thumb }).returning();
      return res.status(201).json({ success: true, media: newFile });
    } catch (err) {
      console.error("Upload mock failure:", err);
      return res.status(500).json({ error: "Failed to allocate media parameters." });
    }
  });
  app2.delete("/api/cms/media/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(mediaLibrary).where((0, import_drizzle_orm3.eq)(mediaLibrary.id, req.params.id));
      return res.json({ success: true, message: "Media resource unallocated." });
    } catch {
      return res.status(500).json({ error: "Failed to purge media resource." });
    }
  });
  app2.get("/api/cms/analytics", requireAdmin, async (_req, res) => {
    try {
      const [dbUsers, dbEvents, dbRegs, dbCerts, dbSponsors, snapshots] = await Promise.all([
        db.select().from(users),
        db.select().from(events),
        db.select().from(registrations),
        db.select().from(certificates),
        db.select().from(sponsors),
        db.select().from(analyticsSnapshots).orderBy(analyticsSnapshots.date)
      ]);
      const activeMembersCount = dbUsers.filter((u) => u.role === "member" || u.role === "admin").length;
      const recentRegs = [...dbRegs].sort((a, b) => b.registeredAt.getTime() - a.registeredAt.getTime()).slice(0, 10).map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        github: r.github,
        registeredAt: r.registeredAt,
        eventTitle: dbEvents.find((e) => e.id === r.eventId)?.title || "Ecosystem Sprint"
      }));
      return res.json({
        counters: {
          visitors: 740,
          registrations: dbRegs.length,
          activeMembers: activeMembersCount,
          events: dbEvents.length,
          certificates: dbCerts.length,
          sponsors: dbSponsors.length
        },
        snapshots,
        recentActivity: recentRegs
      });
    } catch (err) {
      console.error("Fetch analytics data failed:", err);
      return res.status(500).json({ error: "Failed to compile live server metrics." });
    }
  });
  app2.all("/api/*", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.path}` });
  });
  return app2;
}

// src/server/vercel.ts
var app = createApp();
var vercel_default = app;
if(module.exports&&module.exports.default){module.exports=module.exports.default;}
