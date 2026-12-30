import { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Search, Sparkles } from "lucide-react";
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

const STATUTS = [
  { value: "", label: "Tous statuts" },
  { value: "disponible", label: "Disponible" },
  { value: "sur_commande", label: "Sur commande" },
  { value: "vendue", label: "Vendue" },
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
  const [statut, setStatut] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setLoading(true);
    api
      .getOeuvres({
        collection: collection === "Toutes" ? "" : collection,
        statut,
        q: search.trim(),
      })
      .then(setOeuvres)
      .catch(() => setOeuvres([]))
      .finally(() => setLoading(false));
  }, [collection, statut, search]);

  const featured = useMemo(() => oeuvres.filter((o) => o.featured), [oeuvres]);

  const sortedOeuvres = useMemo(() => {
    const list = [...oeuvres];
    if (sortBy === "titre_asc") {
      return list.sort((a, b) => a.titre.localeCompare(b.titre, "fr"));
    }
    if (sortBy === "prix_asc") {
      return list.sort((a, b) => (a.prix ?? Infinity) - (b.prix ?? Infinity));
    }
    if (sortBy === "prix_desc") {
      return list.sort((a, b) => (b.prix ?? -1) - (a.prix ?? -1));
    }
    return list;
  }, [oeuvres, sortBy]);

  const showFeaturedStrip =
    !loading && featured.length > 0 && collection === "Toutes" && !statut && !search.trim();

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
        {showFeaturedStrip && (
          <div className="featured-strip">
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <Sparkles size={18} style={{ color: "var(--gold)" }} />
              <h2 style={{ fontSize: "1.6rem", color: "var(--gold)", margin: 0 }}>
                Sélection Phare de l'Atelier
              </h2>
            </div>
            <div className="featured-track">
              {featured.map((item) => (
                <article
                  key={`feat-${item.id}`}
                  className="oeuvre-card"
                  style={{ animation: "none" }}
                  onClick={() => setSelected(item)}
                >
                  <div className="oeuvre-media" style={{ aspectRatio: "1 / 1" }}>
                    {item.image_url ? (
                      <img src={resolveImageUrl(item.image_url)} alt={item.titre} loading="lazy" />
                    ) : (
                      <div className="oeuvre-placeholder">Visuel en cours</div>
                    )}
                    <span className={`badge ${item.statut}`}>
                      {STATUT_LABELS[item.statut] || item.statut}
                    </span>
                  </div>
                  <div className="oeuvre-body">
                    <span className="oeuvre-ref">{item.ref}</span>
                    <h3 style={{ fontSize: "1.15rem" }}>{item.titre}</h3>
                    <div className="oeuvre-meta">{item.collection}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <h2 className="section-title">Catalogue des Œuvres</h2>
            <p style={{ color: "var(--muted)" }}>
              {sortedOeuvres.length} œuvre{sortedOeuvres.length > 1 ? "s" : ""} présentée
              {sortedOeuvres.length > 1 ? "s" : ""}
              {collection !== "Toutes" ? ` dans « ${collection} »` : ""}
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center" }}>
            <div style={{ position: "relative" }}>
              <Search
                size={16}
                style={{
                  position: "absolute",
                  left: "0.75rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--muted)",
                }}
              />
              <input
                className="search-input"
                style={{ paddingLeft: "2.2rem" }}
                placeholder="Rechercher un titre, réf, matière..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-select"
              value={statut}
              onChange={(e) => setStatut(e.target.value)}
              aria-label="Filtrer par statut"
            >
              {STATUTS.map((s) => (
                <option key={s.value || "all"} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
              <ArrowUpDown size={15} style={{ color: "var(--gold)" }} />
              <select
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Trier les œuvres"
              >
                <option value="default">Ordre de l'atelier</option>
                <option value="titre_asc">Titre (A → Z)</option>
                <option value="prix_asc">Prix croissant</option>
                <option value="prix_desc">Prix décroissant</option>
              </select>
            </div>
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
        ) : sortedOeuvres.length === 0 ? (
          <p style={{ color: "var(--muted)", padding: "3rem 0", textAlign: "center" }}>
            Aucune œuvre ne correspond à vos critères.
          </p>
        ) : (
          <div className="gallery-grid">
            {sortedOeuvres.map((item, idx) => (
              <article
                key={item.id}
                className="oeuvre-card"
                style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
                onClick={() => setSelected(item)}
              >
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
                  {(item.dimensions || item.materiaux) && (
                    <div className="oeuvre-hover-meta">
                      {item.dimensions ? `${item.dimensions} · ` : ""}
                      {item.materiaux || "Voir les détails"}
                    </div>
                  )}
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