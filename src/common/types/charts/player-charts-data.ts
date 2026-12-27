export type PlayerChartsData = {
  headshotPercentage: number;
  killDeathRatio: number;
  averageDamagePerRound: number;
  clutchWonPercentage: number;
  killCount: number;
  deathCount: number;
  hltvRating2: number;
  kast: number;
  averageKillsPerRound: number;
  averageDeathsPerRound: number;
  averageUtilityDamagePerRound: number;
  matchDate: string;
};

export type PlayerChartDataField = keyof Omit<PlayerChartsData, 'matchDate'>;
