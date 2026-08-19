"use server";

import { redirect } from "next/navigation";
import { verifyAccessCode, createSession } from "@/lib/auth";

export async function login(_prevState: { error?: string } | undefined, formData: FormData) {
  const code = String(formData.get("code") ?? "").trim();
  const next = String(formData.get("next") ?? "/");

  if (!code) {
    return { error: "Digite seu código de acesso." };
  }

  const ok = await verifyAccessCode(code);
  if (!ok) {
    return { error: "Código inválido." };
  }

  await createSession();
  redirect(next.startsWith("/") ? next : "/");
}
