import { en, te } from '@/i18n/dictionary';

describe('copy', () => {
  test('Telugu defines every English string', () => {
    expect(Object.keys(te).sort()).toEqual(Object.keys(en).sort());
    for (const value of Object.values(te)) {
      expect(value.trim().length).toBeGreaterThan(0);
    }
  });
});
