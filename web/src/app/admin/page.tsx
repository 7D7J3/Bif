import Header from "@/components/Header";
import AdminPanel from "@/components/AdminPanel";
import { requireAdmin } from "@/lib/session";

export default async function AdminPage() {
  const { profile } = await requireAdmin();
  return (
    <>
      <Header profile={profile} />
      <main>
        <h1>Admin — Comptes</h1>
        <AdminPanel selfId={profile.id} />
      </main>
    </>
  );
}
