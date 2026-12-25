'use client';

import { useSyncExternalStore } from 'react';
import { abyssStore, type AbyssState } from '@/lib/state/abyssStore';

const subscribe = (onStoreChange: () => void) => abyssStore.subscribe(onStoreChange);
const getSnapshot = () => abyssStore.getState();

export function useAbyssState(): AbyssState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
