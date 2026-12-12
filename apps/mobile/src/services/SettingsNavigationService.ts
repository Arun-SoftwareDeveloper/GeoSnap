export type OpenSettingsFn = () => Promise<void>;

export class SettingsNavigationService {
  private openFn: OpenSettingsFn;

  constructor(openFn?: OpenSettingsFn) {
    this.openFn =
      openFn ??
      (async () => {
        const { Linking } = await import('react-native');
        await Linking.openSettings();
      });
  }

  setHandler(openFn: OpenSettingsFn): void {
    this.openFn = openFn;
  }

  async openAppSettings(): Promise<void> {
    await this.openFn();
  }
}

export const settingsNavigationService = new SettingsNavigationService();
