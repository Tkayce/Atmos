import { OpenMeteoCurrent, OpenMeteoHourly, OpenMeteoResponse } from '../../lib/openMeteo/types';
import { Alert, AlertPreferences, AlertSeverity, AlertType } from './types';

/**
 * Default alert preferences
 */
export const DEFAULT_ALERT_PREFERENCES: AlertPreferences = {
  globalEnabled: true,
  quietHours: {
    enabled: false,
    startHour: 22,
    endHour: 7,
  },
  dailyBriefing: {
    enabled: true,
    time: 7, // 7 AM
    includeForecast: true,
    includeRecommendations: true,
  },
  conditions: {
    RAIN: {
      type: 'RAIN',
      enabled: true,
      thresholds: {
        precipitationProbability: 70,
        advanceWarningHours: 2,
      },
    },
    TEMPERATURE_HIGH: {
      type: 'TEMPERATURE_HIGH',
      enabled: true,
      thresholds: {
        highTemperature: 35, // 35°C = 95°F
        advanceWarningHours: 6,
      },
    },
    TEMPERATURE_LOW: {
      type: 'TEMPERATURE_LOW',
      enabled: true,
      thresholds: {
        lowTemperature: 0, // 0°C = 32°F
        advanceWarningHours: 6,
      },
    },
    WIND_HIGH: {
      type: 'WIND_HIGH',
      enabled: true,
      thresholds: {
        windSpeed: 50, // 50 km/h
        advanceWarningHours: 2,
      },
    },
    STORM: {
      type: 'STORM',
      enabled: true,
      thresholds: {
        advanceWarningHours: 4,
      },
    },
    SNOW: {
      type: 'SNOW',
      enabled: true,
      thresholds: {
        advanceWarningHours: 6,
      },
    },
    DAILY_BRIEFING: {
      type: 'DAILY_BRIEFING',
      enabled: true,
      thresholds: {},
    },
    SEVERE_WEATHER: {
      type: 'SEVERE_WEATHER',
      enabled: true,
      thresholds: {
        advanceWarningHours: 12,
      },
    },
  },
  notificationSettings: {
    sound: true,
    vibration: true,
    badge: true,
  },
};

/**
 * Weather condition mapping from WMO codes to our alert types
 */
const WMO_CODE_TO_CONDITIONS: { [key: number]: { condition: string; alertType?: AlertType; severity?: AlertSeverity } } = {
  0: { condition: 'clear' },
  1: { condition: 'partly_cloudy' },
  2: { condition: 'partly_cloudy' },
  3: { condition: 'cloudy' },
  45: { condition: 'fog' },
  48: { condition: 'fog' },
  51: { condition: 'drizzle' },
  53: { condition: 'drizzle' },
  55: { condition: 'drizzle' },
  56: { condition: 'drizzle' },
  57: { condition: 'drizzle' },
  61: { condition: 'rain', alertType: 'RAIN', severity: 'LOW' },
  63: { condition: 'rain', alertType: 'RAIN', severity: 'MODERATE' },
  65: { condition: 'rain', alertType: 'RAIN', severity: 'HIGH' },
  66: { condition: 'rain', alertType: 'RAIN', severity: 'MODERATE' },
  67: { condition: 'rain', alertType: 'RAIN', severity: 'HIGH' },
  71: { condition: 'snow', alertType: 'SNOW', severity: 'LOW' },
  73: { condition: 'snow', alertType: 'SNOW', severity: 'MODERATE' },
  75: { condition: 'snow', alertType: 'SNOW', severity: 'HIGH' },
  77: { condition: 'snow', alertType: 'SNOW', severity: 'HIGH' },
  80: { condition: 'rain', alertType: 'RAIN', severity: 'MODERATE' },
  81: { condition: 'rain', alertType: 'RAIN', severity: 'HIGH' },
  82: { condition: 'rain', alertType: 'RAIN', severity: 'HIGH' },
  85: { condition: 'snow', alertType: 'SNOW', severity: 'MODERATE' },
  86: { condition: 'snow', alertType: 'SNOW', severity: 'HIGH' },
  95: { condition: 'storm', alertType: 'STORM', severity: 'HIGH' },
  96: { condition: 'storm', alertType: 'STORM', severity: 'SEVERE' },
  99: { condition: 'storm', alertType: 'STORM', severity: 'SEVERE' },
};

