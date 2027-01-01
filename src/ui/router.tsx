import { createHashHistory, createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { Root } from 'csdm/ui/bootstrap/root';
import { Downloads } from 'csdm/ui/downloads/downloads';
import { Matches } from 'csdm/ui/matches/matches';
import { Demos } from 'csdm/ui/demos/demos';
import { Analyses } from 'csdm/ui/analyses/analyses';
import { DemoLoader } from 'csdm/ui/demo/demo-loader';
import { PlayerMaps } from 'csdm/ui/player/maps/player-maps';
import { Players } from 'csdm/ui/players/players';
import { Player } from 'csdm/ui/player/player';
import { PinnedPlayer } from 'csdm/ui/player/pinned-player';
import { PlayerOverview } from 'csdm/ui/player/overview/player-overview';
import { PlayerCharts } from 'csdm/ui/player/charts/player-charts';
import { PlayerMatchesTable } from 'csdm/ui/player/matches/player-matches-table';
import { MatchLoader } from 'csdm/ui/match/match-loader';
import { MatchOverview } from 'csdm/ui/match/overview/match-overview';
import { Rounds } from 'csdm/ui/match/rounds/overview/rounds';
import { Round } from 'csdm/ui/match/rounds/round/round';
import { MatchHeatmap } from 'csdm/ui/match/heatmap/match-heatmap';
import { MatchGrenades } from 'csdm/ui/match/grenades/match-grenades';
import { Viewer2DLoader } from 'csdm/ui/match/viewer-2d/viewer-2d-loader';
import { VideoLoader } from 'csdm/ui/match/video/video-loader';
import { ChatMessages } from 'csdm/ui/match/chat-messages/chat-messages';
import { Economy } from 'csdm/ui/match/economy/economy';
import { Weapons } from 'csdm/ui/match/weapons/weapons';
import { LastMatchesLoader as ValveLastMatchesLoader } from 'csdm/ui/downloads/valve/last-matches-loader';
import { PendingDownloads } from 'csdm/ui/downloads/pending/pending-downloads';
import { GrenadesStats } from 'csdm/ui/match/grenades/stats/grenades-stats';
import { GrenadesFinderLoader } from 'csdm/ui/match/grenades/finder/grenades-finder-loader';
import { LastMatches as FaceitLastMatches } from 'csdm/ui/downloads/faceit/last-matches';
import { LastMatches as RenownLastMatches } from 'csdm/ui/downloads/renown/last-matches';
import { BanStats } from 'csdm/ui/ban/stats/ban-stats';
import { MatchPlayers } from 'csdm/ui/match/players/match-players';
import { MatchPlayersLoader } from 'csdm/ui/match/players/match-players-loader';
import { Search } from 'csdm/ui/search/search';
import { InitialRouteRedirector } from 'csdm/ui/bootstrap/initial-route-redirector';
import { PlayerRank } from './player/rank/player-rank';
import { ErrorBoundary } from './error-boundary';
import { OpeningDuelsMapLoader } from 'csdm/ui/match/duels/opening-duels-map/opening-duels-map-loader';
import { MatchDuels } from 'csdm/ui/match/duels/match-duels';
import { OpeningDuelsStats } from 'csdm/ui/match/duels/opening-duels-stats/opening-duels-stats';
import { PlayersDuelsMatrix } from 'csdm/ui/match/duels/players-duels-matrix';
import { Teams } from 'csdm/ui/teams/teams';
import { Team } from 'csdm/ui/team/team';
import { TeamOverview } from 'csdm/ui/team/overview/team-overview';
import { TeamMatchesTable } from './team/matches/team-matches-table';
import { TeamMaps } from './team/maps/team-maps';
import { TeamHeatmap } from './team/heatmap/team-heatmap';
import { Videos } from './videos/videos';
import { FiveEPlayLastMatches } from './downloads/five-eplay/5eplay-last-matches';
import { TeamPerformance } from './team/performance/team-performance';
import { PlayerHeatmap } from './player/heatmap/player-heatmap';
import { PlayerAim } from './player/aim/player-aim';

type MatchPlayerSearch = {
  round?: number;
};

const rootRoute = createRootRoute({ component: Root, errorComponent: ErrorBoundary });
const initialRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: InitialRouteRedirector });
const pinnedPlayerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/pinned-player',
  component: PinnedPlayer,
});
const matchesRoute = createRoute({ getParentRoute: () => rootRoute, path: '/matches', component: Matches });
const demosRoute = createRoute({ getParentRoute: () => rootRoute, path: '/demos', component: Demos });
const demoRoute = createRoute({ getParentRoute: () => rootRoute, path: '/demos/$path', component: DemoLoader });
const playersRoute = createRoute({ getParentRoute: () => rootRoute, path: '/players', component: Players });
const teamsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/teams', component: Teams });
const searchRoute = createRoute({ getParentRoute: () => rootRoute, path: '/search', component: Search });
const banRoute = createRoute({ getParentRoute: () => rootRoute, path: '/ban', component: BanStats });
const analysesRoute = createRoute({ getParentRoute: () => rootRoute, path: '/analyses', component: Analyses });
const videosRoute = createRoute({ getParentRoute: () => rootRoute, path: '/videos', component: Videos });

