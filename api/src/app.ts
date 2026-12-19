import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import type { SupabaseClient } from "@supabase/supabase-js";

const STATUSES = ["pending", "verified", "blocked"] as const;
type Status = (typeof STATUSES)[number];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface AuthedRequest extends Request {
  adminId?: string;
}

export function createApp(supabase: SupabaseClient, corsOrigin: string) {
  const app = express();
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  async function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) return res.status(401).json({ error: "Token manquant" });

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) return res.status(401).json({ error: "Token invalide" });

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", data.user.id)
      .single();

    if (!profile || profile.role !== "admin" || profile.status !== "verified") {
      return res.status(403).json({ error: "Accès refusé" });
    }

    req.adminId = data.user.id;
    next();
  }

  app.get("/admin/users", requireAdmin, async (_req, res) => {
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) return res.status(500).json({ error: error.message });

    const { data: progress, error: progressError } = await supabase
      .from("progress")
      .select("user_id");
    if (progressError) return res.status(500).json({ error: progressError.message });

    const counts = new Map<string, number>();
    (progress ?? []).forEach((p) => counts.set(p.user_id, (counts.get(p.user_id) ?? 0) + 1));

    res.json({
      users: (profiles ?? []).map((p) => ({ ...p, watched_count: counts.get(p.id) ?? 0 })),
    });
  });

  app.patch("/admin/users/:id", requireAdmin, async (req: AuthedRequest, res) => {
    const id = String(req.params.id);
    const status = req.body?.status as Status;

    if (!UUID.test(id)) return res.status(400).json({ error: "Id invalide" });
    if (!STATUSES.includes(status)) return res.status(400).json({ error: "Statut invalide" });
    if (id === req.adminId) return res.status(400).json({ error: "Tu ne peux pas modifier ton propre compte" });

    const { error } = await supabase.from("profiles").update({ status }).eq("id", id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ ok: true });
  });

  app.delete("/admin/users/:id", requireAdmin, async (req: AuthedRequest, res) => {
    const id = String(req.params.id);

    if (!UUID.test(id)) return res.status(400).json({ error: "Id invalide" });
    if (id === req.adminId) return res.status(400).json({ error: "Tu ne peux pas supprimer ton propre compte" });

    const { error } = await supabase.auth.admin.deleteUser(id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ ok: true });
  });

  return app;
}
