import { getHistory } from "@/lib/data";
import { Nav } from "@/app/nav";

export const dynamic = "force-dynamic";

export default async function HistoricoPage() {
  const history = await getHistory();

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-8">
        <h1 className="mb-6 text-2xl font-semibold text-neutral-50">
          Histórico
        </h1>

        {history.length === 0 && (
          <p className="text-neutral-400">
            Nenhum treino registrado ainda.
          </p>
        )}

        <div className="flex flex-col gap-8">
          {history.map((exercise) => (
            <div key={exercise.exerciseId}>
              <h2 className="mb-3 font-medium text-neutral-50">
                {exercise.exerciseName}
              </h2>
              <div className="flex flex-col gap-2">
                {exercise.entries.map((entry, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg border border-neutral-800 px-4 py-2 text-sm"
                  >
                    <span className="text-neutral-500">
                      {formatDate(entry.date)}
                    </span>
                    <span className="text-neutral-200">
                      {entry.sets
                        .map((s) => `${s.weightKg}kg×${s.reps}`)
                        .join("  ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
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
