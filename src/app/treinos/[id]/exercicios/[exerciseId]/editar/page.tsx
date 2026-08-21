import { notFound } from "next/navigation";
import { getExercise } from "@/lib/data";
import { Nav } from "@/app/nav";
import { EditExerciseForm } from "./edit-exercise-form";

export const dynamic = "force-dynamic";

export default async function EditExercisePage({
  params,
}: {
  params: Promise<{ id: string; exerciseId: string }>;
}) {
  const { exerciseId } = await params;
  const exercise = await getExercise(exerciseId);
  if (!exercise) notFound();

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-8">
        <p className="mb-1 text-sm text-neutral-500">Editando exercício</p>
        <h1 className="mb-6 text-2xl font-semibold text-neutral-50">{exercise.name}</h1>
        <EditExerciseForm exercise={exercise} />
      </main>
    </>
  );
}
