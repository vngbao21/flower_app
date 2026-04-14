import Link from "next/link";

const links = [
  { href: "/admin/orders", label: "Don hang" },
  { href: "/admin/products", label: "San pham" },
  { href: "/admin/categories", label: "Danh muc" }
];

export function AdminNav() {
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
      {links.map((link) => (
        <Link key={link.href} href={link.href} className="button-ghost">
          {link.label}
        </Link>
      ))}
    </div>
  );
}
