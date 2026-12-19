"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { videoKey } from "@/lib/subjects";

interface Props {
  userId: string;
  slug: string;
  chapters: Record<string, string[]>;
  initialWatched: string[];
}

export default function SubjectView({ userId, slug, chapters, initialWatched }: Props) {
  const [watched, setWatched] = useState(() => new Set(initialWatched));
  const [current, setCurrent] = useState<{ chapter: string; id: string } | null>(null);
  const [error, setError] = useState("");

  async function toggle(chapter: string, id: string) {
    const key = videoKey(chapter, id);
    const isWatched = watched.has(key);
    const supabase = createClient();

    const next = new Set(watched);
    if (isWatched) next.delete(key);
    else next.add(key);
    setWatched(next);
    setError("");

    const query = isWatched
      ? supabase.from("progress").delete().match({ user_id: userId, subject: slug, video_key: key })
      : supabase.from("progress").upsert({ user_id: userId, subject: slug, video_key: key });

    const { error } = await query;
    if (error) {
      setWatched(watched);
      setError("Impossible d'enregistrer ta progression.");
    }
  }

  return (
    <div>
      {current && (
        <div style={{ marginBottom: "1rem" }}>
          <iframe
            className="player"
            src={`https://www.youtube-nocookie.com/embed/${current.id}`}
            title="Vidéo du cours"
            allow="accelerometer; encrypted-media; picture-in-picture"
            allowFullScreen
          />
          <button onClick={() => toggle(current.chapter, current.id)}>
            {watched.has(videoKey(current.chapter, current.id)) ? "Marquer non vue" : "Marquer comme vue"}
          </button>
        </div>
      )}
      <p className="error" role="alert">{error}</p>

      {Object.entries(chapters).map(([chapter, ids]) => (
        <section key={chapter}>
          <h3>{chapter}</h3>
          <div className="videos">
            {ids.map((id, i) => {
              const done = watched.has(videoKey(chapter, id));
              const active = current?.chapter === chapter && current.id === id;
              return (
                <button
                  key={`${id}-${i}`}
                  className={done ? "done" : ""}
                  aria-pressed={active}
                  onClick={() => setCurrent({ chapter, id })}
                >
                  Vidéo {i + 1}
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
