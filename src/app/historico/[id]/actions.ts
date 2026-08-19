"use server";

import { redirect } from "next/navigation";
import { deleteSession } from "@/lib/data";

export async function deleteSessionAction(sessionId: string) {
  await deleteSession(sessionId);
  redirect("/historico");
}
