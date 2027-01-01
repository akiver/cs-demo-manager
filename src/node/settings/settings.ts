import type { Period } from 'csdm/common/types/period';
import type { DemoSource, DemoType, Game, GameMode } from 'csdm/common/types/counter-strike';
import type { Page } from 'csdm/node/settings/page';
import type { ThemeName } from 'csdm/common/types/theme-name';
import type { EncoderSoftware } from 'csdm/common/types/encoder-software';
import type { MatchFilters } from 'csdm/node/database/match/apply-match-filters';
import type { RankingFilter } from 'csdm/common/types/ranking-filter';
import type { DemosTableFilter } from 'csdm/node/database/demos/demos-table-filter';
import type { PlayersTableFilter } from 'csdm/node/database/players/players-table-filter';
import type { VideoContainer } from 'csdm/common/types/video-container';
import type { TeamsTableFilter } from 'csdm/node/database/teams/teams-table-filter';
import type { RecordingSystem } from 'csdm/common/types/recording-system';
import type { RecordingOutput } from 'csdm/common/types/recording-output';
import type { DisplayMode } from 'csdm/common/types/display-mode';
import type { ArchiveFormat } from 'csdm/common/types/archive-format';
import type { DatabaseMode } from 'csdm/common/types/database-mode';

export type Folder = {
  path: string;
  includeSubFolders: boolean;
};

export type DatabaseConnectionSettings = {
  readonly hostname: string;
  readonly port: number;
  readonly username: string;
  readonly password: string;
  readonly database: string;
};

export type DatabaseSettings = DatabaseConnectionSettings & {
  readonly mode: DatabaseMode;
};

type DemosSettings = DemosTableFilter & {
  showAllFolders: boolean;
  currentFolderPath: string;
};

type UISettings = {
  // Comes from the Electron API app.getLocale();
  // Possible values https://source.chromium.org/chromium/chromium/src/+/main:ui/base/l10n/l10n_util.cc
  locale: string;
  theme: ThemeName;
  initialPage: Page;
  redirectDemoToMatch: boolean;
  enableHardwareAcceleration: boolean;
  dateFormat?: string;
  dateTimezone?: string;
};

type AnalyzeSettings = {
  maxConcurrentAnalyses?: number;
  analyzePositions: boolean;
  // Download the CS2 maps collision geometry to compute the time to damage/kill.
  computeTimeToDamage: boolean;
};

export type HlaeSettings = {
  customLocationEnabled: boolean;
  customExecutableLocation: string;
  configFolderEnabled: boolean;
  configFolderPath: string;
  parameters?: string | undefined;
};

type PlaybackTypeSettings = {
  beforeKillDelayInSeconds: number; // how many seconds the playback should start before a kill
  afterKillDelayInSeconds: number; // how many seconds to wait before skipping to the next kill
  includeDamages: boolean; // When enabled, sequences where the player didn't necessarily had a kill but only a large amount of damage will be included.
};

export type PlaybackSettings = {
  height: number;
  width: number;
  displayMode: DisplayMode;
  useCustomHighlights: boolean;
  useCustomLowlights: boolean;
  highlights: PlaybackTypeSettings;
  lowlights: PlaybackTypeSettings;
  round: {
    beforeRoundDelayInSeconds: number; // how many seconds the playback should start before the end of rounds freeze time
    afterRoundDelayInSeconds: number; // how many seconds to wait before skipping to the next round (on round end or player death)
    waitForRoundEnd: boolean; // If enabled, the playback will wait for the round to end before skipping to the next round when watching player's rounds.
  };
  launchParameters: string;
  useHlae: boolean;
  playerVoicesEnabled: boolean;
  cs2PluginVersion?: string;
  customCs2LocationEnabled?: boolean;
  cs2ExecutablePath?: string;
  customCsgoLocationEnabled?: boolean;
  csgoExecutablePath?: string;
  // @platform Linux Follow symlinks when looking for the Steam runtime script used to launch the game.
  followSymbolicLinks: boolean;
  // @platform Linux Path to the Steam runtime script used to launch CS2. If empty or the option is disabled, the script is searched in the Steam libraries.
  cs2SteamRuntimeScriptPath: string;
  customCs2SteamRuntimeScriptLocationEnabled: boolean;
};

