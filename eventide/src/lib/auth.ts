import { requireIdentity } from "../../cursor/identity";
import { ownerKey } from "./owner";

export type OwnerAuth = {
  ok: true;
  owner: string;
  name: string;
  email: string;
  sub: string;
  simulated: boolean;
};

export async function requireOwner(
  request: Request,
): Promise<OwnerAuth | { ok: false; response: Response }> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    return { ok: false, response: identity };
  }
  if (identity.kind === "key") {
    return {
      ok: false,
      response: Response.json(
        { error: "API keys cannot use Eventide journal routes." },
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
  };
}

export const privateJson = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
