import { useState, useCallback } from 'react';

/**
 * Hook para manejar arrays dinámicos (educación, experiencia)
 */
export const useDynamicFields = <T>(initialItems: T[] = []) => {
  const [items, setItems] = useState<T[]>(initialItems);

  const addItem = useCallback((item: T) => {
    setItems((prev) => [...prev, item]);
  }, []);

  const removeItem = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const updateItem = useCallback((index: number, updatedItem: Partial<T>) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...updatedItem } : item))
    );
  }, []);

  const reset = useCallback(() => {
    setItems(initialItems);
  }, [initialItems]);

  return {
    items,
    setItems,
    addItem,
    removeItem,
    updateItem,
    reset,
  };
};
