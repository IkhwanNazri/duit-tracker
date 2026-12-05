import { NativeModule, requireNativeModule } from "expo";

type NotificationListenerEvents = {
  onNotification: () => void;
};

declare class NotificationListenerModule extends NativeModule<NotificationListenerEvents> {
  isPermissionGranted(): boolean;
  openPermissionSettings(): void;
  /** Queued notifications as JSON strings; the queue is emptied. */
  drainQueue(): string[];
  getKeywords(): string[];
  setKeywords(keywords: string[]): void;
}

export default requireNativeModule<NotificationListenerModule>("NotificationListener");
