"use server";

import { revalidatePath } from "next/cache";
import { updateWorkoutName, createExercise, setExerciseActive } from "@/lib/data";

export async function updateWorkoutNameAction(formData: FormData) {
  const workoutId = String(formData.get("workoutId"));
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;

  await updateWorkoutName(workoutId, name);
  revalidatePath(`/treinos/${workoutId}`);
  revalidatePath("/treinos");
  revalidatePath("/");
}

export async function createExerciseAction(formData: FormData) {
  const workoutId = String(formData.get("workoutId"));
  const name = String(formData.get("name") ?? "").trim();
  const targetSets = Number(formData.get("targetSets"));
  const repMin = Number(formData.get("repMin"));
  const repMax = Number(formData.get("repMax"));
  const incrementKg = Number(formData.get("incrementKg"));

  if (!name || targetSets < 1 || repMin < 1 || repMax < repMin || incrementKg < 0) {
    return;
  }

  await createExercise(workoutId, { name, targetSets, repMin, repMax, incrementKg });
  revalidatePath(`/treinos/${workoutId}`);
}

export async function setExerciseActiveAction(exerciseId: string, workoutId: string, active: boolean) {
  await setExerciseActive(exerciseId, active);
  revalidatePath(`/treinos/${workoutId}`);
}
