import { describe, expect, it } from 'vitest';
import { toPaise, toRupees } from '../../src/shared/money';

describe('money', () => {
  it('converts rupees to whole paise without floating point drift', () => {
    expect(toPaise(499.99)).toBe(49999);
    expect(toPaise(0.29)).toBe(29);
    expect(toPaise(0)).toBe(0);
  });

  it('converts paise back to rupees', () => {
    expect(toRupees(49999)).toBe(499.99);
  });

  it('keeps totals exact when a price is multiplied by a ticket count', () => {
    expect(toRupees(toPaise(0.1) * 3)).toBe(0.3);
  });
});
