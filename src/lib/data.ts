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

export type SessionSummary = {
  id: string;
  performedOn: string;
  workoutId: string;
  workoutName: string;
};

export async function getSessions(): Promise<SessionSummary[]> {
  const db = supabaseServer();
  const { data, error } = await db
    .from("workout_sessions")
    .select("id, performed_on, workout_id, workouts(name)")
    .order("performed_on", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    performedOn: row.performed_on,
    workoutId: row.workout_id,
    workoutName: (row.workouts as unknown as { name: string } | null)?.name ?? "",
  }));
}

export type SessionDetail = {
  id: string;
  performedOn: string;
  workoutId: string;
  workoutName: string;
  exercises: {
    exerciseId: string;
    exerciseName: string;
    sets: { setNumber: number; weightKg: number; reps: number }[];
  }[];
};

export async function getSessionDetail(sessionId: string): Promise<SessionDetail | null> {
  const db = supabaseServer();

  const { data: session, error: sessionError } = await db
    .from("workout_sessions")
    .select("id, performed_on, workout_id, workouts(name)")
    .eq("id", sessionId)
    .maybeSingle();
  if (sessionError) throw sessionError;
  if (!session) return null;

  const { data: sets, error: setsError } = await db
    .from("logged_sets")
    .select("set_number, weight_kg, reps, exercise_id, exercises(name, sort_order)")
    .eq("session_id", sessionId)
    .order("set_number");
  if (setsError) throw setsError;

  const byExercise = new Map<
    string,
    { exerciseName: string; sortOrder: number; sets: { setNumber: number; weightKg: number; reps: number }[] }
  >();
  for (const row of sets ?? []) {
    const exercise = row.exercises as unknown as { name: string; sort_order: number } | null;
    if (!byExercise.has(row.exercise_id)) {
      byExercise.set(row.exercise_id, {
        exerciseName: exercise?.name ?? "",
        sortOrder: exercise?.sort_order ?? 0,
        sets: [],
      });
    }
    byExercise
      .get(row.exercise_id)!
      .sets.push({ setNumber: row.set_number, weightKg: Number(row.weight_kg), reps: row.reps });
  }

  const exercises = Array.from(byExercise.entries())
    .sort((a, b) => a[1].sortOrder - b[1].sortOrder)
    .map(([exerciseId, v]) => ({
      exerciseId,
      exerciseName: v.exerciseName,
      sets: v.sets,
    }));

  return {
    id: session.id,
    performedOn: session.performed_on,
    workoutId: session.workout_id,
    workoutName: (session.workouts as unknown as { name: string } | null)?.name ?? "",
    exercises,
  };
}

export async function deleteSession(sessionId: string) {
  const db = supabaseServer();
  const { error } = await db.from("workout_sessions").delete().eq("id", sessionId);
  if (error) throw error;
}

export async function updateSessionSets(
  sessionId: string,
  entries: { exerciseId: string; sets: { weightKg: number; reps: number }[] }[]
) {
  const db = supabaseServer();

  const { error: deleteError } = await db.from("logged_sets").delete().eq("session_id", sessionId);
  if (deleteError) throw deleteError;

  const rows = entries.flatMap((entry) =>
    entry.sets.map((set, i) => ({
      session_id: sessionId,
      exercise_id: entry.exerciseId,
      set_number: i + 1,
      weight_kg: set.weightKg,
      reps: set.reps,
    }))
  );

  if (rows.length > 0) {
    const { error: insertError } = await db.from("logged_sets").insert(rows);
    if (insertError) throw insertError;
  }
}
