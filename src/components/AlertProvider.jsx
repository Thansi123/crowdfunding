import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const AlertContext = createContext({ notify: () => {} });

export function useAlert() {
  return useContext(AlertContext);
}

let originalWindowAlert = null;

export default function AlertProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message, options = {}) => {
    const id = ++idRef.current;
    const toast = {
      id,
      message: typeof message === 'string' ? message : String(message),
      type: options.type || 'info',
      duration: options.duration ?? 3500,
    };
    setToasts((prev) => [...prev, toast]);
    if (toast.duration > 0) {
      setTimeout(() => remove(id), toast.duration);
    }
    return id;
  }, [remove]);

  // Override window.alert globally to route into notify
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (!originalWindowAlert) originalWindowAlert = window.alert;
      window.alert = (msg) => notify(msg);
      return () => {
        // Restore original on unmount
        if (originalWindowAlert) window.alert = originalWindowAlert;
      };
    }
  }, [notify]);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <AlertContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-[9999] space-y-2 w-[calc(100%-2rem)] max-w-sm">
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onClose={() => remove(t.id)} />
        ))}
      </div>
    </AlertContext.Provider>
  );
}

function Toast({ toast, onClose }) {
  const color = toast.type === 'success' ? 'green'
    : toast.type === 'error' ? 'red'
    : toast.type === 'warning' ? 'yellow'
    : 'blue';

  return (
    <div
      className={`flex items-start p-3 rounded-lg shadow-lg border bg-white animate-fade-in border-${color}-200`}
      role="status"
      aria-live="polite"
    >
      <div className={`mt-0.5 w-2 h-2 rounded-full bg-${color}-500 mr-3 flex-shrink-0`}></div>
      <div className="text-sm text-gray-800 flex-1">{toast.message}</div>
      <button
        onClick={onClose}
        className="ml-3 text-gray-400 hover:text-gray-600"
        aria-label="Close"
      >
        ✕
      </button>
    </div>
  );
}
