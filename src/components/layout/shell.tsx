"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, Waves, LogOut, type LucideIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Shell({
  nav,
  title,
  userName,
  children,
}: {
  nav: NavItem[];
  title: string;
  userName: string;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();

  // Storing the path the drawer was opened on ensures route changes close it
  // automatically without needing synchronous setState inside an effect.
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const open = openForPath === path;
  const openDrawer = () => setOpenForPath(path);
  const closeDrawer = () => setOpenForPath(null);

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutErr, setLogoutErr] = useState("");

  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const wasOpenRef = useRef(false);

  const isActiveHref = (href: string) => {
    if (path === href) return true;
    if (href === "/dashboard" || href === "/admin/dashboard") return false;
    return path.startsWith(`${href}/`);
  };

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      closeBtnRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          setOpenForPath(null);
          return;
        }
        if (e.key === "Tab" && drawerRef.current) {
          const focusables = Array.from(
            drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
          );
          if (focusables.length === 0) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          const active = document.activeElement;

          if (e.shiftKey) {
            if (active === first || !drawerRef.current.contains(active)) {
              e.preventDefault();
              last.focus();
            }
          } else if (active === last || !drawerRef.current.contains(active)) {
            e.preventDefault();
            first.focus();
          }
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = previousOverflow;
        document.removeEventListener("keydown", handleKeyDown);
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutErr("");
    try {
      const result = await authClient.signOut();
      if (result?.error) {
        setLogoutErr(
          result.error.message || "Unable to sign out. Please try again."
        );
        return;
      }
      setOpenForPath(null);
      router.push("/login");
      router.refresh();
    } catch {
      setLogoutErr("Unable to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const renderNav = (mobile: boolean) => (
    <nav
      aria-label={`${title} navigation`}
      className="flex h-full flex-col gap-1 p-4"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <Link
          href="/"
          onClick={mobile ? closeDrawer : undefined}
          className="flex items-center gap-2 font-semibold"
        >
          <Waves className="size-5 text-primary" aria-hidden />
          <span>FloodWatch</span>
          <span className="text-xs text-muted">{title}</span>
        </Link>
        {mobile && (
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-muted hover:bg-white/5 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="size-5" aria-hidden />
          </button>
        )}
      </div>

      {nav.map(({ href, label, icon: I }) => {
        const active = isActiveHref(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={mobile ? closeDrawer : undefined}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              active
                ? "bg-primary/10 text-primary"
                : "text-muted hover:bg-white/5 hover:text-fg"
            }`}
          >
            <I className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{label}</span>
          </Link>
        );
      })}

      <div className="mt-auto space-y-2 pt-4">
        {logoutErr && (
          <p role="alert" className="px-3 text-xs text-danger">
            {logoutErr}
          </p>
        )}
        <button
          type="button"
          onClick={() => void logout()}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-white/5 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut className="size-4 shrink-0" aria-hidden />
          <span>{loggingOut ? "Signing out…" : "Logout"}</span>
        </button>
      </div>
    </nav>
  );

  const activeTitle = nav.find((n) => isActiveHref(n.href))?.label ?? title;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-sidebar lg:block">
        {renderNav(false)}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black/60"
            onClick={closeDrawer}
          />
          <aside
            id="mobile-nav-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${title} navigation`}
            className="relative h-full w-64 max-w-[85vw] overflow-y-auto border-r border-line bg-sidebar shadow-xl"
          >
            {renderNav(true)}
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="flex items-center gap-3 border-b border-line px-4 py-3">
          <button
            ref={triggerRef}
            type="button"
            className="rounded-lg p-1 text-fg hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            onClick={open ? closeDrawer : openDrawer}
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
          <h1 className="truncate text-lg font-semibold">{activeTitle}</h1>
          <span
            title={userName}
            className="ml-auto max-w-[140px] truncate text-sm text-muted sm:max-w-[220px] md:max-w-none"
          >
            {userName}
          </span>
        </header>
        <main className="space-y-6 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
