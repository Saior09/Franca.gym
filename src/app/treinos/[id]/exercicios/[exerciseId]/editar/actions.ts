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
  const incrementPercent = Number(formData.get("incrementPercent"));
  const minIncrementKg = Number(formData.get("minIncrementKg"));

  if (!name || targetSets < 1 || repMin < 1 || repMax < repMin || incrementPercent < 0 || minIncrementKg < 0) {
    return;
  }

  await updateExercise(exerciseId, { name, targetSets, repMin, repMax, incrementPercent, minIncrementKg });
  redirect(`/treinos/${workoutId}`);
}
