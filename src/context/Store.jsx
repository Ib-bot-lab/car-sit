import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { listCars, getSettings, mode } from '../lib/api';
import { DEFAULT_SETTINGS } from '../data/demo';

const StoreCtx = createContext(null);
const GARAGE_KEY = 'nova.garage';

export function StoreProvider({ children }) {
  const [cars, setCars] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [garage, setGarage] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(GARAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const refreshCars = useCallback(async () => {
    try {
      setCars(await listCars());
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err);
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      setSettings(await getSettings());
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    Promise.all([refreshCars(), refreshSettings()]).finally(() => setLoading(false));
  }, [refreshCars, refreshSettings]);

  useEffect(() => {
    localStorage.setItem(GARAGE_KEY, JSON.stringify(garage));
  }, [garage]);

  const toggleGarage = useCallback(
    (id) => setGarage((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id])),
    [],
  );

  return (
    <StoreCtx.Provider
      value={{ cars, settings, loading, error, mode, refreshCars, refreshSettings, garage, toggleGarage }}
    >
      {children}
    </StoreCtx.Provider>
  );
}

export const useStore = () => useContext(StoreCtx);
