type IdentityLike = {
  sub: string;
  stage: "production" | "preview";
};

/** Isolate preview traffic from production rows. */
export function ownerKey(identity: IdentityLike): string {
  return `${identity.stage}:${identity.sub}`;
}
