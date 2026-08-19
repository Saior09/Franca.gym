import {
  getWorkouts,
  getExercises,
  getExerciseVolumeHistory,
  getWorkoutExercisesVolumeHistory,
} from "@/lib/data";
import { Nav } from "@/app/nav";
import { Filters } from "./filters";
import { VolumeChart } from "./volume-chart";
import { MultiVolumeChart } from "./multi-volume-chart";
import { CATEGORICAL_COLORS, formatDate, formatVolume } from "./chart-utils";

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

            {selectedExercise ? (
              <ExerciseView exerciseId={selectedExercise.id} exerciseName={selectedExercise.name} />
            ) : (
              workoutId && <WorkoutView workoutId={workoutId} />
            )}
          </>
        )}
      </main>
    </>
  );
}

async function ExerciseView({ exerciseId, exerciseName }: { exerciseId: string; exerciseName: string }) {
  const points = await getExerciseVolumeHistory(exerciseId);

  return (
    <>
      <VolumeChart points={points} title={`Volume ao longo do tempo - ${exerciseName}`} />

      {points.length > 0 && (
        <div className="mt-6 flex flex-col gap-1">
          {points
            .slice()
            .reverse()
            .map((p) => (
              <div key={p.sessionId} className="rounded-lg border border-neutral-800 px-4 py-2 text-sm">
                <p className="mb-1 text-neutral-500">{formatDate(p.date)}</p>
                <p className="text-neutral-200">
                  {p.sets.map((s) => `${s.weightKg}×${s.reps}`).join(" ")}{" "}
                  <span className="text-neutral-500">- {formatVolume(p.volume)}kg</span>
                </p>
              </div>
            ))}
        </div>
      )}
    </>
  );
}

async function WorkoutView({ workoutId }: { workoutId: string }) {
  const { dates, series } = await getWorkoutExercisesVolumeHistory(workoutId);
  const coloredSeries = series.map((s, i) => ({
    id: s.exerciseId,
    name: s.exerciseName,
    color: CATEGORICAL_COLORS[i % CATEGORICAL_COLORS.length],
    points: s.points,
  }));

  return <MultiVolumeChart dates={dates} series={coloredSeries} title="Volume por exercício ao longo do tempo" />;
}
