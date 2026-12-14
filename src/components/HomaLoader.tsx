/** The canvas for this component is at tempo/designs/design-system/feedback/index.canvas.tsx. If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent. */
import { useSiteTranslation } from '@/i18n/siteCopy';
import { motion, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Logo } from './Logo';
import { LoadingAnnouncement } from './ui/loading';

export function HomaLoader({ message }: { message?: string }) {
  const { siteDirection } = useSiteTranslation();
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <div className="fixed inset-0 z-loader flex items-center justify-center bg-white" dir={siteDirection()}>
      <LoadingAnnouncement>{message ?? t('common.loading', 'در حال بارگذاری...')}</LoadingAnnouncement>
      <motion.div
        aria-hidden="true"
        initial={reduceMotion ? false : { opacity: 0.5 }}
        animate={{ opacity: reduceMotion ? 1 : [0.5, 1, 0.5] }}
        transition={reduceMotion ? { duration: 0 } : { duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="scale-125 md:scale-150"
      >
        <Logo color="black" size="large" />
      </motion.div>
    </div>
  );
}