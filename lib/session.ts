import { SignJWT, jwtVerify } from "jose";

export type Panel = "cocina" | "encargado";

export type SessionPayload = {
  email: string;
  panel?: Panel;
};

export const SESSION_COOKIE = "ce-session";

function getSecret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(s);
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifySession(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    const panel = payload.panel;
    return {
      email: String(payload.email ?? ""),
      panel:
        panel === "cocina" || panel === "encargado"
          ? panel
          : undefined,
    };
  } catch {
    return null;
  }
}
