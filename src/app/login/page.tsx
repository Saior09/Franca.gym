import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-neutral-950 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-neutral-800 bg-neutral-900 p-8">
        <h1 className="mb-1 text-xl font-semibold text-neutral-50">
          Gym Tracker
        </h1>
        <p className="mb-6 text-sm text-neutral-400">
          Digite seu código de acesso.
        </p>
        <LoginForm next={next ?? "/"} />
      </div>
    </main>
  );
}
