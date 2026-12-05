// @vitest-environment jsdom
import { act, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { AppProviders, useFeedback, useProduct, useSession, useUpload } from '@/context/AppProviders';
import type { Product } from '@/types/product';
import { processImageWithAI, saveVisualization } from '@/utils/aiImageProcessor';
import { PrecheckPage } from '../Precheck';
import { UploadPage } from '../Upload/Page';
import { ProcessingPage } from '.';

vi.mock('@/components/Header', () => ({ Header: () => null }));
vi.mock('@/components/FileUpload', () => ({
  FileUpload: ({ onFileSelect }: { onFileSelect: (file: File) => void }) => (
    <button onClick={() => onFileSelect(new File(['room'], 'room.jpg', { type: 'image/jpeg' }))}>Upload room</button>
  ),
}));
vi.mock('@/components/FilePrecheck', () => ({
  FilePrecheck: ({ file, onApprove }: { file: File; onApprove: () => void }) => (
    <button onClick={onApprove}>Approve {file.name}</button>
  ),
}));
vi.mock('@/components/StagedUpload', () => ({
  StagedUpload: ({ file, onComplete }: { file: File; onComplete: () => void }) => (
    <button onClick={onComplete}>Process {file.name}</button>
  ),
}));
vi.mock('@/utils/aiImageProcessor', () => ({
  processImageWithAI: vi.fn(), saveVisualization: vi.fn(), trackEvent: vi.fn(),
}));
vi.mock('@/utils/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('@/services/basketService', () => ({ basketService: { fetchBasket: vi.fn().mockResolvedValue({ success: false }) } }));

const product: Product = {
  id: 'TEST', name: 'Test chair', thumbnail: '', currency: 'IRR',
  seller: { name: 'Test shop', verified: false }, category: 'chair', status: 'active', images: [],
};

function SeedSelection() {
  const { setProduct } = useProduct();
  const { setHasFeedbackForCurrentImage } = useFeedback();
  const { setPlacementSuccess } = useSession();
  useEffect(() => {
    setProduct(product);
    setHasFeedbackForCurrentImage(true);
    setPlacementSuccess(false);
  }, [setProduct, setHasFeedbackForCurrentImage, setPlacementSuccess]);
  return null;
}

function ResultProbe() {
  const { visualizedImageUrl } = useUpload();
  const { placementSuccess } = useSession();
  const { hasFeedbackForCurrentImage } = useFeedback();
  return <output>{visualizedImageUrl} | {String(placementSuccess)} | {String(hasFeedbackForCurrentImage)}</output>;
}

afterEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  vi.unstubAllGlobals();
});

it('shares product, upload, session and feedback state across legacy route transitions', async () => {
  const fetchMock = vi.fn().mockRejectedValue(new Error('Unexpected request'));
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.mocked(processImageWithAI).mockResolvedValue({
    success: true, visualizedImageUrl: '/result.jpg', originalImageUrl: '/room.jpg', processingTime: 500, confidence: 1,
  });
  const container = document.createElement('div');
  const root = createRoot(container);
  async function click(text: string) {
    const button = container.querySelector('button');
    expect(button?.textContent).toBe(text);
    await act(async () => { button?.click(); });
  }
  try {
    await act(async () => root.render(
      <AppProviders>
        <SeedSelection />
        <MemoryRouter initialEntries={['/upload']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/precheck" element={<PrecheckPage />} />
            <Route path="/processing" element={<ProcessingPage />} />
            <Route path="/confirmation" element={<ResultProbe />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    ));
    await click('Upload room');
    await click('Approve room.jpg');
    await click('Process room.jpg');

    expect(container.querySelector('output')?.textContent).toBe('/result.jpg | true | false');
    const sessionId = localStorage.getItem('homa_session_id');
    expect(sessionId).toBeTruthy();
    expect(processImageWithAI).toHaveBeenCalledWith({ imageFile: expect.any(File), productId: product.id, sessionId });
    expect(saveVisualization).toHaveBeenCalledWith(expect.objectContaining({ productId: product.id, sessionId }));
    expect(fetchMock).not.toHaveBeenCalled();
  } finally {
    await act(async () => root.unmount());
  }
});
