import { cameraPermissionService, type CameraPermissionStatus } from './CameraPermissionService';
import { locationPermissionService, type LocationPermissionStatus } from './LocationPermissionService';
import { settingsNavigationService } from './SettingsNavigationService';

export interface PermissionSnapshot {
  camera: CameraPermissionStatus;
  location: LocationPermissionStatus;
}

export class PermissionManager {
  async refreshAll(): Promise<PermissionSnapshot> {
    const [camera, location] = await Promise.all([
      cameraPermissionService.refreshStatus(),
      locationPermissionService.refreshStatus(),
    ]);
    return { camera, location };
  }

  getSnapshot(): PermissionSnapshot {
    return {
      camera: cameraPermissionService.getStatus(),
      location: locationPermissionService.getStatus(),
    };
  }

  async openAppSettings(): Promise<void> {
    await settingsNavigationService.openAppSettings();
  }
}

export const permissionManager = new PermissionManager();