const matchRoute = createRoute({ getParentRoute: () => rootRoute, path: '/matches/$checksum', component: MatchLoader });
const matchOverviewRoute = createRoute({ getParentRoute: () => matchRoute, path: '/', component: MatchOverview });
const matchRoundsRoute = createRoute({ getParentRoute: () => matchRoute, path: 'rounds', component: Rounds });
const matchRoundRoute = createRoute({ getParentRoute: () => matchRoute, path: 'rounds/$number', component: Round });
const matchPlayersRoute = createRoute({
  getParentRoute: () => matchRoute,
  path: 'players',
  component: MatchPlayersLoader,
});
const matchPlayerRoute = createRoute({
  getParentRoute: () => matchRoute,
  path: 'players/$steamId',
  component: MatchPlayers,
  validateSearch: (search: Record<string, unknown>): MatchPlayerSearch => {
    return typeof search.round === 'number' ? { round: search.round } : {};
  },
});
const matchHeatmapRoute = createRoute({ getParentRoute: () => matchRoute, path: 'heatmap', component: MatchHeatmap });
const matchWeaponsRoute = createRoute({ getParentRoute: () => matchRoute, path: 'weapons', component: Weapons });
const match2dViewerRoute = createRoute({
  getParentRoute: () => matchRoute,
  path: 'viewer-2d',
  component: Viewer2DLoader,
});
const match2dViewerRoundRoute = createRoute({
  getParentRoute: () => matchRoute,
  path: 'viewer-2d/$number',
  component: Viewer2DLoader,
});
const matchVideoRoute = createRoute({ getParentRoute: () => matchRoute, path: 'video', component: VideoLoader });
const matchChatRoute = createRoute({ getParentRoute: () => matchRoute, path: 'chat', component: ChatMessages });
const matchEconomyRoute = createRoute({ getParentRoute: () => matchRoute, path: 'economy', component: Economy });

const matchDuelsRoute = createRoute({ getParentRoute: () => matchRoute, path: 'duels', component: MatchDuels });
const matchDuelsMatrixRoute = createRoute({
  getParentRoute: () => matchDuelsRoute,
  path: '/',
  component: PlayersDuelsMatrix,
});
const matchOpeningDuelsStatsRoute = createRoute({
  getParentRoute: () => matchDuelsRoute,
  path: 'opening-duels-stats',
  component: OpeningDuelsStats,
});
const matchOpeningDuelsMapRoute = createRoute({
  getParentRoute: () => matchDuelsRoute,
  path: 'opening-duels-map',
  component: OpeningDuelsMapLoader,
});

const matchGrenadesRoute = createRoute({
  getParentRoute: () => matchRoute,
  path: 'grenades',
  component: MatchGrenades,
});
const matchGrenadesStatsRoute = createRoute({
  getParentRoute: () => matchGrenadesRoute,
  path: '/',
  component: GrenadesStats,
});
const matchGrenadesFinderRoute = createRoute({
  getParentRoute: () => matchGrenadesRoute,
  path: 'finder',
  component: GrenadesFinderLoader,
});

const playerRoute = createRoute({ getParentRoute: () => rootRoute, path: '/players/$steamId', component: Player });
const playerOverviewRoute = createRoute({ getParentRoute: () => playerRoute, path: '/', component: PlayerOverview });
const playerChartsRoute = createRoute({ getParentRoute: () => playerRoute, path: 'charts', component: PlayerCharts });
const playerMapsRoute = createRoute({ getParentRoute: () => playerRoute, path: 'maps', component: PlayerMaps });
const playerHeatmapRoute = createRoute({
  getParentRoute: () => playerRoute,
  path: 'heatmap',
  component: PlayerHeatmap,
});
const playerAimRoute = createRoute({ getParentRoute: () => playerRoute, path: 'aim', component: PlayerAim });
const playerRankRoute = createRoute({ getParentRoute: () => playerRoute, path: 'rank', component: PlayerRank });
const playerMatchesRoute = createRoute({
  getParentRoute: () => playerRoute,
  path: 'matches',
  component: PlayerMatchesTable,
});

