import React, { useState } from "react";
import { FiSearch } from "react-icons/fi";   // ← icon library

export default function SearchBar({ onSubmit, placeholder = "Search stocks…" }) {
  const [q, setQ] = useState("");

  return (
    <form
      className="search-bar-wrapper"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(q.trim());
      }}
    >
      <FiSearch className="search-icon" />

      <input
        className="search-input"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
      />
    </form>
  );
}
