import { SignOutButton } from "@/components/app/sign-out-button";

export function Topbar({
  companyName,
  userName,
}: {
  companyName: string;
  userName: string;
}) {
  return (
    <header className="flex h-16 flex-none items-center justify-between border-b border-border bg-white px-6">
      <div>
        <p className="text-sm font-semibold text-slate-900">{companyName}</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-slate-900">{userName}</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-light text-sm font-semibold text-brand-dark">
          {userName.charAt(0).toUpperCase()}
        </div>
        <SignOutButton />
      </div>
    </header>
  );
}
