import {
  pgTable,
  text,
  timestamp,
  integer,
  primaryKey,
  jsonb,
  unique,
  pgEnum,
} from "drizzle-orm/pg-core";
import type { AdapterAccount } from "next-auth/adapters";

// ─────────────────────────────────────────────────────────────
// Auth.js Drizzle adapter tables
// ─────────────────────────────────────────────────────────────

export const userRole = pgEnum("user_role", ["member", "admin"]);

export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique().notNull(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  role: userRole("role").notNull().default("member"),
  consolePreference: text("console_preference", {
    enum: ["auto", "open", "closed"],
  })
    .notNull()
    .default("auto"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccount["type"]>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
);

export const sessions = pgTable("session", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_token",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })]
);

// ─────────────────────────────────────────────────────────────
// Domain tables — events, revisions, audit log
// ─────────────────────────────────────────────────────────────

export const eventStatus = pgEnum("event_status", [
  "draft",
  "published",
  "cancelled",
]);

export const events = pgTable(
  "event",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    // Catalog number is composite: yearly-reset (e.g. 2025-026).
    // Display string is computed: `${catalogYear}-${String(catalogNumber).padStart(3, "0")}`
    catalogYear: integer("catalog_year").notNull(),
    catalogNumber: integer("catalog_number").notNull(),
    status: eventStatus("status").notNull().default("draft"),
    headliner: text("headliner").notNull(),
    subtitle: text("subtitle"),
    venueName: text("venue_name"),
    venueAddress: text("venue_address"),
    startsAt: timestamp("starts_at", { mode: "date", withTimezone: true }),
    endsAt: timestamp("ends_at", { mode: "date", withTimezone: true }),
    ticketUrl: text("ticket_url"),
    notes: text("notes"),
    currentRevisionId: text("current_revision_id"),
    createdBy: text("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
  },
  (event) => [unique("catalog_unique").on(event.catalogYear, event.catalogNumber)]
);

export const eventRevisions = pgTable("event_revision", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  eventId: text("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  // Full snapshot of the event at this revision. JSONB so we can index/query later.
  data: jsonb("data").notNull(),
  changeSummary: text("change_summary"),
  changedBy: text("changed_by").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const auditAction = pgEnum("audit_action", [
  "event_create",
  "event_update",
  "event_delete",
  "event_restore",
  "event_revert",
  "user_promote",
  "user_demote",
  "sign_in",
]);

export const auditLog = pgTable("audit_log", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  actorId: text("actor_id").references(() => users.id, {
    onDelete: "set null",
  }),
  action: auditAction("action").notNull(),
  entityType: text("entity_type"),
  entityId: text("entity_id"),
  before: jsonb("before"),
  after: jsonb("after"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─────────────────────────────────────────────────────────────
// Type exports — use these throughout the app
// ─────────────────────────────────────────────────────────────

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;

export type EventRevision = typeof eventRevisions.$inferSelect;
export type AuditLogEntry = typeof auditLog.$inferSelect;
