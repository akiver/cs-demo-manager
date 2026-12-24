import { tw } from 'csdm/ui/styles/tw';

export function getTeamScoreClassName(score: number, oppositeScore: number) {
  if (score === oppositeScore) {
    return tw`text-blue-600`;
  }

  return score > oppositeScore ? tw`text-green-600` : tw`text-red-600`;
}
