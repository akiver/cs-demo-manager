import { describe, expect, it } from 'vite-plus/test';
import { removeTimeFromDateFormat } from './remove-time-from-date-format';

describe('removeTimeFromDateFormat', () => {
  it('should keep a format without time', () => {
    expect(removeTimeFromDateFormat('dd/MM/yyyy')).toBe('dd/MM/yyyy');
    expect(removeTimeFromDateFormat("EEEE d 'of' MMMM yyyy")).toBe("EEEE d 'of' MMMM yyyy");
    expect(removeTimeFromDateFormat('do MMM yyyy')).toBe('do MMM yyyy');
    expect(removeTimeFromDateFormat('yyyy年MM月dd日')).toBe('yyyy年MM月dd日');
  });

  it('should remove the time after the date', () => {
    expect(removeTimeFromDateFormat('dd/MM/yyyy HH:mm:ss')).toBe('dd/MM/yyyy');
    expect(removeTimeFromDateFormat('MM/dd/yyyy, h:mm a')).toBe('MM/dd/yyyy');
    expect(removeTimeFromDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSSxxx")).toBe('yyyy-MM-dd');
    expect(removeTimeFromDateFormat('yyyyMMddHHmm')).toBe('yyyyMMdd');
    expect(removeTimeFromDateFormat('yyyy年MM月dd日 HH:mm')).toBe('yyyy年MM月dd日');
    expect(removeTimeFromDateFormat('PPpp')).toBe('PP');
  });

  it('should remove the time before the date', () => {
    expect(removeTimeFromDateFormat('HH:mm - dd/MM/yyyy')).toBe('dd/MM/yyyy');
  });

  it('should return an empty format when there is only a time', () => {
    expect(removeTimeFromDateFormat('HH:mm')).toBe('');
  });
});
