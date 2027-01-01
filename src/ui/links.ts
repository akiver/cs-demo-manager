import { linkOptions } from '@tanstack/react-router';

export function buildDemoLink(demoPath: string) {
  return linkOptions({ to: '/demos/$path', params: { path: demoPath } });
}

export function buildMatchLink(checksum: string) {
  return linkOptions({ to: '/matches/$checksum', params: { checksum } });
}

export function buildMatchRoundsLink(checksum: string) {
  return linkOptions({ to: '/matches/$checksum/rounds', params: { checksum } });
}

export function buildMatchRoundLink(checksum: string, roundNumber: number) {
  return linkOptions({ to: '/matches/$checksum/rounds/$number', params: { checksum, number: String(roundNumber) } });
}

export function buildMatchPlayerLink(checksum: string, steamId: string) {
  return linkOptions({ to: '/matches/$checksum/players/$steamId', params: { checksum, steamId } });
}

export function buildMatch2dViewerRoundLink(checksum: string, roundNumber: number) {
  return linkOptions({ to: '/matches/$checksum/viewer-2d/$number', params: { checksum, number: String(roundNumber) } });
}

export function buildMatchVideoLink(checksum: string) {
  return linkOptions({ to: '/matches/$checksum/video', params: { checksum } });
}

export function buildPlayerLink(steamId: string) {
  return linkOptions({ to: '/players/$steamId', params: { steamId } });
}

export function buildPlayerMatchesLink(steamId: string) {
  return linkOptions({ to: '/players/$steamId/matches', params: { steamId } });
}

export function buildTeamLink(name: string) {
  return linkOptions({ to: '/teams/$name', params: { name } });
}
