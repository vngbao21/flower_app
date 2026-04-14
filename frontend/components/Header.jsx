"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Trang chu" },
  { href: "/products", label: "San pham" },
  { href: "/cart", label: "Gio hang" },
  { href: "/admin", label: "Admin" }
];

export function Header() {
  const pathname = usePathname();

  return (
    <header style={{ position: "sticky", top: 0, zIndex: 20, backdropFilter: "blur(20px)", background: "rgba(255,248,242,0.82)", borderBottom: "1px solid rgba(44,26,22,0.08)" }}>
      <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 78, gap: 20 }}>
        <Link href="/" style={{ fontSize: 28, fontWeight: 700, letterSpacing: "0.04em" }}>
          Fleur Maison
        </Link>
        <nav style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {links.map((link) => {
            const active = pathname === link.href || (link.href === "/admin" && pathname.startsWith("/admin"));
            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  padding: "10px 16px",
                  borderRadius: 999,
                  background: active ? "rgba(189,75,97,0.14)" : "transparent",
                  color: active ? "var(--accent-deep)" : "var(--text)"
                }}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
