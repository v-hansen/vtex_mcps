/** Base URL used by `createHttpClient` when a spec does not need a different one. */
export const DEFAULT_SERVER_URL = 'https://{accountName}.{environment}.com.br';

/** Hosts the servers may call. Requests carry VTEX credentials, so anything else is ignored. */
const VTEX_HOST_SUFFIXES = [
  '.{environment}.com.br',
  '.vtex.com',
  '.myvtex.com',
  '.vtexpayments.com.br',
  '.vtextracking.com',
];

/** Known mistakes in the published specs. */
const SPEC_FIXES: Array<[string, string]> = [
  // "Calculate discounts and taxes (bundles)" in the Promotions & Taxes API
  ['http://example.com/.{environment}.com.br', DEFAULT_SERVER_URL],
  // Legacy price sheet: this host can't tell which account the request is for
  ['https://rnb.{environment}.com.br', DEFAULT_SERVER_URL],
];

/**
 * Normalizes a server URL from an OpenAPI spec, keeping only the `{accountName}` and
 * `{environment}` placeholders, which are resolved at runtime from the server config.
 *
 * Returns undefined when the URL can't be used, e.g. `https://{providerApiEndpoint}`.
 */
export function normalizeServerUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;

  let result = url
    .replace('{account}', '{accountName}')
    .replace('{accountName}.vtexcommercestable.com.br', '{accountName}.{environment}.com.br')
    .replace(/\/+$/, '');
  for (const [wrong, right] of SPEC_FIXES) {
    if (result.startsWith(wrong)) result = right + result.slice(wrong.length);
  }

  const placeholders = result.match(/\{[^}]+\}/g) ?? [];
  if (placeholders.some((p) => p !== '{accountName}' && p !== '{environment}')) return undefined;

  const host = /^https:\/\/([^/]+)/.exec(result)?.[1];
  if (!host || !VTEX_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))) return undefined;

  return result;
}

/**
 * Drops the end of a server URL when the path already starts with it. The Pricing spec has
 * operations with server `https://api.vtex.com/{account}/pricing` and path `/pricing/config`.
 */
export function removePathOverlap(serverUrl: string, path: string): string {
  const lastSegment = serverUrl.slice(serverUrl.lastIndexOf('/'));
  return path.startsWith(lastSegment + '/') ? serverUrl.slice(0, -lastSegment.length) : serverUrl;
}
