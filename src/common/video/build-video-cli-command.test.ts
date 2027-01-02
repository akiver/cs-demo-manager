import { describe, it, expect } from 'vite-plus/test';
import { buildVideoCliCommand } from './build-video-cli-command';

describe('buildVideoCliCommand', () => {
  it('should use double quotes on Windows', () => {
    expect(buildVideoCliCommand(String.raw`C:\My videos\video.json`, true)).toBe(
      String.raw`csdm video --config-file "C:\My videos\video.json"`,
    );
  });

  it('should prevent shell expansions on Unix', () => {
    expect(buildVideoCliCommand('/home/me/$HOME videos/video.json', false)).toBe(
      "csdm video --config-file '/home/me/$HOME videos/video.json'",
    );
  });

  it('should escape single quotes on Unix', () => {
    expect(buildVideoCliCommand("/home/me/it's mine.json", false)).toBe(
      String.raw`csdm video --config-file '/home/me/it'\''s mine.json'`,
    );
  });
});
