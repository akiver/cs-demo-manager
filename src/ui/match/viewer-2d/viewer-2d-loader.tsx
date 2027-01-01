import React, { useState, useEffect, type ReactNode, useCallback, useRef } from 'react';
import { Trans } from '@lingui/react/macro';
import { Status } from 'csdm/common/types/status';
import { Viewer2D } from './viewer-2d';
import { UnsupportedMap } from '../../components/unsupported-map';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { LoadingMessage } from 'csdm/ui/components/loading-message';
import { Message } from 'csdm/ui/components/message';
import type { Kill } from 'csdm/common/types/kill';
import type { PlayerTimeline } from 'csdm/common/types/player-timeline';
import type { Round } from 'csdm/common/types/round';
import type { Fetch2dViewerDataPayload } from 'csdm/server/handlers/renderer-process/match/fetch-2d-viewer-data-handler';
import { useCurrentMatchMap } from '../use-current-match-map';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import type { InfernoTimeline } from 'csdm/common/types/inferno-timeline';
import { useCurrentMatch } from '../use-current-match';
import type { HostageTimeline } from 'csdm/common/types/hostage-timeline';
import { ViewerProvider } from './viewer-context';
import type { BombExploded } from 'csdm/common/types/bomb-exploded';
import type { GrenadeTimeline } from 'csdm/common/types/grenade-timeline';
import type { BombPlanted } from 'csdm/common/types/bomb-planted';
import type { BombDefused } from 'csdm/common/types/bomb-defused';
import type { Shot } from 'csdm/common/types/shot';
import { useParams } from '@tanstack/react-router';
import type { BombPlantStart } from 'csdm/common/types/bomb-plant-start';
import type { BombDefuseStart } from 'csdm/common/types/bomb-defuse-start';
import type { HostagePickUpStart } from 'csdm/common/types/hostage-pick-up-start';
import type { HostagePickedUp } from 'csdm/common/types/hostage-picked-up';
import type { ChickenTimeline } from 'csdm/common/types/chicken-timeline';
import type { HeGrenadeExplode } from 'csdm/common/types/he-grenade-explode';
import type { SmokeStart } from 'csdm/common/types/smoke-start';
import type { DecoyStart } from 'csdm/common/types/decoy-start';
import type { FlashbangExplode } from 'csdm/common/types/flashbang-explode';
import { ErrorCode } from 'csdm/common/error-code';
import { NoPositionsFound } from './no-positions-found';
import { useShowToast } from 'csdm/ui/components/toasts/use-show-toast';
import { useDispatch } from 'csdm/ui/store/use-dispatch';
import { audioLoaded, resetAudioOffset } from './viewer-actions';
import type { FetchMapBombDamagePayload } from 'csdm/server/handlers/renderer-process/match/fetch-map-bomb-damage-handler';
import { decodeMapBombDamage, type DecodedMapBombDamage } from './bomb-damage/decode-map-bomb-damage';

type State = {
  error: ReactNode | undefined;
  round: Round | undefined;
  playerTimelines: PlayerTimeline[];
  kills: Kill[];
  shots: Shot[];
  heGrenadesExplode: HeGrenadeExplode[];
  flashbangsExplode: FlashbangExplode[];
  smokesStart: SmokeStart[];
  decoysStart: DecoyStart[];
  grenadeTimelines: GrenadeTimeline[];
  infernoTimelines: InfernoTimeline[];
  chickenTimelines: ChickenTimeline[];
  hostagesPickUpStart: HostagePickUpStart[];
  hostagesPickedUp: HostagePickedUp[];
  hostageTimelines: HostageTimeline[];
  bombsPlantStart: BombPlantStart[];
  bombsDefuseStart: BombDefuseStart[];
  bombExploded: BombExploded | null;
  bombPlanted: BombPlanted | null;
  bombDefused: BombDefused | null;
  bombDamage: DecodedMapBombDamage | null;
  status: Status;
  audio: HTMLAudioElement | null; // the audio element used during playback
  audioBytes: Uint8Array<ArrayBuffer>; // the audio bytes used for the audio waveform
};

const defaultState: State = {
  error: undefined,
  kills: [],
  shots: [],
  playerTimelines: [],
  grenadeTimelines: [],
  infernoTimelines: [],
  chickenTimelines: [],
  decoysStart: [],
  heGrenadesExplode: [],
  flashbangsExplode: [],
  smokesStart: [],
  hostagesPickUpStart: [],
  hostagesPickedUp: [],
  hostageTimelines: [],
  bombsPlantStart: [],
  bombsDefuseStart: [],
  bombExploded: null,
  bombPlanted: null,
  bombDefused: null,
  bombDamage: null,
  round: undefined,
  status: Status.Loading,
  audio: null,
  audioBytes: new Uint8Array(),
};

