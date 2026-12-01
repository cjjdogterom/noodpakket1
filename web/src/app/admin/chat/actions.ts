"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { getServiceSupabase } from "@/lib/supabase/server";
import type { ActionState } from "../actions";

async function assertAdmin() {
  const jar = await cookies();
  if (!(await isValidAdminSession(jar.get(ADMIN_COOKIE)?.value))) throw new Error("Niet geautoriseerd");
}

export async function setChatStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await assertAdmin();
    const id = String(formData.get("conversationId") ?? "");
    const status = formData.get("status") === "closed" ? "closed" : "open";
    const { error } = await getServiceSupabase().from("chat_conversations").update({ status }).eq("id", id);
    if (error) throw new Error(error.message);
    revalidatePath(`/admin/chat/${id}`);
    revalidatePath("/admin/chat");
    return { ok: true, message: status === "closed" ? "Gesprek afgesloten." : "Gesprek weer geopend." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : String(err) };
  }
}
