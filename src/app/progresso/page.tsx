import {
  getWorkouts,
  getExercises,
  getWorkoutVolumeHistory,
  getExerciseVolumeHistory,
} from "@/lib/data";
import { Nav } from "@/app/nav";
import { Filters } from "./filters";
import { VolumeChart } from "./volume-chart";

export const dynamic = "force-dynamic";

export default async function ProgressoPage({
  searchParams,
}: {
  searchParams: Promise<{ workoutId?: string; exerciseId?: string }>;
}) {
  const { workoutId: workoutIdParam, exerciseId } = await searchParams;
  const workouts = await getWorkouts();
  const workoutId = workoutIdParam ?? workouts[0]?.id;
  const exercises = workoutId ? await getExercises(workoutId) : [];
  const selectedExercise = exercises.find((e) => e.id === exerciseId);

  const points =
    selectedExercise && exerciseId
      ? await getExerciseVolumeHistory(exerciseId)
      : workoutId
        ? await getWorkoutVolumeHistory(workoutId)
        : [];

  const selectedWorkout = workouts.find((w) => w.id === workoutId);

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-8">
        <h1 className="mb-6 text-2xl font-semibold text-neutral-50">Progresso</h1>

        {workouts.length === 0 ? (
          <p className="text-neutral-400">Nenhum treino cadastrado.</p>
        ) : (
          <>
            <Filters
              workouts={workouts.map((w) => ({ id: w.id, name: w.name }))}
              exercises={exercises.map((e) => ({ id: e.id, name: e.name }))}
              selectedWorkoutId={workoutId}
              selectedExerciseId={selectedExercise?.id ?? null}
            />

            <p className="mb-3 text-sm text-neutral-500">
              Volume total (peso × reps) ·{" "}
              {selectedExercise ? selectedExercise.name : selectedWorkout?.name}
            </p>

            <VolumeChart
              points={points}
              title={`Volume ao longo do tempo${selectedExercise ? ` - ${selectedExercise.name}` : ""}`}
            />

            {points.length > 0 && (
              <div className="mt-6 flex flex-col gap-1">
                {points
                  .slice()
                  .reverse()
                  .map((p) => (
                    <div
                      key={p.sessionId}
                      className="flex items-center justify-between rounded-lg border border-neutral-800 px-4 py-2 text-sm"
                    >
                      <span className="text-neutral-500">{formatDate(p.date)}</span>
                      <span className="text-neutral-200">
                        {p.volume.toLocaleString("pt-BR")} kg
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}

function formatDate(iso: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
