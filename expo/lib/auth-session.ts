let authExpiredHandler: (() => void) | undefined;
let expirationHandled = false;

export function setAuthExpiredHandler(handler: () => void) {
  authExpiredHandler = handler;
  return () => {
    if (authExpiredHandler === handler) {
      authExpiredHandler = undefined;
    }
  };
}

export function notifyAuthExpired() {
  if (!authExpiredHandler || expirationHandled) return;
  expirationHandled = true;
  authExpiredHandler();
}

export function resetAuthExpiration() {
  expirationHandled = false;
}