const teamRoute = createRoute({ getParentRoute: () => rootRoute, path: '/teams/$name', component: Team });
const teamOverviewRoute = createRoute({ getParentRoute: () => teamRoute, path: '/', component: TeamOverview });
const teamMapsRoute = createRoute({ getParentRoute: () => teamRoute, path: 'maps', component: TeamMaps });
const teamHeatmapRoute = createRoute({ getParentRoute: () => teamRoute, path: 'heatmap', component: TeamHeatmap });
const teamPerformanceRoute = createRoute({
  getParentRoute: () => teamRoute,
  path: 'performance',
  component: TeamPerformance,
});
const teamMatchesRoute = createRoute({ getParentRoute: () => teamRoute, path: 'matches', component: TeamMatchesTable });

const downloadsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/downloads', component: Downloads });
const valveDownloadsRoute = createRoute({
  getParentRoute: () => downloadsRoute,
  path: '/',
  component: ValveLastMatchesLoader,
});
const faceitDownloadsRoute = createRoute({
  getParentRoute: () => downloadsRoute,
  path: 'faceit',
  component: FaceitLastMatches,
});
const renownDownloadsRoute = createRoute({
  getParentRoute: () => downloadsRoute,
  path: 'renown',
  component: RenownLastMatches,
});
const fiveEPlayDownloadsRoute = createRoute({
  getParentRoute: () => downloadsRoute,
  path: '5eplay',
  component: FiveEPlayLastMatches,
});
const pendingDownloadsRoute = createRoute({
  getParentRoute: () => downloadsRoute,
  path: 'pending',
  component: PendingDownloads,
});

const routeTree = rootRoute.addChildren([
  initialRoute,
  pinnedPlayerRoute,
  matchesRoute,
  matchRoute.addChildren([
    matchOverviewRoute,
    matchRoundsRoute,
    matchRoundRoute,
    matchPlayersRoute,
    matchPlayerRoute,
    matchHeatmapRoute,
    matchWeaponsRoute,
    match2dViewerRoute,
    match2dViewerRoundRoute,
    matchVideoRoute,
    matchChatRoute,
    matchEconomyRoute,
    matchDuelsRoute.addChildren([matchDuelsMatrixRoute, matchOpeningDuelsStatsRoute, matchOpeningDuelsMapRoute]),
    matchGrenadesRoute.addChildren([matchGrenadesStatsRoute, matchGrenadesFinderRoute]),
  ]),
  demosRoute,
  demoRoute,
  playersRoute,
  playerRoute.addChildren([
    playerOverviewRoute,
    playerChartsRoute,
    playerMapsRoute,
    playerHeatmapRoute,
    playerAimRoute,
    playerRankRoute,
    playerMatchesRoute,
  ]),
  teamsRoute,
  teamRoute.addChildren([teamOverviewRoute, teamMapsRoute, teamHeatmapRoute, teamPerformanceRoute, teamMatchesRoute]),
  searchRoute,
  banRoute,
  analysesRoute,
  downloadsRoute.addChildren([
    valveDownloadsRoute,
    faceitDownloadsRoute,
    renownDownloadsRoute,
    fiveEPlayDownloadsRoute,
    pendingDownloadsRoute,
  ]),
  videosRoute,
]);

export const router = createRouter({
  routeTree,
  history: createHashHistory(),
  defaultViewTransition: {
    types: ({ hrefChanged }) => {
      // The router reloads the current page when a back/forward navigation is blocked, a transition would paint the page
      // above the settings or the dialog that blocked it.
      if (!hrefChanged) {
        return false;
      }

      // Starting a transition aborts the running one, which would log an unhandled error on quick navigations.
      if (document.activeViewTransition !== null) {
        return false;
      }

      // Used in the CSS to animate only the content of the page.
      return ['page-navigation'];
    },
  },
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }

  interface HistoryState {
    siblingChecksums?: string[];
    siblingDemoPaths?: string[];
    checksum?: string;
  }
}
