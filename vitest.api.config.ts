import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Keep the merge gate independent of the app's PWA/build plugins.
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: [
      'src/services/authService.api.test.ts',
      'src/services/studioApi.contract.test.ts',
      'src/utils/apiClient.refresh.test.ts',
      'src/services/studioService.test.ts',
      'src/services/googleAuthService.test.ts',
      'src/pages/RoomRedesign/services/redesignChatService.test.ts',
      'src/pages/RoomRedesign/services/chatWebSocket.test.ts',
      'src/pages/RoomRedesign/intake/StudioStartPage.test.tsx',
      'src/pages/RoomRedesign/intake/StudioCreditPurchase.test.tsx',
    ],
    testTimeout: 10_000,
    hookTimeout: 10_000,
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
  },
});
