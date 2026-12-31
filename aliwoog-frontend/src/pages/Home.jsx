import { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Search, Sparkles } from "lucide-react";
import logo from "../assets/Logo.webp";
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

function FeaturedCard({ item, onSelect, duplicate = false }) {
  return (
    <article
      className="oeuvre-card featured-card"
      onClick={duplicate ? undefined : () => onSelect(item)}
      aria-hidden={duplicate ? "true" : undefined}
    >
      <div className="oeuvre-media featured-media">
        {item.image_url ? (
          <img
            src={resolveImageUrl(item.image_url)}
            alt={duplicate ? "" : item.titre}
            loading="lazy"
            draggable="false"
          />
        ) : (
          <div className="oeuvre-placeholder">Visuel en cours</div>
        )}

        <span className={`badge ${item.statut}`}>
          {STATUT_LABELS[item.statut] || item.statut}
        </span>
      </div>

      <div className="oeuvre-body">
        <span className="oeuvre-ref">{item.ref}</span>
        <h3>{item.titre}</h3>
        <div className="oeuvre-meta">{item.collection}</div>
      </div>
    </article>
  );
}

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

  const featured = useMemo(
    () => oeuvres.filter((o) => o.featured),
    [oeuvres]
  );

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
    !loading &&
    featured.length > 0 &&
    collection === "Toutes" &&
    !statut &&
    !search.trim();

  return (
    <main>
      <section className="hero">
        <div className="container">
          <div className="hero-logo">
            <img src={logo} alt="ALiWOOG atelier" />
          </div>
          <h1>Matière, Mémoire &amp; Sculptures Textiles</h1>

          <p>
            Chaque pièce de <strong>ALiWOOG</strong> est une création unique
            faite à la main mêlant tressages, bois sculpté, mailles et reliefs
            organiques.
          </p>

          <a href="#catalogue" className="btn btn-primary">
            Explorer les collections
          </a>
        </div>
      </section>

      <section id="catalogue" className="container catalogue-section">
        {showFeaturedStrip && (
          <section className="featured-strip" aria-label="Sélection phare de l'atelier">
            <div className="featured-heading">
              <Sparkles size={18} aria-hidden="true" />
              <h2>Sélection Phare de l'Atelier</h2>
            </div>

            <div className="featured-marquee">
              <div className="featured-track">
                {featured.map((item) => (
                  <FeaturedCard
                    key={`featured-${item.id}`}
                    item={item}
                    onSelect={setSelected}
                  />
                ))}
              </div>

              {/* Copie visuelle du premier groupe pour assurer la boucle continue. */}
              <div className="featured-track" aria-hidden="true">
                {featured.map((item) => (
                  <FeaturedCard
                    key={`featured-copy-${item.id}`}
                    item={item}
                    duplicate
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        <div className="catalogue-header">
          <div className="catalogue-heading">
            <h2 className="section-title">Catalogue des Œuvres</h2>
            <p className="catalogue-count">
              {sortedOeuvres.length} œuvre
              {sortedOeuvres.length > 1 ? "s" : ""} présentée
              {sortedOeuvres.length > 1 ? "s" : ""}
              {collection !== "Toutes" ? ` dans « ${collection} »` : ""}
            </p>
          </div>

          <div className="catalogue-toolbar">
            <div className="search-wrapper">
              <Search size={16} aria-hidden="true" />
              <input
                className="search-input"
                placeholder="Rechercher un titre, réf, matière..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Rechercher une œuvre"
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

            <div className="sort-wrapper">
              <ArrowUpDown size={15} aria-hidden="true" />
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
          <div className="collection-pills" aria-label="Filtrer par collection">
            {COLLECTIONS.map((col) => (
              <button
                key={col}
                type="button"
                className={`pill ${collection === col ? "active" : ""}`}
                onClick={() => setCollection(col)}
                aria-pressed={collection === col}
              >
                {col}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="catalogue-message" role="status">
            Chargement des œuvres...
          </p>
        ) : sortedOeuvres.length === 0 ? (
          <p className="catalogue-message">
            Aucune œuvre ne correspond à vos critères.
          </p>
        ) : (
          <div className="gallery-grid">
            {sortedOeuvres.map((item, idx) => (
              <article
                key={item.id}
                className="oeuvre-card"
                style={{ animationDelay: `${Math.min(idx * 55, 550)}ms` }}
                onClick={() => setSelected(item)}
                tabIndex={0}
                role="button"
                aria-label={`Voir les détails de ${item.titre}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(item);
                  }
                }}
              >
                <div className="oeuvre-media">
                  {item.image_url ? (
                    <img
                      src={resolveImageUrl(item.image_url)}
                      alt={item.titre}
                      loading="lazy"
                    />
                  ) : (
                    <div className="oeuvre-placeholder">
                      Image en cours de mise en ligne
                    </div>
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
                    {item.prix
                      ? `${item.prix.toLocaleString("fr-FR")} FCFA`
                      : "Prix sur demande"}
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

      <OeuvreModal
        oeuvre={selected}
        onClose={() => setSelected(null)}
      />
    </main>
  );
}