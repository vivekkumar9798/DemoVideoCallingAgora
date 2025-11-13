import {
  ChannelProfileType,
  ClientRoleType,
  ErrorCodeType,
  IRtcEngine,
  IRtcEngineEventHandler,
  RtcConnection,
  createAgoraRtcEngine,
} from 'react-native-agora';
import { ensureAgoraPermissions } from '../permissions';
import { buildEncoderConfig } from '../utils/callUtils';

export type NetworkStats = {
  tx: number;
  rx: number;
  lastmile: number;
};

export type CallState = {
  isReady: boolean;
  isJoined: boolean;
  localUid?: number;
  remoteUsers: number[];
  network: NetworkStats;
};

export type CallEvents = {
  onStateChange?: (state: CallState) => void;
  onError?: (payload: { code: ErrorCodeType; message: string }) => void;
};

export default class CallManager {
  private static instance: CallManager | null = null;
  private engine: IRtcEngine | null = null;
  private state: CallState = {
    isReady: false,
    isJoined: false,
    localUid: undefined,
    remoteUsers: [],
    network: { tx: 0, rx: 0, lastmile: 0 },
  };
  private listeners: Set<Required<CallEvents>> = new Set();
  private handler: IRtcEngineEventHandler | null = null;

  static getInstance(): CallManager {
    if (!CallManager.instance) {
      CallManager.instance = new CallManager();
    }
    return CallManager.instance;
  }

  subscribe(events: CallEvents): () => void {
    const normalized: Required<CallEvents> = {
      onStateChange: events.onStateChange ?? (() => {}),
      onError: events.onError ?? (() => {}),
    };
    this.listeners.add(normalized);
    // emit current state immediately
    normalized.onStateChange(this.state);
    return () => {
      this.listeners.delete(normalized);
    };
  }

  private emitState() {
    for (const l of this.listeners) {
      l.onStateChange(this.state);
    }
  }
  private emitError(code: ErrorCodeType, message: string) {
    for (const l of this.listeners) {
      l.onError({ code, message });
    }
  }

  async initialize(params: { appId: string }): Promise<void> {
    if (this.engine) {
      return;
    }

    const granted = await ensureAgoraPermissions();
    if (!granted) {
      throw new Error('Permissions not granted');
    }

    const engine = createAgoraRtcEngine();
    engine.initialize({
      appId: params.appId,
      channelProfile: ChannelProfileType.ChannelProfileCommunication,
    });
    engine.setClientRole(ClientRoleType.ClientRoleBroadcaster);
    engine.enableVideo();
    engine.enableAudio();
    engine.setDefaultAudioRouteToSpeakerphone(true);
    engine.setVideoEncoderConfiguration(buildEncoderConfig());
    engine.startPreview();

    const handler: IRtcEngineEventHandler = {
      onJoinChannelSuccess: (connection: RtcConnection) => {
        this.state.isJoined = true;
        this.state.localUid = connection.localUid ?? this.state.localUid;
        this.emitState();
      },
      onLeaveChannel: () => {
        this.state.isJoined = false;
        this.state.remoteUsers = [];
        this.emitState();
      },
      onUserJoined: (_connection, remoteUid) => {
        if (!this.state.remoteUsers.includes(remoteUid)) {
          this.state.remoteUsers = [...this.state.remoteUsers, remoteUid];
          this.emitState();
        }
      },
      onUserOffline: (_connection, remoteUid) => {
        this.state.remoteUsers = this.state.remoteUsers.filter(u => u !== remoteUid);
        this.emitState();
      },
      onRtcStats: (_connection, stats) => {
        this.state.network = {
          tx: stats.txKBitRate ?? 0,
          rx: stats.rxKBitRate ?? 0,
          lastmile: stats.lastmileDelay ?? 0,
        };
        this.emitState();
      },
      onError: (err, msg) => {
        this.emitError(err, msg);
      },
    };
    engine.registerEventHandler(handler);
    this.handler = handler;
    this.engine = engine;
    this.state.isReady = true;
    this.emitState();
  }

  getEngine(): IRtcEngine | null {
    return this.engine;
  }

  getState(): CallState {
    return this.state;
  }

  async join(params: { token: string; channel: string; uid?: number }) {
    if (!this.engine) {
      throw new Error('Engine not initialized');
    }
    const granted = await ensureAgoraPermissions();
    if (!granted) {
      throw new Error('Permissions not granted');
    }
    this.engine.joinChannel(params.token, params.channel, params.uid ?? 0, {
      clientRoleType: ClientRoleType.ClientRoleBroadcaster,
      channelProfile: ChannelProfileType.ChannelProfileCommunication,
    });
  }

  leave() {
    this.engine?.leaveChannel();
  }

  toggleAudio(mute: boolean) {
    this.engine?.muteLocalAudioStream(mute);
  }

  toggleVideo(mute: boolean) {
    this.engine?.muteLocalVideoStream(mute);
  }

  switchCamera() {
    this.engine?.switchCamera();
  }

  release() {
    if (this.engine && this.handler) {
      this.engine.unregisterEventHandler(this.handler);
    }
    this.engine?.stopPreview();
    this.engine?.leaveChannel();
    this.engine?.release();
    this.engine = null;
    this.handler = null;
    this.state = {
      isReady: false,
      isJoined: false,
      localUid: undefined,
      remoteUsers: [],
      network: { tx: 0, rx: 0, lastmile: 0 },
    };
    this.emitState();
  }
}