/**
 * Analyze weather data and generate alerts
 */
export class AlertRulesEngine {
  /**
   * Analyze current and forecast weather data for alerts
   */
  static analyzeWeatherData(
    weatherData: OpenMeteoResponse,
    preferences: AlertPreferences,
    existingAlerts: Alert[],
    cityName?: string
  ): Alert[] {
    const newAlerts: Alert[] = [];
    const now = Date.now();

    // Current conditions alerts
    const currentAlerts = this.analyzeCurrentConditions(
      weatherData.current,
      weatherData.latitude,
      weatherData.longitude,
      preferences,
      cityName
    );
    newAlerts.push(...currentAlerts);

    // Hourly forecast alerts (next 24 hours)
    const hourlyAlerts = this.analyzeHourlyForecast(
      weatherData.hourly,
      weatherData.latitude,
      weatherData.longitude,
      preferences,
      cityName
    );
    newAlerts.push(...hourlyAlerts);

    // Filter out duplicate alerts
    return this.deduplicateAlerts(newAlerts, existingAlerts);
  }

  /**
   * Generate daily weather briefing
   */
  static generateDailyBriefing(
    weatherData: OpenMeteoResponse,
    preferences: AlertPreferences,
    cityName?: string
  ): Alert | null {
    if (!preferences.dailyBriefing.enabled) {
      return null;
    }

    const current = weatherData.current;
    const today = weatherData.daily;
    const hourly = weatherData.hourly;

    // Get today's forecast
    const maxTemp = today.temperature_2m_max[0];
    const minTemp = today.temperature_2m_min[0];
    const weatherCode = today.weather_code[0];
    const condition = WMO_CODE_TO_CONDITIONS[weatherCode]?.condition || 'unknown';

    // Check for rain in the next 12 hours
    const next12Hours = hourly.weather_code.slice(0, 12);
    const rainCodes = [61, 63, 65, 66, 67, 80, 81, 82];
    const hasRain = next12Hours.some(code => rainCodes.includes(code));

    // Build briefing message
    let message = `Today's weather: ${Math.round(maxTemp)}°/${Math.round(minTemp)}° with ${condition.replace('_', ' ')}`;
    
    if (hasRain) {
      message += '. Rain expected today';
    }

    // Add recommendations if enabled
    if (preferences.dailyBriefing.includeRecommendations) {
      const recommendations = this.generateRecommendations(current, maxTemp, minTemp, hasRain);
      if (recommendations.length > 0) {
        message += `. ${recommendations.join('. ')}`;
      }
    }

    return {
      id: `briefing_${Date.now()}`,
      type: 'DAILY_BRIEFING',
      severity: 'LOW',
      title: '🌤️ Daily Weather Briefing',
      message,
      timestamp: Date.now(),
      location: {
        latitude: weatherData.latitude,  
        longitude: weatherData.longitude,
        cityName,
      },
      weatherData: {
        temperature: current.temperature_2m,
        condition,
      },
      isRead: false,
      isActive: true,
    };
  }

