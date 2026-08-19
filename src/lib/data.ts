import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { suggestNext, type Suggestion } from "@/lib/progression";

export type Workout = {
  id: string;
  name: string;
  day_of_week: number;
  sort_order: number;
};

export type Exercise = {
  id: string;
  workout_id: string;
  name: string;
  sort_order: number;
  target_sets: number;
  rep_min: number;
  rep_max: number;
  increment_kg: number;
};

export async function getWorkouts(): Promise<Workout[]> {
  const db = supabaseServer();
  const { data, error } = await db
    .from("workouts")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return data;
}

export async function getWorkout(id: string): Promise<Workout | null> {
  const db = supabaseServer();
  const { data, error } = await db
    .from("workouts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getExercises(workoutId: string): Promise<Exercise[]> {
  const db = supabaseServer();
  const { data, error } = await db
    .from("exercises")
    .select("*")
    .eq("workout_id", workoutId)
    .order("sort_order");
  if (error) throw error;
  return data;
}

export async function getSuggestionsForWorkout(
  workoutId: string
): Promise<Record<string, Suggestion | null>> {
  const db = supabaseServer();
  const exercises = await getExercises(workoutId);

  const { data: lastSession } = await db
    .from("workout_sessions")
    .select("id, performed_on")
    .eq("workout_id", workoutId)
    .order("performed_on", { ascending: false })
    .limit(1)
    .maybeSingle();

  const results: Record<string, Suggestion | null> = {};

  if (!lastSession) {
    for (const exercise of exercises) results[exercise.id] = null;
    return results;
  }

  for (const exercise of exercises) {
    const { data: lastSets, error } = await db
      .from("logged_sets")
      .select("set_number, weight_kg, reps")
      .eq("session_id", lastSession.id)
      .eq("exercise_id", exercise.id)
      .order("set_number");
    if (error) throw error;

    results[exercise.id] = suggestNext(
      {
        targetSets: exercise.target_sets,
        repMin: exercise.rep_min,
        repMax: exercise.rep_max,
        incrementKg: exercise.increment_kg,
      },
      (lastSets ?? []).map((s) => ({
        setNumber: s.set_number,
        weightKg: Number(s.weight_kg),
        reps: s.reps,
      }))
    );
  }

  return results;
}

export async function saveSession(
  workoutId: string,
  entries: { exerciseId: string; sets: { weightKg: number; reps: number }[] }[]
) {
  const db = supabaseServer();

  const { data: session, error: sessionError } = await db
    .from("workout_sessions")
    .insert({ workout_id: workoutId })
    .select("id")
    .single();
  if (sessionError) throw sessionError;

  const rows = entries.flatMap((entry) =>
    entry.sets.map((set, i) => ({
      session_id: session.id,
      exercise_id: entry.exerciseId,
      set_number: i + 1,
      weight_kg: set.weightKg,
      reps: set.reps,
    }))
  );

  if (rows.length > 0) {
    const { error: setsError } = await db.from("logged_sets").insert(rows);
    if (setsError) throw setsError;
  }

  return session.id;
}

export type ExerciseHistory = {
  exerciseId: string;
  exerciseName: string;
  entries: {
    date: string;
    sets: { reps: number; weightKg: number }[];
  }[];
};

export async function getHistory(): Promise<ExerciseHistory[]> {
  const db = supabaseServer();

  const { data: exercises, error: exError } = await db
    .from("exercises")
    .select("id, name, sort_order, workout_id")
    .order("sort_order");
  if (exError) throw exError;

  const history: ExerciseHistory[] = [];

  for (const exercise of exercises) {
    const { data: sets, error } = await db
      .from("logged_sets")
      .select("reps, weight_kg, set_number, session_id, workout_sessions(performed_on)")
      .eq("exercise_id", exercise.id)
      .order("set_number");
    if (error) throw error;

    const bySession = new Map<string, { date: string; sets: { reps: number; weightKg: number }[] }>();
    for (const row of sets ?? []) {
      const session = row.workout_sessions as unknown as { performed_on: string } | null;
      const date = session?.performed_on ?? "";
      if (!bySession.has(row.session_id)) {
        bySession.set(row.session_id, { date, sets: [] });
      }
      bySession.get(row.session_id)!.sets.push({ reps: row.reps, weightKg: Number(row.weight_kg) });
    }

    const entries = Array.from(bySession.values()).sort((a, b) =>
      b.date.localeCompare(a.date)
    );

    if (entries.length > 0) {
      history.push({ exerciseId: exercise.id, exerciseName: exercise.name, entries });
    }
  }

  return history;
}