export type PlayerProfileSettings = {
  demoSources: DemoSource[];
  games: Game[];
  demoTypes: DemoType[];
  ranking: RankingFilter;
  gameModes: GameMode[];
  tagIds: string[];
  maxRounds: number[];
  onlyWithBannedPlayers: boolean;
  startDate: string | undefined;
  endDate: string | undefined;
  comparisonPeriod: Period | undefined;
};

export type FfmpegSettings = {
  audioBitrate: number;
  // ! Has no effect when outputParameters is set
  constantRateFactor: number;
  customLocationEnabled: boolean;
  customExecutableLocation: string;
  videoContainer: VideoContainer;
  videoCodec: string;
  audioCodec: string;
  inputParameters: string;
  outputParameters: string;
};

export type DownloadSettings = {
  folderPath: string | undefined;
  downloadValveDemosAtStartup: boolean;
  downloadFaceitDemosAtStartup: boolean;
  downloadRenownDemosAtStartup: boolean;
  downloadValveDemosInBackground: boolean;
  downloadFaceitDemosInBackground: boolean;
  downloadRenownDemosInBackground: boolean;
  download5EPlayDemosAtStartup: boolean;
  download5EPlayDemosInBackground: boolean;
  analyzeDownloadedDemos: boolean;
};

export type MatchesSettings = MatchFilters;

export type PlayersSettings = PlayersTableFilter;

export type TeamsSettings = TeamsTableFilter;

export type TeamProfileSettings = {
  demoSources: DemoSource[];
  games: Game[];
  demoTypes: DemoType[];
  gameModes: GameMode[];
  tagIds: string[];
  maxRounds: number[];
  onlyWithBannedPlayers: boolean;
  startDate: string | undefined;
  endDate: string | undefined;
};

export type VideoSettings = {
  recordingSystem: RecordingSystem;
  recordingOutput: RecordingOutput;
  encoderSoftware: EncoderSoftware;
  framerate: number;
  width: number;
  height: number;
  closeGameAfterRecording: boolean;
  // Do not delete the raw files (video, audio, images...) when the game exits with an error.
  keepRawFilesOnGameError: boolean;
  showOnlyDeathNotices: boolean;
  showXRay: boolean;
  showAssists: boolean;
  recordAudio: boolean;
  concatenateSequences: boolean;
  outputFileName: string;
  playerVoicesEnabled: boolean;
  ffmpegSettings: FfmpegSettings;
  outputFolderPath: string;
  // @platform win32 Requires HLAE
  // How long death notices will be displayed in seconds by default. It can be overridden in the sequence settings.
  deathNoticesDuration: number;
  hlae: HlaeSettings;
  trueView: boolean; // CS2 only
};

type BanSettings = {
  ignoreBanBeforeFirstSeen: boolean;
};

export type Viewer2DSettings = {
  showPlayerNames: boolean;
  showChickens: boolean;
  showDeaths: boolean;
  showShots: boolean;
  showKillsFeed: boolean;
  isBombDamageVisible: boolean;
  bombDamageOpacity: number;
};

export type Settings = {
  schemaVersion: number;
  autoDownloadUpdates: boolean;
  // @platform darwin The OS can't start the app hidden at login (Apple removed this option in macOS 13), so the app
  // stores the preference itself and decides at launch whether to show the main window.
  startMinimizedAtLogin: boolean;
  database: DatabaseSettings;
  folders: Folder[];
  autoExtractDemosFromArchives: ArchiveFormat[];
  moveDeletedDemosToTrash: boolean;
  demos: DemosSettings;
  steamApiKey: string;
  faceitApiKey: string;
  ui: UISettings;
  analyze: AnalyzeSettings;
  playback: PlaybackSettings;
  playerProfile: PlayerProfileSettings;
  pinnedPlayerSteamId: string;
  video: VideoSettings;
  download: DownloadSettings;
  matches: MatchesSettings;
  players: PlayersSettings;
  teams: TeamsSettings;
  teamProfile: TeamProfileSettings;
  ban: BanSettings;
  viewer2D: Viewer2DSettings;
};
