"use client";

import { useRouter, usePathname } from "next/navigation";

type Option = { id: string; name: string };

export function Filters({
  workouts,
  exercises,
  selectedWorkoutId,
  selectedExerciseId,
}: {
  workouts: Option[];
  exercises: Option[];
  selectedWorkoutId: string;
  selectedExerciseId: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();

  function goTo(workoutId: string, exerciseId: string | null) {
    const params = new URLSearchParams({ workoutId });
    if (exerciseId) params.set("exerciseId", exerciseId);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="mb-6 flex flex-col gap-2">
      <select
        value={selectedWorkoutId}
        onChange={(e) => goTo(e.target.value, null)}
        className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-3 text-neutral-50 outline-none focus:border-neutral-400"
      >
        {workouts.map((w) => (
          <option key={w.id} value={w.id}>
            {w.name}
          </option>
        ))}
      </select>
      <select
        value={selectedExerciseId ?? ""}
        onChange={(e) => goTo(selectedWorkoutId, e.target.value || null)}
        className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-3 text-neutral-50 outline-none focus:border-neutral-400"
      >
        <option value="">Todos os exercícios (volume do treino)</option>
        {exercises.map((ex) => (
          <option key={ex.id} value={ex.id}>
            {ex.name}
          </option>
        ))}
      </select>
    </div>
  );
}
