import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SiteConfigSchema } from './site-config';
import json from '@/config/site.json';

const withTurnus = (patch: object) => ({
  ...json,
  season: { ...json.season, turnusy: [{ ...json.season.turnusy[0], ...patch }] },
});

describe('SiteConfigSchema', () => {
  it('accepts the committed site.json', () => {
    expect(SiteConfigSchema.safeParse(json).success).toBe(true);
  });

  it('parses turnus dates to Date', () => {
    const { from } = SiteConfigSchema.parse(json).season.turnusy[0];
    expect(from).toEqual(new Date(json.season.turnusy[0].from));
  });

  it.each([
    ['czech date', { from: '13. 7. 2026' }],
    ['price as text', { price: '8 300,-' }],
    ['missing phone', { phone: undefined }],
    ['end before start', { from: '2026-07-25', to: '2026-07-13' }],
  ])('rejects %s', (_, patch) => {
    expect(SiteConfigSchema.safeParse(withTurnus(patch)).success).toBe(false);
  });

  it('rejects no turnus', () => {
    const config = { ...json, season: { ...json.season, turnusy: [] } };
    expect(SiteConfigSchema.safeParse(config).success).toBe(false);
  });
});

// catches typos in file names in CI test job, not only later in docker build / as 404 on prod
describe('site.json files exist', () => {
  const { season, sponsors } = json;
  const assets = [season.banner, ...season.turnusy.map(({ image }) => image)];
  const publics = [...Object.values(season.docs), ...sponsors.map(({ src }) => src)];

  it.each(assets)('src/assets/img/%s', (file) => {
    expect(existsSync(join(import.meta.dirname, '../../assets/img', file))).toBe(true);
  });

  it.each(publics)('public%s', (file) => {
    expect(existsSync(join(import.meta.dirname, '../../../public', file))).toBe(true);
  });
});
