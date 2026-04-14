export function Footer() {
  return (
    <footer style={{ borderTop: "1px solid rgba(44,26,22,0.08)", padding: "28px 0 48px" }}>
      <div className="container" style={{ display: "flex", justifyContent: "space-between", gap: 20, flexWrap: "wrap", color: "var(--muted)" }}>
        <div>
          <strong style={{ display: "block", marginBottom: 10, color: "var(--text)" }}>Fleur Maison</strong>
          <span>Dat hoa nhanh, giao dung gio, thiet ke ton mau hien dai.</span>
        </div>
        <div>
          <span>Hotline: 0909 123 456</span>
        </div>
      </div>
    </footer>
  );
}
