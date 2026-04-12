// import * as Device from 'expo-device';
// import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Alert, AlertPreferences } from '../../features/alerts/types';

// Mock types for when expo-notifications isn't installed
type MockSubscription = { remove: () => void };
type MockDevice = { isDevice: boolean };
type MockNotifications = {
  getPermissionsAsync: () => Promise<{ status: string }>;
  requestPermissionsAsync: () => Promise<{ status: string }>;
  getExpoPushTokenAsync: () => Promise<{ data: string }>;
  setNotificationChannelAsync: (id: string, config: any) => Promise<void>;
  addNotificationReceivedListener: (callback: (notification: any) => void) => MockSubscription;
  addNotificationResponseReceivedListener: (callback: (response: any) => void) => MockSubscription;
  scheduleNotificationAsync: (config: any) => Promise<string>;
  cancelAllScheduledNotificationsAsync: () => Promise<void>;
  dismissAllNotificationsAsync: () => Promise<void>;
  removeNotificationSubscription: (subscription: MockSubscription) => void;
  setNotificationHandler: (handler: any) => void;
  AndroidImportance: { HIGH: any; DEFAULT: any; MAX: any };
  SchedulableTriggerInputTypes: { CALENDAR: string; DATE: string };
};

// Mock implementations
const Device: MockDevice = { isDevice: true };
const Notifications: MockNotifications = {
  getPermissionsAsync: async () => ({ status: 'denied' }),
  requestPermissionsAsync: async () => ({ status: 'denied' }),
  getExpoPushTokenAsync: async () => ({ data: 'mock-token' }),
  setNotificationChannelAsync: async () => {},
  addNotificationReceivedListener: () => ({ remove: () => {} }),
  addNotificationResponseReceivedListener: () => ({ remove: () => {} }),
  scheduleNotificationAsync: async () => 'mock-id',
  cancelAllScheduledNotificationsAsync: async () => {},
  dismissAllNotificationsAsync: async () => {},
  removeNotificationSubscription: () => {},
  setNotificationHandler: () => {},
  AndroidImportance: { HIGH: 'HIGH', DEFAULT: 'DEFAULT', MAX: 'MAX' },
  SchedulableTriggerInputTypes: { CALENDAR: 'calendar', DATE: 'date' },
};