  /**
   * Analyze current weather conditions
   */
  private static analyzeCurrentConditions(
    current: OpenMeteoCurrent,
    latitude: number,
    longitude: number,
    preferences: AlertPreferences,
    cityName?: string
  ): Alert[] {
    const alerts: Alert[] = [];
    const now = Date.now();

    // Temperature alerts
    const tempHighCondition = preferences.conditions.TEMPERATURE_HIGH;
    if (tempHighCondition.enabled && 
        tempHighCondition.thresholds.highTemperature && 
        current.temperature_2m >= tempHighCondition.thresholds.highTemperature) {
      alerts.push({
        id: `temp_high_${now}`,
        type: 'TEMPERATURE_HIGH',
        severity: current.temperature_2m >= 40 ? 'SEVERE' : 'HIGH',
        title: '🌡️ High Temperature Alert',
        message: `It's currently ${Math.round(current.temperature_2m)}°C. Stay hydrated and seek shade!`,
        timestamp: now,
        location: { latitude, longitude, cityName },
        weatherData: { temperature: current.temperature_2m },
        isRead: false,
        isActive: true,
      });
    }

    const tempLowCondition = preferences.conditions.TEMPERATURE_LOW;
    if (tempLowCondition.enabled && 
        tempLowCondition.thresholds.lowTemperature !== undefined && 
        current.temperature_2m <= tempLowCondition.thresholds.lowTemperature) {
      alerts.push({
        id: `temp_low_${now}`,
        type: 'TEMPERATURE_LOW',
        severity: current.temperature_2m <= -10 ? 'SEVERE' : 'HIGH',
        title: '🥶 Low Temperature Alert',
        message: `It's currently ${Math.round(current.temperature_2m)}°C. Dress warmly and be careful of ice!`,
        timestamp: now,
        location: { latitude, longitude, cityName },
        weatherData: { temperature: current.temperature_2m },
        isRead: false,
        isActive: true,
      });
    }

    // Wind alerts
    const windCondition = preferences.conditions.WIND_HIGH;
    if (windCondition.enabled && 
        windCondition.thresholds.windSpeed && 
        current.wind_speed_10m >= windCondition.thresholds.windSpeed) {
      alerts.push({
        id: `wind_high_${now}`,
        type: 'WIND_HIGH',
        severity: current.wind_speed_10m >= 80 ? 'SEVERE' : 'HIGH',
        title: '💨 High Wind Alert',
        message: `Strong winds at ${Math.round(current.wind_speed_10m)} km/h. Secure loose objects!`,
        timestamp: now,
        location: { latitude, longitude, cityName },
        weatherData: { windSpeed: current.wind_speed_10m },
        isRead: false,
        isActive: true,
      });
    }

    // Weather condition alerts
    const weatherCondition = WMO_CODE_TO_CONDITIONS[current.weather_code];
    if (weatherCondition?.alertType && weatherCondition.severity) {
      const conditionPrefs = preferences.conditions[weatherCondition.alertType];
      if (conditionPrefs.enabled) {
        alerts.push({
          id: `condition_${weatherCondition.alertType}_${now}`,
          type: weatherCondition.alertType,
          severity: weatherCondition.severity,
          title: this.getAlertTitle(weatherCondition.alertType),
          message: this.getAlertMessage(weatherCondition.alertType, weatherCondition.condition),
          timestamp: now,
          location: { latitude, longitude, cityName },
          weatherData: { 
            temperature: current.temperature_2m,
            condition: weatherCondition.condition,
          },
          isRead: false,
          isActive: true,
        });
      }
    }

    return alerts;
  }

