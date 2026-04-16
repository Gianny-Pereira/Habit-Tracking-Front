import React, { createContext, useContext, useState, useEffect } from 'react';
import { CheckInEntry, Landman } from '../types';
import { getLandmen, getEntries, saveCheckIn } from '../lib/api';

interface DataContextType {
  entries: CheckInEntry[];
  addEntry: (entry: CheckInEntry) => Promise<void>;
  landmen: Landman[];
  isLoading: boolean;
  error: string | null;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [entries,   setEntries]   = useState<CheckInEntry[]>([]);
  const [landmen,   setLandmen]   = useState<Landman[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  // --- Initial data load ---------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const [fetchedLandmen, fetchedEntries] = await Promise.all([
          getLandmen(),
          getEntries(),
        ]);
        if (!cancelled) {
          setLandmen(fetchedLandmen);
          setEntries(fetchedEntries);
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Failed to load data';
          setError(message);
          console.error('[DataContext] Initial load failed:', err);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  // --- Save / upsert a check-in --------------------------------------------
  const addEntry = async (newEntry: CheckInEntry): Promise<void> => {
    const saved = await saveCheckIn(newEntry);
    setEntries(prev => {
      // Replace any existing entry for the same (landmanId, date) pair —
      // identical upsert semantics as the backend and the old localStorage logic.
      const filtered = prev.filter(
        e => !(e.landmanId === saved.landmanId && e.date === saved.date)
      );
      return [...filtered, saved];
    });
  };

  return (
    <DataContext.Provider value={{ entries, addEntry, landmen, isLoading, error }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
};
