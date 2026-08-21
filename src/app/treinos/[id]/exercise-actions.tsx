"use client";

import { useTransition } from "react";
import { setExerciseActiveAction } from "./actions";

export function ArchiveButton({ exerciseId, workoutId }: { exerciseId: string; workoutId: string }) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (
      !confirm(
        "Remover esse exercício do treino? Ele some da tela de hoje e das sugestões, mas o histórico continua guardado — dá pra reativar depois."
      )
    ) {
      return;
    }
    startTransition(async () => {
      await setExerciseActiveAction(exerciseId, workoutId, false);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="text-xs text-red-400 hover:text-red-300 disabled:opacity-50"
    >
      {pending ? "Removendo..." : "Remover"}
    </button>
  );
}

export function RestoreButton({ exerciseId, workoutId }: { exerciseId: string; workoutId: string }) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await setExerciseActiveAction(exerciseId, workoutId, true);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="text-xs text-neutral-400 hover:text-neutral-200 disabled:opacity-50"
    >
      {pending ? "Reativando..." : "Reativar"}
    </button>
  );
}
