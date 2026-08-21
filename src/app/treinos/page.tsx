import Link from "next/link";
import { getWorkouts } from "@/lib/data";
import { Nav } from "@/app/nav";

export const dynamic = "force-dynamic";

export default async function TreinosPage() {
  const workouts = await getWorkouts();

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-8">
        <h1 className="mb-6 text-2xl font-semibold text-neutral-50">Treinos</h1>
        <div className="flex flex-col gap-2">
          {workouts.map((w) => (
            <Link
              key={w.id}
              href={`/treinos/${w.id}`}
              className="block rounded-lg border border-neutral-800 px-4 py-3 text-neutral-200 hover:border-neutral-600"
            >
              {w.name}
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
