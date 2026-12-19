export type Status = "pending" | "verified" | "blocked";
export type Role = "student" | "admin";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  status: Status;
  role: Role;
  created_at: string;
}

export interface AdminUser extends Profile {
  watched_count: number;
}
