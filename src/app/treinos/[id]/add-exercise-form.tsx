"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { createExerciseAction } from "./actions";

export function AddExerciseForm({ workoutId }: { workoutId: string }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-neutral-700 px-4 py-3 text-sm font-medium text-neutral-200 hover:border-neutral-500"
      >
        + Adicionar exercício
      </button>
    );
  }

  return (
    <form
      action={async (formData) => {
        await createExerciseAction(formData);
        setOpen(false);
      }}
      className="flex flex-col gap-3 rounded-lg border border-neutral-800 p-4"
    >
      <input type="hidden" name="workoutId" value={workoutId} />

      <input
        name="name"
        placeholder="Nome do exercício"
        required
        className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-50 outline-none focus:border-neutral-400"
      />

      <div className="flex items-center gap-2">
        <label className="flex-1 text-xs text-neutral-500">
          Séries
          <input
            name="targetSets"
            type="number"
            min={1}
            defaultValue={3}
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
            defaultValue={8}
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
            defaultValue={10}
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
            defaultValue={2.5}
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
            defaultValue={2.5}
            required
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-50 outline-none focus:border-neutral-400"
          />
        </label>
      </div>
      <p className="-mt-2 text-xs text-neutral-600">
        Incremento mínimo 0 = exercício sem carga (só reps, ex: abdominal no chão).
      </p>

      <div className="flex gap-2">
        <SubmitButton />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-neutral-700 px-4 py-2 text-sm text-neutral-300"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex-1 rounded-lg bg-neutral-50 px-4 py-2 text-sm font-medium text-neutral-950 disabled:opacity-50"
    >
      {pending ? "Adicionando..." : "Adicionar"}
    </button>
  );
}
