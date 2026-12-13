export type CaptureLifecycleState =
  | 'IDLE'
  | 'CAPTURING'
  | 'PROCESSING'
  | 'PREVIEW'
  | 'SAVING'
  | 'SAVED'
  | 'ERROR';

export function isValidCapturedPhotoPath(path: string | null | undefined): path is string {
  if (!path || typeof path !== 'string') return false;
  const trimmed = path.trim();
  if (!trimmed || trimmed.includes('..') || trimmed.includes('\0')) return false;
  return true;
}

export function canTriggerCapture(
  state: CaptureLifecycleState,
  isCameraReady: boolean,
  hasCameraPermission: boolean,
): boolean {
  return state === 'IDLE' && isCameraReady && hasCameraPermission;
}
