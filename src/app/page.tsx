import Link from "next/link";
import { getWorkouts } from "@/lib/data";
import { Nav } from "./nav";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ logged?: string }>;
}) {
  const workouts = await getWorkouts();
  const today = new Date().getDay();
  const todayWorkout = workouts.find((w) => w.day_of_week === today);
  const { logged } = await searchParams;

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-8">
        {logged && (
          <p className="mb-6 rounded-lg border border-emerald-900 bg-emerald-950 px-4 py-2 text-sm text-emerald-300">
            Treino salvo!
          </p>
        )}
        {todayWorkout ? (
          <div className="mb-8">
            <p className="mb-1 text-sm text-neutral-500">Treino de hoje</p>
            <h1 className="mb-4 text-2xl font-semibold text-neutral-50">
              {todayWorkout.name}
            </h1>
            <Link
              href={`/treino/${todayWorkout.id}`}
              className="inline-block rounded-lg bg-neutral-50 px-5 py-3 font-medium text-neutral-950"
            >
              Iniciar treino
            </Link>
          </div>
        ) : (
          <p className="mb-8 text-neutral-400">
            Hoje não é dia de treino programado. Pode iniciar outro abaixo se quiser.
          </p>
        )}

        <p className="mb-2 text-sm text-neutral-500">Todos os treinos</p>
        <ul className="flex flex-col gap-2">
          {workouts.map((w) => (
            <li key={w.id}>
              <Link
                href={`/treino/${w.id}`}
                className="block rounded-lg border border-neutral-800 px-4 py-3 text-neutral-200 hover:border-neutral-600"
              >
                {w.name}
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
