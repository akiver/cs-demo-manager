import type { ReactNode } from 'react';
import React, { createContext, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import type { BombDefused } from 'csdm/common/types/bomb-defused';
import type { BombPlanted } from 'csdm/common/types/bomb-planted';
import type { BombExploded } from 'csdm/common/types/bomb-exploded';
import type { GrenadeTimeline } from 'csdm/common/types/grenade-timeline';
import type { HostageTimeline } from 'csdm/common/types/hostage-timeline';
import type { InfernoTimeline } from 'csdm/common/types/inferno-timeline';
import type { Kill } from 'csdm/common/types/kill';
import type { Map } from 'csdm/common/types/map';
import type { PlayerPosition } from 'csdm/common/types/player-position';
import type { PlayerTimeline } from 'csdm/common/types/player-timeline';
import type { Round } from 'csdm/common/types/round';
import type { Shot } from 'csdm/common/types/shot';
import { useCurrentMatch } from '../use-current-match';
import { buildMatch2dViewerRoundPath } from 'csdm/ui/routes-paths';
import type { BombPlantStart } from 'csdm/common/types/bomb-plant-start';
import type { BombDefuseStart } from 'csdm/common/types/bomb-defuse-start';
import type { HostagePickUpStart } from 'csdm/common/types/hostage-pick-up-start';
import type { HostagePickedUp } from 'csdm/common/types/hostage-picked-up';
import type { ChickenTimeline } from 'csdm/common/types/chicken-timeline';
import type { DecoyStart } from 'csdm/common/types/decoy-start';
import type { SmokeStart } from 'csdm/common/types/smoke-start';
import type { HeGrenadeExplode } from 'csdm/common/types/he-grenade-explode';
import type { FlashbangExplode } from 'csdm/common/types/flashbang-explode';
import type { Game } from 'csdm/common/types/counter-strike';
import { useDispatch } from 'csdm/ui/store/use-dispatch';
import {
  audioOffsetChanged,
  focusedPlayerChanged,
  resetAudioOffset,
  speedChanged,
  volumeChanged,
} from './viewer-actions';
import { useViewer2DState } from './use-viewer-state';
import { deleteDemoAudioOffset, persistDemoAudioOffset } from './audio/audio-offset';
import type { DrawingTool } from './drawing/use-drawable-canvas';
import { isDefuseMapFromName } from 'csdm/common/counter-strike/is-defuse-map-from-name';
import { findBombCarrierPositions, getPlayersPositionsAtTick } from './players-timelines';
import type { DecodedMapBombDamage } from './bomb-damage/decode-map-bomb-damage';
import type { Viewer2DSettings } from 'csdm/node/settings/settings';
import { defaultSettings } from 'csdm/node/settings/default-settings';
import { useSettings } from 'csdm/ui/settings/use-settings';
import { useUpdateSettings } from 'csdm/ui/settings/use-update-settings';

type ViewerMode = 'drawing' | 'playback';

type ViewerContext = {
  mode: ViewerMode;
  setMode: (mode: ViewerMode) => void;
  toggleMode: () => void;
  isDrawingMode: boolean;
  tickrate: number;
  speed: number;
  setSpeed: (speed: number) => void;
  currentTick: number;
  setCurrentTick: (tick: number) => void;
  timeRemaining: number;
  play: (tick?: number) => void;
  pause: () => void;
  playPause: () => Promise<void>;
  isPlaying: boolean;
  changeRound: (roundNumber: number) => void;
  volume: number;
  updateVolume: (volume: number) => void;
  updateAudioOffset: (seconds: number) => void;
  resetAudioOffset: () => void;
  loadAudioFile: (audioFilePath: string) => Promise<void>;
  unloadAudioFile: () => void;
  audioBytes: Uint8Array<ArrayBuffer>;
  map: Map;
  game: Game;
  kills: Kill[];
  round: Round;
  shots: Shot[];
  currentPlayersPositions: PlayerPosition[];
  bombCarrierPositions: PlayerPosition[];
  hostagesPickUpStart: HostagePickUpStart[];
  heGrenadesExplode: HeGrenadeExplode[];
  flashbangsExplode: FlashbangExplode[];
  smokesStart: SmokeStart[];
  decoysStart: DecoyStart[];
  hostagesPickedUp: HostagePickedUp[];
  hostageTimelines: HostageTimeline[];
  grenadeTimelines: GrenadeTimeline[];
  infernoTimelines: InfernoTimeline[];
  chickenTimelines: ChickenTimeline[];
  bombsPlantStart: BombPlantStart[];
  bombsDefuseStart: BombDefuseStart[];
  bombExploded: BombExploded | null;
  bombPlanted: BombPlanted | null;
  bombDefused: BombDefused | null;
  bombDamage: DecodedMapBombDamage | null;
  // "baked": shockwave data baked into the map (CS2 since July 2026), "legacy": radial model (CS:GO, older CS2 demos
  // and maps without baked data).
  bombDamageModel: 'baked' | 'legacy';
  shouldDrawBombs: boolean;
  settings: Viewer2DSettings;
  updateSettings: (settings: Partial<Viewer2DSettings>) => Promise<void>;
  resetSettings: () => Promise<void>;
  focusedPlayerId: string | undefined;
  updateFocusedPlayerId: (id: string) => void;
  lowerRadarOffsetX: number;
  setLowerRadarOffsetX: (offsetX: number) => void;
  lowerRadarOffsetY: number;
  setLowerRadarOffsetY: (offsetY: number) => void;
  lowerRadarOpacity: number;
  setLowerRadarOpacity: (opacity: number) => void;
  drawingTool: DrawingTool;
  setDrawingTool: (tool: DrawingTool) => void;
  drawingSize: number;
  setDrawingSize: (width: number) => void;
  drawingColor: string;
  setDrawingColor: (color: string) => void;
};

export const ViewerContext = createContext<ViewerContext | undefined>(undefined);

type Props = {
  children: ReactNode;
  map: Map;
  kills: Kill[];
  round: Round;
  shots: Shot[];
  playerTimelines: PlayerTimeline[];
  hostagesPickUpStart: HostagePickUpStart[];
  hostagesPickedUp: HostagePickedUp[];
  hostageTimelines: HostageTimeline[];
  grenadeTimelines: GrenadeTimeline[];
  infernoTimelines: InfernoTimeline[];
  chickenTimelines: ChickenTimeline[];
  heGrenadesExplode: HeGrenadeExplode[];
  flashbangsExplode: FlashbangExplode[];
  decoysStart: DecoyStart[];
  smokesStart: SmokeStart[];
  bombsPlantStart: BombPlantStart[];
  bombsDefuseStart: BombDefuseStart[];
  bombExploded: BombExploded | null;
  bombPlanted: BombPlanted | null;
  bombDefused: BombDefused | null;
  bombDamage: DecodedMapBombDamage | null;
  audio: HTMLAudioElement | null;
  audioBytes: Uint8Array<ArrayBuffer>;
  loadAudioFile: (audioFilePath: string) => Promise<void>;
  unloadAudioFile: () => void;
};

export function ViewerProvider({
  children,
  map,
  round,
  kills,
  shots,
  playerTimelines,
  hostagesPickUpStart,
  hostagesPickedUp,
  hostageTimelines,
  grenadeTimelines,
  infernoTimelines,
  chickenTimelines,
  bombsPlantStart,
  bombsDefuseStart,
  bombExploded,
  bombPlanted,
  bombDefused,
  bombDamage,
  decoysStart,
  heGrenadesExplode,
  smokesStart,
  flashbangsExplode,
  audio,
  audioBytes,
  loadAudioFile,
  unloadAudioFile,
}: Props) {
  const dispatch = useDispatch();
  const match = useCurrentMatch();
  const viewerState = useViewer2DState();
  const [mode, setMode] = useState<ViewerMode>('playback');
  const [drawingTool, setDrawingTool] = useState<DrawingTool>('pen');
  const [drawingSize, setDrawingSize] = useState(2);
  const [drawingColor, setDrawingColor] = useState('#ff0000');
  const [currentTick, setCurrentTick] = useState(round.freezetimeEndTick);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lowerRadarOffsetX, setLowerRadarOffsetX] = useState(() => {
    const value = window.localStorage.getItem(`${match.game}_${match.mapName}_lower_radar_offset_x`);
    return value ? Number.parseInt(value) : 0;
  });
  const [lowerRadarOffsetY, setLowerRadarOffsetY] = useState(() => {
    const value = window.localStorage.getItem(`${match.game}_${match.mapName}_lower_radar_offset_y`);
    return value ? Number.parseInt(value) : 0;
  });
  const [lowerRadarOpacity, setLowerRadarOpacity] = useState(() => {
    const value = window.localStorage.getItem(`${match.game}_${match.mapName}_lower_radar_opacity`);
    return value ? Number.parseFloat(value) : 1;
  });
  const settings = useSettings().viewer2D;
  const updateSettings = useUpdateSettings();
  const remainingTickCount = round.endOfficiallyTick - currentTick;
  const tickrate = match.tickrate;
  const timeRemaining = (remainingTickCount / tickrate) * 1000;
  const maxInterpolationTickCount = tickrate; // 1 second
  const currentPlayersPositions = getPlayersPositionsAtTick(playerTimelines, currentTick, maxInterpolationTickCount);
  const shouldDrawBombs = isDefuseMapFromName(match.mapName);
  const bombCarrierPositions = useMemo(
    () => (shouldDrawBombs ? findBombCarrierPositions(playerTimelines) : []),
    [shouldDrawBombs, playerTimelines],
  );
  const navigate = useNavigate();
  const { state: locationState } = useLocation();
  const { audioOffsetSeconds, volume } = viewerState;

  const clampAudioTime = (seconds: number): number => {
    if (!audio || isNaN(audio.duration)) {
      return 0;
    }

    return Math.max(0, Math.min(seconds, audio.duration));
  };

  const play = async (tick?: number) => {
    setIsPlaying(true);
    if (tick) {
      setCurrentTick(tick);
    }
    if (audio) {
      // oxlint-disable-next-line react/immutability -- imperative HTMLAudioElement API
      audio.currentTime = clampAudioTime((tick ?? currentTick) / tickrate + audioOffsetSeconds);
      try {
        await audio.play();
      } catch (error) {
        // noop
      }
    }
  };

  const pause = () => {
    setIsPlaying(false);
    audio?.pause();
  };

  return (
    <ViewerContext.Provider
      value={{
        mode,
        setMode,
        isDrawingMode: mode === 'drawing',
        toggleMode: () =>
          setMode((mode) => {
            return mode === 'drawing' ? 'playback' : 'drawing';
          }),
        tickrate,
        map,
        currentTick,
        setCurrentTick,
        timeRemaining,
        isPlaying,
        volume,
        audioBytes,
        play,
        pause,
        playPause: async () => {
          if (isPlaying) {
            pause();
          } else {
            await play();
          }
        },
        updateVolume: (volume) => {
          if (!audio) {
            return;
          }
          // oxlint-disable-next-line react/immutability -- imperative HTMLAudioElement API
          audio.volume = volume;
          dispatch(volumeChanged({ volume }));
        },
        updateAudioOffset: (seconds: number) => {
          if (!audio) {
            return;
          }

          // oxlint-disable-next-line react/immutability -- imperative HTMLAudioElement API
          audio.currentTime = clampAudioTime(currentTick / tickrate + seconds);
          dispatch(audioOffsetChanged({ seconds }));
          persistDemoAudioOffset(match.checksum, seconds);
        },
        resetAudioOffset: () => {
          dispatch(resetAudioOffset());
          deleteDemoAudioOffset(match.checksum);
        },
        loadAudioFile,
        unloadAudioFile,
        game: match.game,
        shouldDrawBombs,
        currentPlayersPositions,
        bombCarrierPositions,
        heGrenadesExplode,
        smokesStart,
        decoysStart,
        flashbangsExplode,
        hostagesPickUpStart,
        hostagesPickedUp,
        hostageTimelines,
        grenadeTimelines,
        infernoTimelines,
        chickenTimelines,
        bombsPlantStart,
        bombsDefuseStart,
        bombExploded,
        bombPlanted,
        bombDefused,
        bombDamage,
        bombDamageModel: bombDamage === null ? 'legacy' : 'baked',
        settings,
        updateSettings: async (partialSettings: Partial<Viewer2DSettings>) => {
          await updateSettings({ viewer2D: partialSettings });
        },
        resetSettings: async () => {
          const defaults = defaultSettings.viewer2D;
          // Bomb damage settings are not displayed on maps without bombs, keep them untouched.
          const newSettings: Partial<Viewer2DSettings> = shouldDrawBombs
            ? defaults
            : {
                showPlayerNames: defaults.showPlayerNames,
                showChickens: defaults.showChickens,
                showDeaths: defaults.showDeaths,
                showShots: defaults.showShots,
                showKillsFeed: defaults.showKillsFeed,
              };
          await updateSettings({ viewer2D: newSettings });
        },
        kills,
        shots,
        round,
        drawingTool,
        setDrawingTool,
        drawingColor,
        setDrawingColor,
        drawingSize,
        setDrawingSize,
        changeRound: async (roundNumber: number) => {
          audio?.pause();
          await navigate(buildMatch2dViewerRoundPath(match.checksum, roundNumber), { state: locationState });
        },
        speed: viewerState.speed,
        setSpeed: (speed: number) => {
          dispatch(speedChanged({ speed }));
          if (audio) {
            // oxlint-disable-next-line react/immutability -- imperative HTMLAudioElement API
            audio.playbackRate = speed;
          }
        },
        focusedPlayerId: viewerState.focusedPlayerId,
        updateFocusedPlayerId: (id: string) => {
          const newId = id === viewerState.focusedPlayerId ? undefined : id;
          dispatch(focusedPlayerChanged({ focusedPlayerId: newId }));
        },
        lowerRadarOffsetX,
        setLowerRadarOffsetX: (offsetX: number) => {
          window.localStorage.setItem(`${match.game}_${match.mapName}_lower_radar_offset_x`, String(offsetX));
          setLowerRadarOffsetX(offsetX);
        },
        lowerRadarOffsetY,
        setLowerRadarOffsetY: (offsetY: number) => {
          window.localStorage.setItem(`${match.game}_${match.mapName}_lower_radar_offset_y`, String(offsetY));
          setLowerRadarOffsetY(offsetY);
        },
        lowerRadarOpacity,
        setLowerRadarOpacity: (opacity: number) => {
          window.localStorage.setItem(`${match.game}_${match.mapName}_lower_radar_opacity`, String(opacity));
          setLowerRadarOpacity(opacity);
        },
      }}
    >
      {children}
    </ViewerContext.Provider>
  );
}
