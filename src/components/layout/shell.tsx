"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, Waves, LogOut, type LucideIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
export interface NavItem { href: string; label: string; icon: LucideIcon }
export function Shell({ nav, title, userName, children }: { nav: NavItem[]; title: string; userName: string; children: React.ReactNode }) {
  const path = usePathname(), router = useRouter(), [open, setOpen] = useState(false);
  const logout = async () => { await authClient.signOut(); router.push("/login"); };
  const side = (
    <nav aria-label={`${title} navigation`} className="flex h-full flex-col gap-1 p-4">
      <Link href="/" className="mb-4 flex items-center gap-2 font-semibold"><Waves className="size-5 text-primary" />FloodWatch <span className="text-xs text-muted">{title}</span></Link>
      {nav.map(({ href, label, icon: I }) => (
        <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href ? "page" : undefined}
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${path === href ? "bg-primary/10 text-primary" : "text-muted hover:bg-white/5 hover:text-fg"}`}><I className="size-4" />{label}</Link>
      ))}
      <button onClick={logout} className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-white/5"><LogOut className="size-4" />Logout</button>
    </nav>
  );
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-sidebar lg:block">{side}</aside>
      {open && <div className="fixed inset-0 z-40 lg:hidden"><div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} /><aside className="relative h-full w-64 bg-sidebar">{side}</aside></div>}
      <div className="min-w-0">
        <header className="flex items-center gap-3 border-b border-line px-4 py-3">
          <button className="lg:hidden" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
          <h1 className="text-lg font-semibold">{nav.find((n) => n.href === path)?.label ?? title}</h1>
          <span className="ml-auto text-sm text-muted">{userName}</span>
        </header>
        <main className="space-y-6 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
