import { renderHook, act } from '@testing-library/react';
import { useDynamicFields } from '../useDynamicFields';

describe('useDynamicFields', () => {
  interface TestItem {
    id: number;
    name: string;
  }

  const createTestItem = (id: number): TestItem => ({ id, name: `Item ${id}` });

  it('should initialize with empty array', () => {
    const { result } = renderHook(() => useDynamicFields<TestItem>([]));

    expect(result.current.items).toEqual([]);
  });

  it('should initialize with provided items', () => {
    const initialItems = [createTestItem(1), createTestItem(2)];
    const { result } = renderHook(() => useDynamicFields<TestItem>(initialItems));

    expect(result.current.items).toEqual(initialItems);
  });

  it('should add item', () => {
    const { result } = renderHook(() => useDynamicFields<TestItem>([]));

    act(() => {
      result.current.addItem(createTestItem(1));
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0]).toEqual(createTestItem(1));
  });

  it('should remove item by index', () => {
    const initialItems = [createTestItem(1), createTestItem(2), createTestItem(3)];
    const { result } = renderHook(() => useDynamicFields<TestItem>(initialItems));

    act(() => {
      result.current.removeItem(1);
    });

    expect(result.current.items).toHaveLength(2);
    expect(result.current.items[0]).toEqual(createTestItem(1));
    expect(result.current.items[1]).toEqual(createTestItem(3));
  });

  it('should update item by index', () => {
    const initialItems = [createTestItem(1), createTestItem(2)];
    const { result } = renderHook(() => useDynamicFields<TestItem>(initialItems));

    act(() => {
      result.current.updateItem(0, { name: 'Updated Item' });
    });

    expect(result.current.items[0].name).toBe('Updated Item');
    expect(result.current.items[0].id).toBe(1); // ID no cambia
  });

  it('should reset to initial items', () => {
    const initialItems = [createTestItem(1)];
    const { result } = renderHook(() => useDynamicFields<TestItem>(initialItems));

    act(() => {
      result.current.addItem(createTestItem(2));
      result.current.addItem(createTestItem(3));
    });

    expect(result.current.items).toHaveLength(3);

    act(() => {
      result.current.reset();
    });

    expect(result.current.items).toEqual(initialItems);
  });

  it('should set items directly', () => {
    const { result } = renderHook(() => useDynamicFields<TestItem>([]));
    const newItems = [createTestItem(1), createTestItem(2), createTestItem(3)];

    act(() => {
      result.current.setItems(newItems);
    });

    expect(result.current.items).toEqual(newItems);
  });

  it('should handle multiple operations', () => {
    const { result } = renderHook(() => useDynamicFields<TestItem>([]));

    act(() => {
      result.current.addItem(createTestItem(1));
      result.current.addItem(createTestItem(2));
      result.current.addItem(createTestItem(3));
    });

    expect(result.current.items).toHaveLength(3);

    act(() => {
      result.current.updateItem(1, { name: 'Modified' });
    });

    expect(result.current.items[1].name).toBe('Modified');

    act(() => {
      result.current.removeItem(0);
    });

    expect(result.current.items).toHaveLength(2);
    expect(result.current.items[0].name).toBe('Modified');
  });
});
