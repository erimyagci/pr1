"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-surface-muted hover:text-slate-900 cursor-pointer"
    >
      <LogOut size={16} strokeWidth={2} />
      Log out
    </button>
  );
}
