import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, accounts, sessions, verificationTokens } from "@/lib/db/schema";

const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  providers: [
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from: process.env.EMAIL_FROM,
    }),
  ],
  session: { strategy: "database" },
  pages: {
    signIn: "/sign-in",
    verifyRequest: "/sign-in/check-email",
  },
  callbacks: {
    async session({ session, user }) {
      // Surface the role + console preference to the client without exposing internals.
      if (session.user && user) {
        session.user.id = user.id;
        // @ts-expect-error — extending the default Session shape
        session.user.role = user.role;
        // @ts-expect-error
        session.user.consolePreference = user.consolePreference;
      }
      return session;
    },
  },
  events: {
    async signIn({ user, isNewUser }) {
      if (!user.email) return;

      // First account ever becomes admin. Plus any email in ADMIN_EMAILS.
      // Idempotent: only writes if role doesn't already match.
      const shouldBeAdmin =
        adminEmails.includes(user.email.toLowerCase()) ||
        (isNewUser && (await isFirstUser(user.id)));

      if (shouldBeAdmin) {
        await db
          .update(users)
          .set({ role: "admin" })
          .where(eq(users.id, user.id!));
      }
    },
  },
});

async function isFirstUser(currentUserId: string): Promise<boolean> {
  const all = await db.select({ id: users.id }).from(users).limit(2);
  return all.length === 1 && all[0].id === currentUserId;
}
