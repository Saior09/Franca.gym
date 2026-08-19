import { notFound } from "next/navigation";
import { getSessionDetail } from "@/lib/data";
import { Nav } from "@/app/nav";
import { EditSessionForm } from "./edit-form";

export const dynamic = "force-dynamic";

export default async function EditSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSessionDetail(id);
  if (!session) notFound();

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-8">
        <p className="mb-1 text-sm text-neutral-500">
          Editando treino do dia {formatDate(session.performedOn)}
        </p>
        <h1 className="mb-6 text-2xl font-semibold text-neutral-50">
          {session.workoutName}
        </h1>
        <EditSessionForm sessionId={session.id} exercises={session.exercises} />
      </main>
    </>
  );
}

function formatDate(iso: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