  /**
   * Analyze hourly forecast for upcoming conditions
   */
  private static analyzeHourlyForecast(
    hourly: OpenMeteoHourly,
    latitude: number,
    longitude: number,
    preferences: AlertPreferences,
    cityName?: string
  ): Alert[] {
    const alerts: Alert[] = [];
    const now = new Date();

    // Look ahead for significant weather changes in next 24 hours
    for (let i = 0; i < Math.min(24, hourly.time.length); i++) {
      const forecastTime = new Date(hourly.time[i]);
      const hoursFromNow = (forecastTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      
      // Skip past hours
      if (hoursFromNow < 0) continue;

      const temp = hourly.temperature_2m[i];
      const windSpeed = hourly.wind_speed_10m[i];
      const weatherCode = hourly.weather_code[i];
      const weatherCondition = WMO_CODE_TO_CONDITIONS[weatherCode];

      // Temperature change alerts (significant swing)
      if (i > 0) {
        const prevTemp = hourly.temperature_2m[i - 1];
        const tempChange = Math.abs(temp - prevTemp);
        
        if (tempChange >= 10) { // 10°C change in an hour
          alerts.push({
            id: `temp_change_${i}_${Date.now()}`,
            type: temp > prevTemp ? 'TEMPERATURE_HIGH' : 'TEMPERATURE_LOW',
            severity: 'MODERATE',
            title: '🌡️ Rapid Temperature Change',
            message: `Temperature ${temp > prevTemp ? 'rising' : 'dropping'} rapidly to ${Math.round(temp)}°C in ${Math.round(hoursFromNow)} hour${hoursFromNow !== 1 ? 's' : ''}`,
            timestamp: Date.now(),
            expiresAt: forecastTime.getTime(),
            location: { latitude, longitude, cityName },
            weatherData: { temperature: temp },
            isRead: false,
            isActive: true,
          });
        }
      }

      // Upcoming severe weather alerts
      if (weatherCondition?.alertType && weatherCondition.severity && 
          ['HIGH', 'SEVERE'].includes(weatherCondition.severity)) {
        const conditionPrefs = preferences.conditions[weatherCondition.alertType];
        const advanceHours = conditionPrefs.thresholds.advanceWarningHours || 2;
        
        if (conditionPrefs.enabled && hoursFromNow <= advanceHours) {
          alerts.push({
            id: `forecast_${weatherCondition.alertType}_${i}_${Date.now()}`,
            type: weatherCondition.alertType,
            severity: weatherCondition.severity,
            title: `⏰ Upcoming ${this.getAlertTitle(weatherCondition.alertType)}`,
            message: `${this.getAlertMessage(weatherCondition.alertType, weatherCondition.condition)} Expected in ${Math.round(hoursFromNow)} hour${hoursFromNow !== 1 ? 's' : ''}`,
            timestamp: Date.now(),
            expiresAt: forecastTime.getTime() + (2 * 60 * 60 * 1000), // Expire 2 hours after forecast time
            location: { latitude, longitude, cityName },
            weatherData: { 
              temperature: temp,
              windSpeed,
              condition: weatherCondition.condition,
            },
            isRead: false,
            isActive: true,
          });
        }
      }
    }

    return alerts;
  }

  /**
   * Get alert title for alert type
   */
  private static getAlertTitle(alertType: AlertType): string {
    const titles: { [K in AlertType]: string } = {
      RAIN: '🌧️ Rain Alert',
      TEMPERATURE_HIGH: '🌡️ High Temperature',
      TEMPERATURE_LOW: '🥶 Low Temperature',
      WIND_HIGH: '💨 High Wind',
      STORM: '⛈️ Storm Warning',
      SNOW: '❄️ Snow Alert',
      DAILY_BRIEFING: '🌤️ Daily Briefing',
      SEVERE_WEATHER: '🚨 Severe Weather',
    };
    return titles[alertType];
  }

  /**
   * Get alert message for condition
   */
  private static getAlertMessage(alertType: AlertType, condition: string): string {
    const messages: { [K in AlertType]: string } = {
      RAIN: 'Rain is expected. Consider bringing an umbrella!',
      TEMPERATURE_HIGH: 'Very high temperatures expected. Stay hydrated and avoid prolonged sun exposure.',
      TEMPERATURE_LOW: 'Very cold temperatures expected. Dress warmly and be careful of ice.',
      WIND_HIGH: 'Strong winds expected. Secure loose objects and be cautious while driving.',
      STORM: 'Thunderstorms expected. Stay indoors and avoid outdoor activities.',
      SNOW: 'Snow is expected. Drive carefully and allow extra travel time.',
      DAILY_BRIEFING: 'Your daily weather summary',
      SEVERE_WEATHER: 'Severe weather conditions expected. Take necessary precautions.',
    };
    return messages[alertType];
  }

  /**
   * Generate recommendations based on conditions
   */
  private static generateRecommendations(
    current: OpenMeteoCurrent,
    maxTemp: number,
    minTemp: number,
    hasRain: boolean
  ): string[] {
    const recommendations: string[] = [];

    if (hasRain) {
      recommendations.push('Bring an umbrella');
    }

    if (maxTemp >= 30) {
      recommendations.push('Wear light clothing and sunscreen');
    } else if (minTemp <= 5) {
      recommendations.push('Dress warmly, especially in the morning');
    }

    if (current.wind_speed_10m >= 25) {
      recommendations.push('Expect windy conditions');
    }

    if (Math.abs(maxTemp - minTemp) >= 15) {
      recommendations.push('Layer your clothing for temperature changes');
    }

    return recommendations;
  }

  /**
   * Remove duplicate alerts and expired ones
   */
  private static deduplicateAlerts(newAlerts: Alert[], existingAlerts: Alert[]): Alert[] {
    const now = Date.now();
    
    // Remove expired alerts
    const activeExisting = existingAlerts.filter(alert => 
      alert.isActive && (!alert.expiresAt || alert.expiresAt > now)
    );

    // Filter out duplicates (same type and location within 1 hour)
    const filtered = newAlerts.filter(newAlert => {
      return !activeExisting.some(existing => 
        existing.type === newAlert.type &&
        existing.location.latitude === newAlert.location.latitude &&
        existing.location.longitude === newAlert.location.longitude &&
        (now - existing.timestamp) < 60 * 60 * 1000 // 1 hour
      );
    });

    return filtered;
  }
}