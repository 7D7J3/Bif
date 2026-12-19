"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AdminUser, Status } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function callApi<T>(path: string, init?: RequestInit): Promise<T> {
  const { data } = await createClient().auth.getSession();
  const token = data.session?.access_token;
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token ?? ""}`,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Erreur ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export default function AdminPanel({ selfId }: { selfId: string }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await callApi<{ users: AdminUser[] }>("/admin/users");
      setUsers(res.users);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id: string, status: Status) {
    try {
      await callApi(`/admin/users/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function remove(id: string, email: string) {
    if (!confirm(`Supprimer ${email} ?`)) return;
    try {
      await callApi(`/admin/users/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const shown = users.filter((u) =>
    `${u.email} ${u.full_name ?? ""}`.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="card">
      <input placeholder="Rechercher…" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <p className="error" role="alert">{error}</p>
      {loading ? (
        <p className="muted">Chargement…</p>
      ) : (
        <table>
          <thead>
            <tr><th>Élève</th><th>Statut</th><th>Vidéos vues</th><th></th></tr>
          </thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.id}>
                <td>{u.full_name || "—"}<br /><span className="muted">{u.email}</span></td>
                <td><span className={`badge ${u.status}`}>{u.status}</span></td>
                <td>{u.watched_count}</td>
                <td>
                  {u.id !== selfId && (
                    <>
                      {u.status !== "verified" && <button onClick={() => setStatus(u.id, "verified")}>Valider</button>}{" "}
                      {u.status !== "blocked" && <button onClick={() => setStatus(u.id, "blocked")}>Bloquer</button>}{" "}
                      <button className="danger" onClick={() => remove(u.id, u.email)}>Supprimer</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
