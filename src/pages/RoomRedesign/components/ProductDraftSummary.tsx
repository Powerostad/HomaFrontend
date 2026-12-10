import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { formatPriceFromRial } from '@/utils/formatters';
import type { ProductDraftCost } from '../services/redesignChatService';
import type { useDesignDraft } from '../hooks/useDesignDraft';

export function ProductDraftSummary({ draft, onRender, onRenderProductsOnly, renderBusy, serviceNotice, blocked = false, changesOnly = false }: {
  draft: ReturnType<typeof useDesignDraft>;
  onRender: () => void;
  onRenderProductsOnly: () => void;
  renderBusy: boolean;
  serviceNotice?: string;
  blocked?: boolean;
  changesOnly?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const data = draft.productData;
  if (!data) return null;
  const changes = draft.productChanges;
  const hasText = !!draft.value.trim();
  const count = changes.length + Number(hasText);
  const combined = hasText && changes.length > 0;
  const showSummaryAction = !changesOnly || !hasText;
  const unlinked = data.keepable_items?.filter(item => !item.related_item_ids?.length) ?? [];
  const number = (n: number) => n.toLocaleString(i18n.language);
  const cost = (value: ProductDraftCost) => <>{value.known_subtotal_rial > 0 || !value.unknown_item_ids.length
    ? formatPriceFromRial(value.known_subtotal_rial) : t('redesignJourney.unpriced')}
    {value.unknown_item_ids.length > 0 && <small>{t('studioDecision.missingPrices', { n: number(value.unknown_item_ids.length) })}</small>}</>;
  const comparable = data.base_current_cost && data.selected_cost && !draft.saving && changes.length > 0 &&
    !data.base_current_cost.unknown_item_ids.length && !data.selected_cost.unknown_item_ids.length &&
    data.base_current_cost.currency === data.selected_cost.currency;
  const difference = comparable && data.base_current_cost && data.selected_cost
    ? data.selected_cost.known_subtotal_rial - data.base_current_cost.known_subtotal_rial : null;
  if (changesOnly && !count) return null;
  return <section className="studio-product-draft-summary" aria-label={t('studioProductDraft.title')}>
    {!changesOnly && data.selected_cost && <div className="studio-design-estimate">
      {changes.length > 0 && <p className="studio-estimate-date">{t('studioDecision.todayPrices')}</p>}
      <dl className="studio-product-draft-costs" aria-live="polite">
      {changes.length > 0 && data.base_current_cost && <div><dt>{t('studioDecision.costBefore')}{!!data.base_current_cost.unknown_item_ids.length && <> · {t('studioDecision.knownSubtotal')}</>}</dt><dd>{cost(data.base_current_cost)}</dd></div>}
      <div><dt>{t(changes.length ? 'studioDecision.costAfter' : 'postDesign.currentCost')}{!!data.selected_cost.unknown_item_ids.length && <> · {t('studioDecision.knownSubtotal')}</>}</dt><dd>{draft.saving
        ? t('studioProductDraft.costUpdating') : cost(data.selected_cost)}</dd></div>
    </dl>
      {difference != null && <p className="studio-cost-difference" aria-live="polite">
        {difference === 0 ? t('studioDecision.costSame') : t(difference < 0 ? 'studioDecision.costDecrease' : 'studioDecision.costIncrease', {
          amount: formatPriceFromRial(Math.abs(difference)),
        })}
      </p>}
      {data.base_cost && <details><summary>{t('postDesign.historicalCost')}</summary><p>{cost(data.base_cost)}</p></details>}</div>}
    {!changesOnly && !!unlinked.length && <details className="studio-v9-design-decision">
      <summary>{t('postDesign.keepMine')}</summary>
      {unlinked.map(item => {
        const kept = changes.some(change => change.action === 'keep' && change.element_id === item.element_id);
        return <div key={item.element_id} className="studio-product-draft-action">
          <span>{item.name}</span>
          <Button type="button" variant="outline" aria-pressed={kept} disabled={draft.conflict}
            onClick={() => void draft.updateProducts(previous => {
              const remaining = previous.filter(change => change.action !== 'keep' || change.element_id !== item.element_id);
              return kept ? remaining : [...remaining, { action: 'keep', element_id: item.element_id }];
            })}>{t(kept ? 'studioDecision.undoKeep' : 'studioDecision.keepNamed', { name: item.name })}</Button>
        </div>;
      })}
    </details>}
    {draft.error && <div role="alert" className="studio-product-draft-action">
      <p>{t(draft.conflict ? 'studioProductDraft.conflict' : 'studioChat.draftSaveError')}</p>
      <Button type="button" variant="outline" onClick={() => {
        if (draft.conflict) draft.discardConflictingEdit();
        else void draft.persist();
      }}>{t(draft.conflict ? 'studioProductDraft.loadSaved' : 'redesignJourney.retry')}</Button>
    </div>}
    {count > 0 && <div className="studio-pending-changes">
      <details><summary>{t('postDesign.pending', { n: number(count) })}</summary>
        <p className="studio-draft-description">{t('studioDecision.imageUnchanged')}</p>
        <ul className="studio-pending-list">{hasText && <li><div><small>{t('studioDecision.yourRequest')}</small><span dir="auto">{draft.value}</span></div>
          <Button variant="ghost" disabled={draft.conflict} onClick={() => void draft.updateProducts(previous => previous, true)}>{t('studioDecision.removeText')}</Button></li>}
          {changes.map(change => {
            const name = data.keepable_items?.find(item => change.action === 'keep' && item.element_id === change.element_id)?.name ||
              data.element_names?.[change.element_id] || t('postDesign.item');
            return <li key={change.action + change.element_id}><div><small>{t('postDesign.' + change.action)}</small><span dir="auto">{change.product?.name || name}</span></div>
              <Button variant="ghost" aria-label={t('studioDecision.undoNamed', { name })} disabled={draft.conflict} onClick={() => void draft.updateProducts(previous =>
                previous.filter(item => item.action !== change.action || item.element_id !== change.element_id))}>
                {t('studioDecision.undoChange')}
              </Button></li>;
          })}</ul>
        {combined && <div className="studio-draft-secondary">
          <Button variant="outline" disabled={blocked || renderBusy || draft.saving || draft.error} onClick={onRenderProductsOnly}>{t('studioProductDraft.renderOnlyProducts')}</Button>
          <small>{t('postDesign.textRemains')}</small>
        </div>}
        <Button type="button" variant="ghost" disabled={draft.conflict} onClick={() => {
          if (window.confirm(t('postDesign.clearConfirm', { n: number(count) }))) void draft.updateProducts(() => [], true);
        }}>{t('studioProductDraft.clear')}</Button>
        {showSummaryAction && <div className="studio-draft-primary">
          {serviceNotice && <p className="text-content-secondary">{serviceNotice}</p>}
          <Button type="button" disabled={blocked || renderBusy || draft.saving || draft.error} onClick={onRender}>
            {t(renderBusy ? 'redesignJourney.rendering' : 'studioDecision.applyChanges')}
          </Button>
        </div>}
      </details>
    </div>}
  </section>;
}
