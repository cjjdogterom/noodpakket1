import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";

/** Route handlers onder /admin: middleware checkt al, maar hier nogmaals (zoals bij server actions). */
export async function isAdminRequest(): Promise<boolean> {
  const jar = await cookies();
  return isValidAdminSession(jar.get(ADMIN_COOKIE)?.value);
}
