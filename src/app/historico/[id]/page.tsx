import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionDetail } from "@/lib/data";
import { Nav } from "@/app/nav";
import { DeleteSessionButton } from "./delete-button";

export const dynamic = "force-dynamic";

export default async function SessionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string }>;
}) {
  const { id } = await params;
  const { updated } = await searchParams;
  const session = await getSessionDetail(id);
  if (!session) notFound();

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-8">
        {updated && (
          <p className="mb-6 rounded-lg border border-emerald-900 bg-emerald-950 px-4 py-2 text-sm text-emerald-300">
            Alterações salvas!
          </p>
        )}
        <p className="mb-1 text-sm text-neutral-500">
          Treino do dia {formatDate(session.performedOn)}
        </p>
        <h1 className="mb-6 text-2xl font-semibold text-neutral-50">
          {session.workoutName}
        </h1>

        <div className="flex flex-col gap-6">
          {session.exercises.map((exercise) => (
            <div key={exercise.exerciseId}>
              <h2 className="mb-2 font-medium text-neutral-50">{exercise.exerciseName}</h2>
              <div className="flex flex-col gap-1">
                {exercise.sets.map((set) => (
                  <div
                    key={set.setNumber}
                    className="flex items-center gap-3 rounded-lg border border-neutral-800 px-4 py-2 text-sm"
                  >
                    <span className="text-neutral-500">{set.setNumber}</span>
                    <span className="text-neutral-200">
                      {set.weightKg}kg × {set.reps}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-3">
          <Link
            href={`/historico/${session.id}/editar`}
            className="flex-1 rounded-lg border border-neutral-700 px-4 py-3 text-center font-medium text-neutral-200 hover:border-neutral-500"
          >
            Editar
          </Link>
          <DeleteSessionButton sessionId={session.id} />
        </div>
      </main>
    </>
  );
}

function formatDate(iso: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
