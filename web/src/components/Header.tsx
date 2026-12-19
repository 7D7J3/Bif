import Link from "next/link";
import LogoutButton from "./LogoutButton";
import type { Profile } from "@/types";

export default function Header({ profile }: { profile: Profile }) {
  return (
    <header className="top">
      <Link href="/"><strong>Bac-Info 3al-Tayer</strong></Link>
      <nav>
        {profile.role === "admin" && <Link href="/admin">Admin</Link>}
        <span className="muted">{profile.full_name || profile.email}</span>
        <LogoutButton />
      </nav>
    </header>
  );
}
