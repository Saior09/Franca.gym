import { notFound } from "next/navigation";
import { getWorkout, getActiveExercises, getSuggestionsForWorkout } from "@/lib/data";
import { Nav } from "@/app/nav";
import { WorkoutForm } from "./workout-form";

export const dynamic = "force-dynamic";

export default async function WorkoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const workout = await getWorkout(id);
  if (!workout) notFound();

  const exercises = await getActiveExercises(id);
  const suggestions = await getSuggestionsForWorkout(id);

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-8">
        <p className="mb-1 text-sm text-neutral-500">Treino</p>
        <h1 className="mb-6 text-2xl font-semibold text-neutral-50">
          {workout.name}
        </h1>
        <WorkoutForm
          workoutId={workout.id}
          exercises={exercises}
          suggestions={suggestions}
        />
      </main>
    </>
  );
}
