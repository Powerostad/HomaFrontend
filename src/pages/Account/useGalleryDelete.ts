import { deleteGalleryItem } from '@/services/galleryService';
import type { GalleryItem } from '@/types/gallery';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

type GalleryTarget = Pick<GalleryItem, 'id' | 'type'>;

export function useGalleryDelete(onDeleted: (item: GalleryTarget) => void) {
  const { t } = useTranslation();
  const [isDeleting, setIsDeleting] = useState(false);
  const inFlight = useRef(false);
  const confirmationId = useRef<string | number | undefined>(undefined);

  useEffect(() => () => {
    if (confirmationId.current !== undefined) toast.dismiss(confirmationId.current);
    confirmationId.current = undefined;
  }, []);

  const confirmDelete = (item: GalleryTarget) => {
    if (inFlight.current) return;
    if (confirmationId.current !== undefined) toast.dismiss(confirmationId.current);

    const id = toast.error(t('gallery.detail.deleteConfirm'), {
      cancel: {
        label: t('common.cancel'),
        onClick: () => {
          if (confirmationId.current === id && !inFlight.current) confirmationId.current = undefined;
        },
      },
      action: {
        label: t('common.delete'),
        onClick: async () => {
          if (confirmationId.current !== id || inFlight.current) return;
          inFlight.current = true;
          setIsDeleting(true);
          let deleted = false;
          try {
            deleted = (await deleteGalleryItem(item.id, item.type)).success;
          } catch {
            // Treat a rejected request the same as an unsuccessful response.
          } finally {
            inFlight.current = false;
          }

          // A route change may have dismissed this confirmation while it was pending.
          if (confirmationId.current !== id) return;
          confirmationId.current = undefined;
          setIsDeleting(false);
          if (deleted) {
            toast.success(t('gallery.detail.deleteSuccess'));
            onDeleted(item);
          } else {
            toast.error(t('gallery.deleteError'));
          }
        },
      },
    });
    confirmationId.current = id;
  };

  return { confirmDelete, isDeleting };
}
