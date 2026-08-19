"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { updateSessionAction } from "./actions";

type SessionExercise = {
  exerciseId: string;
  exerciseName: string;
  sets: { setNumber: number; weightKg: number; reps: number }[];
};

export function EditSessionForm({
  sessionId,
  exercises,
}: {
  sessionId: string;
  exercises: SessionExercise[];
}) {
  return (
    <form action={updateSessionAction} className="flex flex-col gap-8">
      <input type="hidden" name="sessionId" value={sessionId} />
      {exercises.map((exercise) => (
        <ExerciseBlock key={exercise.exerciseId} exercise={exercise} />
      ))}
      <SubmitButton />
    </form>
  );
}

function ExerciseBlock({ exercise }: { exercise: SessionExercise }) {
  const [sets, setSets] = useState(() =>
    exercise.sets.map((s) => ({
      weight: String(s.weightKg),
      reps: String(s.reps),
    }))
  );

  function update(i: number, field: "weight" | "reps", value: string) {
    setSets((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));
  }

  return (
    <fieldset className="min-w-0">
      <input type="hidden" name="exerciseId" value={exercise.exerciseId} />
      <input type="hidden" name={`${exercise.exerciseId}__setCount`} value={sets.length} />

      <legend className="mb-3 font-medium text-neutral-50">{exercise.exerciseName}</legend>

      <div className="flex flex-col gap-2">
        {sets.map((set, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="w-4 shrink-0 text-xs text-neutral-500">{i + 1}</span>
            <input
              type="number"
              step="0.5"
              min="0"
              placeholder="kg"
              value={set.weight}
              onChange={(e) => update(i, "weight", e.target.value)}
              name={`${exercise.exerciseId}__weight__${i}`}
              className="min-w-0 flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-4 py-3 text-lg text-neutral-50 outline-none focus:border-neutral-400"
            />
            <span className="shrink-0 text-neutral-600">×</span>
            <input
              type="number"
              min="0"
              placeholder="reps"
              value={set.reps}
              onChange={(e) => update(i, "reps", e.target.value)}
              name={`${exercise.exerciseId}__reps__${i}`}
              className="min-w-0 flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-4 py-3 text-lg text-neutral-50 outline-none focus:border-neutral-400"
            />
          </div>
        ))}
      </div>
    </fieldset>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-neutral-50 px-5 py-3 font-medium text-neutral-950 disabled:opacity-50"
    >
      {pending ? "Salvando..." : "Salvar alterações"}
    </button>
  );
}
