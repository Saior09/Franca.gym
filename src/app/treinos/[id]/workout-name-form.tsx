"use client";

import { useState } from "react";
import { updateWorkoutNameAction } from "./actions";

export function WorkoutNameForm({ workoutId, name }: { workoutId: string; name: string }) {
  const [editing, setEditing] = useState(false);

  if (!editing) {
    return (
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-neutral-50">{name}</h1>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-sm text-neutral-400 hover:text-neutral-200"
        >
          Renomear
        </button>
      </div>
    );
  }

  return (
    <form
      action={async (formData) => {
        await updateWorkoutNameAction(formData);
        setEditing(false);
      }}
      className="mb-6 flex items-center gap-2"
    >
      <input type="hidden" name="workoutId" value={workoutId} />
      <input
        name="name"
        defaultValue={name}
        autoFocus
        className="min-w-0 flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-lg text-neutral-50 outline-none focus:border-neutral-400"
      />
      <button type="submit" className="shrink-0 rounded-lg bg-neutral-50 px-3 py-2 text-sm font-medium text-neutral-950">
        Salvar
      </button>
    </form>
  );
}
