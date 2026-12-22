import { describe, expect, it } from 'vitest';
import {
  countWords,
  formatCompactINR,
  formatINR,
  formatMonthsAsDuration,
  safeNumber,
} from '../src/lib/format';

describe('format helpers', () => {
  it('formats Indian Rupees using Indian lakh/crore grouping', () => {
    expect(formatINR(100000)).toBe('₹1,00,000');
    expect(formatINR(15000000)).toBe('₹1,50,00,000');
    expect(formatINR(-2500)).toBe('−₹2,500');
    expect(formatINR(Number.NaN)).toBe('₹0');
  });

  it('formats compact INR cleanly', () => {
    expect(formatCompactINR(150000)).toBe('₹1.50 L');
    expect(formatCompactINR(25000000)).toBe('₹2.50 Cr');
  });

  it('counts words accurately for the 150–200 word reflection check', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('   hello   world\n\nagain  ')).toBe(3);
  });

  it('handles duration formatting edge cases', () => {
    expect(formatMonthsAsDuration(null)).toContain('₹0/month');
    expect(formatMonthsAsDuration(0)).toBe('Target achieved');
    expect(formatMonthsAsDuration(14)).toBe('1 yr 2 mos');
  });

  it('safely parses numeric inputs with symbols', () => {
    expect(safeNumber('₹1,00,000')).toBe(100000);
    expect(safeNumber('abc', 42)).toBe(42);
    expect(safeNumber(Number.POSITIVE_INFINITY, 0)).toBe(0);
  });
});
