import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createStore, type PageRef, type Store } from '../storage/storage';

interface AppCtx {
  store: Store;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  /** Incrémenté à chaque modification des favoris/historique pour rafraîchir les vues. */
  revision: number;
  toggleFavorite: (ref: Omit<PageRef, 'at'>) => boolean;
  pushHistory: (ref: Omit<PageRef, 'at'>) => void;
  clearHistory: () => void;
  removeFavorite: (ref: Pick<PageRef, 'vehicleId' | 'pageId'>) => void;
  toast: (msg: string) => void;
}

const Ctx = createContext<AppCtx | null>(null);

function initialTheme(store: Store): 'light' | 'dark' {
  const saved = store.theme();
  if (saved) return saved;
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const store = useMemo(() => createStore(), []);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => initialTheme(store));
  const [revision, setRevision] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const bump = () => setRevision((r) => r + 1);

  const value: AppCtx = {
    store,
    theme,
    revision,
    toggleTheme: useCallback(() => {
      setTheme((t) => {
        const n = t === 'dark' ? 'light' : 'dark';
        store.setTheme(n);
        return n;
      });
    }, [store]),
    toggleFavorite: (ref) => {
      const added = store.toggleFavorite(ref);
      bump();
      setToastMsg(added ? 'Ajouté aux favoris' : 'Retiré des favoris');
      return added;
    },
    removeFavorite: (ref) => {
      store.removeFavorite(ref);
      bump();
    },
    pushHistory: (ref) => {
      store.pushHistory(ref);
      bump();
    },
    clearHistory: () => {
      store.clearHistory();
      bump();
    },
    toast: setToastMsg,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      {toastMsg && (
        <div className="toast" role="status">
          {toastMsg}
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp hors AppProvider');
  return c;
}
