export interface AppEnvironment {
  readonly baseUrl: string;
  readonly isProduction: boolean;
  readonly appName: string;
}

function normalizeBaseUrl(value: string | undefined): string {
  const baseUrl = value?.trim() || '/';
  if (baseUrl === '/') return baseUrl;
  return `/${baseUrl.replace(/^\/+|\/+$/g, '')}/`;
}

export function getAppEnvironment(env: Record<string, string | undefined> = import.meta.env): AppEnvironment {
  return {
    baseUrl: normalizeBaseUrl(env.BASE_URL ?? env.VITE_BASE_URL),
    isProduction: env.MODE === 'production',
    appName: env.VITE_APP_NAME?.trim() || 'PDF Studio',
  };
}

export function resolveAssetUrl(path: string, baseUrl = getAppEnvironment().baseUrl): string {
  return new URL(path.replace(/^\/+/, ''), new URL(baseUrl, window.location.origin)).toString();
}
