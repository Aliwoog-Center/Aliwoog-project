import { MessageCircle, X } from "lucide-react";
import { resolveImageUrl } from "../api";

const STATUT_LABELS = {
  disponible: "Disponible",
  sur_commande: "Sur commande",
  vendue: "Vendue",
};

export default function OeuvreModal({ oeuvre, onClose }) {
  if (!oeuvre) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-image">
          {oeuvre.image_url ? (
            <img src={resolveImageUrl(oeuvre.image_url)} alt={oeuvre.titre} />
          ) : (
            <div className="oeuvre-placeholder">Visuel à venir</div>
          )}
        </div>
        <div className="modal-content">
          <button className="modal-close" onClick={onClose} aria-label="Fermer">
            <X size={22} />
          </button>
          <span className="oeuvre-ref">
            {oeuvre.ref} · {oeuvre.collection}
          </span>
          <h2 style={{ fontSize: "2rem", lineHeight: 1.15 }}>{oeuvre.titre}</h2>
          <p style={{ color: "var(--muted)" }}>
            {oeuvre.description || "Création originale façonnée à la main dans l'atelier ALIWOOG."}
          </p>

          <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.9rem", fontSize: "0.9rem", display: "grid", gap: "0.35rem" }}>
            <div><strong>Dimensions :</strong> {oeuvre.dimensions || "À préciser"}</div>
            <div><strong>Matériaux :</strong> {oeuvre.materiaux || "Techniques mixtes"}</div>
            <div><strong>Statut :</strong> {STATUT_LABELS[oeuvre.statut] || oeuvre.statut}</div>
            <div>
              <strong>Prix :</strong>{" "}
              {oeuvre.prix ? `${oeuvre.prix.toLocaleString("fr-FR")} FCFA` : "Sur demande"}
            </div>
          </div>

          <a
            href={oeuvre.whatsapp_url}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
            style={{ marginTop: "auto" }}
          >
            <MessageCircle size={18} />
            Commander / Se renseigner sur WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}