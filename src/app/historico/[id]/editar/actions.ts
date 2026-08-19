"use server";

import { redirect } from "next/navigation";
import { updateSessionSets } from "@/lib/data";

export async function updateSessionAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId"));
  const exerciseIds = formData.getAll("exerciseId").map(String);

  const entries = exerciseIds.map((exerciseId) => {
    const setCount = Number(formData.get(`${exerciseId}__setCount`));
    const sets = Array.from({ length: setCount }, (_, i) => ({
      weightKg: Number(formData.get(`${exerciseId}__weight__${i}`)),
      reps: Number(formData.get(`${exerciseId}__reps__${i}`)),
    })).filter((s) => s.weightKg > 0 || s.reps > 0);

    return { exerciseId, sets };
  });

  await updateSessionSets(sessionId, entries);
  redirect(`/historico/${sessionId}?updated=1`);
}
