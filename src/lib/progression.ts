export type ExerciseTarget = {
  targetSets: number;
  repMin: number;
  repMax: number;
  incrementKg: number;
};

export type LoggedSet = {
  setNumber: number;
  weightKg: number;
  reps: number;
};

export type Suggestion = {
  weightKg: number;
  reps: number;
  reason: "primeira_vez" | "subiu_peso" | "subiu_reps" | "repetir";
};

/**
 * Progressão dupla: sobe reps até o topo da faixa em todas as séries;
 * quando todas as séries batem o topo, sobe o peso e volta pro piso da faixa.
 */
export function suggestNext(
  target: ExerciseTarget,
  lastSets: LoggedSet[]
): Suggestion | null {
  if (lastSets.length === 0) {
    return null; // sem histórico, usuário define a carga inicial
  }

  const lastWeight = Math.max(...lastSets.map((s) => s.weightKg));
  const hitAllSets = lastSets.length >= target.targetSets;
  const allHitTop = hitAllSets && lastSets.every((s) => s.reps >= target.repMax);

  if (allHitTop) {
    return {
      weightKg: round(lastWeight + target.incrementKg),
      reps: target.repMin,
      reason: "subiu_peso",
    };
  }

  const minRepsAchieved = Math.min(...lastSets.map((s) => s.reps));
  const nextReps = Math.min(target.repMax, minRepsAchieved + 1);

  return {
    weightKg: lastWeight,
    reps: nextReps,
    reason: nextReps > minRepsAchieved ? "subiu_reps" : "repetir",
  };
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}
