import Link from "next/link";
import { logout } from "./actions";

export function Nav() {
  return (
    <nav className="flex items-center justify-between border-b border-neutral-800 px-4 py-3">
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
        <Link href="/" className="text-neutral-200 hover:text-white">
          Hoje
        </Link>
        <Link href="/historico" className="text-neutral-200 hover:text-white">
          Histórico
        </Link>
        <Link href="/progresso" className="text-neutral-200 hover:text-white">
          Progresso
        </Link>
        <Link href="/treinos" className="text-neutral-200 hover:text-white">
          Treinos
        </Link>
      </div>
      <form action={logout}>
        <button className="text-sm text-neutral-500 hover:text-neutral-300">
          Sair
        </button>
      </form>
    </nav>
  );
}
