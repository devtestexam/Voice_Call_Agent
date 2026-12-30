"use client";
import { useMemo, useState } from "react";
import type { Property } from "@/lib/types";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function PropertyGrid({ properties }: { properties: Property[] }) {
  const types = useMemo(() => ["All", ...Array.from(new Set(properties.map((p) => p.type).filter(Boolean)))], [properties]);
  const [filter, setFilter] = useState("All");
  const shown = filter === "All" ? properties : properties.filter((p) => p.type === filter);

  return (
    <>
      <div className="chips">
        {types.map((t) => (
          <button key={t} className={t === filter ? "chip on" : "chip"} onClick={() => setFilter(t)}>{t}</button>
        ))}
      </div>
      <div className="grid">
        {shown.map((p) => (
          <article className="card" key={p.id}>
            <div className="ph">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={p.title} loading="lazy" />
              <span className={`tag ${p.status.toLowerCase()}`}>{p.status}</span>
            </div>
            <div className="body">
              <div className="price">{fmt(p.price)}</div>
              <h3>{p.title}</h3>
              <p className="loc">📍 {p.location}</p>
              <p className="desc">{p.description}</p>
              <div className="meta"><span>{p.beds} bd</span><span>{p.baths} ba</span><span>{p.sqft.toLocaleString()} sqft</span></div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
