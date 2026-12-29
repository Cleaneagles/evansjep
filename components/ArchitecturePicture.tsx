"use client";
import { useState } from "react";
import { architectureImages, architectureSrc, type ArchitectureKey } from "@/lib/architecture-collection";
type Props = { asset: ArchitectureKey; className?: string; priority?: boolean; decorative?: boolean };
/** Responsive licensed photography; preserve original site media as a failure fallback. */
export function ArchitecturePicture({ asset, className = "", priority = false, decorative = true }: Props) {
  const [failed, setFailed] = useState(false);
  const record = architectureImages[asset];
  const alt = decorative ? "" : record.alt;
  if (failed) return <picture className="ej-architecture-picture"><img className={className} src={record.fallback} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async" /></picture>;
  return <picture className="ej-architecture-picture">
    <source media="(max-width: 50rem)" srcSet={`${architectureSrc(asset, 600)} 600w, ${architectureSrc(asset, 900)} 900w`} sizes="100vw" />
    <source srcSet={`${architectureSrc(asset, 960)} 960w, ${architectureSrc(asset, 1440)} 1440w, ${architectureSrc(asset, 1920)} 1920w`} sizes="(max-width: 80rem) 90vw, 70vw" />
    <img className={className} src={architectureSrc(asset, 1440)} alt={alt} width={1440} height={960} loading={priority ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} />
  </picture>;
}
