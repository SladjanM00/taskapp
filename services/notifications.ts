import Constants from 'expo-constants';
import { Platform } from 'react-native';

type NotificationsModule = typeof import('expo-notifications');
let handlerConfigured = false;

function runsInUnsupportedExpoGo() {
  return Platform.OS === 'android' && Constants.appOwnership === 'expo';
}

async function getNotifications(): Promise<NotificationsModule | null> {
  if (Platform.OS === 'web' || runsInUnsupportedExpoGo()) return null;
  return import('expo-notifications');
}

export async function prepareNotifications() {
  const Notifications = await getNotifications();
  if (!Notifications) return;

  if (!handlerConfigured) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
    });
    handlerConfigured = true;
  }

  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) await Notifications.requestPermissionsAsync();
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Podsetnici', importance: Notifications.AndroidImportance.HIGH, vibrationPattern: [0, 200, 120, 200],
    });
  }
  const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
  if (projectId) await Notifications.getExpoPushTokenAsync({ projectId }).catch(() => undefined);
}

export async function scheduleReminder(title: string, date: Date) {
  if (date.getTime() <= Date.now()) return undefined;
  const Notifications = await getNotifications();
  if (!Notifications) return undefined;
  return Notifications.scheduleNotificationAsync({
    content: { title: '⏰ Vreme je za zadatak', body: title, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'reminders' },
  });
}

export async function cancelReminder(id?: string) {
  if (!id) return;
  const Notifications = await getNotifications();
  if (Notifications) await Notifications.cancelScheduledNotificationAsync(id);
}
