export type ExerciseTarget = {
  targetSets: number;
  repMin: number;
  repMax: number;
  incrementPercent: number;
  minIncrementKg: number;
};

export type LoggedSet = {
  setNumber: number;
  weightKg: number;
  reps: number;
};

export type Suggestion = {
  weightKg: number;
  reps: number;
  reason: "primeira_vez" | "subiu_peso" | "subiu_reps" | "segurando_reps" | "repetir";
};

// Quantas reps além do teto da faixa a sugestão deixa passar antes de forçar
// o pulo de peso, quando o próximo peso carregável excede demais o alvo ideal.
const EXTENDED_REP_BUFFER = 2;

// Acima dessa razão (próximo peso carregável ÷ aumento ideal em %), a
// sugestão prefere segurar reps estendidas em vez de forçar o pulo.
const OVERSHOOT_THRESHOLD = 2;

/**
 * Progressão dupla com % de carga e incremento mínimo real (anilha/halter/
 * pino de máquina disponível):
 *
 * 1. Bate o teto da faixa em todas as séries → calcula o alvo ideal (%) e o
 *    próximo peso realmente carregável (peso atual + incremento mínimo).
 * 2. Se o próximo peso carregável não excede muito o alvo ideal (razão de
 *    excesso ≤ OVERSHOOT_THRESHOLD), pula direto e volta pro piso da faixa.
 * 3. Se excede demais, segura a carga e sobe reps além do teto original, até
 *    um teto estendido (repMax + EXTENDED_REP_BUFFER).
 * 4. Bateu o teto estendido → força o pulo de peso na sugestão seguinte,
 *    independente da razão de excesso.
 *
 * Exercícios sem carga real (minIncrementKg = 0, ex: abdominal só com o
 * corpo) ignoram peso inteiramente e só sobem reps dentro da faixa normal.
 */
export function suggestNext(
  target: ExerciseTarget,
  lastSets: LoggedSet[]
): Suggestion | null {
  if (lastSets.length === 0) {
    return null; // sem histórico, usuário define a carga inicial
  }

  if (target.minIncrementKg <= 0) {
    return suggestBodyweight(target, lastSets);
  }

  const lastWeight = Math.max(...lastSets.map((s) => s.weightKg));
  const hitAllSets = lastSets.length >= target.targetSets;
  const minRepsAchieved = Math.min(...lastSets.map((s) => s.reps));
  const extendedCeiling = target.repMax + EXTENDED_REP_BUFFER;
  const allHitRepMax = hitAllSets && lastSets.every((s) => s.reps >= target.repMax);

  if (!allHitRepMax) {
    // Ainda subindo reps dentro da faixa normal (nem todas as séries
    // bateram o teto, então minRepsAchieved necessariamente está abaixo dele).
    const nextReps = Math.min(target.repMax, minRepsAchieved + 1);
    return {
      weightKg: lastWeight,
      reps: nextReps,
      reason: nextReps > minRepsAchieved ? "subiu_reps" : "repetir",
    };
  }

  const { nextWeight, overshootRatio } = computeNextWeight(target, lastWeight);

  if (minRepsAchieved >= extendedCeiling) {
    return { weightKg: nextWeight, reps: target.repMin, reason: "subiu_peso" };
  }

  if (overshootRatio <= OVERSHOOT_THRESHOLD) {
    return { weightKg: nextWeight, reps: target.repMin, reason: "subiu_peso" };
  }

  const nextReps = Math.min(extendedCeiling, minRepsAchieved + 1);
  return { weightKg: lastWeight, reps: nextReps, reason: "segurando_reps" };
}

function suggestBodyweight(target: ExerciseTarget, lastSets: LoggedSet[]): Suggestion {
  const lastWeight = Math.max(...lastSets.map((s) => s.weightKg));
  const hitAllSets = lastSets.length >= target.targetSets;
  const allHitTop = hitAllSets && lastSets.every((s) => s.reps >= target.repMax);
  const minRepsAchieved = Math.min(...lastSets.map((s) => s.reps));

  if (allHitTop) {
    return { weightKg: lastWeight, reps: target.repMin, reason: "repetir" };
  }

  const nextReps = Math.min(target.repMax, minRepsAchieved + 1);
  return {
    weightKg: lastWeight,
    reps: nextReps,
    reason: nextReps > minRepsAchieved ? "subiu_reps" : "repetir",
  };
}

function computeNextWeight(target: ExerciseTarget, lastWeight: number) {
  const rawIncrement = lastWeight * (target.incrementPercent / 100);
  // Passos a partir do peso ATUAL, não de múltiplos absolutos do incremento
  // (uma máquina de 60kg com pino de 7kg pula pra 67kg, não pro múltiplo de
  // 7 mais próximo de 60).
  const steps = Math.max(1, Math.ceil(rawIncrement / target.minIncrementKg - 1e-9));
  const nextWeight = round(lastWeight + steps * target.minIncrementKg);
  const overshootRatio = rawIncrement > 0 ? (nextWeight - lastWeight) / rawIncrement : Infinity;
  return { nextWeight, overshootRatio };
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}
