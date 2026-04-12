export type AlertType = 
  | "RAIN"
  | "TEMPERATURE_HIGH"  
  | "TEMPERATURE_LOW"
  | "WIND_HIGH"
  | "STORM"
  | "SNOW"
  | "DAILY_BRIEFING"
  | "SEVERE_WEATHER";

export type AlertSeverity = "LOW" | "MODERATE" | "HIGH" | "SEVERE";

export type AlertTriggerCondition = {
  type: AlertType;
  enabled: boolean;
  thresholds: {
    // Rain alerts
    precipitationProbability?: number; // 0-100%
    precipitationIntensity?: number; // mm/hour
    
    // Temperature alerts 
    highTemperature?: number; // Celsius
    lowTemperature?: number; // Celsius
    temperatureChange?: number; // Degree change per hour
    
    // Wind alerts
    windSpeed?: number; // km/h
    windGust?: number; // km/h
    
    // Time-based
    advanceWarningHours?: number; // Hours in advance to alert
  };
  customMessage?: string;
};

export type Alert = {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  timestamp: number;
  expiresAt?: number;
  location: {
    latitude: number;
    longitude: number;
    cityName?: string;
  };
  weatherData: {
    temperature?: number;
    precipitationProbability?: number;
    windSpeed?: number;
    condition?: string;
  };
  isRead: boolean;
  isActive: boolean;
};

export type AlertPreferences = {
  globalEnabled: boolean;
  quietHours: {
    enabled: boolean;
    startHour: number; // 0-23
    endHour: number;   // 0-23
  };
  dailyBriefing: {
    enabled: boolean;
    time: number; // Hour of day (0-23)
    includeForecast: boolean;
    includeRecommendations: boolean;
  };
  conditions: {
    [K in AlertType]: AlertTriggerCondition;
  };
  notificationSettings: {
    sound: boolean;
    vibration: boolean;
    badge: boolean;
  };
};

export type AlertContextValue = {
  alerts: Alert[];
  preferences: AlertPreferences;
  isLoading: boolean;
  updatePreferences: (preferences: Partial<AlertPreferences>) => void;
  markAsRead: (alertId: string) => void;
  dismissAlert: (alertId: string) => void;
  clearAllAlerts: () => void;
};