export function Viewer2DLoader() {
  const { number: roundNumberParameter } = useParams({ strict: false });
  const roundNumber = Number(roundNumberParameter || 1);
  const client = useWebSocketClient();
  const match = useCurrentMatch();
  const map = useCurrentMatchMap();
  const [state, setState] = useState<State>(defaultState);
  const showToast = useShowToast();
  const dispatch = useDispatch();
  // The bomb damage data is per map and large (several MB on some maps), fetch and decode it once instead of on every
  // round change.
  const bombDamageCache = useRef<{ key: string; promise: Promise<DecodedMapBombDamage | null> } | null>(null);

  const fetchBombDamage = useCallback(() => {
    const payload: FetchMapBombDamagePayload = {
      mapName: match.mapName,
      game: match.game,
      networkProtocol: match.networkProtocol,
    };
    const key = `${payload.game}_${payload.mapName}_${payload.networkProtocol}`;
    if (bombDamageCache.current?.key === key) {
      return bombDamageCache.current.promise;
    }

    const promise = (async () => {
      try {
        const data = await client.send({
          name: RendererClientMessageName.FetchMapBombDamage,
          payload,
        });

        return data ? decodeMapBombDamage(data) : null;
      } catch (error) {
        // Not blocking, the viewer falls back to the legacy radial model.
        logger.error('Error fetching map bomb damage data');
        logger.error(error);
        bombDamageCache.current = null;
        return null;
      }
    })();
    bombDamageCache.current = { key, promise };

    return promise;
  }, [client, match.mapName, match.game, match.networkProtocol]);

  const loadAudioFile = useCallback(
    async (audioFilePath: string) => {
      if (state.audio) {
        return;
      }

      const data = await window.csdm.getDemoAudioData(match.checksum, audioFilePath);
      if (data) {
        dispatch(audioLoaded(data));
        setState((state) => {
          return {
            ...state,
            audio: data.audio,
            audioBytes: data.audioBytes,
          };
        });
      }
    },
    [match.checksum, state.audio, dispatch],
  );

  const unloadAudioFile = () => {
    dispatch(resetAudioOffset());
    setState((state) => {
      return {
        ...state,
        audio: null,
        audioBytes: new Uint8Array(),
      };
    });
  };

  useEffect(() => {
    if (state.status !== Status.Loading && (!state.round || state.round.number === roundNumber)) {
      return;
    }

    const fetchData = async () => {
      try {
        const payload: Fetch2dViewerDataPayload = {
          checksum: match.checksum,
          demoFilePath: match.demoFilePath,
          roundNumber,
          tickrate: match.tickrate,
        };
        setState((state) => {
          return {
            ...state,
            status: Status.Loading,
          };
        });
        const [result, bombDamage] = await Promise.all([
          client.send({
            name: RendererClientMessageName.Fetch2DViewerData,
            payload,
          }),
          fetchBombDamage(),
        ]);

        if (result.audioFilePath) {
          try {
            await loadAudioFile(result.audioFilePath);
          } catch (error) {
            logger.error('Error fetching demo audio data');
            logger.error(error);
            showToast({
              type: 'error',
              content: (
                <div>
                  <p>
                    <Trans>An error occurred while loading the audio file found for this match.</Trans>
                  </p>
                  <p>
                    <Trans>Make sure the file is a valid audio file.</Trans>
                  </p>
                </div>
              ),
            });
          }
        }

        setState((state) => {
          return {
            ...state,
            ...result,
            bombDamage,
            status: Status.Success,
          };
        });
      } catch (error) {
        let errorMessage = <Trans>An error occurred while loading round number {roundNumber}.</Trans>;
        if (error === ErrorCode.RoundNotFound) {
          errorMessage = <Trans>Round number {roundNumber} not found.</Trans>;
        }
        setState((state) => ({
          ...state,
          status: Status.Error,
          error: errorMessage,
        }));
      }
    };

    void fetchData();
  }, [
    showToast,
    client,
    dispatch,
    state.status,
    state.round,
    roundNumber,
    match.checksum,
    match.demoFilePath,
    match.tickrate,
    fetchBombDamage,
    loadAudioFile,
  ]);

  useEffect(() => {
    return () => {
      if (state.audio) {
        state.audio.pause();
        state.audio.currentTime = 0;
        state.audio.src = '';
      }
    };
  }, [state.audio]);

  if (state.status === Status.Loading) {
    return <LoadingMessage message={<Trans>Loading round number {roundNumber}…</Trans>} />;
  }

  if (state.status === Status.Error) {
    return <Message message={state.error} />;
  }

  if (map === undefined || map.radarFilePath === undefined) {
    return <UnsupportedMap />;
  }

  if (state.round === undefined) {
    return <Message message={<Trans>Round number {roundNumber} not found.</Trans>} />;
  }

  if (state.playerTimelines.length === 0) {
    return (
      <NoPositionsFound
        onPositionsAvailable={() => {
          setState({
            ...state,
            status: Status.Loading,
          });
        }}
      />
    );
  }

  return (
    <ViewerProvider
      map={map}
      shots={state.shots}
      kills={state.kills}
      round={state.round}
      playerTimelines={state.playerTimelines}
      hostagesPickUpStart={state.hostagesPickUpStart}
      hostagesPickedUp={state.hostagesPickedUp}
      hostageTimelines={state.hostageTimelines}
      grenadeTimelines={state.grenadeTimelines}
      infernoTimelines={state.infernoTimelines}
      chickenTimelines={state.chickenTimelines}
      decoysStart={state.decoysStart}
      heGrenadesExplode={state.heGrenadesExplode}
      flashbangsExplode={state.flashbangsExplode}
      smokesStart={state.smokesStart}
      bombExploded={state.bombExploded}
      bombPlanted={state.bombPlanted}
      bombDefused={state.bombDefused}
      bombDamage={state.bombDamage}
      bombsDefuseStart={state.bombsDefuseStart}
      bombsPlantStart={state.bombsPlantStart}
      audio={state.audio}
      audioBytes={state.audioBytes}
      loadAudioFile={loadAudioFile}
      unloadAudioFile={unloadAudioFile}
    >
      <Viewer2D />
    </ViewerProvider>
  );
}
