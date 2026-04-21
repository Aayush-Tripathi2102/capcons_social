/** Thrown when a resource (user, item, page) cannot be found. */
export class NotFoundError extends Error {
  status = 404;
  constructor(message = "Resource not found") {
    super(message);
    this.name = "NotFoundError";
  }
}

/** Thrown when the user's account has been suspended or banned. */
export class UserBannedError extends Error {
  status = 403;
  reason?: string;
  constructor(message = "Your account has been suspended", reason?: string) {
    super(message);
    this.name = "UserBannedError";
    this.reason = reason;
  }
}

/** Thrown when the user lacks the required role/permission for an action. */
export class PermissionDeniedError extends Error {
  status = 403;
  requiredPermission?: string;
  constructor(
    message = "You do not have permission to access this resource",
    requiredPermission?: string,
  ) {
    super(message);
    this.name = "PermissionDeniedError";
    this.requiredPermission = requiredPermission;
  }
}

/** Thrown when the user's workspace/circle access has been revoked. */
export class WorkspaceAccessDeniedError extends Error {
  status = 403;
  constructor(message = "You no longer have access to this workspace") {
    super(message);
    this.name = "WorkspaceAccessDeniedError";
  }
}

/** Thrown when the user's session has expired (but they have an account). */
export class SessionExpiredError extends Error {
  status = 401;
  constructor(message = "Your session has expired") {
    super(message);
    this.name = "SessionExpiredError";
  }
}

/** Thrown when the server returns 429 Too Many Requests. */
export class RateLimitError extends Error {
  status = 429;
  retryAfter?: number; // seconds
  constructor(message = "Too many requests", retryAfter?: number) {
    super(message);
    this.name = "RateLimitError";
    this.retryAfter = retryAfter;
  }
}

/** Thrown when the server is down or unavailable (500 / 503). */
export class ServerError extends Error {
  status: number;
  constructor(message = "An unexpected server error occurred", status = 500) {
    super(message);
    this.name = "ServerError";
    this.status = status;
  }
}

/** Thrown when the app is under scheduled maintenance. */
export class MaintenanceError extends Error {
  status = 503;
  estimatedEnd?: string;
  constructor(message = "We're under maintenance", estimatedEnd?: string) {
    super(message);
    this.name = "MaintenanceError";
    this.estimatedEnd = estimatedEnd;
  }
}

/** Thrown when the network request fails entirely (offline / DNS). */
export class NetworkError extends Error {
  constructor(message = "No internet connection") {
    super(message);
    this.name = "NetworkError";
  }
}

/** Thrown when a resource (e.g. user) already exists (409 Conflict). */
export class UserConflictError extends Error {
  status = 409;
  constructor(message = "User already exists") {
    super(message);
    this.name = "UserConflictError";
  }
}

/** Thrown specifically when a user is not found (404). */
export class UserNotFoundError extends Error {
  status = 404;
  constructor(message = "User not found") {
    super(message);
    this.name = "UserNotFoundError";
  }
}
export class UserNotExistsError extends Error {
  status = 404;
  constructor(message = "User not exists") {
    super(message);
    this.name = "UserNotExistsError";
  }
}
export class CircleNotExistsError extends Error {
  status = 404;
  constructor(message = "Circle not exists") {
    super(message);
    this.name = "CircleNotExistsError";
  }
}