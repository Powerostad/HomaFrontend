import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { History } from 'lucide-react';
import { AuthenticatedImage } from '@/components/figma/AuthenticatedImage';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { DesignVersion } from '../services/redesignChatService';

export function StudioDesignHistory({ versions, viewedIndex, readyId, onSelect }: {
  versions: DesignVersion[];
  viewedIndex: number;
  readyId?: string | null;
  onSelect: (id: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const items = versions.map((version, index) => ({ version, index })).filter(({ version }) =>
    version.image_url && !version.image_pending && (!version.image_status || version.image_status === 'ready'));
  if (!items.length) return null;
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button variant="outline"><History size={16} aria-hidden="true" />{t('redesignJourney.history')}</Button></DialogTrigger>
    <DialogContent className="studio-version-dialog" dir={i18n.dir()} data-studio-overlay>
      <header>
        <DialogTitle>{t('redesignJourney.history')}</DialogTitle>
        <DialogDescription className="sr-only">{t('studioDecision.openSavedDesign')}</DialogDescription>
      </header>
      <ol className="studio-history-images">
        {items.reverse().map(({ version, index }) => <li key={version.version_id}>
          <button type="button" aria-current={index === viewedIndex || undefined} onClick={() => {
            if (index !== viewedIndex) onSelect(version.version_id);
            setOpen(false);
          }}>
            <AuthenticatedImage src={version.image_url} alt="" loading="lazy" />
            <span className="studio-history-version-copy">
              <strong>{t('postDesign.version', { n: (index + 1).toLocaleString(i18n.language) })}</strong>
              {index === viewedIndex && <span className="studio-history-current">{t('postDesign.viewing')}</span>}
              {version.version_id === readyId && index !== viewedIndex && <span className="studio-history-current">{t('studioDecision.latestReady')}</span>}
              {version.request_excerpt && <span dir="auto">{version.request_excerpt}</span>}
              {version.created_at && Number.isFinite(Date.parse(version.created_at)) &&
                <time dateTime={version.created_at}>{new Date(version.created_at).toLocaleDateString(i18n.language)}</time>}
            </span>
          </button>
        </li>)}
      </ol>
    </DialogContent>
  </Dialog>;
}
