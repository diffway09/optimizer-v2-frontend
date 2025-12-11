import { Injectable } from '@angular/core';
import { ConfigValue } from '../models/app-config.model';

/**
 * Service for handling AppConfig operations
 * Provides utility methods for working with ConfigValue structures
 */
@Injectable({
  providedIn: 'root'
})
export class AppConfigService {

  constructor() { }

  /**
   * Get the default value from a ConfigValue array
   * Default is the entry without a validity object
   */
  getDefaultValue<T>(configValues: ConfigValue<T>[]): T | undefined {
    const defaultEntry = configValues.find(item => !item.validity);
    return defaultEntry?.value;
  }

  /**
   * Get all override entries (entries with validity)
   */
  getOverrides<T>(configValues: ConfigValue<T>[]): ConfigValue<T>[] {
    return configValues.filter(item => item.validity);
  }

  /**
   * Find a specific override by office and vendor
   */
  findOverride<T>(
    configValues: ConfigValue<T>[],
    office?: string,
    vendor?: string
  ): ConfigValue<T> | undefined {
    return configValues.find(item => {
      if (!item.validity) return false;
      const officeMatch = office ? item.validity.office === office : true;
      const vendorMatch = vendor ? item.validity.vendor === vendor : true;
      return officeMatch && vendorMatch;
    });
  }

  /**
   * Add or update a configuration value
   */
  setConfigValue<T>(
    configValues: ConfigValue<T>[],
    value: T,
    validity?: { office?: string; vendor?: string }
  ): ConfigValue<T>[] {
    const newValues = [...configValues];

    if (!validity) {
      // Update default value
      const defaultIndex = newValues.findIndex(item => !item.validity);
      if (defaultIndex >= 0) {
        newValues[defaultIndex].value = value;
      } else {
        newValues.push({ value });
      }
    } else {
      // Update or add override
      const overrideIndex = newValues.findIndex(item =>
        item.validity?.office === validity.office &&
        item.validity?.vendor === validity.vendor
      );

      if (overrideIndex >= 0) {
        newValues[overrideIndex].value = value;
      } else {
        newValues.push({ value, validity });
      }
    }

    return newValues;
  }

  /**
   * Remove a configuration override
   */
  removeOverride<T>(
    configValues: ConfigValue<T>[],
    office?: string,
    vendor?: string
  ): ConfigValue<T>[] {
    return configValues.filter(item => {
      if (!item.validity) return true; // Keep default
      const officeMatch = office ? item.validity.office === office : true;
      const vendorMatch = vendor ? item.validity.vendor === vendor : true;
      return !(officeMatch && vendorMatch);
    });
  }

  /**
   * Validate office format (6 digits)
   */
  validateOffice(office: string): boolean {
    return /^\d{6}$/.test(office);
  }

  /**
   * Validate speed factor value (0-1)
   */
  validateSpeedFactor(value: number): boolean {
    return !isNaN(value) && value >= 0 && value <= 1;
  }
}

