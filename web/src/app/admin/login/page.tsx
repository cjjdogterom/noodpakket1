import { site } from "@/config/site";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Inloggen" };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ terug?: string }> }) {
  const { terug } = await searchParams;
  return (
    <div className="mx-auto max-w-sm py-16">
      <div className="rounded-2xl border-2 border-line bg-surface p-7">
        <h1 className="font-display text-2xl font-bold">Beheer</h1>
        <p className="mt-1 text-sm text-muted">Log in met het admin-wachtwoord van {site.name}.</p>
        <LoginForm terug={terug} />
      </div>
    </div>
  );
}
