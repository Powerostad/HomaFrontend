import { Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/button';
import { StatePanel } from '../ui/state-panel';

export function EmptyGallery() {
  const { t } = useTranslation();

  return (
    <StatePanel
      icon={ImageIcon}
      title={t('gallery.noImages')}
      description={t('gallery.emptyTryOn')}
      actions={<Button asChild><Link to="/studio">{t('tryOn.result.startExperience')}</Link></Button>}
    />
  );
}
