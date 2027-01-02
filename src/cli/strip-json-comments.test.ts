import { describe, it, expect } from 'vite-plus/test';
import { stripJsonComments } from './strip-json-comments';

describe('stripJsonComments', () => {
  it('should remove comments', () => {
    const json = `{
      # hash "comment"
      // line comment
      "framerate": 60, // trailing comment
      /* block
         comment */
      "width": 1920 # trailing hash
    }`;

    expect(JSON.parse(stripJsonComments(json))).toEqual({ framerate: 60, width: 1920 });
  });

  it('should keep comment markers inside strings', () => {
    const config = {
      demoPath: 'C:\\demos\\match #1.dem',
      color: '#FF6B6B',
      cfg: 'say "hello" // note\n/* block */',
      outputFolderPath: 'C:\\videos\\',
    };

    expect(JSON.parse(stripJsonComments(JSON.stringify(config, null, 2)))).toEqual(config);
  });
});
