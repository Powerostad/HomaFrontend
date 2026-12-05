import { Button } from '@/components/ui/button';
import { Header } from '@/components/Header';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ChatSessionArchive } from '../RoomRedesign/components/ChatSessionArchive';
import '../RoomRedesign/journey.css';

export function StudioProjectsDashboard() {
  const { t, i18n } = useTranslation();
  return <div className="min-h-screen bg-surface-page" dir={i18n.dir()}>
    <Header />
    <main className="studio-archive-page">
      <div className="studio-archive-page-heading"><h1>{t('studioChat.title')}</h1><Button asChild><Link to="/studio"><Plus size={18} aria-hidden="true" />{t('studioChat.new')}</Link></Button></div>
      <ChatSessionArchive />
    </main>
  </div>;
}
