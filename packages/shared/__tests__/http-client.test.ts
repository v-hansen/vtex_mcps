import { describe, it, expect } from 'vitest';
import type { InternalAxiosRequestConfig } from 'axios';
import { createHttpClient } from '../src/http-client.js';

const config = {
  accountName: 'mystore',
  environment: 'vtexcommercestable',
  appKey: 'k',
  appToken: 't',
};

async function sentUrl(options?: { serverUrl?: string }, baseURL?: string) {
  const client = createHttpClient(config, options);
  const response = await client.get('/path', {
    ...(baseURL ? { baseURL } : {}),
    adapter: async (c: InternalAxiosRequestConfig) => ({
      data: client.getUri(c),
      status: 200,
      statusText: 'OK',
      headers: {},
      config: c,
    }),
  });
  return response.data;
}

describe('createHttpClient base URL', () => {
  it('uses the store host by default', async () => {
    expect(await sentUrl()).toBe('https://mystore.vtexcommercestable.com.br/path');
  });

  it('uses the server URL when set', async () => {
    expect(await sentUrl({ serverUrl: 'https://api.vtex.com/{accountName}' })).toBe(
      'https://api.vtex.com/mystore/path',
    );
  });

  it('resolves placeholders of a per-request base URL', async () => {
    expect(await sentUrl({}, 'https://{accountName}.{environment}.com.br/api/rnb')).toBe(
      'https://mystore.vtexcommercestable.com.br/api/rnb/path',
    );
  });
});
