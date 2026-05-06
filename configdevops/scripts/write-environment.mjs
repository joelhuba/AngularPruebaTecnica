import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDir, '../..');
const environmentPath = resolve(projectRoot, 'src/environments/environment.production.ts');
const apiBaseUrl = normalizeApiBaseUrl(process.env.API_BASE_URL);

if (!apiBaseUrl) {
  console.error('API_BASE_URL es requerido para generar environment.production.ts');
  process.exit(1);
}

const content = `import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: true,
  apiBaseUrl: ${JSON.stringify(apiBaseUrl)},
};
`;

writeFileSync(environmentPath, content, 'utf8');
console.log(`environment.production.ts generado con API_BASE_URL=${apiBaseUrl}`);

function normalizeApiBaseUrl(value) {
  if (!value) {
    return null;
  }

  const normalized = value.trim().replace(/\/+$/, '');

  try {
    const url = new URL(normalized);

    if (!['http:', 'https:'].includes(url.protocol)) {
      return null;
    }

    return normalized;
  } catch {
    return null;
  }
}
