"use client";

import { useTransition } from "react";
import { deleteSessionAction } from "./actions";

export function DeleteSessionButton({ sessionId }: { sessionId: string }) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!confirm("Excluir esse treino registrado? Essa ação não pode ser desfeita.")) {
      return;
    }
    startTransition(async () => {
      await deleteSessionAction(sessionId);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="flex-1 rounded-lg border border-red-900 px-4 py-3 font-medium text-red-400 hover:border-red-700 disabled:opacity-50"
    >
      {pending ? "Excluindo..." : "Excluir"}
    </button>
  );
}
