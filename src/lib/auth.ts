import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

export const ADMIN_COOKIE = "ys_admin_token";

export type AdminSession = {
  uid: string;
  userName: string;
  nickName: string;
};

function secretKey() {
  const secret =
    process.env.AUTH_SECRET || "yuanshang-blog-dev-secret-please-change-me";
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(session: AdminSession) {
  return new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function verifyAdminToken(
  token: string | undefined | null
): Promise<AdminSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (typeof payload.uid !== "string") return null;
    return {
      uid: payload.uid,
      userName: String(payload.userName ?? ""),
      nickName: String(payload.nickName ?? ""),
    };
  } catch {
    return null;
  }
}

/** 在 Server Component / Route Handler 中读取当前管理员会话 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  return verifyAdminToken(store.get(ADMIN_COOKIE)?.value);
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}
