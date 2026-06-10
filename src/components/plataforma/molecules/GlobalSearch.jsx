"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function GlobalSearch({ onClose }) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim().length > 1) {
      if (onClose) onClose();
      router.push(`/app/busca?q=${encodeURIComponent(query.trim())}`);
      setQuery("");
    }
  };

  return (
    <form 
      onSubmit={handleSearch} 
      style={{ 
        position: "relative", 
        width: "100%", 
        marginBottom: "16px" 
      }}
    >
      <span 
        className="material-symbols-outlined" 
        style={{ 
          position: "absolute", 
          left: "12px", 
          top: "50%", 
          transform: "translateY(-50%)",
          color: "var(--color-text-subtle)",
          fontSize: "20px" 
        }}
      >
        search
      </span>
      <input
        type="text"
        placeholder="Buscar..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{
          width: "100%",
          padding: "10px 12px 10px 40px",
          backgroundColor: "var(--color-background-tertiary)",
          border: "1px solid var(--color-border-default)",
          borderRadius: "8px",
          color: "var(--color-text-default)",
          fontSize: "14px",
          outline: "none",
          transition: "border-color 0.2s"
        }}
        onFocus={(e) => e.target.style.borderColor = "var(--color-interactive-accent)"}
        onBlur={(e) => e.target.style.borderColor = "var(--color-border-default)"}
      />
    </form>
  );
}
