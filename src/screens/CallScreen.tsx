import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import InfoChip from '../components/InfoChip';
import ControlButton from '../components/ControlButton';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorCodeType, RtcSurfaceView, VideoMirrorModeType, VideoSourceType } from 'react-native-agora';

import { ensureAgoraPermissions, checkAgoraPermissions, type AgoraPermissionResult } from '../permissions';
import LinearGradient from 'react-native-linear-gradient';
import { formatDuration, summarizeQuality, summarizeParticipants } from '../utils/callUtils';
import { AGORA_APP_ID, AGORA_CHANNEL_NAME, AGORA_TOKEN, LOCAL_UID } from '../utils/constants';
import CallManager from '../manager/CallManager';

// Constants imported from ../utils/constants

type ConnectionIssue =
  | { type: 'permission-denied' }
  | { type: 'missing-app-id' }
  | { type: 'agora-error'; code: ErrorCodeType; message: string };

export function CallScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const [isReady, setIsReady] = useState(false);
  const [isJoined, setIsJoined] = useState(false);
  const [remoteUsers, setRemoteUsers] = useState<number[]>([]);
  const [permissions, setPermissions] = useState<AgoraPermissionResult | null>(null);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [connectionIssue, setConnectionIssue] = useState<ConnectionIssue | null>(null);
  const [localUid, setLocalUid] = useState<number | undefined>(
    LOCAL_UID > 0 ? LOCAL_UID : undefined,
  );
  const [callDuration, setCallDuration] = useState(0);
  const [networkStats, setNetworkStats] = useState({
    tx: 0,
    rx: 0,
    lastmile: 0,
  });
  const managerRef = useRef<CallManager>(CallManager.getInstance());

  const isDarkMode = colorScheme === 'dark';

  const primaryRemoteUid = remoteUsers[0];

  const statusBarStyle = isDarkMode ? 'light-content' : 'dark-content';

  const handleAgoraError = useCallback((code: ErrorCodeType, message: string) => {
    setConnectionIssue({ type: 'agora-error', code, message });
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const setupEngine = async () => {
      if (!AGORA_APP_ID || AGORA_APP_ID === 'YOUR_AGORA_APP_ID') {
        setConnectionIssue({ type: 'missing-app-id' });
        return;
      }

      const currentPermissions = await checkAgoraPermissions();
      setPermissions(currentPermissions);

      const granted = await ensureAgoraPermissions();
      if (!granted) {
        setConnectionIssue({ type: 'permission-denied' });
        return;
      }

      if (isCancelled) {
        return;
      }

      await managerRef.current.initialize({ appId: AGORA_APP_ID });
      const unsubscribe = managerRef.current.subscribe({
        onStateChange: s => {
          setIsReady(s.isReady);
          setIsJoined(s.isJoined);
          setLocalUid(s.localUid);
          setRemoteUsers(s.remoteUsers);
          setNetworkStats(s.network);
        },
        onError: ({ code, message }) => {
          handleAgoraError(code, message);
        },
      });
      return () => {
        unsubscribe();
      };
    };

    void setupEngine();

    return () => {
      isCancelled = true;
      managerRef.current.release();
    };
  }, [handleAgoraError]);

  const joinChannel = useCallback(async () => {
    if (!isReady) {
      Alert.alert('Initializing', 'Please wait until the engine is ready.');
      return;
    }

    const granted = await ensureAgoraPermissions();
    if (!granted) {
      setConnectionIssue({ type: 'permission-denied' });
      return;
    }

    await managerRef.current.join({
      token: AGORA_TOKEN,
      channel: AGORA_CHANNEL_NAME,
      uid: localUid ?? LOCAL_UID ?? 0,
    });
  }, [isReady, localUid]);

  const leaveChannel = useCallback(() => {
    managerRef.current.leave();
    setIsAudioMuted(false);
    setIsVideoMuted(false);
  }, []);

  const toggleMuteAudio = useCallback(() => {
    const nextValue = !isAudioMuted;
    managerRef.current.toggleAudio(nextValue);
    setIsAudioMuted(nextValue);
  }, [isAudioMuted]);

  const toggleMuteVideo = useCallback(() => {
    const nextValue = !isVideoMuted;
    managerRef.current.toggleVideo(nextValue);
    setIsVideoMuted(nextValue);
  }, [isVideoMuted]);

  const switchCamera = useCallback(() => {
    managerRef.current.switchCamera();
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    if (isJoined) {
      timer = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }

    return () => {
      if (timer) {
        clearInterval(timer);
      }
    };
  }, [isJoined]);

  useEffect(() => {
    if (!connectionIssue) {
      return;
    }

    if (connectionIssue.type === 'permission-denied') {
      Alert.alert(
        'Permissions required',
        'Camera and microphone access are required for calls. Open settings to grant permissions.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Settings',
            onPress: () => {
              void ensureAgoraPermissions({ openSettingsIfBlocked: true });
            },
          },
        ],
      );
    } else if (connectionIssue.type === 'missing-app-id') {
      Alert.alert(
        'Missing Agora App ID',
        'Set AGORA_APP_ID (and token if required) before joining a call.',
      );
    } else if (connectionIssue.type === 'agora-error') {
      Alert.alert(
        'Agora error',
        `Code: ${connectionIssue.code}\nMessage: ${connectionIssue.message}`,
      );
    }

    setConnectionIssue(null);
  }, [connectionIssue]);

  const permissionsSummary = useMemo(() => {
    if (!permissions) {
      return null;
    }
    return `Cam ${permissions.camera} · Mic ${permissions.microphone} · BT ${permissions.bluetooth}`;
  }, [permissions]);

  const localCanvas = useMemo(
    () => ({
      uid: localUid,
      sourceType: VideoSourceType.VideoSourceCameraPrimary,
      mirrorMode: VideoMirrorModeType.VideoMirrorModeAuto,
    }),
    [localUid],
  );

  const gradientColors = isDarkMode
    ? ['#030712', '#02030f', '#010106']
    : ['#0f172a', '#0b1120', '#020617'];

  const formattedDuration = useMemo(() => formatDuration(callDuration), [callDuration]);

  const qualitySummary = useMemo(() => summarizeQuality(isJoined, networkStats), [isJoined, networkStats]);
  const participantSummary = useMemo(() => summarizeParticipants(remoteUsers), [remoteUsers]);

  const safePadding = {
    paddingTop: insets.top + 12,
    paddingBottom: insets.bottom + 24,
  };

  return (
    <LinearGradient colors={gradientColors} style={styles.root}>
      <StatusBar barStyle={statusBarStyle} translucent backgroundColor="transparent" />
      <View style={[styles.canvas, safePadding]}>
        <View style={styles.remoteContainer}>
          {primaryRemoteUid ? (
            <>
              <RtcSurfaceView
                style={styles.remoteVideo}
                canvas={{ uid: primaryRemoteUid }}
                connection={{
                  channelId: AGORA_CHANNEL_NAME,
                  localUid: localUid ?? LOCAL_UID ?? 0,
                }}
              />
              <LinearGradient
                colors={['rgba(7,10,25,0.92)', 'transparent']}
                style={styles.remoteShadeTop}
              />
              <LinearGradient
                colors={['transparent', 'rgba(6,8,18,0.95)']}
                style={styles.remoteShadeBottom}
              />
              <View style={styles.overlayTopRow}>
                <InfoChip icon="🛰️" text={qualitySummary} style={styles.infoChipFlex} />
                <InfoChip icon="⏱️" text={formattedDuration} style={styles.infoChipEnd} />
              </View>
              <View style={styles.overlayBottomRow}>
                <InfoChip icon="👥" text={participantSummary} style={styles.infoChipFlex} />
                {permissionsSummary ? (
                  <InfoChip icon="🔐" text={permissionsSummary} subtle style={styles.infoChipEnd} />
                ) : null}
              </View>
            </>
          ) : (
            <LinearGradient
              colors={['rgba(27,39,89,0.7)', 'rgba(8,12,29,0.92)']}
              style={styles.placeholder}
            >
              <Text style={styles.placeholderTitle}>Waiting for a guest</Text>
              <Text style={styles.placeholderText}>
                Share the channel{' '}
                <Text style={styles.placeholderHighlight}>{AGORA_CHANNEL_NAME}</Text> to invite
                someone to join this call.
              </Text>
            </LinearGradient>
          )}

          <View style={styles.localPreviewWrapper}>
            <LinearGradient
              colors={['rgba(31,41,55,0.95)', 'rgba(17,24,39,0.9)']}
              style={styles.localPreviewShadow}
            >
              <RtcSurfaceView style={styles.localVideo} canvas={localCanvas} />
              <View style={styles.participantLabelSmall}>
                <Text style={styles.participantLabelText}>You</Text>
              </View>
            </LinearGradient>
          </View>
        </View>

        <View style={styles.controlsSection}>
          <View style={styles.controlRow}>
            <ControlButton
              icon={isJoined ? '✖️' : '📞'}
              label={isJoined ? 'End' : 'Join'}
              variant={isJoined ? 'danger' : 'primary'}
              onPress={isJoined ? leaveChannel : joinChannel}
            />
            <ControlButton
              icon={isAudioMuted ? '🔇' : '🎤'}
              label={isAudioMuted ? 'Unmute' : 'Mute'}
              onPress={toggleMuteAudio}
              disabled={!isJoined}
            />
            <ControlButton
              icon={isVideoMuted ? '🙈' : '🎥'}
              label={isVideoMuted ? 'Show Video' : 'Hide Video'}
              onPress={toggleMuteVideo}
              disabled={!isJoined}
            />
            <ControlButton
              icon="🔄"
              label="Switch Cam"
              onPress={switchCamera}
              disabled={!isJoined}
            />
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  canvas: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  remoteContainer: {
    flex: 1,
    borderRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: 'rgba(5,7,15,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  remoteVideo: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  remoteShadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 140,
  },
  remoteShadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  overlayTopRow: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overlayBottomRow: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: 'rgba(15,23,42,0.78)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.2)',
    marginRight: 12,
    marginBottom: 8,
    flexShrink: 1,
  },
  infoChipSubtle: {
    backgroundColor: 'rgba(148,163,184,0.18)',
    borderColor: 'rgba(226,232,240,0.12)',
  },
  infoChipIcon: {
    fontSize: 14,
    marginRight: 8,
    color: '#f8fafc',
  },
  infoChipText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '500',
  },
  infoChipTextSubtle: {
    color: 'rgba(226,232,240,0.9)',
  },
  infoChipFlex: {
    flex: 1,
  },
  infoChipEnd: {
    marginRight: 0,
  },
  localPreviewWrapper: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 150,
    height: 220,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 12 },
    elevation: 16,
  },
  localPreviewShadow: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  localVideo: {
    flex: 1,
  },
  participantLabelSmall: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(15,23,42,0.65)',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  participantLabelText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '600',
  },
  placeholder: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    paddingHorizontal: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderTitle: {
    color: '#e2e8f0',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  placeholderText: {
    color: '#cbd5f5',
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },
  placeholderHighlight: {
    color: '#60a5fa',
    fontWeight: '700',
  },
  controlsSection: {
    marginTop: 24,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  controlButtonContainer: {
    alignItems: 'center',
    width: 80,
  },
  controlButton: {
    alignItems: 'center',
  },
  controlCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  controlCircleSecondary: {
    backgroundColor: 'rgba(148,163,184,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.25)',
  },
  controlIcon: {
    fontSize: 28,
    color: '#f8fafc',
  },
  controlButtonLabel: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});


