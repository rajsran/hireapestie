"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Users, Contact, Receipt, FolderOpen, Images, LogOut, ExternalLink, UserPlus, Briefcase } from "lucide-react";

const NAV = [
  { href: "/admin/dashboard", label: "Dashboard",   Icon: LayoutDashboard },
  { href: "/admin/leads",     label: "Leads",       Icon: Users },
  { href: "/admin/jobs",      label: "Jobs",        Icon: Briefcase },
  { href: "/admin/customers", label: "Customers",   Icon: Contact },
  { href: "/admin/invoices",  label: "Invoices",    Icon: Receipt },
  { href: "/admin/projects/new", label: "Projects", Icon: FolderOpen, match: "/admin/projects" },
  { href: "/admin/applicants", label: "Applicants", Icon: UserPlus },
  { href: "/admin/hero",      label: "Hero Photos", Icon: Images },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // The login page has no navigation.
  if (pathname.startsWith("/admin/login")) return <>{children}</>;

  async function logout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
  }

  const isActive = (href: string, match?: string) => {
    const base = match ?? href;
    return pathname === base || pathname.startsWith(base + "/");
  };

  return (
    <div className="min-h-screen bg-[#FBFDF4]">

      {/* ── Desktop sidebar ── */}
      <aside aria-label="Admin" className="hidden md:flex fixed inset-y-0 left-0 z-40 w-60 flex-col bg-white border-r-4 border-violet-400 overflow-y-auto">
        <Link href="/admin/dashboard" className="block px-5 pt-6 pb-4" aria-label="Admin dashboard">
          <Image src="/logo.png" alt="Hire a Pestie" width={180} height={70} priority className="w-full h-auto object-contain" />
          <span className="inline-block mt-3 text-[11px] font-bold uppercase tracking-widest text-violet-700 bg-violet-50 border border-violet-100 rounded-full px-2.5 py-0.5">
            Admin panel
          </span>
        </Link>

        <nav className="flex-1 px-3 mt-2" aria-label="Admin pages">
          <ul className="flex flex-col gap-1">
            {NAV.map(({ href, label, Icon, match }) => {
              const active = isActive(href, match);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 px-3 py-3 rounded-2xl text-[15px] font-display font-bold border-2 transition-colors ${
                      active
                        ? "bg-violet-100 text-ink-900 border-ink-900 shadow-[3px_3px_0_0_#1E2328]"
                        : "border-transparent text-ink-700 hover:bg-violet-50 hover:text-violet-700"
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? "text-violet-700" : "text-ink-500"}`} />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-3 mt-4 border-t-2 border-violet-100 flex flex-col gap-1">
          <Link href="/" target="_blank" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-ink-500 hover:bg-violet-50 hover:text-violet-700">
            <ExternalLink className="w-4 h-4" /> View website
          </Link>
          <button onClick={logout} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-ink-500 hover:bg-red-50 hover:text-red-600 transition-colors">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* ── Mobile top bar + swipeable tabs ── */}
      <header className="md:hidden sticky top-0 z-40 bg-white border-b-4 border-violet-400">
        <div className="px-4 h-14 flex items-center justify-between gap-3">
          <Link href="/admin/dashboard" className="flex items-center gap-2" aria-label="Admin dashboard">
            <Image src="/logo.png" alt="Hire a Pestie" width={90} height={35} priority className="h-8 w-auto" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-violet-700 bg-violet-50 border border-violet-100 rounded-full px-2 py-0.5">Admin</span>
          </Link>
          <button onClick={logout} className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm text-ink-500 hover:text-red-600 hover:bg-red-50">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
        <nav className="border-t border-violet-100 overflow-x-auto" aria-label="Admin pages">
          <div className="flex gap-1 px-3 py-2 w-max">
            {NAV.map(({ href, label, Icon, match }) => {
              const active = isActive(href, match);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${
                    active ? "bg-ink-900 text-white" : "bg-violet-50 text-ink-700"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <div className="md:pl-60">{children}</div>
    </div>
  );
}
