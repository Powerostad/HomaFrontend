import type { Product } from '../../Studio/components/ProductDetailSheet';
import type { CategoryGroup } from '../../Studio/result/types';
import type { BackendProduct, DesignDraft, ExecutionPlan } from './redesignChatService';
import { planChanges, purchaseKey } from './planChanges';

type Purchase = ExecutionPlan['purchases'][number];
export function toStudioDraftOption(product: BackendProduct, item: Purchase): Product {
  const historical = product.price_rial ?? (product.price_toman != null ? product.price_toman * 10 : null);
  const price = product.catalog ? product.catalog.price_rial : historical;
  const variant = product.candidate?.variant_id ?? product.variant_id ?? null;
  return {
    id: `${item.item_id}/${product.product_id}/${variant ?? 'parent'}`,
    draftElementId: item.item_id, draftAlternative: true,
    studioItemId: item.source_item_id || item.item_id, studioPlacementId: item.placement_id,
    studioProductId: product.product_id, variantId: variant,
    name: product.name, image: product.image_url || '', category: product.category_fa || (/^[a-z0-9_ -]+$/i.test(item.category) ? '' : item.category),
    price: price || 0, priceUnknown: !price || price <= 0, historicalPrice: historical,
    catalogAvailable: product.catalog?.available, stockCount: product.catalog?.stock_count, merchantDestination: product.merchant_destination,
    variantLabel: product.candidate?.variant_label || product.variant_label,
    dimensionsCm: product.candidate?.dimensions_cm || product.dimensions_cm,
    purchaseStatus: product.candidate?.purchase_status, uniqueLink: product.unique_link,
    description: product.description, store: product.merchant_name, orderQuote: product.candidate?.order_quote,
    link: product.merchant_url && /^https?:\/\//i.test(product.merchant_url) ? product.merchant_url : undefined,
  };
}

export function withDraftCatalog(plan: ExecutionPlan | null, data: DesignDraft | null) {
  if (!plan || !data?.catalog) return plan;
  const quotes = new Map(data.catalog.map(row => [`${row.product_id}/${row.variant_id ?? ''}`, row]));
  const withQuote = (product: BackendProduct) => ({
    ...product, catalog: quotes.get(`${product.product_id}/${product.candidate?.variant_id ?? product.variant_id ?? ''}`) ?? product.catalog,
  });
  return { ...plan, purchases: plan.purchases.map(item => ({
    ...item, product: item.product ? withQuote(item.product) : null, alternatives: item.alternatives.map(withQuote),
  })) };
}

/** Adapt data only: the original Studio owns every result component and layout. */
export function toStudioCategoryGroups(plan: ExecutionPlan | null, previousPlan: ExecutionPlan | null = null): CategoryGroup[] {
  if (!plan) return [];
  const changes = planChanges(plan, previousPlan);
  const purchases: CategoryGroup[] = plan.purchases.map((item, index) => {
    const mother = item.mother_product;
    const impact = mother?.scores?.impact_score;
    const seen = new Set<string>();
    const products: Product[] = [item.product, ...item.alternatives].flatMap(product => {
      if (!product) return [];
      const key = `${product.product_id}/${product.candidate?.variant_id ?? product.variant_id ?? 'parent'}`;
      if (seen.has(key)) return [];
      seen.add(key);
      const price = product.price_rial ?? (product.price_toman != null ? product.price_toman * 10 : null);
      return [{
        id: plan.search_version ? `${item.item_id}/${key}` : `${item.item_id}/${product.product_id}`, name: product.name,
        studioItemId: item.source_item_id || item.item_id, studioPlacementId: item.placement_id,
        draftElementId: item.item_id, catalogAvailable: product.catalog?.available,
        stockCount: product.catalog?.stock_count, merchantDestination: product.merchant_destination,
        historicalPrice: product.catalog ? price : undefined,
        studioProductId: product.product_id, variantId: product.candidate?.variant_id ?? product.variant_id,
        variantLabel: product.candidate?.variant_label || product.variant_label, dimensionsCm: product.candidate?.dimensions_cm || product.dimensions_cm,
        orderQuote: product.candidate?.order_quote,
        purchaseStatus: plan.search_version && !item.product ? 'needs_verification' : product.candidate?.purchase_status,
        designMatch: product === item.product && item.relation === 'referenced_product' ? 'reference' : 'similar',
        image: product.image_url || '',
        price: (product.catalog ? product.catalog.price_rial : price) ?? 0,
        priceUnknown: product.catalog ? !product.catalog.price_rial : price == null || price <= 0,
        category: product.category_fa || (/^[a-z0-9_ -]+$/i.test(item.category) ? '' : item.category), store: product.merchant_name,
        description: product.description,
        // match_notes are search diagnostics, not customer-facing design guidance.
        persianReason: product === item.product ? item.reason_fa || mother?.why_needed : undefined,
        uniqueLink: product.unique_link,
        link: product.merchant_url && /^https?:\/\//i.test(product.merchant_url) ? product.merchant_url : undefined,
      }];
    });
    const placement = (plan.search_version ? item.placement_instruction_fa : mother?.placement_instruction) || item.placement_instruction_fa || '';
    return {
      draftElementId: item.item_id,
      imageFirstAlternatives: Boolean(mother && 'image_first_alternatives' in mother && mother.image_first_alternatives),
      conceptAlternatives: !item.product && Boolean(mother && 'image_first_alternatives' in mother && mother.image_first_alternatives),
      sourcingSpecs: item.sourcing_guidance?.specifications_fa,
      workspaceKey: purchaseKey(item), changeKind: changes.badges.get(purchaseKey(item)),
      itemId: index + 1, category: item.category, categoryDisplay: mother?.product_name_generic || item.product?.category_fa || (/^[a-z0-9_ -]+$/i.test(item.category) ? item.product?.name || '' : item.category),
      recommendationReasonFa: item.reason_fa || mother?.why_needed || '',
      designRationaleFa: placement || mother?.why_needed || '', recommendedSize: '',
      quantity: plan.search_version ? item.quantity : Math.max(1, Math.min(99, item.quantity || 1)), placements: placement ? [placement] : [],
      positionInImage: null, products, actionStatus: products.length ? 'available' : 'custom_order',
      interventionTier: 'quick_win', impactKnown: Number.isFinite(impact),
      impactLevel: impact != null && impact >= 7 ? 'high' : impact != null && impact >= 4 ? 'medium' : 'low',
      actionGuidance: item.sourcing_guidance?.explanation_fa || mother?.why_needed || item.reason_fa,
      webSearchQuery: item.sourcing_guidance?.search_query,
    };
  });
  const actions: CategoryGroup[] = [...plan.free_actions.map(action => ({ reason: action.reason_fa, instruction: action.instruction_fa, kind: 'layout' as const })),
    ...plan.surface_actions.map(action => ({ reason: '', instruction: action.change_fa, kind: 'service' as const }))].map((action, index) => ({
    itemId: purchases.length + index + 1, category: 'action', categoryDisplay: action.instruction,
    workspaceKey: `action:${action.kind}:${action.instruction}`,
    recommendationReasonFa: action.reason, designRationaleFa: action.instruction,
    recommendedSize: '', quantity: 1, placements: [], positionInImage: null, products: [],
    actionStatus: 'architectural', interventionTier: action.kind === 'service' ? 'structural' : 'enhancement', impactLevel: 'low', impactKnown: false,
    actionKind: action.kind,
    actionGuidance: action.instruction,
  }));
  return [...purchases, ...actions];
}
