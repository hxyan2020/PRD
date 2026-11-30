import { requireIdentity, getIdentity } from "../../cursor/identity";
import { ownerKey } from "./owner";
import {
  passwordOwnerKey,
  readSessionCookie,
  userFromSessionToken,
} from "./session-auth";

export type OwnerAuth = {
  ok: true;
  owner: string;
  name: string;
  email: string;
  sub: string;
  simulated: boolean;
  authMethod: "password" | "cursor";
};

export async function requireOwner(
  request: Request,
): Promise<OwnerAuth | { ok: false; response: Response }> {
  const sessionToken = readSessionCookie(request);
  const sessionUser = await userFromSessionToken(sessionToken);
  if (sessionUser) {
    return {
      ok: true,
      owner: passwordOwnerKey(sessionUser.id),
      name: sessionUser.display_name || sessionUser.email.split("@")[0] || "Traveler",
      email: sessionUser.email,
      sub: `email:${sessionUser.id}`,
      simulated: false,
      authMethod: "password",
    };
  }

  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    // Prefer a clearer sign-in hint when Cursor identity is absent.
    return {
      ok: false,
      response: Response.json(
        {
          error: "Sign in with email and password, or open Duskline through Cursor.",
          reason: "unauthorized",
        },
        { status: 401, headers: { "cache-control": "private, no-store" } },
      ),
    };
  }
  if (identity.kind === "key") {
    return {
      ok: false,
      response: Response.json(
        { error: "API keys cannot use Duskline journal routes." },
        { status: 403, headers: { "cache-control": "private, no-store" } },
      ),
    };
  }
  return {
    ok: true,
    owner: ownerKey(identity),
    name: identity.name || "Traveler",
    email: identity.email || "",
    sub: identity.sub,
    simulated: Boolean(identity.simulated),
    authMethod: "cursor",
  };
}

/** Optional auth for pages that can render a signed-out shell. */
export async function optionalOwner(request: Request): Promise<OwnerAuth | null> {
  const sessionToken = readSessionCookie(request);
  const sessionUser = await userFromSessionToken(sessionToken);
  if (sessionUser) {
    return {
      ok: true,
      owner: passwordOwnerKey(sessionUser.id),
      name: sessionUser.display_name || sessionUser.email.split("@")[0] || "Traveler",
      email: sessionUser.email,
      sub: `email:${sessionUser.id}`,
      simulated: false,
      authMethod: "password",
    };
  }

  const identity = await getIdentity(request);
  if (!identity.verified || identity.kind === "key") {
    return null;
  }
  return {
    ok: true,
    owner: ownerKey(identity),
    name: identity.name || "Traveler",
    email: identity.email || "",
    sub: identity.sub,
    simulated: Boolean(identity.simulated),
    authMethod: "cursor",
  };
}

export const privateJson = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
