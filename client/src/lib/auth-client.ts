// Better Auth client — talks to the /api/auth/* endpoints served by server/auth.ts
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: "/api/auth",
});
