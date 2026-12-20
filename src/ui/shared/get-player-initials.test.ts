import { describe, it, expect } from 'vite-plus/test';
import { getPlayerInitials } from './get-player-initials';

describe('getPlayerInitials', () => {
  it('should return the first 2 letters of a single word name', () => {
    expect(getPlayerInitials('jujukeukeu')).toBe('JU');
    expect(getPlayerInitials('Nz0s')).toBe('NZ');
  });

  it('should return the first letter of the first 2 words', () => {
    expect(getPlayerInitials('Tapz_Silver')).toBe('TS');
    expect(getPlayerInitials('bb aost')).toBe('BA');
    expect(getPlayerInitials('the.big.boss')).toBe('TB');
  });

  it('should ignore the symbols around the name', () => {
    expect(getPlayerInitials('-_Elo_-')).toBe('EL');
    expect(getPlayerInitials('★ Groen ★')).toBe('GR');
  });

  it('should return a single letter for a single letter name', () => {
    expect(getPlayerInitials('x')).toBe('X');
  });

  it('should keep non latin letters', () => {
    expect(getPlayerInitials('Šimon')).toBe('ŠI');
    expect(getPlayerInitials('王者归来')).toBe('王者');
  });

  it('should not split a letter written with a combining accent', () => {
    expect(getPlayerInitials('e\u0301lan')).toBe('E\u0301L');
  });

  it('should return an empty string when the name has no letter or digit', () => {
    expect(getPlayerInitials('')).toBe('');
    expect(getPlayerInitials('-_-')).toBe('');
    expect(getPlayerInitials('★★★')).toBe('');
  });
});
