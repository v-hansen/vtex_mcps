import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import { normalizeServerUrl, removePathOverlap } from '../src/server-url.js';
import { parseOpenApiSpec, parseServerUrl } from '../src/parser.js';
import { ensureUniqueNames, operationToTool } from '../src/tool-generator.js';

const spec = (name: string) => resolve(__dirname, '../../../specs', `${name}.json`);

describe('normalizeServerUrl', () => {
  it('keeps VTEX URLs with known placeholders', () => {
    expect(normalizeServerUrl('https://api.vtex.com/{account}/pricing')).toBe(
      'https://api.vtex.com/{accountName}/pricing',
    );
  });

  it('ignores URLs that are not from VTEX or cannot be resolved', () => {
    expect(normalizeServerUrl('https://example.com')).toBeUndefined();
    expect(normalizeServerUrl('https://api.vtex.com.example.com')).toBeUndefined();
    expect(normalizeServerUrl('http://api.vtex.com')).toBeUndefined();
    expect(normalizeServerUrl('https://{providerApiEndpoint}')).toBeUndefined();
    expect(normalizeServerUrl(undefined)).toBeUndefined();
  });

  it('removes the segment repeated in the path', () => {
    expect(removePathOverlap('https://api.vtex.com/x/pricing', '/pricing/config')).toBe(
      'https://api.vtex.com/x',
    );
    expect(removePathOverlap('https://api.vtex.com/x', '/pricing/config')).toBe(
      'https://api.vtex.com/x',
    );
  });
});

describe('server URL of the VTEX specs', () => {
  it.each([
    ['pricing-api', 'https://api.vtex.com/{accountName}'],
    ['search-api', 'https://{accountName}.{environment}.com.br/api/io/_v/api/intelligent-search'],
    ['marketplace-api', 'https://{accountName}.{environment}.com.br/api'],
    ['payments-api', 'https://{accountName}.vtexpayments.com.br'],
    ['orders-api', undefined],
    ['payment-provider-protocol', undefined],
  ])('%s', async (name, expected) => {
    expect(await parseServerUrl(spec(name))).toBe(expected);
  });

  it('only overrides the URL of operations that need it', async () => {
    const pricing = await parseOpenApiSpec(spec('pricing-api'));
    expect(pricing.filter((op) => op.serverUrl)).toEqual([]);

    const promotions = await parseOpenApiSpec(spec('promotions-and-taxes-api'));
    const urls = new Set(promotions.map((op) => op.serverUrl).filter(Boolean));
    expect([...urls].sort()).toEqual([
      'https://{accountName}.{environment}.com.br/api/pricing/pvt',
      'https://{accountName}.{environment}.com.br/api/rnb',
    ]);
  });
});

describe('generated tools', () => {
  it('sends the body of DELETE operations', async () => {
    const ops = await parseOpenApiSpec(spec('reviews-and-ratings-api'));
    const op = ops.find((o) => o.method === 'DELETE' && o.requestBody)!;
    expect(operationToTool(op, 'x').handlerCode).toContain(
      'http.delete(url, { data: params.body })',
    );
  });

  it('keeps free-form bodies', async () => {
    const ops = await parseOpenApiSpec(spec('master-data-api-v2'));
    const op = ops.find((o) => o.method === 'POST' && o.path.endsWith('/documents'))!;
    expect(operationToTool(op, 'x').inputSchemaCode).toContain('z.object({}).passthrough()');
  });

  it('keeps fields of bodies documented with a placeholder key', async () => {
    const ops = await parseOpenApiSpec(spec('master-data-api-v10'));
    const op = ops.find((o) => o.method === 'POST' && o.path.endsWith('/documents'))!;
    expect(operationToTool(op, 'x').inputSchemaCode).toContain('.passthrough()');
  });

  it('gives repeated operations different names', async () => {
    const ops = await parseOpenApiSpec(spec('license-manager-api'));
    const names = ensureUniqueNames(ops.map((op) => operationToTool(op, 'x'))).map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('only uses characters that MCP clients accept in tool names', async () => {
    for (const name of ['inventory-api', 'orders-api', 'promotions-and-taxes-api']) {
      const names = (await parseOpenApiSpec(spec(name))).map((op) => operationToTool(op, 'x').name);
      expect(names.filter((n) => !/^[a-zA-Z0-9_-]+$/.test(n))).toEqual([]);
      expect(new Set(names).size).toBe(names.length);
    }
  });
});
