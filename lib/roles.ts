export const ROLES = {
  admin: "Admin",
  brand_ambassador: "Brand Ambassador",
  model: "Model",
  affiliate: "Affiliate",
  makeup_artist: "Makeup Artist",
  photographer: "Photographer",
} as const;

export type Role = keyof typeof ROLES;

export const MEMBER_ROLES = ["brand_ambassador", "model", "affiliate", "makeup_artist", "photographer"] as const;

export function isMemberRole(v: string): v is (typeof MEMBER_ROLES)[number] {
  return (MEMBER_ROLES as readonly string[]).includes(v);
}

/** Circle people: run from the studio dashboard. */
export const CIRCLE_ROLES = ["model", "photographer", "makeup_artist"] as const;
export const isCrew = (r: string) => r === "photographer" || r === "makeup_artist";
export const isCircle = (r: string) => (CIRCLE_ROLES as readonly string[]).includes(r);
