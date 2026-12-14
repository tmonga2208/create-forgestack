"use client";

import Image from "next/image";
import Link from "next/link";

import LoginModal from "./login-popover";
import ProfileDropdown from "./profile-dropdown";
import { useUser } from "../context/usercontext";

export default function Navbar() {
  const { user, loading } = useUser();

  return (
    <header>
      <nav aria-label="Main" className="flex items-center justify-between p-4">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" width={40} height={40} alt="" priority />
          <span className="text-2xl font-bold">ForgeStack</span>
        </Link>
        <div>
          {loading ? (
            <div className="h-10 w-20 animate-pulse rounded-md bg-muted" aria-hidden="true" />
          ) : user ? (
            <ProfileDropdown
              photoURL={user.photoURL ?? ""}
              displayName={user.displayName ?? ""}
              email={user.email ?? ""}
            />
          ) : (
            <LoginModal />
          )}
        </div>
      </nav>
    </header>
  );
}