// Configure how notifications are handled when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export class NotificationService {
  private static instance: NotificationService;
  private expoPushToken: string | null = null;
  private notificationListener: MockSubscription | null = null;
  private responseListener: MockSubscription | null = null;

  private constructor() {}

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /**
   * Initialize the notification service
   */
  async initialize(): Promise<boolean> {
    try {
      if (!Device.isDevice) {
        console.log('Notifications require a physical device');
        return false;
      }

      // Request permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notifications');
        return false;
      }

      // Get push token
      this.expoPushToken = (await Notifications.getExpoPushTokenAsync()).data;

      // Configure notification channels for Android
      if (Platform.OS === 'android') {
        await this.setupAndroidChannels();
      }

      // Set up notification listeners
      this.setupNotificationListeners();

      return true;
    } catch (error) {
      console.error('Error initializing notifications:', error);
      return false;
    }
  }

  /**
   * Setup Android notification channels
   */
  private async setupAndroidChannels(): Promise<void> {
    await Notifications.setNotificationChannelAsync('weather-alerts', {
      name: 'Weather Alerts',
      description: 'Important weather notifications and warnings',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('daily-briefing', {
      name: 'Daily Weather Briefing',
      description: 'Daily weather summaries and forecasts',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('severe-weather', {
      name: 'Severe Weather',
      description: 'Critical weather warnings and emergency alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 500, 250, 500],
      lightColor: '#FF0000',
      sound: 'default',
    });
  }

  /**
   * Setup notification event listeners
   */
  private setupNotificationListeners(): void {
    // Listen for notifications received while app is foregrounded
    this.notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log('Notification received:', notification);
      }
    );

    // Listen for user interactions with notifications  
    this.responseListener = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log('Notification response:', response);
        // Handle notification tap - could navigate to specific screen
      }
    );
  }

  /**
   * Send immediate notification for weather alert
   */
  async sendWeatherAlert(alert: Alert, preferences: AlertPreferences): Promise<string | null> {
    try {
      // Check if in quiet hours
      if (this.isInQuietHours(preferences)) {
        console.log('Skipping notification due to quiet hours');
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: alert.title,
          body: alert.message,
          data: {
            alertId: alert.id,
            type: alert.type,
            severity: alert.severity,
          },
          sound: preferences.notificationSettings.sound ? 'default' : undefined,
          badge: preferences.notificationSettings.badge ? 1 : undefined,
        },
        trigger: null, // Send immediately
      });

      return notificationId;
    } catch (error) {
      console.error('Error sending weather alert:', error);
      return null;
    }
  }

  /**
   * Schedule daily briefing notification
   */
  async scheduleDailyBriefing(message: string, hour: number, preferences: AlertPreferences): Promise<string | null> {
    try {
      if (!preferences.dailyBriefing.enabled) {
        return null;
      }

      // Cancel existing daily briefing
      await this.cancelScheduledNotifications('daily-briefing');

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🌤️ Daily Weather Briefing',
          body: message,
          data: {
            type: 'DAILY_BRIEFING',
          },
          sound: preferences.notificationSettings.sound ? 'default' : undefined,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
          hour,
          minute: 0,
          repeats: true,
        },
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling daily briefing:', error);
      return null;
    }
  }

  /**
   * Schedule notification for future weather event
   */
  async scheduleWeatherAlert(alert: Alert, triggerDate: Date, preferences: AlertPreferences): Promise<string | null> {
    try {
      if (this.isInQuietHours(preferences)) {
        // Don't schedule notifications during quiet hours
        return null;
      }

      const channel = this.getChannelForAlert(alert);
      
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: alert.title,
          body: alert.message,
          data: {
            alertId: alert.id,
            type: alert.type,
            severity: alert.severity,
          },
          sound: preferences.notificationSettings.sound ? 'default' : undefined,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling weather alert:', error);
      return null;
    }
  }

  /**
   * Cancel scheduled notifications by tag
   */
  async cancelScheduledNotifications(tag?: string): Promise<void> {
    try {
      if (tag) {
        // Cancel specific notifications - Expo doesn't support tags directly
        // So we'll cancel all and reschedule others
        await Notifications.cancelAllScheduledNotificationsAsync();
      } else {
        await Notifications.cancelAllScheduledNotificationsAsync();
      }
    } catch (error) {
      console.error('Error canceling notifications:', error);
    }
  }

  /**
   * Clear all visible notifications
   */
  async clearAllNotifications(): Promise<void> {
    try {
      await Notifications.dismissAllNotificationsAsync();
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }

  /**
   * Check if current time is in quiet hours
   */
  private isInQuietHours(preferences: AlertPreferences): boolean {
    if (!preferences.quietHours.enabled) {
      return false;
    }

    const now = new Date();
    const currentHour = now.getHours();
    const { startHour, endHour } = preferences.quietHours;

    // Handle overnight quiet hours (e.g., 22:00 to 7:00)
    if (startHour > endHour) {
      return currentHour >= startHour || currentHour < endHour;
    }
    
    // Handle same-day quiet hours (e.g., 13:00 to 15:00)
    return currentHour >= startHour && currentHour < endHour;
  }

  /**
   * Get appropriate notification channel for alert
   */
  private getChannelForAlert(alert: Alert): string {
    switch (alert.severity) {
      case 'SEVERE':
        return 'severe-weather';
      case 'HIGH':
        return 'weather-alerts';
      default:
        return alert.type === 'DAILY_BRIEFING' ? 'daily-briefing' : 'weather-alerts';
    }
  }

  /**
   * Clean up listeners
   */
  cleanup(): void {
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
    }
  }

  /**
   * Get push token
   */
  getPushToken(): string | null {
    return this.expoPushToken;
  }
}