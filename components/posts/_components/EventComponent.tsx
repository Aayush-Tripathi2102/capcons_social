import { Clock, MapPin } from "lucide-react";
import { MediaEvent } from "../CapconsPost";

export function EventComponent({ event }: { event: MediaEvent }) {
  return (
    <div className="mt-3 rounded-2xl border border-border overflow-hidden">
      {event.cover ? (
        <img
          src={event.cover}
          alt="Event cover"
          className="w-full h-32 object-cover"
        />
      ) : (
        <div className="w-full h-32 bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
          <span className="text-2xl">📅</span>
        </div>
      )}
      <div className="p-3">
        <p className="text-sm font-bold leading-snug">{event.title}</p>
        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {event.date}
          {event.time && ` · ${event.time}`}
        </p>
        {event.location && (
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
            <MapPin className="h-3 w-3" /> {event.location}
          </p>
        )}
        <div className="flex items-center gap-3 mt-2">
          {event.going !== undefined && (
            <span className="text-xs text-muted-foreground">
              <strong className="text-foreground">{event.going}</strong> going
            </span>
          )}
          {event.interested !== undefined && (
            <span className="text-xs text-muted-foreground">
              <strong className="text-foreground">{event.interested}</strong>{" "}
              interested
            </span>
          )}
        </div>
        <button className="mt-2 w-full rounded-full border border-border text-sm py-1.5 font-medium hover:bg-muted transition-colors">
          View event
        </button>
      </div>
    </div>
  );
}
