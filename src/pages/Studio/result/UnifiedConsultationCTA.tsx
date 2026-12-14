import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteTranslation } from '@/i18n/siteCopy';
import type { CategoryGroup, CompletionChecklistItem } from './types';

interface UnifiedConsultationCTAProps {
  serviceItems: CategoryGroup[];
  acceptedServiceIds: Set<number>;
  sourcingItems: CompletionChecklistItem[];
  checkedSourcingIds: Set<number>;
}

/**
 * Studio Results design-system canvas: tempo/designs/design-system/studio-results/index.canvas.tsx.
 * Keep the component example and asset declaration in sync with this source.
 */
export function UnifiedConsultationCTA({
  serviceItems,
  acceptedServiceIds,
  sourcingItems,
  checkedSourcingIds,
}: UnifiedConsultationCTAProps) {
  const { siteText, siteValue } = useSiteTranslation();
  const selected = [
    ...serviceItems.filter(item => acceptedServiceIds.has(item.itemId))
      .map(item => ({ key: `service-${item.itemId}`, name: item.categoryDisplay })),
    ...sourcingItems.filter(item => checkedSourcingIds.has(item.id))
      .map(item => ({ key: `sourcing-${item.id}`, name: item.name })),
  ];

  if (selected.length === 0) return null;

  return (
    <section className="studio-v9-consultation my-4 flex flex-col gap-3 rounded-lg border border-subtle bg-surface-default p-4">
      <h3 className="text-sm font-semibold">{siteText('تماس با تیم هما')}</h3>
      <p className="text-sm text-content-secondary">{siteText('برای پیگیری موارد انتخابی، به تیم هما ایمیل بزن. برای تماس نیازی به خرید بسته نیست. شرایط مشاوره و هزینهٔ احتمالی را از تیم بپرس.')}</p>
      <ul className="flex flex-wrap gap-2">
        {selected.map(item => <li key={item.key} className="rounded-full border border-subtle px-3 py-1 text-sm">
          {siteValue(item.name)}
        </li>)}
      </ul>
      <Button asChild className="min-h-11">
        <a href="/contact" target="_blank" rel="noopener noreferrer">
          <Mail size={16} aria-hidden="true" />
          {siteText('تماس با تیم هما')}
        </a>
      </Button>
    </section>
  );
}
