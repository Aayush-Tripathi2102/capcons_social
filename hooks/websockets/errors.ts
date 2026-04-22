import { EVENT_ERROR_CODE } from "./constants";
import type { EventClientErrorShape } from "./types";

export class EventClientError extends Error implements EventClientErrorShape {
  code: string;
  status: string;
  event?: string;
  listenerId?: string;
  transportName?: string;
  cause?: unknown;
  details?: Record<string, unknown>;

  constructor(input: EventClientErrorShape) {
    super(input.message);
    this.name = "EventClientError";
    this.code = input.code;
    this.status = input.status;
    this.event = input.event;
    this.listenerId = input.listenerId;
    this.transportName = input.transportName;
    this.cause = input.cause;
    this.details = input.details;
  }
}

export function toEventClientError(
  input: unknown,
  fallback: Partial<EventClientErrorShape> = {},
): EventClientError {
  if (input instanceof EventClientError) {
    return input;
  }

  if (input instanceof Error) {
    return new EventClientError({
      code: fallback.code ?? EVENT_ERROR_CODE.listenerFailed,
      status: fallback.status ?? "error",
      message: fallback.message ?? input.message,
      event: fallback.event,
      listenerId: fallback.listenerId,
      transportName: fallback.transportName,
      cause: input,
      details: fallback.details,
    });
  }

  return new EventClientError({
    code: fallback.code ?? EVENT_ERROR_CODE.listenerFailed,
    status: fallback.status ?? "error",
    message: fallback.message ?? "Unknown event client error",
    event: fallback.event,
    listenerId: fallback.listenerId,
    transportName: fallback.transportName,
    cause: input,
    details: fallback.details,
  });
}
