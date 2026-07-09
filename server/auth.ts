// Better Auth configuration — replaces the Replit OIDC integration
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { fromNodeHeaders } from "better-auth/node";
import type { Express, RequestHandler } from "express";
import { db } from "./db";
import { users, authSessions, accounts, verifications } from "@shared/schema";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: users,
      session: authSessions,
      account: accounts,
      verification: verifications,
    },
  }),
  user: {
    fields: {
      // Better Auth's core "image" field lives in the existing column
      image: "profileImageUrl",
    },
    additionalFields: {
      firstName: { type: "string", required: false, input: false },
      lastName: { type: "string", required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // The app reads firstName/lastName everywhere; Better Auth only
          // provides a single display name, so split it on first signup
          const [firstName, ...rest] = (user.name ?? "").trim().split(/\s+/);
          return {
            data: {
              ...user,
              firstName: firstName || null,
              lastName: rest.join(" ") || null,
            },
          };
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 1 week — matches the previous session TTL
  },
});

// Compatibility exports so routes.ts keeps working with a one-line import change.

export async function setupAuth(app: Express) {
  // Behind Tailscale Serve (HTTPS reverse proxy), Express must trust the proxy
  // for secure cookies to work
  app.set("trust proxy", 1);
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });
    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    // Same shape Replit auth produced — all 134 req.user.claims.sub reads keep working
    (req as any).user = { claims: { sub: session.user.id } };
    next();
  } catch {
    res.status(401).json({ message: "Unauthorized" });
  }
};
