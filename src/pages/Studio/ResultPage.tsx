import { StudioResultView } from './result/StudioResultView';
import { useStudioResult } from './result/useStudioResult';

export { StudioResultView };

export function StudioResultPage() {
  const state = useStudioResult();
  return <StudioResultView state={state} />;
}
