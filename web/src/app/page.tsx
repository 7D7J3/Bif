import Link from "next/link";
import Header from "@/components/Header";
import { requireVerified } from "@/lib/session";
import { subjects } from "@/lib/subjects";

export default async function HomePage() {
  const { profile, supabase } = await requireVerified();

  const { data: rows } = await supabase
    .from("progress")
    .select("subject")
    .eq("user_id", profile.id);

  const watchedBySubject = new Map<string, number>();
  (rows ?? []).forEach((r: { subject: string }) =>
    watchedBySubject.set(r.subject, (watchedBySubject.get(r.subject) ?? 0) + 1)
  );

  return (
    <>
      <Header profile={profile} />
      <main>
        <h1>Mes matières</h1>
        <div className="grid">
          {subjects.map((s) => {
            const done = Math.min(watchedBySubject.get(s.slug) ?? 0, s.total);
            const pct = Math.round((done / s.total) * 100);
            return (
              <Link key={s.slug} href={`/subject/${s.slug}`} className="card">
                <h3 style={{ margin: 0 }}>{s.name}</h3>
                <p className="muted">{done} / {s.total} vidéos vues</p>
                <div className="bar"><span style={{ width: `${pct}%` }} /></div>
              </Link>
            );
          })}
        </div>
      </main>
    </>
  );
}
