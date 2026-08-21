"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import type { Exercise } from "@/lib/data";
import type { Suggestion } from "@/lib/progression";
import { logWorkout } from "./actions";

const REASON_LABEL: Record<Suggestion["reason"], string> = {
  primeira_vez: "primeira vez",
  subiu_peso: "subiu o peso 💪",
  subiu_reps: "subiu uma rep",
  segurando_reps: "segurando reps até dar pra subir o peso",
  repetir: "repetir",
};

export function WorkoutForm({
  workoutId,
  exercises,
  suggestions,
}: {
  workoutId: string;
  exercises: Exercise[];
  suggestions: Record<string, Suggestion | null>;
}) {
  return (
    <form action={logWorkout} className="flex flex-col gap-8">
      <input type="hidden" name="workoutId" value={workoutId} />
      {exercises.map((exercise) => (
        <ExerciseBlock
          key={exercise.id}
          exercise={exercise}
          suggestion={suggestions[exercise.id] ?? null}
        />
      ))}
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
      className="rounded-lg bg-neutral-50 px-5 py-3 font-medium text-neutral-950 disabled:opacity-50"
    >
      {pending ? "Salvando..." : "Salvar treino"}
    </button>
  );
}

function ExerciseBlock({
  exercise,
  suggestion,
}: {
  exercise: Exercise;
  suggestion: Suggestion | null;
}) {
  const [sets, setSets] = useState(() =>
    Array.from({ length: exercise.target_sets }, () => ({
      weight: suggestion ? String(suggestion.weightKg) : "",
      reps: suggestion ? String(suggestion.reps) : "",
    }))
  );

  function update(i: number, field: "weight" | "reps", value: string) {
    setSets((prev) =>
      prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s))
    );
  }

  return (
    <fieldset className="min-w-0">
      <input type="hidden" name="exerciseId" value={exercise.id} />
      <input type="hidden" name={`${exercise.id}__setCount`} value={sets.length} />

      <legend className="mb-1 font-medium text-neutral-50">
        {exercise.name}
      </legend>
      <p className="mb-3 text-xs text-neutral-500">
        Meta: {exercise.target_sets}×{exercise.rep_min}
        {exercise.rep_max !== exercise.rep_min ? `–${exercise.rep_max}` : ""}
        {suggestion && (
          <>
            {" "}
            · Sugestão: {suggestion.weightKg}kg × {suggestion.reps} (
            {REASON_LABEL[suggestion.reason]})
          </>
        )}
      </p>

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
              name={`${exercise.id}__weight__${i}`}
              className="min-w-0 flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-4 py-3 text-lg text-neutral-50 outline-none focus:border-neutral-400"
            />
            <span className="shrink-0 text-neutral-600">×</span>
            <input
              type="number"
              min="0"
              placeholder="reps"
              value={set.reps}
              onChange={(e) => update(i, "reps", e.target.value)}
              name={`${exercise.id}__reps__${i}`}
              className="min-w-0 flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-4 py-3 text-lg text-neutral-50 outline-none focus:border-neutral-400"
            />
          </div>
        ))}
      </div>
    </fieldset>
  );
}
