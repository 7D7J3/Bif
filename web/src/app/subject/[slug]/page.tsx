import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import SubjectView from "@/components/SubjectView";
import { requireVerified } from "@/lib/session";
import { findSubject } from "@/lib/subjects";

export default async function SubjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const subject = findSubject(slug);
  if (!subject) notFound();

  const { profile, supabase } = await requireVerified();
  const { data: rows } = await supabase
    .from("progress")
    .select("video_key")
    .eq("user_id", profile.id)
    .eq("subject", slug);

  const watched = (rows ?? []).map((r: { video_key: string }) => r.video_key);

  return (
    <>
      <Header profile={profile} />
      <main>
        <Link href="/">← Retour</Link>
        <h1>{subject.name}</h1>
        <SubjectView
          userId={profile.id}
          slug={subject.slug}
          chapters={subject.chapters}
          initialWatched={watched}
        />
      </main>
    </>
  );
}
