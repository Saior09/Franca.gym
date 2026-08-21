"use server";

import { redirect } from "next/navigation";
import { updateExercise } from "@/lib/data";

export async function updateExerciseAction(formData: FormData) {
  const exerciseId = String(formData.get("exerciseId"));
  const workoutId = String(formData.get("workoutId"));
  const name = String(formData.get("name") ?? "").trim();
  const targetSets = Number(formData.get("targetSets"));
  const repMin = Number(formData.get("repMin"));
  const repMax = Number(formData.get("repMax"));
  const incrementKg = Number(formData.get("incrementKg"));

  if (!name || targetSets < 1 || repMin < 1 || repMax < repMin || incrementKg < 0) {
    return;
  }

  await updateExercise(exerciseId, { name, targetSets, repMin, repMax, incrementKg });
  redirect(`/treinos/${workoutId}`);
}
