import { describe, it, expect } from 'vitest';
import {
  canTriggerCapture,
  isValidCapturedPhotoPath,
} from '../captureStateMachine';

describe('Camera Capture State Machine', () => {
  it('allows capture only when IDLE, camera is ready, and permission is granted', () => {
    expect(canTriggerCapture('IDLE', true, true)).toBe(true);
    expect(canTriggerCapture('CAPTURING', true, true)).toBe(false);
    expect(canTriggerCapture('PROCESSING', true, true)).toBe(false);
    expect(canTriggerCapture('PREVIEW', true, true)).toBe(false);
    expect(canTriggerCapture('IDLE', false, true)).toBe(false);
    expect(canTriggerCapture('IDLE', true, false)).toBe(false);
  });

  it('rejects empty or unsafe photo paths', () => {
    expect(isValidCapturedPhotoPath('/data/user/0/app.geosnap.android/cache/photo.jpg')).toBe(true);
    expect(isValidCapturedPhotoPath('')).toBe(false);
    expect(isValidCapturedPhotoPath(null)).toBe(false);
    expect(isValidCapturedPhotoPath('../bad.jpg')).toBe(false);
  });
});
