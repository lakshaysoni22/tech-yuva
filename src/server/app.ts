import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import crypto from "crypto";
import { nanoid } from "nanoid";
import { eq, and, sql } from "drizzle-orm";

import { db, isDbConfigured } from "../db/index.ts";
import {
  users, events, registrations, certificates,
  siteSettings, seoSettings, heroContent, founderContent,
  aboutCards, offerings, gallery, sponsors, testimonials, announcements,
  mediaLibrary, analyticsSnapshots, sessions
} from "../db/schema.ts";
import { DEFAULT_KNOWLEDGE_BASE, searchKnowledgeBase } from "../db/rag.ts";

dotenv.config();

// ==================== GEMINI CLIENT (LAZY) ====================
let aiClient: GoogleGenAI | null = null;
export function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: { "User-Agent": "tech-yuva-platform" }
        }
      });
    }
  }
  return aiClient;
}

// ==================== LIGHTWEIGHT IN-MEMORY CACHE ====================
interface CacheEntry<T> { value: T; expiresAt: number }

const cmsCache: { homepage: CacheEntry<any> | null } = { homepage: null };
const eventsCache: { list: CacheEntry<any[]> | null; byId: Map<string, CacheEntry<any>> } = {
  list: null,
  byId: new Map(),
};

const CMS_TTL_MS = 60_000;
const EVENTS_TTL_MS = 30_000;

function invalidateCmsCache() {
  cmsCache.homepage = null;
}

function invalidateEventsCache(id?: string) {
  eventsCache.list = null;
  if (id) eventsCache.byId.delete(id);
  else eventsCache.byId.clear();
}

function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

function categoryCode(category: string): string {
  switch (category) {
    case "hackathon": return "HACK";
    case "workshop": return "WKSH";
    case "bootcamp": return "BTCP";
    case "startup": return "STRT";
    default: return "TALK";
  }
}

// Local keyword fallback when no database is attached yet (keeps YuvaAI helpful offline).
function searchLocalKnowledgeBase(query: string) {
  const keywords = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  if (keywords.length === 0) {
    return DEFAULT_KNOWLEDGE_BASE.slice(0, 3).map((c) => ({
      title: c.title,
      category: c.category,
      content: c.content,
      similarity: 0.5,
    }));
  }
  return DEFAULT_KNOWLEDGE_BASE
    .map((c) => {
      let score = 0;
      const t = c.title.toLowerCase();
      const body = c.content.toLowerCase();
      for (const word of keywords) {
        if (t.includes(word)) score += 3;
        if (body.includes(word)) score += 1;
      }
      return { title: c.title, category: c.category, content: c.content, similarity: score > 0 ? 0.4 + score * 0.05 : 0 };
    })
    .filter((item) => item.similarity > 0)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3);
}

