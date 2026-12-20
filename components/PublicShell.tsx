"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ScrollReveal from "./ScrollReveal";
import { FloatingCall, FooterWave } from "./brand";

export default function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin") || pathname.startsWith("/join");
  const hideFloatingCall = pathname.startsWith("/pest-control-quote");

  if (isAdmin) return <>{children}<ScrollReveal /></>;

  return (
    <>
      <Navbar />
      <main>{children}</main>
      <FooterWave />
      <Footer />
      {!hideFloatingCall && <FloatingCall />}
      <ScrollReveal />
    </>
  );
}
