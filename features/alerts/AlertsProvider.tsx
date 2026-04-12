import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { NotificationService } from "../../lib/notifications/NotificationService.ready";
import { OpenMeteoResponse } from "../../lib/openMeteo/types";
import { AlertRulesEngine, DEFAULT_ALERT_PREFERENCES } from "./alertRules";
import { Alert, AlertContextValue, AlertPreferences } from "./types";

const ALERTS_STORAGE_KEY = "@atmos/alerts";
const ALERT_PREFERENCES_STORAGE_KEY = "@atmos/alert_preferences";

const AlertsContext = createContext<AlertContextValue | undefined>(undefined);

export function AlertsProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [preferences, setPreferences] = useState<AlertPreferences>(DEFAULT_ALERT_PREFERENCES);
  const [isLoading, setIsLoading] = useState(true);
  const notificationService = useRef<NotificationService | null>(null);

  // Initialize alerts system
  useEffect(() => {
    const initializeAlerts = async () => {
      try {
        setIsLoading(true);

        // Initialize notification service
        notificationService.current = NotificationService.getInstance();
        const notificationsEnabled = await notificationService.current.initialize();

        if (!notificationsEnabled) {
          console.warn('Notifications not enabled, alerts will work in-app only');
        }

        // Load stored data
        await Promise.all([
          loadStoredAlerts(),
          loadStoredPreferences(),
        ]);

        // Schedule daily briefing if enabled
        if (preferences.dailyBriefing.enabled) {
          await scheduleDailyBriefing();
        }

      } catch (error) {
        console.error('Failed to initialize alerts:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAlerts();

    // Cleanup on unmount
    return () => {
      if (notificationService.current) {
        notificationService.current.cleanup();
      }
    };
  }, []);

  // Load alerts from storage
  const loadStoredAlerts = async () => {
    try {
      const storedAlerts = await AsyncStorage.getItem(ALERTS_STORAGE_KEY);
      if (storedAlerts) {
        const parsed = JSON.parse(storedAlerts) as Alert[];
        // Filter out expired alerts
        const now = Date.now();
        const activeAlerts = parsed.filter(alert => 
          alert.isActive && (!alert.expiresAt || alert.expiresAt > now)
        );
        setAlerts(activeAlerts);

        // Save back filtered alerts if any were expired
        if (activeAlerts.length < parsed.length) {
          await AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(activeAlerts));
        }
      }
    } catch (error) {
      console.error('Failed to load alerts:', error);
    }
  };

  // Load preferences from storage
  const loadStoredPreferences = async () => {
    try {
      const storedPreferences = await AsyncStorage.getItem(ALERT_PREFERENCES_STORAGE_KEY);
      if (storedPreferences) {
        const parsed = JSON.parse(storedPreferences) as AlertPreferences;
        // Merge with defaults to ensure new properties are included
        const mergedPreferences = { ...DEFAULT_ALERT_PREFERENCES, ...parsed };
        setPreferences(mergedPreferences);
      }
    } catch (error) {
      console.error('Failed to load alert preferences:', error);
    }
  };

  // Save alerts to storage
  const saveAlertsToStorage = useCallback(async (alertsToSave: Alert[]) => {
    try {
      await AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alertsToSave));
    } catch (error) {
      console.error('Failed to save alerts:', error);
    }
  }, []);

  // Save preferences to storage
  const savePreferencesToStorage = useCallback(async (preferencesToSave: AlertPreferences) => {
    try {
      await AsyncStorage.setItem(ALERT_PREFERENCES_STORAGE_KEY, JSON.stringify(preferencesToSave));
    } catch (error) {
      console.error('Failed to save alert preferences:', error);
    }
  }, []);

  // Schedule daily briefing notification
  const scheduleDailyBriefing = useCallback(async () => {
    if (!notificationService.current || !preferences.dailyBriefing.enabled) {
      return;
    }

    try {
      const briefingMessage = "Check your daily weather briefing in the app!";
      await notificationService.current.scheduleDailyBriefing(
        briefingMessage,
        preferences.dailyBriefing.time,
        preferences
      );
    } catch (error) {
      console.error('Failed to schedule daily briefing:', error);
    }
  }, [preferences.dailyBriefing.enabled, preferences.dailyBriefing.time]);

  // Update preferences
  const updatePreferences = useCallback(async (updatedPreferences: Partial<AlertPreferences>) => {
    const newPreferences = { ...preferences, ...updatedPreferences };
    setPreferences(newPreferences);
    await savePreferencesToStorage(newPreferences);

    // Re-schedule daily briefing if preferences changed
    if (updatedPreferences.dailyBriefing) {
      await scheduleDailyBriefing();
    }
  }, [preferences, savePreferencesToStorage, scheduleDailyBriefing]);

  // Mark alert as read
  const markAsRead = useCallback(async (alertId: string) => {
    setAlerts(currentAlerts => {
      const updatedAlerts = currentAlerts.map(alert =>
        alert.id === alertId ? { ...alert, isRead: true } : alert
      );
      saveAlertsToStorage(updatedAlerts);
      return updatedAlerts;
    });
  }, [saveAlertsToStorage]);

  // Dismiss alert
  const dismissAlert = useCallback(async (alertId: string) => {
    setAlerts(currentAlerts => {
      const updatedAlerts = currentAlerts.map(alert =>
        alert.id === alertId ? { ...alert, isActive: false } : alert
      );
      saveAlertsToStorage(updatedAlerts);
      return updatedAlerts;
    });
  }, [saveAlertsToStorage]);

  // Clear all alerts
  const clearAllAlerts = useCallback(async () => {
    setAlerts([]);
    await AsyncStorage.removeItem(ALERTS_STORAGE_KEY);
    
    if (notificationService.current) {
      await notificationService.current.clearAllNotifications();
    }
  }, []);

  // Add new alerts from weather analysis
  const addWeatherAlerts = useCallback(async (
    weatherData: OpenMeteoResponse,
    cityName?: string
  ) => {
    if (!preferences.globalEnabled) {
      return;
    }

    try {
      // Generate new alerts based on weather data
      const newAlerts = AlertRulesEngine.analyzeWeatherData(
        weatherData,
        preferences,
        alerts,
        cityName
      );

      if (newAlerts.length === 0) {
        return;
      }

      // Add new alerts to state
      setAlerts(currentAlerts => {
        const updatedAlerts = [...currentAlerts, ...newAlerts];
        saveAlertsToStorage(updatedAlerts);
        return updatedAlerts;
      });

      // Send notifications for new alerts
      if (notificationService.current) {
        for (const alert of newAlerts) {
          await notificationService.current.sendWeatherAlert(alert, preferences);
        }
      }

    } catch (error) {
      console.error('Failed to add weather alerts:', error);
    }
  }, [preferences, alerts, saveAlertsToStorage]);

  // Generate and add daily briefing
  const generateDailyBriefing = useCallback(async (
    weatherData: OpenMeteoResponse,
    cityName?: string
  ) => {
    if (!preferences.dailyBriefing.enabled || !preferences.globalEnabled) {
      return;
    }

    try {
      const briefing = AlertRulesEngine.generateDailyBriefing(
        weatherData,
        preferences,
        cityName
      );

      if (briefing) {
        setAlerts(currentAlerts => {
          // Remove old daily briefing
          const withoutOldBriefing = currentAlerts.filter(alert => 
            alert.type !== 'DAILY_BRIEFING'
          );
          
          const updatedAlerts = [...withoutOldBriefing, briefing];
          saveAlertsToStorage(updatedAlerts);
          return updatedAlerts;
        });
      }

    } catch (error) {
      console.error('Failed to generate daily briefing:', error);
    }
  }, [preferences, saveAlertsToStorage]);

  // Expose additional methods for weather integration
  const contextValue: AlertContextValue & {
    addWeatherAlerts: (weatherData: OpenMeteoResponse, cityName?: string) => Promise<void>;
    generateDailyBriefing: (weatherData: OpenMeteoResponse, cityName?: string) => Promise<void>;
  } = {
    alerts,
    preferences,
    isLoading,
    updatePreferences,
    markAsRead,
    dismissAlert,
    clearAllAlerts,
    addWeatherAlerts,
    generateDailyBriefing,
  };

  return (
    <AlertsContext.Provider value={contextValue}>
      {children}
    </AlertsContext.Provider>
  );
}

export function useAlerts() {
  const context = useContext(AlertsContext);
  if (context === undefined) {
    throw new Error("useAlerts must be used within an AlertsProvider");
  }
  return context as AlertContextValue & {
    addWeatherAlerts: (weatherData: OpenMeteoResponse, cityName?: string) => Promise<void>;
    generateDailyBriefing: (weatherData: OpenMeteoResponse, cityName?: string) => Promise<void>;
  };
}