const BASE_INSTRUCTION = `You are "YuvaAI", the assistant for Tech Yuva, a student-led technology community in Delhi-NCR, India.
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

async function buildSystemInstruction(): Promise<string> {
  let schedule = "\n\nCURRENT EVENT SCHEDULE: no upcoming events are scheduled right now.";
  if (isDbConfigured()) {
    try {
      const rows = eventsCache.list && eventsCache.list.expiresAt > Date.now()
        ? eventsCache.list.value
        : await db.select().from(events);
      const now = Date.now();
      const upcoming = rows
        .filter((e: any) => !["draft", "cancelled", "past", "completed"].includes(e.status))
        .filter((e: any) => { const t = Date.parse(e.date); return isNaN(t) || t + 24 * 3600 * 1000 > now; })
        .slice(0, 8);
      if (upcoming.length) {
        schedule = "\n\nCURRENT EVENT SCHEDULE (from the database):\n" + upcoming.map((e: any) => {
          let slug = "";
          try { const m = typeof e.metadata === "string" ? JSON.parse(e.metadata) : e.metadata; slug = m?.slug || ""; } catch { /* ignore */ }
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

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "2mb" }));

  // Lightweight security headers for all responses.
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    next();
  });

  // Compact API timing log (only in dev or when explicitly enabled).
  if (process.env.NODE_ENV !== "production" || process.env.API_LOG === "true") {
    app.use((req, res, next) => {
      const start = Date.now();
      res.on("finish", () => {
        if (req.path.startsWith("/api/")) {
          console.log(`[API] ${req.method} ${req.path} ${res.statusCode} ${Date.now() - start}ms`);
        }
      });
      next();
    });
  }

  // ==================== HEALTH CHECK ====================
  app.get("/api/health", (_req, res) => {
    const adminCode = process.env.ADMIN_LOGIN_CODE;
    res.setHeader("Cache-Control", "no-store");
    res.json({
      status: "ok",
      runtime: process.env.VERCEL ? "vercel-serverless" : "node",
      dbConfigured: isDbConfigured(),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"),
      adminConfigured: Boolean(getAdminEmails().length > 0 && adminCode && adminCode.length >= 8),
      uptimeSec: Math.round(process.uptime()),
    });
  });

  // Fast fail when DATABASE_URL is missing — avoids 8-15s connection timeouts.
  const requireDb = (_req: Request, res: Response, next: NextFunction) => {
    if (!isDbConfigured()) {
      return res.status(503).json({
        error: "Database is not configured on this server.",
        hint: "Set DATABASE_URL in environment variables to enable live data.",
      });
    }
    next();
  };

  // ==================== AUTH MIDDLEWARE ====================
  const requireAuth = async (req: any, res: Response, next: NextFunction) => {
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

      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      const activeSessions = await db.select().from(sessions).where(eq(sessions.token, tokenHash)).limit(1);
      if (activeSessions.length === 0 || new Date(activeSessions[0].expiresAt) < new Date()) {
        return res.status(401).json({ error: "UNAUTHENTICATED" });
      }

      const userResult = await db.select().from(users).where(eq(users.id, activeSessions[0].userId)).limit(1);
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

  const requireAdmin = (req: any, res: Response, next: NextFunction) => {
    requireAuth(req, res, async () => {
      try {
        const isExplicitAdmin = getAdminEmails().includes(req.user.email.toLowerCase());
        if (isExplicitAdmin && req.user.role !== "admin") {
          await db.update(users).set({ role: "admin" }).where(eq(users.id, req.user.id));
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

  // ==================== 1. AUTH ROUTES ====================
  app.post("/api/auth/login", requireDb, async (req, res) => {
    try {
      const { email } = req.body;
      if (!email || typeof email !== "string") {
        return res.status(400).json({ error: "Email is required." });
      }
      const normalized = email.trim().toLowerCase();

      const existingUsers = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
      let user = existingUsers[0];

      if (!user) {
        const emailParts = normalized.split("@");
        const guessName = emailParts[0].charAt(0).toUpperCase() + emailParts[0].slice(1);
        const [newUser] = await db
          .insert(users)
          .values({
            id: `u-${Date.now()}-${nanoid(4)}`,
            name: guessName,
            email: normalized,
            role: "visitor",
            github: emailParts[0],
          })
          .returning();
        user = newUser;
      }

      return res.json({ success: true, user });
    } catch (error) {
      console.error("Auth login failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });

  app.post("/api/auth/verify", requireDb, async (req, res) => {
    try {
      const { email, otp } = req.body;
      if (!email || !otp) {
        return res.status(400).json({ error: "Email and OTP are required." });
      }
      const normalized = String(email).trim().toLowerCase();
      const existingUsers = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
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
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
          return res.status(401).json({ error: "Invalid sign-in code." });
        }
      } else if (otp !== "123456") {
        // Placeholder code for member accounts until email delivery is added.
        return res.status(401).json({ error: "Invalid OTP code." });
      }

      const token = nanoid(64);
      await db.insert(sessions).values({
        id: `sess-${Date.now()}-${nanoid(6)}`,
        userId: user.id,
        token: crypto.createHash("sha256").update(token).digest("hex"),
        type: "session",
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });

      return res.json({ user, token });
    } catch (error) {
      console.error("Auth verify failure:", error);
      return res.status(500).json({ error: "Server error during verification." });
    }
  });

  app.post("/api/auth/register", requireDb, async (req, res) => {
    try {
      const { name, email, role, github } = req.body;
      if (!name || !email || !github) {
        return res.status(400).json({ error: "Name, email, and github details are required." });
      }
      const normalized = String(email).trim().toLowerCase();
      const existingUsers = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
      if (existingUsers.length > 0) {
        return res.status(400).json({ error: "User already exists with this email address." });
      }

      const [user] = await db
        .insert(users)
        .values({
          id: `u-${Date.now()}-${nanoid(4)}`,
          name: String(name).trim(),
          email: normalized,
          role: role === "member" ? "member" : "visitor",
          github: String(github).trim(),
        })
        .returning();

      return res.status(201).json({ success: true, user });
    } catch (error) {
      console.error("Auth register failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });

  app.get("/api/users", requireAdmin, async (_req, res) => {
    try {
      const allUsers = await db.select().from(users);
      return res.json(allUsers);
    } catch (error) {
      console.error("Fetch users failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });

  // ==================== 2. EVENTS ENDPOINTS ====================
  app.get("/api/events", requireDb, async (_req, res) => {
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

  app.get("/api/events/:id", requireDb, async (req, res) => {
    try {
      const { id } = req.params;
      res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
      const now = Date.now();
      const hit = eventsCache.byId.get(id);
      if (hit && hit.expiresAt > now) {
        return res.json(hit.value);
      }
      const getEvent = await db.select().from(events).where(eq(events.id, id)).limit(1);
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

  app.post("/api/events", requireAdmin, async (req, res) => {
    try {
      const { title, category, rawDate, date, time, venue, description, tags, status, spotsLeft, featured, image, externalLink, metadata } = req.body;
      if (!title || !category || !rawDate || !date || !time || !venue || !description) {
        return res.status(400).json({ error: "Essential event fields are missing." });
      }

      const [newEvent] = await db
        .insert(events)
        .values({
          id: req.body.id || `e-${Date.now()}`,
          title, category, rawDate, date, time, venue, description,
          tags: tags || [],
          status: status || "upcoming",
          spotsLeft: spotsLeft !== undefined ? Number(spotsLeft) : 50,
          featured: !!featured,
          image: image || null,
          externalLink: externalLink || null,
          metadata: metadata || null,
        })
        .returning();

      invalidateEventsCache();
      return res.status(201).json({ success: true, event: newEvent });
    } catch (error) {
      console.error("Create event failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });

  app.put("/api/events/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const getEvent = await db.select().from(events).where(eq(events.id, id)).limit(1);
      if (getEvent.length === 0) {
        return res.status(404).json({ error: "Event not found." });
      }

      const oldEvent = getEvent[0];
      const updatedData = {
        title: req.body.title !== undefined ? req.body.title : oldEvent.title,
        category: req.body.category !== undefined ? req.body.category : oldEvent.category,
        rawDate: req.body.rawDate !== undefined ? req.body.rawDate : oldEvent.rawDate,
        date: req.body.date !== undefined ? req.body.date : oldEvent.date,
        time: req.body.time !== undefined ? req.body.time : oldEvent.time,
        venue: req.body.venue !== undefined ? req.body.venue : oldEvent.venue,
        description: req.body.description !== undefined ? req.body.description : oldEvent.description,
        tags: req.body.tags !== undefined ? req.body.tags : oldEvent.tags,
        status: req.body.status !== undefined ? req.body.status : oldEvent.status,
        spotsLeft: req.body.spotsLeft !== undefined ? Number(req.body.spotsLeft) : oldEvent.spotsLeft,
        featured: req.body.featured !== undefined ? !!req.body.featured : oldEvent.featured,
        image: req.body.image !== undefined ? req.body.image : oldEvent.image,
        externalLink: req.body.externalLink !== undefined ? req.body.externalLink : oldEvent.externalLink,
        metadata: req.body.metadata !== undefined ? req.body.metadata : oldEvent.metadata,
      };

      const [updatedEvent] = await db.update(events).set(updatedData).where(eq(events.id, id)).returning();
      invalidateEventsCache(id);

      const transitionedToComplete =
        (req.body.status === "completed" || req.body.status === "past") &&
        (oldEvent.status === "upcoming" || oldEvent.status === "draft");

      if (transitionedToComplete) {
        const relatedRegistrations = await db
          .select()
          .from(registrations)
          .where(and(eq(registrations.eventId, id), eq(registrations.attended, true)));

        for (const reg of relatedRegistrations) {
          const existingCerts = await db.select().from(certificates).where(eq(certificates.registrationId, reg.id)).limit(1);
          if (existingCerts.length === 0) {
            const certCode = `TY-${categoryCode(updatedEvent.category)}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
            await db
              .insert(certificates)
              .values({
                id: `cert-${Date.now()}-${Math.floor(Math.random() * 900)}`,
                registrationId: reg.id,
                eventId: id,
                userId: reg.userId,
                recipientName: reg.name,
                eventTitle: updatedEvent.title,
                verificationCode: certCode,
              })
              .onConflictDoNothing();
          }
        }
      }

      return res.json({ success: true, event: updatedEvent });
    } catch (error) {
      console.error("Update event failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });

  app.delete("/api/events/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(events).where(eq(events.id, req.params.id));
      invalidateEventsCache(req.params.id);
      return res.json({ success: true, message: "Event structure deleted successfully." });
    } catch (error) {
      console.error("Delete event failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });

  // ==================== 3. REGISTRATIONS ENDPOINTS ====================
  app.get("/api/registrations", requireAuth, async (req: any, res) => {
    try {
      let { email, userId } = req.query;
      if (req.user.role !== "admin") {
        email = req.user.email;
        userId = undefined;
      }
      let filtered;
      if (email) {
        filtered = await db.select().from(registrations).where(eq(registrations.email, String(email).toLowerCase().trim()));
      } else if (userId) {
        filtered = await db.select().from(registrations).where(eq(registrations.userId, String(userId)));
      } else {
        filtered = await db.select().from(registrations);
      }
      return res.json(filtered);
    } catch (error) {
      console.error("Fetch registrations failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });

  app.post("/api/registrations", requireDb, async (req, res) => {
    try {
      const { eventId, userId, name, email, github, teamSize, techFocus } = req.body;
      if (!eventId || !email || !name || !github) {
        return res.status(400).json({ error: "Missing essential registration metadata params." });
      }
      const normalizedEmail = String(email).trim().toLowerCase();

      const duplicates = await db
        .select()
        .from(registrations)
        .where(and(eq(registrations.eventId, eventId), eq(registrations.email, normalizedEmail)))
        .limit(1);

      if (duplicates.length > 0) {
        return res.status(400).json({ error: "You are already registered for this innovation sprint!" });
      }

      const updatedEvents = await db
        .update(events)
        .set({ spotsLeft: sql`${events.spotsLeft} - 1` })
        .where(and(eq(events.id, eventId), sql`${events.spotsLeft} > 0`))
        .returning();

      if (updatedEvents.length === 0) {
        const getEvent = await db.select().from(events).where(eq(events.id, eventId)).limit(1);
        if (getEvent.length === 0) return res.status(404).json({ error: "Target event does not exist." });
        return res.status(400).json({ error: "This event has reached maximum capacity limits." });
      }
      invalidateEventsCache(eventId);

      let resolvedUserId = userId;
      if (!resolvedUserId) {
        const lookupUsers = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
        if (lookupUsers.length > 0) {
          resolvedUserId = lookupUsers[0].id;
        } else {
          const [newUser] = await db
            .insert(users)
            .values({
              id: `u-${nanoid(15)}`,
              name: String(name).trim(),
              email: normalizedEmail,
              role: "visitor",
              github: String(github).trim(),
            })
            .returning();
          resolvedUserId = newUser.id;
        }
      }

      const [newRegistration] = await db
        .insert(registrations)
        .values({
          id: `r-${nanoid(15)}`,
          eventId,
          userId: resolvedUserId,
          name: String(name).trim(),
          email: normalizedEmail,
          github: String(github).trim(),
          teamSize: Number(teamSize) || 1,
          techFocus: techFocus || "General Fullstack",
          attended: false,
        })
        .returning();

      return res.status(201).json({ success: true, registration: newRegistration });
    } catch (error) {
      console.error("Register developer failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });

  // ==================== 4. ATTENDANCE ENDPOINT ====================
  app.post("/api/registrations/:id/attend", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { attended } = req.body;

      const [registration] = await db
        .update(registrations)
        .set({ attended: !!attended })
        .where(eq(registrations.id, id))
        .returning();

      if (!registration) {
        return res.status(404).json({ error: "Registration not found." });
      }

      const matchingEvents = await db.select().from(events).where(eq(events.id, registration.eventId)).limit(1);
      const event = matchingEvents[0];

      if (event && (event.status === "completed" || event.status === "past") && attended) {
        const existingCerts = await db.select().from(certificates).where(eq(certificates.registrationId, id)).limit(1);
        if (existingCerts.length === 0) {
          const certCode = `TY-${categoryCode(event.category)}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
          await db
            .insert(certificates)
            .values({
              id: `cert-${Date.now()}`,
              registrationId: id,
              eventId: event.id,
              userId: registration.userId,
              recipientName: registration.name,
              eventTitle: event.title,
              verificationCode: certCode,
            })
            .onConflictDoNothing();
        }
      } else if (!attended) {
        await db.delete(certificates).where(eq(certificates.registrationId, id));
      }

      return res.json({ success: true, registration });
    } catch (error) {
      console.error("Set attendance failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });

  // ==================== 5. CERTIFICATES ENDPOINTS ====================
  app.get("/api/certificates", requireAuth, async (req: any, res) => {
    try {
      let { userId } = req.query;
      if (req.user.role !== "admin") userId = req.user.id;
      const results = userId
        ? await db.select().from(certificates).where(eq(certificates.userId, String(userId)))
        : await db.select().from(certificates);
      return res.json(results);
    } catch (error) {
      console.error("Fetch certificates failure:", error);
      return res.status(500).json({ error: "Database query failed. Please try again later." });
    }
  });

  app.get("/api/certificates/verify/:code", requireDb, async (req, res) => {
    try {
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
      const lookupCerts = await db
        .select()
        .from(certificates)
        .where(eq(certificates.verificationCode, req.params.code.toUpperCase().trim()))
        .limit(1);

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

  // ==================== 6. YUVA AI CHAT ROUTE ====================
  app.post("/api/chat", async (req, res) => {
    try {
      const { message } = req.body;
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required." });
      }
      const trimmed = message.slice(0, 1000).trim();
      if (!trimmed) {
        return res.status(400).json({ error: "Message is required." });
      }

      const ai = getGeminiClient();
      const matchedChunks = isDbConfigured()
        ? await searchKnowledgeBase(trimmed, ai)
        : searchLocalKnowledgeBase(trimmed);

      const groundingGroundedData = matchedChunks.length > 0
        ? "\n\nFACTUAL KNOWLEDGE BASE MATCHES:\n" +
          matchedChunks.map((chunk, idx) => `[Document ${idx + 1}: ${chunk.title}] (Category: ${chunk.category})\n${chunk.content}`).join("\n\n") +
          "\n\nInstructions: Synthesize a highly customized and intelligent answer using the factual records above. Do not hallucinate. Use only facts from the records above. For upcoming events trust only the CURRENT EVENT SCHEDULE, because event dates inside the knowledge base can be out of date. If a detail is not in the records, say you do not know."
        : "";

      if (!ai) {
        if (matchedChunks.length > 0) {
          const best = matchedChunks[0];
          const matchesList = matchedChunks.map((c) => `- **${c.title}** (${c.category})`).join("\n");
          return res.json({ text: `${best.content}\n\n---\nRelated topics:\n${matchesList}`, isMock: true });
        }
        return res.json({
          text: "Hi, I am **YuvaAI**. I can answer questions about Tech Yuva: how to join, upcoming events, certificates and partnerships. What would you like to know?",
          isMock: true,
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
        config: { temperature: 0.7 },
      });

      return res.json({
        text: response.text || "I was unable to synthesize a proper response. Let's try again!",
        isMock: false,
        groundedHits: matchedChunks.length,
      });
    } catch (err: any) {
      console.error("Error in Gemini API call:", err);
      return res.status(500).json({
        error: "Internal Server Error in Tech Yuva AI engine.",
        details: err?.message || String(err),
      });
    }
  });

  // ==================== 7. CMS ENDPOINTS (PARALLELIZED + CACHED) ====================
  app.get("/api/cms/homepage", requireDb, async (_req, res) => {
    try {
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
      const now = Date.now();
      if (cmsCache.homepage && cmsCache.homepage.expiresAt > now) {
        return res.json(cmsCache.homepage.value);
      }

      // Single parallel burst instead of 10 sequential DB round-trips.
      const [
        siteRows, seoRows, heroRows, founderRows,
        about, offers, gal, sps, tes, anns
      ] = await Promise.all([
        db.select().from(siteSettings).where(eq(siteSettings.id, "global")).limit(1),
        db.select().from(seoSettings).where(eq(seoSettings.id, "global")).limit(1),
        db.select().from(heroContent).where(eq(heroContent.id, "global")).limit(1),
        db.select().from(founderContent).where(eq(founderContent.id, "global")).limit(1),
        db.select().from(aboutCards).orderBy(aboutCards.displayOrder),
        db.select().from(offerings).orderBy(offerings.displayOrder),
        db.select().from(gallery).orderBy(gallery.createdAt),
        db.select().from(sponsors).orderBy(sponsors.displayOrder),
        db.select().from(testimonials).orderBy(testimonials.displayOrder),
        db.select().from(announcements).orderBy(announcements.createdAt),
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
        announcements: anns,
      };

      cmsCache.homepage = { value: payload, expiresAt: now + CMS_TTL_MS };
      return res.json(payload);
    } catch (err) {
      console.error("Fetch homepage settings failed:", err);
      return res.status(500).json({ error: "Failed to read homepage dynamic components." });
    }
  });

  app.patch("/api/cms/hero", requireAdmin, async (req, res) => {
    try {
      const [existing] = await db.select().from(heroContent).where(eq(heroContent.id, "global")).limit(1);
      const updated = {
        badge: req.body.badge !== undefined ? req.body.badge : (existing?.badge || ""),
        title: req.body.title !== undefined ? req.body.title : (existing?.title || ""),
        subtitle: req.body.subtitle !== undefined ? req.body.subtitle : (existing?.subtitle || ""),
        description: req.body.description !== undefined ? req.body.description : (existing?.description || ""),
        ctaButton1Text: req.body.ctaButton1Text !== undefined ? req.body.ctaButton1Text : (existing?.ctaButton1Text || ""),
        ctaButton1Link: req.body.ctaButton1Link !== undefined ? req.body.ctaButton1Link : (existing?.ctaButton1Link || ""),
        ctaButton2Text: req.body.ctaButton2Text !== undefined ? req.body.ctaButton2Text : (existing?.ctaButton2Text || ""),
        ctaButton2Link: req.body.ctaButton2Link !== undefined ? req.body.ctaButton2Link : (existing?.ctaButton2Link || ""),
        announcementBanner: req.body.announcementBanner !== undefined ? req.body.announcementBanner : (existing?.announcementBanner || null),
        stats: req.body.stats !== undefined ? (typeof req.body.stats === "string" ? req.body.stats : JSON.stringify(req.body.stats)) : (existing?.stats || "[]"),
        mediaUrl: req.body.mediaUrl !== undefined ? req.body.mediaUrl : (existing?.mediaUrl || null),
        terminalCode: req.body.terminalCode !== undefined ? req.body.terminalCode : (existing?.terminalCode || ""),
      };

      const [resRow] = await db.insert(heroContent).values({ id: "global", ...updated }).onConflictDoUpdate({ target: heroContent.id, set: updated }).returning();
      invalidateCmsCache();
      return res.json({ success: true, heroContent: resRow });
    } catch (err) {
      console.error("Update hero failure:", err);
      return res.status(500).json({ error: "Failed to compile hero updates." });
    }
  });

  app.patch("/api/cms/founder", requireAdmin, async (req, res) => {
    try {
      const [existing] = await db.select().from(founderContent).where(eq(founderContent.id, "global")).limit(1);
      const updated = {
        name: req.body.name !== undefined ? req.body.name : (existing?.name || ""),
        role: req.body.role !== undefined ? req.body.role : (existing?.role || ""),
        photo: req.body.photo !== undefined ? req.body.photo : (existing?.photo || ""),
        introVideo: req.body.introVideo !== undefined ? req.body.introVideo : (existing?.introVideo || null),
        quote: req.body.quote !== undefined ? req.body.quote : (existing?.quote || ""),
        biography: req.body.biography !== undefined ? req.body.biography : (existing?.biography || ""),
      };

      const [resRow] = await db.insert(founderContent).values({ id: "global", ...updated }).onConflictDoUpdate({ target: founderContent.id, set: updated }).returning();
      invalidateCmsCache();
      return res.json({ success: true, founderContent: resRow });
    } catch (err) {
      console.error("Update founder failure:", err);
      return res.status(500).json({ error: "Failed to compile founder vision updates." });
    }
  });

  app.patch("/api/cms/seo", requireAdmin, async (req, res) => {
    try {
      const [existing] = await db.select().from(seoSettings).where(eq(seoSettings.id, "global")).limit(1);
      const updated = {
        metaTitle: req.body.metaTitle !== undefined ? req.body.metaTitle : (existing?.metaTitle || ""),
        metaDescription: req.body.metaDescription !== undefined ? req.body.metaDescription : (existing?.metaDescription || ""),
        ogImage: req.body.ogImage !== undefined ? req.body.ogImage : (existing?.ogImage || ""),
        keywords: req.body.keywords !== undefined ? req.body.keywords : (existing?.keywords || ""),
        canonicalUrl: req.body.canonicalUrl !== undefined ? req.body.canonicalUrl : (existing?.canonicalUrl || ""),
        jsonLd: req.body.jsonLd !== undefined ? req.body.jsonLd : (existing?.jsonLd || "{}"),
      };

      const [resRow] = await db.insert(seoSettings).values({ id: "global", ...updated }).onConflictDoUpdate({ target: seoSettings.id, set: updated }).returning();
      invalidateCmsCache();
      return res.json({ success: true, seoSettings: resRow });
    } catch (err) {
      console.error("Update SEO failure:", err);
      return res.status(500).json({ error: "Failed to sync SEO controls." });
    }
  });

  app.patch("/api/cms/site", requireAdmin, async (req, res) => {
    try {
      const [existing] = await db.select().from(siteSettings).where(eq(siteSettings.id, "global")).limit(1);
      const updated = {
        communityName: req.body.communityName !== undefined ? req.body.communityName : (existing?.communityName || ""),
        logo: req.body.logo !== undefined ? req.body.logo : (existing?.logo || ""),
        themeColors: req.body.themeColors !== undefined ? (typeof req.body.themeColors === "string" ? req.body.themeColors : JSON.stringify(req.body.themeColors)) : (existing?.themeColors || "{}"),
        contactEmail: req.body.contactEmail !== undefined ? req.body.contactEmail : (existing?.contactEmail || ""),
        contactPhone: req.body.contactPhone !== undefined ? req.body.contactPhone : (existing?.contactPhone || ""),
        contactAddress: req.body.contactAddress !== undefined ? req.body.contactAddress : (existing?.contactAddress || ""),
        socialLinks: req.body.socialLinks !== undefined ? (typeof req.body.socialLinks === "string" ? req.body.socialLinks : JSON.stringify(req.body.socialLinks)) : (existing?.socialLinks || "{}"),
        footerText: req.body.footerText !== undefined ? req.body.footerText : (existing?.footerText || ""),
        registrationToggle: req.body.registrationToggle !== undefined ? !!req.body.registrationToggle : (existing?.registrationToggle ?? true),
        maintenanceMode: req.body.maintenanceMode !== undefined ? !!req.body.maintenanceMode : (existing?.maintenanceMode ?? false),
      };

      const [resRow] = await db.insert(siteSettings).values({ id: "global", ...updated }).onConflictDoUpdate({ target: siteSettings.id, set: updated }).returning();
      invalidateCmsCache();
      return res.json({ success: true, siteSettings: resRow });
    } catch (err) {
      console.error("Update site settings failure:", err);
      return res.status(500).json({ error: "Failed to compile site config." });
    }
  });

  // ABOUT CARDS CRUD
  app.post("/api/cms/about", requireAdmin, async (req, res) => {
    try {
      const { heading, description, icon, displayOrder, image } = req.body;
      const [newCard] = await db.insert(aboutCards).values({ id: `a-${Date.now()}`, heading, description, icon: icon || "cpu", displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0, image: image || null }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, aboutCard: newCard });
    } catch { return res.status(500).json({ error: "Failed to craft about item." }); }
  });

  app.patch("/api/cms/about/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(aboutCards).where(eq(aboutCards.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Card not found." });
      const updated = {
        heading: req.body.heading !== undefined ? req.body.heading : match.heading,
        description: req.body.description !== undefined ? req.body.description : match.description,
        icon: req.body.icon !== undefined ? req.body.icon : match.icon,
        displayOrder: req.body.displayOrder !== undefined ? Number(req.body.displayOrder) : match.displayOrder,
        image: req.body.image !== undefined ? req.body.image : match.image,
      };
      const [resRow] = await db.update(aboutCards).set(updated).where(eq(aboutCards.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, aboutCard: resRow });
    } catch { return res.status(500).json({ error: "Failed to edit about item." }); }
  });

  app.delete("/api/cms/about/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(aboutCards).where(eq(aboutCards.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "About card deleted." });
    } catch { return res.status(500).json({ error: "Failed to wipe about card." }); }
  });

  // OFFERINGS CRUD
  app.post("/api/cms/offerings", requireAdmin, async (req, res) => {
    try {
      const { title, description, icon, displayOrder, status } = req.body;
      const [newRow] = await db.insert(offerings).values({ id: `off-${Date.now()}`, title, description, icon: icon || "code", displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0, status: status || "active" }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, offering: newRow });
    } catch { return res.status(500).json({ error: "Failed to construct offering." }); }
  });

  app.patch("/api/cms/offerings/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(offerings).where(eq(offerings.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Offering not found." });
      const updated = {
        title: req.body.title !== undefined ? req.body.title : match.title,
        description: req.body.description !== undefined ? req.body.description : match.description,
        icon: req.body.icon !== undefined ? req.body.icon : match.icon,
        displayOrder: req.body.displayOrder !== undefined ? Number(req.body.displayOrder) : match.displayOrder,
        status: req.body.status !== undefined ? req.body.status : match.status,
      };
      const [resRow] = await db.update(offerings).set(updated).where(eq(offerings.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, offering: resRow });
    } catch { return res.status(500).json({ error: "Failed to modify offering." }); }
  });

  app.delete("/api/cms/offerings/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(offerings).where(eq(offerings.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "Offering deleted." });
    } catch { return res.status(500).json({ error: "Failed to wipe offering." }); }
  });

  // GALLERY CRUD
  app.post("/api/cms/gallery", requireAdmin, async (req, res) => {
    try {
      const { title, mediaUrl, mediaType, category, statLabel, statValue, highlightText, featured } = req.body;
      const [newRow] = await db.insert(gallery).values({ id: `gal-${Date.now()}`, title, mediaUrl, mediaType: mediaType || "image", category, statLabel, statValue, highlightText, featured: !!featured }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, galleryItem: newRow });
    } catch { return res.status(500).json({ error: "Failed to host gallery element." }); }
  });

  app.patch("/api/cms/gallery/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(gallery).where(eq(gallery.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Gallery item not found." });
      const updated = {
        title: req.body.title !== undefined ? req.body.title : match.title,
        mediaUrl: req.body.mediaUrl !== undefined ? req.body.mediaUrl : match.mediaUrl,
        mediaType: req.body.mediaType !== undefined ? req.body.mediaType : match.mediaType,
        category: req.body.category !== undefined ? req.body.category : match.category,
        statLabel: req.body.statLabel !== undefined ? req.body.statLabel : match.statLabel,
        statValue: req.body.statValue !== undefined ? req.body.statValue : match.statValue,
        highlightText: req.body.highlightText !== undefined ? req.body.highlightText : match.highlightText,
        featured: req.body.featured !== undefined ? !!req.body.featured : match.featured,
      };
      const [resRow] = await db.update(gallery).set(updated).where(eq(gallery.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, galleryItem: resRow });
    } catch { return res.status(500).json({ error: "Failed to edit gallery snapshot." }); }
  });

  app.delete("/api/cms/gallery/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(gallery).where(eq(gallery.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "Gallery item deleted." });
    } catch { return res.status(500).json({ error: "Failed to erase gallery snapshot." }); }
  });

  // SPONSORS CRUD
  app.post("/api/cms/sponsors", requireAdmin, async (req, res) => {
    try {
      const { name, logo, website, tier, displayOrder, featured, statusText, contribution, domain } = req.body;
      const [newRow] = await db.insert(sponsors).values({ id: `sps-${Date.now()}`, name, logo, website, tier: tier || "partner", displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0, featured: !!featured, statusText: statusText || "Partner", contribution: contribution || "Ecosystem integration", domain: domain || "techyuva.org" }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, sponsor: newRow });
    } catch { return res.status(500).json({ error: "Failed to incorporate partner." }); }
  });

  app.patch("/api/cms/sponsors/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(sponsors).where(eq(sponsors.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Partner not found." });
      const updated = {
        name: req.body.name !== undefined ? req.body.name : match.name,
        logo: req.body.logo !== undefined ? req.body.logo : match.logo,
        website: req.body.website !== undefined ? req.body.website : match.website,
        tier: req.body.tier !== undefined ? req.body.tier : match.tier,
        displayOrder: req.body.displayOrder !== undefined ? Number(req.body.displayOrder) : match.displayOrder,
        featured: req.body.featured !== undefined ? !!req.body.featured : match.featured,
        statusText: req.body.statusText !== undefined ? req.body.statusText : match.statusText,
        contribution: req.body.contribution !== undefined ? req.body.contribution : match.contribution,
        domain: req.body.domain !== undefined ? req.body.domain : match.domain,
      };
      const [resRow] = await db.update(sponsors).set(updated).where(eq(sponsors.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, sponsor: resRow });
    } catch { return res.status(500).json({ error: "Failed to modify partner." }); }
  });

  app.delete("/api/cms/sponsors/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(sponsors).where(eq(sponsors.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "Sponsor deleted." });
    } catch { return res.status(500).json({ error: "Failed to revoke partner." }); }
  });

  // TESTIMONIALS CRUD
  app.post("/api/cms/testimonials", requireAdmin, async (req, res) => {
    try {
      const { name, role, organization, rating, quote, avatar, approved, displayOrder } = req.body;
      const [newRow] = await db.insert(testimonials).values({ id: `tes-${Date.now()}`, name, role, organization, rating: rating !== undefined ? Number(rating) : 5, quote, avatar: avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop", approved: approved !== undefined ? !!approved : true, displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0 }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, testimonial: newRow });
    } catch { return res.status(500).json({ error: "Failed to upload feedback." }); }
  });

  app.patch("/api/cms/testimonials/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(testimonials).where(eq(testimonials.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Testimonial not found." });
      const updated = {
        name: req.body.name !== undefined ? req.body.name : match.name,
        role: req.body.role !== undefined ? req.body.role : match.role,
        organization: req.body.organization !== undefined ? req.body.organization : match.organization,
        rating: req.body.rating !== undefined ? Number(req.body.rating) : match.rating,
        quote: req.body.quote !== undefined ? req.body.quote : match.quote,
        avatar: req.body.avatar !== undefined ? req.body.avatar : match.avatar,
        approved: req.body.approved !== undefined ? !!req.body.approved : match.approved,
        displayOrder: req.body.displayOrder !== undefined ? Number(req.body.displayOrder) : match.displayOrder,
      };
      const [resRow] = await db.update(testimonials).set(updated).where(eq(testimonials.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, testimonial: resRow });
    } catch { return res.status(500).json({ error: "Failed to edit feedback." }); }
  });

  app.delete("/api/cms/testimonials/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(testimonials).where(eq(testimonials.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "Testimonial deleted." });
    } catch { return res.status(500).json({ error: "Failed to purge feedback." }); }
  });

  // ANNOUNCEMENTS CRUD
  app.post("/api/cms/announcements", requireAdmin, async (req, res) => {
    try {
      const { title, message, enabled, type, scheduledStart, scheduledEnd } = req.body;
      const [newRow] = await db.insert(announcements).values({ id: `ann-${Date.now()}`, title, message, enabled: enabled !== undefined ? !!enabled : true, type: type || "info", scheduledStart: scheduledStart ? new Date(scheduledStart) : null, scheduledEnd: scheduledEnd ? new Date(scheduledEnd) : null }).returning();
      invalidateCmsCache();
      return res.status(201).json({ success: true, announcement: newRow });
    } catch { return res.status(500).json({ error: "Failed to sound announcement." }); }
  });

  app.patch("/api/cms/announcements/:id", requireAdmin, async (req, res) => {
    try {
      const [match] = await db.select().from(announcements).where(eq(announcements.id, req.params.id)).limit(1);
      if (!match) return res.status(404).json({ error: "Announcement not found." });
      const updated = {
        title: req.body.title !== undefined ? req.body.title : match.title,
        message: req.body.message !== undefined ? req.body.message : match.message,
        enabled: req.body.enabled !== undefined ? !!req.body.enabled : match.enabled,
        type: req.body.type !== undefined ? req.body.type : match.type,
        scheduledStart: req.body.scheduledStart !== undefined ? (req.body.scheduledStart ? new Date(req.body.scheduledStart) : null) : match.scheduledStart,
        scheduledEnd: req.body.scheduledEnd !== undefined ? (req.body.scheduledEnd ? new Date(req.body.scheduledEnd) : null) : match.scheduledEnd,
      };
      const [resRow] = await db.update(announcements).set(updated).where(eq(announcements.id, req.params.id)).returning();
      invalidateCmsCache();
      return res.json({ success: true, announcement: resRow });
    } catch { return res.status(500).json({ error: "Failed to shift announcement parameters." }); }
  });

  app.delete("/api/cms/announcements/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(announcements).where(eq(announcements.id, req.params.id));
      invalidateCmsCache();
      return res.json({ success: true, message: "Announcement silenced." });
    } catch { return res.status(500).json({ error: "Failed to erase announcement." }); }
  });

  // MEDIA LIBRARY CRUD
  app.get("/api/cms/media", requireAdmin, async (_req, res) => {
    try {
      const items = await db.select().from(mediaLibrary).orderBy(mediaLibrary.createdAt);
      return res.json(items);
    } catch { return res.status(500).json({ error: "Failed to read media library." }); }
  });

  app.post("/api/cms/media", requireAdmin, async (req, res) => {
    try {
      const { fileName, fileUrl, fileType, fileSize } = req.body;
      if (!fileName || !fileUrl) {
        return res.status(400).json({ error: "File name and url references are required." });
      }
      const thumb = fileType && !fileType.startsWith("image")
        ? "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=150&auto=format&fit=crop"
        : fileUrl;
      const [newFile] = await db.insert(mediaLibrary).values({ id: `med-${Date.now()}`, fileName, fileUrl, fileType: fileType || "image/jpeg", fileSize: fileSize !== undefined ? Number(fileSize) : 124000, thumbnailUrl: thumb }).returning();
      return res.status(201).json({ success: true, media: newFile });
    } catch (err) {
      console.error("Upload mock failure:", err);
      return res.status(500).json({ error: "Failed to allocate media parameters." });
    }
  });

  app.delete("/api/cms/media/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(mediaLibrary).where(eq(mediaLibrary.id, req.params.id));
      return res.json({ success: true, message: "Media resource unallocated." });
    } catch { return res.status(500).json({ error: "Failed to purge media resource." }); }
  });

  // ANALYTICS (PARALLELIZED)
  app.get("/api/cms/analytics", requireAdmin, async (_req, res) => {
    try {
      const [dbUsers, dbEvents, dbRegs, dbCerts, dbSponsors, snapshots] = await Promise.all([
        db.select().from(users),
        db.select().from(events),
        db.select().from(registrations),
        db.select().from(certificates),
        db.select().from(sponsors),
        db.select().from(analyticsSnapshots).orderBy(analyticsSnapshots.date),
      ]);

      const activeMembersCount = dbUsers.filter((u) => u.role === "member" || u.role === "admin").length;
      const recentRegs = [...dbRegs]
        .sort((a, b) => b.registeredAt.getTime() - a.registeredAt.getTime())
        .slice(0, 10)
        .map((r) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          github: r.github,
          registeredAt: r.registeredAt,
          eventTitle: dbEvents.find((e) => e.id === r.eventId)?.title || "Ecosystem Sprint",
        }));

      return res.json({
        counters: {
          visitors: 740,
          registrations: dbRegs.length,
          activeMembers: activeMembersCount,
          events: dbEvents.length,
          certificates: dbCerts.length,
          sponsors: dbSponsors.length,
        },
        snapshots,
        recentActivity: recentRegs,
      });
    } catch (err) {
      console.error("Fetch analytics data failed:", err);
      return res.status(500).json({ error: "Failed to compile live server metrics." });
    }
  });

  // API 404 handler (so unknown /api/* never returns HTML index.html).
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.path}` });
  });

  return app;
}
