import { trackPostDesign } from '@/analytics/postDesign';
import { AuthenticatedImage } from '@/components/figma/AuthenticatedImage';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { ArrowRight, History, Loader2, MessageSquare, Plus, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { listChatSessions, type ChatSessionListItem } from '../services/redesignChatService';
import { projectRoomLabel } from '../services/projectIdentity';
import '../journey.css';

/** Server-owned archive, intentionally separate from the legacy image gallery.
 * No local fallback: account switches and reloads must never expose another user's chats. */
export function ChatSessionArchive({ compact = false }: { compact?: boolean }) {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const [data, setData] = useState<{ owner: string; sessions: ChatSessionListItem[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [visible, setVisible] = useState(12);
  const revision = useRef(0);
  const owner = user?.id;
  const load = useCallback(async () => {
    const request = ++revision.current;
    if (!owner) { setLoading(false); return; }
    setLoading(true);
    setError(false);
    try {
      const result = await listChatSessions();
      if (revision.current !== request) return;
      if (result.success) setData({ owner, sessions: result.sessions });
      else setError(true);
    } catch {
      if (revision.current === request) setError(true);
    } finally {
      if (revision.current === request) setLoading(false);
    }
  }, [owner]);
  useEffect(() => {
    setData(null);
    setVisible(12);
    void load();
    const refresh = () => { if (document.visibilityState === 'visible') void load(); };
    window.addEventListener('focus', refresh);
    return () => { ++revision.current; window.removeEventListener('focus', refresh); };
  }, [load]);
  const sessions = data && data.owner === owner ? data.sessions : [];
  const shown = sessions.slice(0, compact ? 3 : visible);
  const projectName = (session: ChatSessionListItem) => {
    const room = projectRoomLabel(session.room_type);
    return room ? t('studioDecision.roomDesign', { room: t(room) }) : t('studioDecision.untitledDesign');
  };
  return <section className="studio-session-archive" dir={i18n.dir()} aria-label={t('studioDecision.designProjects')}>
    <div className="studio-archive-heading">
      <div>{compact && <h2>{t('studioDecision.designProjects')}</h2>}</div>
      <div className="studio-archive-actions">
        <Button variant="outline" disabled={loading} onClick={() => void load()} aria-label={t('studioChat.refresh')}><RefreshCw size={16} aria-hidden="true" />{t('studioChat.refresh')}</Button>
        {compact && <Button asChild variant="outline"><Link to="/studio/projects"><History size={16} aria-hidden="true" />{t('studioChat.allConversations')}</Link></Button>}
      </div>
    </div>
    {error ? <div className="studio-archive-state studio-archive-state--error" role="alert"><p>{t('studioChat.archiveError')}</p><Button variant="outline" onClick={() => void load()}>{t('common.retry')}</Button></div>
      : loading && !sessions.length ? <div className="studio-archive-state" role="status"><Loader2 className="studio-spinner" size={24} aria-hidden="true" /><p>{t('studioChat.loading')}</p></div>
      : !sessions.length ? <div className="studio-archive-state"><MessageSquare size={28} aria-hidden="true" /><h3>{t('studioChat.archiveEmpty')}</h3><p>{t('studioChat.archiveEmptyHint')}</p><Button asChild><Link to="/studio"><Plus size={16} aria-hidden="true" />{t('studioChat.new')}</Link></Button></div>
      : <div className="studio-session-grid" aria-busy={loading}>{shown.map(session => <Link key={session.id} className="studio-session-card" onClick={() => trackPostDesign('project_return')} to={`/studio/chat/${encodeURIComponent(session.id)}`}>
        {session.latest_image_url && <AuthenticatedImage className="studio-session-thumb" src={session.latest_image_url} alt="" loading="lazy" />}
        <div className="studio-project-card-copy">
          <h3>{projectName(session)}</h3>
          <span className={`studio-project-card-status studio-session-status-badge--${session.status}`}>{t(`studioChat.${session.status}`)}</span>
        </div>
        <div className="studio-session-meta"><time dateTime={session.updated_at}>{new Date(session.updated_at).toLocaleDateString(i18n.language, { year:'numeric', month:'short', day:'numeric' })}</time>{session.latest_version_number && <span>{t('studioDecision.archiveVersion', { n: session.latest_version_number.toLocaleString(i18n.language) })}</span>}{session.has_pending_changes && <strong>{t('studioDecision.archiveDraft')}</strong>}</div>
        <span className="studio-session-continue">{t('studioDecision.continueDesign')}<ArrowRight size={18} aria-hidden="true" /></span>
      </Link>)}</div>}
    {!compact && !error && sessions.length > visible && <div className="studio-archive-more"><Button variant="outline" onClick={() => setVisible(count => count + 12)}>{t('store.loadMore')}</Button></div>}
  </section>;
}
