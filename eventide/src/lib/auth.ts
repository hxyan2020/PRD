import { requireIdentity } from "../../cursor/identity";
import { ownerKey } from "./owner";

export async function requireOwner(request: Request): Promise<
  | { ok: true; owner: string; name: string }
  | { ok: false; response: Response }
> {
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
  };
}

export const privateJson = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
