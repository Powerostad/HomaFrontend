import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useRef, type ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { ConversationPanel } from './ConversationPanel';

/** One composer across desktop and mobile. Closed history never receives focus. */
export function StudioConversationDrawer({ open, onOpenChange, compact, error, onRetry, summary, versionNumber, notice, onViewNew, ...conversation }: ComponentProps<typeof ConversationPanel> & {
  open: boolean; onOpenChange: (open: boolean) => void; compact: boolean;
  summary?: React.ReactNode;
  versionNumber?: number;
  notice?: string;
  onViewNew?: () => void;
  error?: string | null; onRetry?: () => void;
}) {
  const { t, i18n } = useTranslation();
  const returnFocus = useRef<HTMLElement | null>(null);
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!open || !compact || !viewport) return;
    const resize = () => {
      content.current?.style.setProperty('--studio-visible-height', `${viewport.height}px`);
      content.current?.style.setProperty('--studio-keyboard-offset', `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`);
    };
    resize();
    viewport.addEventListener('resize', resize);
    viewport.addEventListener('scroll', resize);
    return () => { viewport.removeEventListener('resize', resize); viewport.removeEventListener('scroll', resize); };
  }, [open, compact]);
  const panel = <Dialog.Content ref={content} className="studio-conversation-drawer" data-floating={compact || undefined} dir={i18n.dir()}
        onInteractOutside={event => { if (!compact) event.preventDefault(); }}
        onOpenAutoFocus={event => {
          returnFocus.current = document.activeElement as HTMLElement;
          // Opening on touch must not cover the room with the soft keyboard.
          if (compact) { event.preventDefault(); content.current?.focus(); }
        }}
        onCloseAutoFocus={event => { event.preventDefault(); returnFocus.current?.focus(); }}>
        <div className="studio-conversation-drawer-heading">
          <Dialog.Title>{versionNumber ? t('studioDecision.editingVersion', { n: versionNumber.toLocaleString(i18n.language) }) : t('studioChat.chat')}</Dialog.Title>
          <Dialog.Close asChild><Button variant="outline">{t('studioFlow.backToDesign')}</Button></Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">{t('studioChat.chatHint')}</Dialog.Description>
        {error && <div className="studio-flow-error" role="alert"><p>{error}</p><Button variant="outline" disabled={conversation.busy} onClick={onRetry}>{t('redesignJourney.retry')}</Button></div>}
        {notice && <div className="studio-drawer-notice" role="status"><Button type="button" variant="outline" onClick={onViewNew}>{notice}</Button></div>}
        {summary}
        <ConversationPanel {...conversation} active={open} />
      </Dialog.Content>;
  return <Dialog.Root open={open} onOpenChange={onOpenChange} modal={compact}>
    {compact ? <Dialog.Portal><Dialog.Overlay className="studio-conversation-backdrop" />{panel}</Dialog.Portal> : panel}
  </Dialog.Root>;
}
