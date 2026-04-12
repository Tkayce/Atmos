/**
 * Simple notification service that provides alerts functionality
 * without requiring expo-notifications dependency.
 * 
 * This service provides basic notification scheduling simulation
 * for alerts system functionality while avoiding bundle issues.
 */

import type { Alert, AlertPreferences } from '../../features/alerts/types';

export class SimpleNotificationService {
  private isInitialized = false;

  /**
   * Initialize the simple notification service
   */
  async initialize(): Promise<boolean> {
    console.log('SimpleNotificationService: Initialized (in-app alerts only)');
    this.isInitialized = true;
    return true; // Always return true for basic functionality
  }

  /**
   * Send immediate notification for weather alert (logged only)
   */
  async sendWeatherAlert(alert: Alert, preferences: AlertPreferences): Promise<string | null> {
    if (!this.isInitialized) {
      return null;
    }

    // Check if in quiet hours
    if (this.isInQuietHours(preferences)) {
      console.log('SimpleNotificationService: Skipping alert due to quiet hours');
      return null;
    }

    console.log('SimpleNotificationService: Weather alert would be sent:', {
      title: alert.title,
      message: alert.message,
      severity: alert.severity,
    });

    // Return a mock notification ID
    return `mock-${Date.now()}`;
  }

  /**
   * Schedule daily briefing notification (logged only)
   */
  async scheduleDailyBriefing(message: string, hour: number, preferences: AlertPreferences): Promise<string | null> {
    if (!this.isInitialized || !preferences.dailyBriefing.enabled) {
      return null;
    }

    console.log('SimpleNotificationService: Daily briefing would be scheduled:', {
      message,
      hour,
      enabled: preferences.dailyBriefing.enabled,
    });

    return `briefing-mock-${Date.now()}`;
  }

  /**
   * Schedule notification for future weather event (logged only)
   */
  async scheduleWeatherAlert(alert: Alert, triggerDate: Date, preferences: AlertPreferences): Promise<string | null> {
    if (!this.isInitialized) {
      return null;
    }

    if (this.isInQuietHours(preferences)) {
      console.log('SimpleNotificationService: Not scheduling due to quiet hours');
      return null;
    }

    console.log('SimpleNotificationService: Weather alert would be scheduled:', {
      title: alert.title,
      triggerDate: triggerDate.toISOString(),
      severity: alert.severity,
    });

    return `scheduled-mock-${Date.now()}`;
  }

  /**
   * Cancel scheduled notifications (no-op for simple service)
   */
  async cancelScheduledNotifications(tag?: string): Promise<void> {
    console.log('SimpleNotificationService: Would cancel notifications', tag ? `with tag: ${tag}` : '(all)');
  }

  /**
   * Clear all visible notifications (no-op for simple service)
   */
  async clearAllNotifications(): Promise<void> {
    console.log('SimpleNotificationService: Would clear all notifications');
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

    // Handle same-day quiet hours (e.g., 12:00 to 14:00)
    return currentHour >= startHour && currentHour < endHour;
  }

  /**
   * Get push token (returns null for simple service)
   */
  getPushToken(): string | null {
    return null;
  }

  /**
   * Clean up listeners (no-op for simple service)
   */
  cleanup(): void {
    console.log('SimpleNotificationService: Cleanup completed');
  }
}