import { useEffect, useState } from "react";
import { LogOut, Pencil, RotateCcw, Search, Trash2, Upload } from "lucide-react";
import { api, getToken, resolveImageUrl, setToken } from "../api";

const COLLECTIONS = [
  "Masques & Matière",
  "Tressages & Lignes",
  "Assemblages & Mémoire",
  "Patchwork & Dorure",
  "Reliefs & Minimalisme",
];

const EMPTY_FORM = {
  ref: "",
  titre: "",
  collection: COLLECTIONS[0],
  dimensions: "",
  materiaux: "",
  description: "",
  prix: "",
  statut: "disponible",
  image_url: "",
  featured: false,
};

function getNextRef(items) {
  let maxNum = 0;
  for (const item of items) {
    const match = String(item.ref || "").match(/^ALW-(\d+)$/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }
  return `ALW-${String(maxNum + 1).padStart(3, "0")}`;
}

export default function Admin() {
  const [token, setAuthToken] = useState(getToken());
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [oeuvres, setOeuvres] = useState([]);
  const [search, setSearch] = useState("");
  const [filterCollection, setFilterCollection] = useState("");
  const [filterStatut, setFilterStatut] = useState("");
  const [loadingList, setLoadingList] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");
  const [nextRef, setNextRef] = useState("ALW-001");
  const [hoveredOeuvre, setHoveredOeuvre] = useState(null);

  async function refreshNextRef() {
    try {
      const all = await api.getOeuvres();
      const suggested = getNextRef(all);
      setNextRef(suggested);
      if (!editingId) {
        setForm((prev) => ({ ...prev, ref: suggested }));
      }
    } catch {
      // silencieux si erreur réseau
    }
  }

  async function loadOeuvres(overrides = {}) {
    setLoadingList(true);
    try {
      const data = await api.getOeuvres({
        q: (overrides.q !== undefined ? overrides.q : search).trim(),
        collection: overrides.collection !== undefined ? overrides.collection : filterCollection,
        statut: overrides.statut !== undefined ? overrides.statut : filterStatut,
      });
      setOeuvres(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    if (!token) return;
    loadOeuvres();
  }, [token, search, filterCollection, filterStatut]);

  useEffect(() => {
    if (!token) return;
    refreshNextRef();
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await api.login(loginData.username, loginData.password);
      setToken(res.access_token);
      setAuthToken(res.access_token);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleLogout() {
    setToken(null);
    setAuthToken(null);
    setOeuvres([]);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setHoveredOeuvre(null);
  }

  function resetFilters() {
    setSearch("");
    setFilterCollection("");
    setFilterStatut("");
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setStatusMsg("Upload et conversion WebP en cours...");
    try {
      const res = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, image_url: res.image_url }));
      setStatusMsg("Image uploadée avec succès.");
    } catch (err) {
      setError(err.message);
      setStatusMsg("");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      prix: form.prix === "" ? null : Number(form.prix),
    };
    try {
      if (editingId) {
        await api.updateOeuvre(editingId, payload);
        setStatusMsg("Œuvre mise à jour.");
      } else {
        await api.createOeuvre(payload);
        setStatusMsg("Œuvre ajoutée au catalogue.");
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadOeuvres();
      await refreshNextRef();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({
      ref: item.ref,
      titre: item.titre,
      collection: item.collection,
      dimensions: item.dimensions || "",
      materiaux: item.materiaux || "",
      description: item.description || "",
      prix: item.prix ?? "",
      statut: item.statut,
      image_url: item.image_url || "",
      featured: item.featured,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleStatutChange(id, statut) {
    setError("");
    try {
      await api.updateStatut(id, statut);
      await loadOeuvres();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Supprimer cette œuvre définitivement ?")) return;
    setError("");
    try {
      await api.deleteOeuvre(id);
      setStatusMsg("Œuvre supprimée.");
      if (hoveredOeuvre?.id === id) {
        setHoveredOeuvre(null);
      }
      await loadOeuvres();
      await refreshNextRef();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!token) {
    return (
      <div className="container" style={{ maxWidth: "420px", paddingTop: "5rem" }}>
        <div className="panel-card">
          <h2 className="section-title" style={{ marginBottom: "1rem" }}>Connexion Admin</h2>
          {error && <p style={{ color: "#f6a6a6", marginBottom: "0.75rem" }}>{error}</p>}
          <form className="form-stack" onSubmit={handleLogin}>
            <input
              className="form-input"
              placeholder="Nom d'utilisateur"
              value={loginData.username}
              onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
              required
            />
            <input
              className="form-input"
              type="password"
              placeholder="Mot de passe"
              value={loginData.password}
              onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              required
            />
            <button type="submit" className="btn btn-primary">Se connecter</button>
          </form>
        </div>
      </div>
    );
  }

  const hasActiveFilters = Boolean(search.trim() || filterCollection || filterStatut);

  return (
    <div className="container" style={{ paddingTop: "2.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <h2 className="section-title">Gestion de l'Atelier</h2>
        <button onClick={handleLogout} className="btn btn-outline">
          <LogOut size={16} /> Déconnexion
        </button>
      </div>

      {error && <p style={{ color: "#f6a6a6", marginTop: "0.75rem" }}>{error}</p>}
      {statusMsg && <p style={{ color: "#a8e0b2", marginTop: "0.75rem" }}>{statusMsg}</p>}

      <div className="admin-grid">
        <div className="panel-card">
          <h3 style={{ color: "var(--gold)", marginBottom: "1rem" }}>
            {editingId ? "Modifier l'œuvre" : "Ajouter une œuvre"}
          </h3>
          <form className="form-stack" onSubmit={handleSubmit}>
            <input
              className="form-input"
              placeholder="Référence (ex: ALW-026)"
              value={form.ref}
              onChange={(e) => setForm({ ...form, ref: e.target.value })}
              required
            />
            <input
              className="form-input"
              placeholder="Titre"
              value={form.titre}
              onChange={(e) => setForm({ ...form, titre: e.target.value })}
              required
            />
            <select
              className="form-select"
              value={form.collection}
              onChange={(e) => setForm({ ...form, collection: e.target.value })}
            >
              {COLLECTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              className="form-input"
              placeholder="Dimensions (ex: 60 × 45 cm)"
              value={form.dimensions}
              onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
            />
            <input
              className="form-input"
              placeholder="Matériaux"
              value={form.materiaux}
              onChange={(e) => setForm({ ...form, materiaux: e.target.value })}
            />
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <input
              className="form-input"
              type="number"
              min="0"
              placeholder="Prix en FCFA (vide = sur demande)"
              value={form.prix}
              onChange={(e) => setForm({ ...form, prix: e.target.value })}
            />
            <select
              className="form-select"
              value={form.statut}
              onChange={(e) => setForm({ ...form, statut: e.target.value })}
            >
              <option value="disponible">Disponible</option>
              <option value="sur_commande">Sur commande</option>
              <option value="vendue">Vendue</option>
            </select>

            <label className="btn btn-outline" style={{ cursor: "pointer" }}>
              <Upload size={16} /> Uploader une image (.webp)
              <input type="file" accept="image/*" onChange={handleFileUpload} hidden />
            </label>
            {form.image_url && (
              <small style={{ color: "var(--muted)", wordBreak: "break-all" }}>
                {form.image_url}
              </small>
            )}

            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem" }}>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              Mettre en avant (œuvre phare)
            </label>

            <button type="submit" className="btn btn-primary">
              {editingId ? "Enregistrer les modifications" : "Créer l'œuvre"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm({ ...EMPTY_FORM, ref: nextRef });
                }}
              >
                Annuler
              </button>
            )}
          </form>
        </div>

        <div className="panel-card" style={{ overflowX: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
            <h3 style={{ color: "var(--gold)", margin: 0 }}>
              Œuvres en base ({oeuvres.length})
            </h3>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBottom: "1.1rem" }}>
            <div style={{ position: "relative", flex: "1 1 200px" }}>
              <Search
                size={15}
                style={{
                  position: "absolute",
                  left: "0.75rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--muted)",
                }}
              />
              <input
                className="form-input"
                style={{ width: "100%", paddingLeft: "2.1rem" }}
                placeholder="Rechercher réf, titre, matériau..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-select"
              value={filterCollection}
              onChange={(e) => setFilterCollection(e.target.value)}
            >
              <option value="">Toutes collections</option>
              {COLLECTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              className="form-select"
              value={filterStatut}
              onChange={(e) => setFilterStatut(e.target.value)}
            >
              <option value="">Tous statuts</option>
              <option value="disponible">Disponible</option>
              <option value="sur_commande">Sur commande</option>
              <option value="vendue">Vendue</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: "0.55rem 0.85rem", fontSize: "0.82rem" }}
                onClick={resetFilters}
              >
                <RotateCcw size={14} /> Réinitialiser
              </button>
            )}
          </div>

          {loadingList ? (
            <p style={{ color: "var(--muted)", padding: "1.5rem 0" }}>Chargement...</p>
          ) : oeuvres.length === 0 ? (
            <p style={{ color: "var(--muted)", padding: "1.5rem 0" }}>
              Aucune œuvre trouvée avec ces critères.
            </p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Réf</th>
                  <th>Titre</th>
                  <th>Collection</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {oeuvres.map((item) => (
                  <tr
                    key={item.id}
                    onMouseEnter={() => setHoveredOeuvre(item)}
                    onMouseLeave={() => setHoveredOeuvre(null)}
                    style={{ cursor: "default" }}
                  >
                    <td>{item.ref}</td>
                    <td>{item.titre}</td>
                    <td>{item.collection}</td>
                    <td>
                      <select
                        className="form-select"
                        style={{ padding: "0.3rem 0.5rem", fontSize: "0.82rem" }}
                        value={item.statut}
                        onChange={(e) => handleStatutChange(item.id, e.target.value)}
                      >
                        <option value="disponible">Disponible</option>
                        <option value="sur_commande">Sur commande</option>
                        <option value="vendue">Vendue</option>
                      </select>
                    </td>
                    <td style={{ display: "flex", gap: "0.4rem" }}>
                      <button
                        className="btn btn-outline"
                        style={{ padding: "0.4rem 0.6rem" }}
                        onClick={() => startEdit(item)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: "0.4rem 0.6rem" }}
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {hoveredOeuvre && (
        <div
          style={{
            position: "fixed",
            bottom: "1.5rem",
            right: "1.5rem",
            width: "220px",
            background: "rgba(24, 18, 15, 0.96)",
            border: "1px solid var(--gold, #d9b478)",
            borderRadius: "12px",
            padding: "0.7rem",
            boxShadow: "0 14px 36px rgba(0, 0, 0, 0.65)",
            zIndex: 1000,
            pointerEvents: "none",
          }}
        >
          {hoveredOeuvre.image_url ? (
            <img
              src={resolveImageUrl(hoveredOeuvre.image_url)}
              alt={hoveredOeuvre.titre}
              style={{
                width: "100%",
                height: "150px",
                objectFit: "cover",
                borderRadius: "8px",
                display: "block",
                marginBottom: "0.55rem",
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "110px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "8px",
                background: "rgba(255,255,255,0.04)",
                color: "var(--muted)",
                fontSize: "0.8rem",
                marginBottom: "0.55rem",
              }}
            >
              Aucune image associée
            </div>
          )}
          <div style={{ fontSize: "0.72rem", color: "var(--gold)", letterSpacing: "0.04em" }}>
            {hoveredOeuvre.ref}
          </div>
          <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "#f5efe6" }}>
            {hoveredOeuvre.titre}
          </div>
        </div>
      )}
    </div>
  );
}