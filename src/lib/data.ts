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
  increment_percent: number;
  min_increment_kg: number;
  active: boolean;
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

// Todos os exercícios do treino, incluindo arquivados. Usado pela tela de
// edição de treinos e pelo /progresso (histórico de exercício arquivado
// continua consultável).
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

// Só os ativos — é o que aparece na execução do treino do dia e entra nas
// sugestões de progressão. Trata `active` ausente (antes da migração da
// coluna) como ativo, pra nunca esvaziar o treino do dia por acidente.
export async function getActiveExercises(workoutId: string): Promise<Exercise[]> {
  const exercises = await getExercises(workoutId);
  return exercises.filter((e) => e.active !== false);
}

export async function updateWorkoutName(workoutId: string, name: string) {
  const db = supabaseServer();
  const { error } = await db.from("workouts").update({ name }).eq("id", workoutId);
  if (error) throw error;
}

export type ExerciseInput = {
  name: string;
  targetSets: number;
  repMin: number;
  repMax: number;
  incrementPercent: number;
  minIncrementKg: number;
};

export async function createExercise(workoutId: string, input: ExerciseInput) {
  const db = supabaseServer();
  const { data: existing, error: existingError } = await db
    .from("exercises")
    .select("sort_order")
    .eq("workout_id", workoutId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (existingError) throw existingError;

  const { error } = await db.from("exercises").insert({
    workout_id: workoutId,
    name: input.name,
    sort_order: (existing?.sort_order ?? 0) + 1,
    target_sets: input.targetSets,
    rep_min: input.repMin,
    rep_max: input.repMax,
    increment_percent: input.incrementPercent,
    min_increment_kg: input.minIncrementKg,
  });
  if (error) throw error;
}

export async function updateExercise(exerciseId: string, input: ExerciseInput) {
  const db = supabaseServer();
  const { error } = await db
    .from("exercises")
    .update({
      name: input.name,
      target_sets: input.targetSets,
      rep_min: input.repMin,
      rep_max: input.repMax,
      increment_percent: input.incrementPercent,
      min_increment_kg: input.minIncrementKg,
    })
    .eq("id", exerciseId);
  if (error) throw error;
}

export async function setExerciseActive(exerciseId: string, active: boolean) {
  const db = supabaseServer();
  const { error } = await db.from("exercises").update({ active }).eq("id", exerciseId);
  if (error) throw error;
}

export async function getExercise(exerciseId: string): Promise<Exercise | null> {
  const db = supabaseServer();
  const { data, error } = await db.from("exercises").select("*").eq("id", exerciseId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getSuggestionsForWorkout(
  workoutId: string
): Promise<Record<string, Suggestion | null>> {
  const db = supabaseServer();
  const exercises = await getActiveExercises(workoutId);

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
        incrementPercent: exercise.increment_percent,
        minIncrementKg: exercise.min_increment_kg,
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

export type VolumePoint = {
  sessionId: string;
  date: string;
  volume: number;
  sets: { weightKg: number; reps: number }[];
};

export async function getExerciseVolumeHistory(exerciseId: string): Promise<VolumePoint[]> {
  const db = supabaseServer();
  const { data, error } = await db
    .from("logged_sets")
    .select("weight_kg, reps, set_number, session_id, workout_sessions(performed_on)")
    .eq("exercise_id", exerciseId)
    .order("set_number");
  if (error) throw error;

  const bySession = new Map<string, VolumePoint>();
  for (const row of data ?? []) {
    const session = row.workout_sessions as unknown as { performed_on: string } | null;
    const date = session?.performed_on ?? "";
    const entry: VolumePoint = bySession.get(row.session_id) ?? {
      sessionId: row.session_id,
      date,
      volume: 0,
      sets: [],
    };
    entry.volume += Number(row.weight_kg) * row.reps;
    entry.sets.push({ weightKg: Number(row.weight_kg), reps: row.reps });
    bySession.set(row.session_id, entry);
  }

  return Array.from(bySession.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export type ExerciseVolumeSeries = {
  exerciseId: string;
  exerciseName: string;
  points: { date: string; volume: number }[];
};

export async function getWorkoutExercisesVolumeHistory(
  workoutId: string
): Promise<{ dates: string[]; series: ExerciseVolumeSeries[] }> {
  const db = supabaseServer();
  const exercises = await getExercises(workoutId);

  const { data: sessions, error: sessionsError } = await db
    .from("workout_sessions")
    .select("id, performed_on")
    .eq("workout_id", workoutId)
    .order("performed_on");
  if (sessionsError) throw sessionsError;

  const dates = (sessions ?? []).map((s) => s.performed_on);
  if (dates.length === 0) {
    return { dates: [], series: exercises.map((e) => ({ exerciseId: e.id, exerciseName: e.name, points: [] })) };
  }

  const { data: sets, error: setsError } = await db
    .from("logged_sets")
    .select("weight_kg, reps, session_id, exercise_id")
    .in(
      "session_id",
      (sessions ?? []).map((s) => s.id)
    );
  if (setsError) throw setsError;

  const volumeByExerciseSession = new Map<string, Map<string, number>>();
  for (const row of sets ?? []) {
    if (!volumeByExerciseSession.has(row.exercise_id)) {
      volumeByExerciseSession.set(row.exercise_id, new Map());
    }
    const bySession = volumeByExerciseSession.get(row.exercise_id)!;
    bySession.set(row.session_id, (bySession.get(row.session_id) ?? 0) + Number(row.weight_kg) * row.reps);
  }

  const series = exercises.map((exercise) => {
    const bySession = volumeByExerciseSession.get(exercise.id) ?? new Map();
    const points = (sessions ?? [])
      .filter((s) => bySession.has(s.id))
      .map((s) => ({ date: s.performed_on, volume: bySession.get(s.id)! }));
    return { exerciseId: exercise.id, exerciseName: exercise.name, points };
  });

  return { dates, series };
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
