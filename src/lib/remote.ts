import { useEffect, useState } from 'react';
import { api } from './api';
import { CREATIONS_DATA, GALLERY_ITEMS, TESTIMONIALS_DATA, toCreation, toGalleryItem, toReview } from '../data/chibiData';

// Nothing shows until the server answers, so content hidden in the dashboard never flashes up.
// If it can't be reached, the built-in content is used.
function useRemote<R, T>(path: string, convert: (row: R, i: number) => T, fallback: T[]): T[] {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    api<R[]>(path, { signal: AbortSignal.timeout(5000) })
      .then((rows) => setItems(rows.map(convert)))
      .catch(() => setItems(fallback));
  }, []);
  return items;
}

export const useCreations = () => useRemote('/api/creations', toCreation, CREATIONS_DATA);
export const useGalleryItems = () => useRemote('/api/gallery', toGalleryItem, GALLERY_ITEMS);
export const useReviews = () => useRemote('/api/reviews', toReview, TESTIMONIALS_DATA);
