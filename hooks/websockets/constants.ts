export const EVENT_CLIENT_DEFAULTS = {
  singletonKey: "default",
  batchWaitMs: 24,
  batchMaxSize: 25,
  controlQueueConcurrency: 1,
  dispatchConcurrency: 4,
  flushOnDisconnect: true,
  throwOnListenerError: false,
  debounceWaitMs: 250,
  messagePrefix: "evt",
} as const;

export const EVENT_CLIENT_STATUS = {
  idle: "idle",
  connecting: "connecting",
  connected: "connected",
  disconnecting: "disconnecting",
  disconnected: "disconnected",
  error: "error",
} as const;

export const EVENT_ERROR_CODE = {
  transportNotFound: "TRANSPORT_NOT_FOUND",
  transportNotSelected: "TRANSPORT_NOT_SELECTED",
  transportDisconnected: "TRANSPORT_DISCONNECTED",
  transportConnectFailed: "TRANSPORT_CONNECT_FAILED",
  transportSendFailed: "TRANSPORT_SEND_FAILED",
  transportReceiveFailed: "TRANSPORT_RECEIVE_FAILED",
  listenerFailed: "LISTENER_FAILED",
  queueRejected: "QUEUE_REJECTED",
  invalidMessage: "INVALID_MESSAGE",
} as const;

export const EVENT_OPERATION = {
  connect: "connect",
  disconnect: "disconnect",
  emit: "emit",
  batch: "batch",
  listener: "listener",
  receive: "receive",
  observe: "observe",
} as const;

export const EVENT_DIRECTION = {
  outgoing: "outgoing",
  incoming: "incoming",
  internal: "internal",
} as const;
