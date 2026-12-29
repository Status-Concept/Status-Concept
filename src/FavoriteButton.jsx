import { useLocation } from "react-router-dom";
import { useFavorites } from "./FavoritesContext";
import { getLangFromPath } from "./utils/language";
import { SITE_FEATURES } from "./config/sitePhase";
import { savedAs } from "./data/savedViews";
import { terraceArc } from "./utils/terraceArc";

// `earlierId` is how the same piece was saved before its choice was part of the entry.
export default function FavoriteButton({ product: piece, earlierId, size = 20, style = {} }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const product = savedAs(piece, earlierId, isFavorite);
  const location = useLocation();
  const active = isFavorite(product.id);
  const isPortuguese = getLangFromPath(location.pathname) === "pt";
  const buttonSize = Math.max(44, size + 16);


  if (!SITE_FEATURES.favourites) return null;

  const handleClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    toggleFavorite(product);
    terraceArc(e.currentTarget, active);
  };

  return (
    <button
      type="button"
      className="terrace-heart"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={(isPortuguese ? "Guardar no meu terraço" : "Save to My Terrace") + (product.name ? ": " + product.name : "")}
      style={{
        background: "rgba(0,0,0,.35)",
        backdropFilter: "blur(4px)",
        border: "none",
        borderRadius: "50%",
        width: buttonSize,
        height: buttonSize,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        zIndex: 5,
        ...style,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={active ? "#8a7658" : "none"}
        stroke={active ? "#8a7658" : "rgba(255,255,255,.9)"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ transition: "fill .3s ease, stroke .3s ease" }}
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
}
