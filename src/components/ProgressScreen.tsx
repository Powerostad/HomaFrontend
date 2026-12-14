/** The canvas for this component is at tempo/designs/design-system/feedback/index.canvas.tsx. If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent. */
import '@/pages/Studio/result/v9-polished.css';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { toLocalizedDigits } from '@/utils/formatters';
import { Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LoadingAnnouncement, LoadingStatus } from './ui/loading';
import { Progress } from './ui/progress';

/* ── Types ── */

export interface ProgressSubMessage {
  text: string;
  delayMs: number;
}

export interface ProgressStep {
  label: string;
  subMessages: ProgressSubMessage[];
  estimatedSec: number;
}

export interface ProgressScreenProps {
  steps: ProgressStep[];
  activeStepIndex: number;
  tips: string[];
  bgImage: string | null;
  uploadProgress?: number | null;
  isUploading?: boolean;
  statusOverride?: React.ReactNode;
  /** Live mode disables timed diagnostic claims and completion estimates. */
  liveStatus?: React.ReactNode;
}

/* ── Component ── */

export function ProgressScreen({
  steps,
  activeStepIndex,
  tips,
  bgImage,
  uploadProgress,
  isUploading,
  statusOverride,
  liveStatus,
}: ProgressScreenProps) {
  const { siteText, siteValue } = useSiteTranslation();
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const uploadValue = typeof uploadProgress === 'number' && Number.isFinite(uploadProgress)
    ? Math.max(0, Math.min(100, uploadProgress))
    : null;

  // Only move forward (never go backwards)
  const [maxStep, setMaxStep] = useState(activeStepIndex);
  useEffect(() => {
    setMaxStep((prev) => Math.max(prev, activeStepIndex));
  }, [activeStepIndex]);

  // Accumulated micro-feed messages
  const [visibleMessages, setVisibleMessages] = useState<
    Array<{ text: string; stepIdx: number; done: boolean }>
  >([]);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const feedRef = useRef<HTMLDivElement>(null);

  // When maxStep advances, schedule new sub-messages and mark previous ones as done
  useEffect(() => {
    if (liveStatus !== undefined) return;
    // Mark all previous step messages as done
    setVisibleMessages((prev) =>
      prev.map((msg) =>
        msg.stepIdx < maxStep ? { ...msg, done: true } : msg,
      ),
    );

    // Schedule sub-messages for the current step
    const step = steps[maxStep];
    if (!step) return;

    // Clear any pending timers from previous step changes
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    step.subMessages.forEach((sub) => {
      const timer = setTimeout(() => {
        setVisibleMessages((prev) => {
          // Avoid duplicates
          if (prev.some((m) => m.text === sub.text && m.stepIdx === maxStep))
            return prev;
          return [
            ...prev.map((m) =>
              m.stepIdx === maxStep && !m.done ? m : m,
            ),
            { text: sub.text, stepIdx: maxStep, done: false },
          ];
        });
      }, sub.delayMs);
      timersRef.current.push(timer);
    });

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [maxStep, steps, liveStatus]);

  // Auto-scroll feed
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [visibleMessages]);

  // Rotating tips
  const [tipIndex, setTipIndex] = useState(0);
  useEffect(() => {
    if (tips.length < 2 || reduceMotion) return;
    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % tips.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [tips.length, reduceMotion]);

  // Time estimate: sum of remaining steps' estimatedSec
  const remainingSec = steps
    .slice(maxStep)
    .reduce((sum, s) => sum + s.estimatedSec, 0);

  return (
    <>
      {/* Background */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        {siteValue(bgImage ? (
          <>
            <img
              src={bgImage}
              alt="Background"
              className="w-full h-full object-cover blur-[80px] scale-110 opacity-60"
            />
            <div className="absolute inset-0 bg-white/40 dark:bg-black/40 mix-blend-overlay" />
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-zinc-50 to-zinc-200 dark:from-zinc-900 dark:to-zinc-800" />
        ))}
        <div className="absolute inset-0 bg-white/30 dark:bg-black/30 backdrop-blur-[20px]" />
      </div>

      {/* Content */}
      <div className="homa-v9 studio-v9-progress relative z-10 flex flex-col items-center justify-center w-full max-w-md px-6">
        {/* Stepped progress bar */}
        <div className="flex w-full gap-1.5 mb-6">
          {siteValue(steps.map((step, idx) => {
            const isCompleted = idx < maxStep;
            const isActive = idx === maxStep;
            return (
              <div key={idx} className="flex-1 flex flex-col gap-2">
                <div className="h-1.5 rounded-full overflow-hidden bg-border-subtle">
                  {siteValue(isCompleted && (
                    <div className="h-full w-full bg-content-primary rounded-full" />
                  ))}
                  {siteValue(isActive && (
                    <div className="h-full w-1/2 bg-content-primary rounded-full overflow-hidden relative">
                      <div
                        className="absolute inset-0 bg-content-primary motion-safe:animate-[indeterminate_1.8s_ease-in-out_infinite]"
                      />
                    </div>
                  ))}
                </div>
                <span
                  className={`text-[11px] text-center leading-tight ${
                    isActive
                      ? 'text-content-primary font-medium'
                      : isCompleted
                        ? 'text-content-secondary'
                        : 'text-content-muted'
                  }`}
                >
                  {siteValue(step.label)}
                </span>
              </div>
            );
          }))}
        </div>

        {/* Only the uploaded bytes are measured. Keep visual stage estimates out of the live region. */}
        {liveStatus === undefined && (
          <LoadingAnnouncement>{!statusOverride && (isUploading ? t('tryOn.uploadPhoto') : t('tryOn.processing'))}</LoadingAnnouncement>
        )}
        {siteValue(isUploading && uploadValue !== null && uploadValue > 0 && (
          <div className="w-full max-w-[200px] mb-4">
            <Progress
              aria-label={t('tryOn.uploadPhoto')}
              value={uploadValue}
              className="h-1 bg-black/10"
              indicatorClassName="bg-black motion-safe:starting:[inline-size:0]"
            />
            <p className="text-[11px] text-black/40 mt-2 text-center">
              {t('tryOn.progress.uploadPercent', {
                percent: toLocalizedDigits(Math.round(uploadValue)),
              })}
            </p>
          </div>
        ))}

        {liveStatus !== undefined && <LoadingStatus className="studio-progress-live">{liveStatus}</LoadingStatus>}
        {/* Micro-feed */}
        {liveStatus === undefined &&
        <div
          ref={feedRef}
          className="w-full max-h-[180px] overflow-hidden mb-6 flex flex-col gap-2"
        >
          <AnimatePresence initial={false}>
            {siteValue(visibleMessages.slice(-6).map((msg) => (
              <motion.div
                key={`${msg.stepIdx}-${msg.text}`}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.4, ease: 'easeOut' }}
                className="flex items-center gap-2.5 px-3 py-2"
              >
                {siteValue(msg.done ? (
                  <Check
                    size={14}
                    aria-hidden="true"
                    className="text-content-secondary flex-shrink-0"
                  />
                ) : (
                  <span aria-hidden="true" className="w-2 h-2 rounded-full bg-content-primary motion-safe:animate-pulse flex-shrink-0" />
                ))}
                <span
                  className={`text-[13px] leading-snug ${
                    msg.done
                      ? 'text-content-secondary'
                      : 'text-content-primary font-medium'
                  }`}
                >
                  {siteValue(msg.text)}
                </span>
              </motion.div>
            )))}
          </AnimatePresence>
        </div>}

        {/* Status override (e.g. retrying amber message) */}
        {siteValue(statusOverride && (
          <LoadingStatus className="mb-4">{siteValue(statusOverride)}</LoadingStatus>
        ))}

        {/* Time estimate */}
        {siteValue(liveStatus === undefined && remainingSec > 0 && (
          <p className="text-[12px] font-medium text-content-muted mb-4">
            {t('progress.timeEstimate', {
              seconds: toLocalizedDigits(remainingSec),
              defaultValue: siteText("کمتر از {{v0}} ثانیه", { v0: toLocalizedDigits(remainingSec) }),
            })}
          </p>
        ))}

        {/* Tips carousel */}
        {siteValue(tips.length > 0 && (
          <div className="h-10 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={tipIndex}
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: reduceMotion ? 0 : 0.4 }}
                className="text-[12px] text-content-secondary text-center max-w-[300px] leading-relaxed"
              >
                {siteValue(tips[tipIndex])}
              </motion.p>
            </AnimatePresence>
          </div>
        ))}
      </div>
    </>
  );
}
