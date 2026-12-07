import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version?: string;
};
const appVersion = pkg.version ?? '1.1.0';

function resolveCommitHash(): string {
  const envSha = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA;
  if (envSha) return envSha.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'local';
  }
}

function jsAruco2EsmPlugin(): Plugin {
  return {
    name: 'js-aruco2-esm-transform',
    enforce: 'pre',
    transform(code, id) {
      const cleanId = id.split('?')[0].replace(/\\/g, '/');
      if (cleanId.endsWith('/node_modules/js-aruco2/src/cv.js')) {
        const transformed = code.replace(/this\.CV\s*=\s*CV;/g, '') + '\nexport { CV };\nexport default { CV };\n';
        return { code: transformed, map: null };
      }
      if (cleanId.endsWith('/node_modules/js-aruco2/src/aruco.js')) {
        const transformed =
          "import { CV } from './cv.js';\n" +
          code
            .replace(/var CV\s*=\s*this\.CV\s*\|\|\s*require\(['"]\.\/cv['"]\)\.CV;/g, '')
            .replace(/this\.AR\s*=\s*AR;/g, '') +
          '\nexport { AR };\nexport default { AR };\n';
        return { code: transformed, map: null };
      }
      if (cleanId.endsWith('/node_modules/js-aruco2/src/dictionaries/aruco_4x4_1000.js')) {
        const transformed =
          "import { AR } from '../aruco.js';\n" +
          code.replace(/var AR\s*=\s*this\.AR\s*\|\|\s*require\(['"]\.\.\/aruco['"]\)\.AR;/g, '') +
          '\nexport { AR };\n';
        return { code: transformed, map: null };
      }
      return null;
    }
  };
}

export default defineConfig({
  plugins: [jsAruco2EsmPlugin(), react()],
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
    __APP_COMMIT__: JSON.stringify(resolveCommitHash())
  },
  optimizeDeps: {
    exclude: ['js-aruco2', 'js-aruco2/src/dictionaries/aruco_4x4_1000.js']
  },
  base: './'
});
