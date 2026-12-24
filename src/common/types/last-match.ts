import type { Game } from 'csdm/common/types/counter-strike';

export type LastMatch = {
  checksum: string;
  game: Game;
  date: string;
  mapName: string;
  teamAName: string;
  teamBName: string;
  teamAScore: number;
  teamBScore: number;
  focusTeamName: string;
};
