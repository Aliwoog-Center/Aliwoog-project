import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { api, resolveImageUrl } from "../api";
import OeuvreModal from "../components/OeuvreModal";

const COLLECTIONS = [
  "Toutes",
  "Masques & Matière",
  "Tressages & Lignes",
  "Assemblages & Mémoire",
  "Patchwork & Dorure",
  "Reliefs & Minimalisme",
];

const STATUT_LABELS = {
  disponible: "Disponible",
  sur_commande: "Sur commande",
  vendue: "Vendue",
};

export default function Home() {
  const [oeuvres, setOeuvres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [collection, setCollection] = useState("Toutes");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setLoading(true);
    api
      .getOeuvres({
        collection: collection === "Toutes" ? "" : collection,
        q: search.trim(),
      })
      .then(setOeuvres)
      .catch(() => setOeuvres([]))
      .finally(() => setLoading(false));
  }, [collection, search]);

  const featured = useMemo(() => oeuvres.filter((o) => o.featured), [oeuvres]);

  return (
    <main>
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">Marie-Pierre Nyeki · Yaoundé</div>
          <h1>Matière, Mémoire & Sculptures Textiles</h1>
          <p>
            Chaque pièce de l'<strong>ALIWOOG atelier</strong> est une création singulière mêlant
            tressages, bois sculpté, mailles et reliefs organiques.
          </p>
          <a href="#catalogue" className="btn btn-primary">
            Explorer les collections
          </a>
        </div>
      </section>

      <section id="catalogue" className="container" style={{ paddingTop: "3.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h2 className="section-title">Catalogue des Œuvres</h2>
            <p style={{ color: "var(--muted)" }}>
              {oeuvres.length} œuvre{oeuvres.length > 1 ? "s" : ""} présentée{oeuvres.length > 1 ? "s" : ""}
              {featured.length > 0 && collection === "Toutes" && !search ? ` · ${featured.length} pièces phares` : ""}
            </p>
          </div>
          <div style={{ position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
            <input
              className="search-input"
              style={{ paddingLeft: "2.2rem" }}
              placeholder="Rechercher un titre, réf..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="filters-bar">
          <div className="collection-pills">
            {COLLECTIONS.map((col) => (
              <button
                key={col}
                className={`pill ${collection === col ? "active" : ""}`}
                onClick={() => setCollection(col)}
              >
                {col}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p style={{ color: "var(--muted)", padding: "3rem 0", textAlign: "center" }}>
            Chargement des œuvres...
          </p>
        ) : oeuvres.length === 0 ? (
          <p style={{ color: "var(--muted)", padding: "3rem 0", textAlign: "center" }}>
            Aucune œuvre ne correspond à votre recherche.
          </p>
        ) : (
          <div className="gallery-grid">
            {oeuvres.map((item) => (
              <article key={item.id} className="oeuvre-card" onClick={() => setSelected(item)}>
                <div className="oeuvre-media">
                  {item.image_url ? (
                    <img src={resolveImageUrl(item.image_url)} alt={item.titre} loading="lazy" />
                  ) : (
                    <div className="oeuvre-placeholder">Image en cours de mise en ligne</div>
                  )}
                  <span className={`badge ${item.statut}`}>
                    {STATUT_LABELS[item.statut] || item.statut}
                  </span>
                </div>
                <div className="oeuvre-body">
                  <span className="oeuvre-ref">
                    {item.ref} · {item.collection}
                  </span>
                  <h3>{item.titre}</h3>
                  <div className="oeuvre-meta">
                    {item.prix ? `${item.prix.toLocaleString("fr-FR")} FCFA` : "Prix sur demande"}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <OeuvreModal oeuvre={selected} onClose={() => setSelected(null)} />
    </main>
  );
}