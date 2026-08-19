import Link from "next/link";
import { getSessions } from "@/lib/data";
import { Nav } from "@/app/nav";

export const dynamic = "force-dynamic";

export default async function HistoricoPage() {
  const sessions = await getSessions();

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-8">
        <h1 className="mb-6 text-2xl font-semibold text-neutral-50">
          Histórico
        </h1>

        {sessions.length === 0 && (
          <p className="text-neutral-400">Nenhum treino registrado ainda.</p>
        )}

        <div className="flex flex-col gap-2">
          {sessions.map((session) => (
            <Link
              key={session.id}
              href={`/historico/${session.id}`}
              className="block rounded-lg border border-neutral-800 px-4 py-3 hover:border-neutral-600"
            >
              <p className="text-xs text-neutral-500">
                Treino do dia {formatDate(session.performedOn)}
              </p>
              <p className="font-medium text-neutral-50">{session.workoutName}</p>
            </Link>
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
