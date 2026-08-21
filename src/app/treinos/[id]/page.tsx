import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkout, getExercises } from "@/lib/data";
import { Nav } from "@/app/nav";
import { WorkoutNameForm } from "./workout-name-form";
import { AddExerciseForm } from "./add-exercise-form";
import { ArchiveButton, RestoreButton } from "./exercise-actions";

export const dynamic = "force-dynamic";

export default async function EditWorkoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const workout = await getWorkout(id);
  if (!workout) notFound();

  const exercises = await getExercises(id);
  const active = exercises.filter((e) => e.active !== false);
  const archived = exercises.filter((e) => e.active === false);

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-8">
        <WorkoutNameForm workoutId={workout.id} name={workout.name} />

        <div className="flex flex-col gap-2">
          {active.map((exercise) => (
            <div
              key={exercise.id}
              className="flex items-center justify-between rounded-lg border border-neutral-800 px-4 py-3"
            >
              <div>
                <p className="font-medium text-neutral-50">{exercise.name}</p>
                <p className="text-xs text-neutral-500">
                  {exercise.target_sets}×{exercise.rep_min}
                  {exercise.rep_max !== exercise.rep_min ? `–${exercise.rep_max}` : ""} · {exercise.increment_percent}%
                  {exercise.min_increment_kg > 0 ? ` (mín. ${exercise.min_increment_kg}kg)` : " (sem carga)"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Link
                  href={`/treinos/${workout.id}/exercicios/${exercise.id}/editar`}
                  className="text-xs text-neutral-400 hover:text-neutral-200"
                >
                  Editar
                </Link>
                <ArchiveButton exerciseId={exercise.id} workoutId={workout.id} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <AddExerciseForm workoutId={workout.id} />
        </div>

        {archived.length > 0 && (
          <div className="mt-8">
            <p className="mb-2 text-sm text-neutral-500">Arquivados</p>
            <div className="flex flex-col gap-2">
              {archived.map((exercise) => (
                <div
                  key={exercise.id}
                  className="flex items-center justify-between rounded-lg border border-neutral-900 px-4 py-3 opacity-60"
                >
                  <p className="text-neutral-400">{exercise.name}</p>
                  <RestoreButton exerciseId={exercise.id} workoutId={workout.id} />
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
