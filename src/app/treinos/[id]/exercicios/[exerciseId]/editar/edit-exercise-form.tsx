"use client";

import { useFormStatus } from "react-dom";
import type { Exercise } from "@/lib/data";
import { updateExerciseAction } from "./actions";

export function EditExerciseForm({ exercise }: { exercise: Exercise }) {
  return (
    <form action={updateExerciseAction} className="flex flex-col gap-3">
      <input type="hidden" name="exerciseId" value={exercise.id} />
      <input type="hidden" name="workoutId" value={exercise.workout_id} />

      <label className="text-xs text-neutral-500">
        Nome
        <input
          name="name"
          defaultValue={exercise.name}
          required
          className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-50 outline-none focus:border-neutral-400"
        />
      </label>

      <div className="flex items-center gap-2">
        <label className="flex-1 text-xs text-neutral-500">
          Séries
          <input
            name="targetSets"
            type="number"
            min={1}
            defaultValue={exercise.target_sets}
            required
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-50 outline-none focus:border-neutral-400"
          />
        </label>
        <label className="flex-1 text-xs text-neutral-500">
          Reps min
          <input
            name="repMin"
            type="number"
            min={1}
            defaultValue={exercise.rep_min}
            required
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-50 outline-none focus:border-neutral-400"
          />
        </label>
        <label className="flex-1 text-xs text-neutral-500">
          Reps max
          <input
            name="repMax"
            type="number"
            min={1}
            defaultValue={exercise.rep_max}
            required
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-50 outline-none focus:border-neutral-400"
          />
        </label>
      </div>

      <div className="flex items-center gap-2">
        <label className="flex-1 text-xs text-neutral-500">
          % de progressão
          <input
            name="incrementPercent"
            type="number"
            step="0.5"
            min={0}
            defaultValue={exercise.increment_percent}
            required
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-50 outline-none focus:border-neutral-400"
          />
        </label>
        <label className="flex-1 text-xs text-neutral-500">
          Incremento mínimo real (kg)
          <input
            name="minIncrementKg"
            type="number"
            step="0.5"
            min={0}
            defaultValue={exercise.min_increment_kg}
            required
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-50 outline-none focus:border-neutral-400"
          />
        </label>
      </div>
      <p className="-mt-2 text-xs text-neutral-600">
        Incremento mínimo 0 = exercício sem carga (só reps, ex: abdominal no chão).
      </p>

      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-neutral-50 px-4 py-3 font-medium text-neutral-950 disabled:opacity-50"
    >
      {pending ? "Salvando..." : "Salvar"}
    </button>
  );
}
