import { describe, expect, it } from 'vite-plus/test';
import { getAngleDelta } from './get-angle-delta';

describe('getAngleDelta', () => {
  it('should return the difference between 2 angles', () => {
    expect(getAngleDelta(10, 30)).toBe(20);
    expect(getAngleDelta(30, 10)).toBe(-20);
    expect(getAngleDelta(45, 45)).toBe(0);
  });

  it('should use the shortest rotation when crossing the wrap around', () => {
    expect(getAngleDelta(170, -170)).toBe(20);
    expect(getAngleDelta(-170, 170)).toBe(-20);
    expect(getAngleDelta(350, 10)).toBe(20);
    expect(getAngleDelta(10, 350)).toBe(-20);
  });

  it('should return -180 for opposite angles', () => {
    expect(getAngleDelta(0, 180)).toBe(-180);
    expect(getAngleDelta(180, 0)).toBe(-180);
  });

  it('should ignore full turns', () => {
    expect(getAngleDelta(0, 730)).toBe(10);
    expect(getAngleDelta(730, 0)).toBe(-10);
  });
});
