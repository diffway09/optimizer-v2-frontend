/**
 * Data models for AppConfig JSON structure
 * Based on tourpla-app-config-generic-api
 */

/**
 * Validity criteria for configuration values
 */
export interface Validity {
  office?: string;
  vendor?: string;
  [key: string]: any; // Allow additional validity properties
}

/**
 * Generic configuration value with optional validity
 */
export interface ConfigValue<T> {
  value: T;
  validity?: Validity;
}

/**
 * Main AppConfig structure matching content.json
 */
export interface AppConfig {
  costDroppingOrder?: ConfigValue<number>[];
  costExtendedTimeWindow?: ConfigValue<number>[];
  costOriginalTimeWindow?: ConfigValue<number>[];
  speedFactor?: ConfigValue<number>[];
  [key: string]: any; // Allow additional config properties
}


