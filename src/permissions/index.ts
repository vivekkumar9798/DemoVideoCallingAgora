import {Platform} from 'react-native';
import {
  checkMultiple,
  openSettings,
  requestMultiple,
  RESULTS,
  PERMISSIONS,
  type Permission,
  type PermissionStatus,
} from 'react-native-permissions';

export type AgoraPermissionKey = 'camera' | 'microphone' | 'bluetooth';

export type AgoraPermissionResult = Record<AgoraPermissionKey, PermissionStatus>;

const IOS_REQUIRED_PERMISSIONS: Permission[] = [
  PERMISSIONS.IOS.CAMERA,
  PERMISSIONS.IOS.MICROPHONE,
];
const IOS_OPTIONAL_PERMISSIONS: Permission[] = [PERMISSIONS.IOS.BLUETOOTH];

const ANDROID_REQUIRED_PERMISSIONS: Permission[] = [
  PERMISSIONS.ANDROID.CAMERA,
  PERMISSIONS.ANDROID.RECORD_AUDIO,
];

const ANDROID_OPTIONAL_PERMISSIONS: Permission[] = [
  PERMISSIONS.ANDROID.BLUETOOTH_CONNECT,
  PERMISSIONS.ANDROID.BLUETOOTH_SCAN,
  PERMISSIONS.ANDROID.BLUETOOTH_ADVERTISE,
];

const isGranted = (status: PermissionStatus) =>
  status === RESULTS.GRANTED || status === RESULTS.LIMITED;

const mapIosResult = (statuses: Record<Permission, PermissionStatus>): AgoraPermissionResult => ({
  camera: statuses[PERMISSIONS.IOS.CAMERA],
  microphone: statuses[PERMISSIONS.IOS.MICROPHONE],
  bluetooth: statuses[PERMISSIONS.IOS.BLUETOOTH] ?? RESULTS.UNAVAILABLE,
});

const mapAndroidResult = (statuses: Record<Permission, PermissionStatus>): AgoraPermissionResult => ({
  camera: statuses[PERMISSIONS.ANDROID.CAMERA],
  microphone: statuses[PERMISSIONS.ANDROID.RECORD_AUDIO],
  bluetooth:
    statuses[PERMISSIONS.ANDROID.BLUETOOTH_CONNECT] ??
    statuses[PERMISSIONS.ANDROID.BLUETOOTH_SCAN] ??
    RESULTS.UNAVAILABLE,
});

const buildPlatformPermissionList = (isOptionalIncluded = true): Permission[] => {
  if (Platform.OS === 'android') {
    return [
      ...ANDROID_REQUIRED_PERMISSIONS,
      ...(isOptionalIncluded ? ANDROID_OPTIONAL_PERMISSIONS : []),
    ];
  }

  return [
    ...IOS_REQUIRED_PERMISSIONS,
    ...(isOptionalIncluded ? IOS_OPTIONAL_PERMISSIONS : []),
  ];
};

export const checkAgoraPermissions = async (): Promise<AgoraPermissionResult> => {
  const permissions = buildPlatformPermissionList();
  const statuses = await checkMultiple(permissions);
  return Platform.OS === 'android' ? mapAndroidResult(statuses) : mapIosResult(statuses);
};

export const requestAgoraPermissions = async (): Promise<AgoraPermissionResult> => {
  const permissions = buildPlatformPermissionList();
  const statuses = await requestMultiple(permissions);
  return Platform.OS === 'android' ? mapAndroidResult(statuses) : mapIosResult(statuses);
};

export const ensureAgoraPermissions = async (
  options: {openSettingsIfBlocked?: boolean} = {},
): Promise<boolean> => {
  const {openSettingsIfBlocked = true} = options;
  const result = await requestAgoraPermissions();

  const requiredGranted = isGranted(result.camera) && isGranted(result.microphone);

  if (requiredGranted) {
    return true;
  }

  const isBlocked =
    result.camera === RESULTS.BLOCKED ||
    result.microphone === RESULTS.BLOCKED ||
    result.bluetooth === RESULTS.BLOCKED;

  if (isBlocked && openSettingsIfBlocked) {
    await openSettings();
  }

  return false;
};

export const shouldRequestAgain = (status: PermissionStatus): boolean =>
  status === RESULTS.DENIED || status === RESULTS.LIMITED;

