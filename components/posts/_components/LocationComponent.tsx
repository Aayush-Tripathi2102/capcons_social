import { MapPin, ExternalLink } from "lucide-react";
import { MediaLocation } from "./type";
import Link from "next/link";

export function LocationComponent({ location }: { location: MediaLocation }) {
  const mapsUrl = location.lat
    ? `https://www.google.com/maps?q=${location.lat},${location.lng}`
    : `https://www.google.com/maps/search/${encodeURIComponent(
        [location.name, location.address].filter(Boolean).join(", "),
      )}`;

  return (
    <Link
      href={mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-1.5 max-w-full"
      aria-label={`Open ${location.name} in Google Maps`}
    >
      {location.mapImageUrl && (
        <div className="relative shrink-0 w-8 h-8 rounded-md overflow-hidden border border-black/10">
          <img
            src={location.mapImageUrl}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-150" />
        </div>
      )}

      {!location.mapImageUrl && (
        <MapPin
          size={13}
          className="shrink-0 text-neutral-500 group-hover:text-neutral-700 transition-colors"
        />
      )}

      <div className="flex flex-col min-w-0 leading-tight">
        <span className="text-[13px] font-medium text-neutral-800 group-hover:underline truncate">
          {location.name}
        </span>
        {location.address && (
          <span className="text-[11px] text-neutral-500 truncate">
            {location.address}
          </span>
        )}
      </div>

      <ExternalLink
        size={11}
        className="shrink-0 text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity duration-150 ml-0.5"
      />
    </Link>
  );
}
