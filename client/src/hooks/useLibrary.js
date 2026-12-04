import { useContext } from 'react';
import { LibraryContext } from '../context/LibraryContext';

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used inside a LibraryProvider.');
  }
  return ctx;
}
