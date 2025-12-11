import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AppConfig, ConfigValue } from './models/app-config.model';
import { AppConfigService } from './services/app-config.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'AppConfig Editor';

  // Configuration data from content.json
  config: AppConfig = {};

  // Sidebar items from top-level keys in content.json
  sidebarItems: string[] = [];
  activeItem: string = '';

  // UI state for current selected item
  defaultValue: number | undefined = undefined;
  currentConfigArray: ConfigValue<any>[] = [];

  // Dialog state
  showDialog = false;
  editIndex: number | null = null;
  dialogTitle = 'Add Override';
  dialogError = '';

  // Form fields
  officeField = '';
  vendorField = '';
  speedField = '';

  constructor(
    private http: HttpClient,
    private configService: AppConfigService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadConfig();
  }

  loadConfig() {
    this.http.get<AppConfig>('assets/content.json').subscribe({
      next: (data) => {
        console.log('Loaded full configuration from content.json:', data);
        this.config = data;

        // Extract top-level keys for sidebar
        this.sidebarItems = Object.keys(data);
        console.log('Sidebar items:', this.sidebarItems);

        // Set the first item as active by default
        if (this.sidebarItems.length > 0 && !this.activeItem) {
          this.activeItem = this.sidebarItems[0];
          this.loadActiveItemData();
        }
      },
      error: (err) => {
        console.error('Error loading config:', err);
        console.log('Using default data');
      }
    });
  }

  /**
   * Load data for the currently active sidebar item
   */
  loadActiveItemData() {
    if (!this.activeItem || !this.config[this.activeItem]) {
      this.currentConfigArray = [];
      this.defaultValue = undefined;
      return;
    }

    const configArray = this.config[this.activeItem] as ConfigValue<any>[];
    this.currentConfigArray = configArray || [];

    // Get default value or set a reasonable fallback
    const defaultVal = this.configService.getDefaultValue(this.currentConfigArray);
    if (defaultVal !== undefined) {
      this.defaultValue = defaultVal;
    } else {
      // Set a default based on the type of data
      const firstItem = this.currentConfigArray[0];
      if (firstItem) {
        this.defaultValue = firstItem.value;
        // Add default entry if it doesn't exist
        this.currentConfigArray.unshift({ value: this.defaultValue });
      }
    }

    console.log('Loaded data for', this.activeItem, ':', this.currentConfigArray.length, 'entries');
    console.log('Default value:', this.defaultValue);

    // Force change detection to update the view
    this.cdr.detectChanges();
  }

  /**
   * Get overrides for the currently active item (entries with validity)
   */
  getCurrentOverrides(): ConfigValue<any>[] {
    if (!this.currentConfigArray) return [];
    return this.configService.getOverrides(this.currentConfigArray);
  }

  openDialog() {
    this.editIndex = null;
    this.dialogTitle = 'Add Override';
    this.officeField = '';
    this.vendorField = '';
    this.speedField = '';
    this.dialogError = '';
    this.showDialog = true;
  }

  editOverride(index: number) {
    this.editIndex = index;
    const overrides = this.getCurrentOverrides();
    const override = overrides[index];
    this.dialogTitle = 'Edit Override';
    this.officeField = override.validity?.office || '';
    this.vendorField = override.validity?.vendor || '';
    this.speedField = override.value.toString();
    this.dialogError = '';
    this.showDialog = true;
  }

  deleteOverride(index: number) {
    if (!this.currentConfigArray) return;

    const overrides = this.getCurrentOverrides();
    const overrideToDelete = overrides[index];

    // Find and remove from the actual config array
    const actualIndex = this.currentConfigArray.findIndex(item =>
      item.validity?.office === overrideToDelete.validity?.office &&
      item.validity?.vendor === overrideToDelete.validity?.vendor &&
      item.value === overrideToDelete.value
    );

    if (actualIndex >= 0) {
      this.currentConfigArray.splice(actualIndex, 1);
    }
  }

  closeDialog() {
    this.showDialog = false;
    this.dialogError = '';
  }

  saveDialog() {
    const office = this.officeField.trim();
    const vendor = this.vendorField.trim();
    const value = parseFloat(this.speedField);

    // Validate office (6 digits) - optional field
    if (office && !/^\d{6}$/.test(office)) {
      this.dialogError = 'Office must be 6 digits.';
      return;
    }

    // Validate value based on the type of config
    if (isNaN(value)) {
      this.dialogError = 'Value must be a number.';
      return;
    }

    // Additional validation for specific config types
    if (this.activeItem === 'speedFactor' && (value < 0 || value > 1)) {
      this.dialogError = 'Speed factor must be between 0 and 1.';
      return;
    }

    // Initialize current config array if needed
    if (!this.currentConfigArray) {
      this.currentConfigArray = [];
    }

    // Create validity object only with provided values
    const validity: { office?: string; vendor?: string } = {};
    if (office) validity.office = office;
    if (vendor) validity.vendor = vendor;

    const newConfigValue: ConfigValue<any> = {
      value,
      validity: Object.keys(validity).length > 0 ? validity : undefined
    };

    if (this.editIndex === null) {
      // Add new override
      this.currentConfigArray.push(newConfigValue);
    } else {
      // Edit existing override
      const overrides = this.getCurrentOverrides();
      const overrideToEdit = overrides[this.editIndex];

      // Find in actual array and update
      const actualIndex = this.currentConfigArray.findIndex(item =>
        item.validity?.office === overrideToEdit.validity?.office &&
        item.validity?.vendor === overrideToEdit.validity?.vendor &&
        item.value === overrideToEdit.value
      );

      if (actualIndex >= 0) {
        this.currentConfigArray[actualIndex] = newConfigValue;
      }
    }

    this.closeDialog();
  }

  exportConfig() {
    const dataStr = JSON.stringify(this.config, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'app-config-export.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }

  onDefaultValueChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.defaultValue = parseFloat(value);

    // Update or add the default value in current config array
    if (!this.currentConfigArray) {
      this.currentConfigArray = [];
    }

    const defaultIndex = this.currentConfigArray.findIndex(item => !item.validity);
    if (defaultIndex >= 0) {
      this.currentConfigArray[defaultIndex].value = this.defaultValue;
    } else {
      this.currentConfigArray.unshift({ value: this.defaultValue });
    }
  }

  selectSidebarItem(item: string) {
    this.activeItem = item;
    console.log('Selected sidebar item:', item);
    this.loadActiveItemData();
  }

  formatItemName(item: string): string {
    if (!item) return '';
    // Convert camelCase to Title Case with spaces
    return item
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }
}
