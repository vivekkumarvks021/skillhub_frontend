import { useSyncExternalStore } from "react";

// ==================== Subscribe Browser Events ====================

const subscribe = (callback) => {
  document.addEventListener("visibilitychange", callback);

  window.addEventListener("focus", callback);

  window.addEventListener("blur", callback);

  return () => {
    document.removeEventListener("visibilitychange", callback);

    window.removeEventListener("focus", callback);

    window.removeEventListener("blur", callback);
  };
};

// ==================== Get Current Page Status ====================

const getSnapshot = () => {
  return document.visibilityState === "visible" && document.hasFocus();
};

// ==================== Server Snapshot ====================

const getServerSnapshot = () => false;

// ==================== Page Visibility Hook ====================

export const usePageVisibility = () => {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};
