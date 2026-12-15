import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useFavorites } from "./FavoritesContext";
import { getLangFromPath } from "./utils/language";
import { SITE_FEATURES } from "./config/sitePhase";

export default function FavoriteButton({ product, size = 20, style = {} }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const location = useLocation();
  const [animate, setAnimate] = useState(false);
  const animationTimer = useRef(null);
  const active = isFavorite(product.id);
  const isPortuguese = getLangFromPath(location.pathname) === "pt";
  const buttonSize = Math.max(44, size + 16);

  useEffect(() => () => clearTimeout(animationTimer.current), []);

  if (!SITE_FEATURES.favourites) return null;

  const handleClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setAnimate(true);
    toggleFavorite(product);
    clearTimeout(animationTimer.current);
    animationTimer.current = setTimeout(() => setAnimate(false), 400);
  };

  return (
    <button
      type="button"
      className="terrace-heart"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={active
        ? (isPortuguese ? "Remover do meu terraço" : "Remove from My Terrace")
        : (isPortuguese ? "Guardar no meu terraço" : "Save to My Terrace")}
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
        transition: "background .3s cubic-bezier(0.16, 1, 0.3, 1), transform .3s cubic-bezier(0.16, 1, 0.3, 1)",
        transform: animate ? "scale(1.3)" : "scale(1)",
        zIndex: 5,
        ...style,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,0,0,.55)"; e.currentTarget.style.transform = "scale(1.1)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(0,0,0,.35)"; e.currentTarget.style.transform = animate ? "scale(1.3)" : "scale(1)"; }}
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
