"use client";

type ScrollLockSnapshot = {
  bodyOverflow: string;
  bodyOverscrollBehavior: string;
  bodyPaddingRight: string;
  htmlOverflow: string;
  htmlOverscrollBehavior: string;
};

type PhotoViewSessionListener = (open: boolean) => void;

const activePhotoViewOwners = new Set<string>();
const photoViewSessionListeners = new Set<PhotoViewSessionListener>();

let scrollLockSnapshot: ScrollLockSnapshot | null = null;

function emitPhotoViewSessionChange() {
  const open = activePhotoViewOwners.size > 0;

  for (const listener of photoViewSessionListeners) {
    listener(open);
  }
}

function applyPhotoViewBackgroundScrollLock() {
  if (typeof window === "undefined" || scrollLockSnapshot) {
    return;
  }

  const { body, documentElement } = document;
  const scrollbarWidth = Math.max(
    0,
    window.innerWidth - documentElement.clientWidth,
  );

  scrollLockSnapshot = {
    bodyOverflow: body.style.overflow,
    bodyOverscrollBehavior: body.style.overscrollBehavior,
    bodyPaddingRight: body.style.paddingRight,
    htmlOverflow: documentElement.style.overflow,
    htmlOverscrollBehavior: documentElement.style.overscrollBehavior,
  };

  documentElement.style.overflow = "hidden";
  documentElement.style.overscrollBehavior = "none";

  body.style.overflow = "hidden";
  body.style.overscrollBehavior = "none";

  if (scrollbarWidth > 0) {
    body.style.paddingRight = `${scrollbarWidth}px`;
  }
}

function releasePhotoViewBackgroundScrollLock() {
  if (typeof window === "undefined" || !scrollLockSnapshot) {
    return;
  }

  const { body, documentElement } = document;

  body.style.overflow = scrollLockSnapshot.bodyOverflow;
  body.style.overscrollBehavior = scrollLockSnapshot.bodyOverscrollBehavior;
  body.style.paddingRight = scrollLockSnapshot.bodyPaddingRight;
  documentElement.style.overflow = scrollLockSnapshot.htmlOverflow;
  documentElement.style.overscrollBehavior =
    scrollLockSnapshot.htmlOverscrollBehavior;

  scrollLockSnapshot = null;
}

export function openPhotoViewSession(ownerId: string) {
  if (typeof window === "undefined") {
    return;
  }

  const wasOpen = activePhotoViewOwners.size > 0;
  activePhotoViewOwners.add(ownerId);

  if (!wasOpen && activePhotoViewOwners.size > 0) {
    applyPhotoViewBackgroundScrollLock();
  }

  emitPhotoViewSessionChange();
}

export function closePhotoViewSession(ownerId: string) {
  if (!activePhotoViewOwners.delete(ownerId)) {
    return;
  }

  if (activePhotoViewOwners.size === 0) {
    releasePhotoViewBackgroundScrollLock();
  }

  emitPhotoViewSessionChange();
}

export function syncPhotoViewSession(ownerId: string, open: boolean) {
  if (open) {
    openPhotoViewSession(ownerId);
    return;
  }

  closePhotoViewSession(ownerId);
}

export function releasePhotoViewSessionOwner(ownerId: string) {
  closePhotoViewSession(ownerId);
}

export function isPhotoViewSessionOpen() {
  return activePhotoViewOwners.size > 0;
}

export function subscribeToPhotoViewSession(
  listener: PhotoViewSessionListener,
) {
  photoViewSessionListeners.add(listener);

  return () => {
    photoViewSessionListeners.delete(listener);
  };
}
