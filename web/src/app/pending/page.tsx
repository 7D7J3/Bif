import { redirect } from "next/navigation";
import Header from "@/components/Header";
import { requireProfile } from "@/lib/session";

export default async function PendingPage() {
  const { profile } = await requireProfile();
  if (profile.status === "verified") redirect("/");

  return (
    <>
      <Header profile={profile} />
      <main>
        <div className="card">
          {profile.status === "blocked" ? (
            <h2>Ton compte est bloqué.</h2>
          ) : (
            <>
              <h2>Compte en attente de validation</h2>
              <p className="muted">
                L&apos;admin doit valider ton compte avant que tu puisses voir les cours.
              </p>
            </>
          )}
        </div>
      </main>
    </>
  );
}
