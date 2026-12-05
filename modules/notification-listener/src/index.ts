import NotificationListener from "./NotificationListenerModule";

export type CapturedNotification = {
  key: string;
  packageName: string;
  appName: string;
  title: string;
  text: string;
  postedAt: number;
};

const isCapturedNotification = (value: unknown): value is CapturedNotification => {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.key === "string" &&
    typeof v.packageName === "string" &&
    typeof v.appName === "string" &&
    typeof v.title === "string" &&
    typeof v.text === "string" &&
    typeof v.postedAt === "number"
  );
};

const parseLine = (line: string): CapturedNotification | null => {
  try {
    const value: unknown = JSON.parse(line);
    return isCapturedNotification(value) ? value : null;
  } catch {
    return null;
  }
};

export const drainNotifications = (): CapturedNotification[] =>
  NotificationListener.drainQueue()
    .map(parseLine)
    .filter((n): n is CapturedNotification => n !== null);

export const isPermissionGranted = (): boolean => NotificationListener.isPermissionGranted();

export const openPermissionSettings = (): void => NotificationListener.openPermissionSettings();

export const onNotification = (listener: () => void) =>
  NotificationListener.addListener("onNotification", listener);
