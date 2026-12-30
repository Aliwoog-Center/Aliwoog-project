export default function Footer() {
  return (
    <footer id="contact" className="footer">
      <div className="container" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "1.5rem" }}>
        <div>
          <h3 style={{ color: "var(--gold)", fontSize: "1.5rem", marginBottom: "0.4rem" }}>
            ALIWOOG atelier
          </h3>
          <p>Marie-Pierre Nyeki — Art & Artisanat Contemporain</p>
          <p>Yaoundé, Cameroun</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
          <a href="https://wa.me/237696855988" target="_blank" rel="noreferrer" style={{ color: "var(--gold)" }}>
            WhatsApp : +237 696 85 59 88
          </a>
          <a href="mailto:mpaligui@yahoo.fr">Email : mpaligui@yahoo.fr</a>
        </div>
      </div>
    </footer>
  );
}