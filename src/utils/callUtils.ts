import {
  DegradationPreference,
  FrameRate,
  OrientationMode,
  type VideoEncoderConfiguration,
} from 'react-native-agora';

type EnvMap = Record<string, string | undefined>;

export const resolveEnv = (key: string): string | undefined => {
  const env =
    typeof globalThis !== 'undefined'
      ? ((globalThis as { process?: { env?: EnvMap } }).process?.env ?? undefined)
      : undefined;
  return env?.[key];
};

export const formatDuration = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const buildEncoderConfig = (opts?: {
  width?: number;
  height?: number;
  bitrateKbps?: number;
  fps?: 15 | 24 | 30 | 60;
  orientationMode?: OrientationMode;
  degradation?: DegradationPreference;
}): VideoEncoderConfiguration => {
  const {
    width = 1280,
    height = 720,
    bitrateKbps = 1500,
    fps = 30,
    orientationMode = OrientationMode.OrientationModeAdaptive,
    degradation = DegradationPreference.MaintainQuality,
  } = opts ?? {};

  const frameRate =
    fps === 60
      ? FrameRate.FrameRateFps60
      : fps === 30
      ? FrameRate.FrameRateFps30
      : fps === 24
      ? FrameRate.FrameRateFps24
      : FrameRate.FrameRateFps15;

  return {
    dimensions: { width, height },
    frameRate,
    bitrate: bitrateKbps,
    orientationMode,
    degradationPreference: degradation,
  };
};

export const summarizeQuality = (isJoined: boolean, stats: { rx: number; tx: number; lastmile: number }): string => {
  if (!isJoined) {
    return 'Not connected';
  }
  const rx = Math.max(stats.rx, 0);
  const tx = Math.max(stats.tx, 0);
  const lastmile = Math.max(stats.lastmile, 0);
  return `${rx}↓ / ${tx}↑ kbps · ${lastmile} ms`;
};

export const summarizeParticipants = (remoteUsers: number[]): string => {
  if (remoteUsers.length === 0) {
    return 'Waiting for participants';
  }
  if (remoteUsers.length === 1) {
    return `Remote UID ${remoteUsers[0]}`;
  }
  return `Remote UID ${remoteUsers[0]} +${remoteUsers.length - 1}`;
};

