import { DropdownOptionsType } from "@/app/types";

// Field Labels
export const fieldLabels: {
  lineDetails: { [key: string]: string };
  treatedWater: { [key: string]: string };
  chlorinatedWater: { [key: string]: string };
  domesticWater: { [key: string]: string };
} = {
  lineDetails:{
    me: "Mechanical Efficiency",
    operationHours: "Operational Hour",
    packSize: "Pack Size",
  },
  treatedWater: {
    canteenPantry: "Canteen/Pantry",
    baseCooling: "Base Cooling/COP",
  },
  chlorinatedWater: {
    softenerRegen: "Softener  & De-Alkalizer regen",
    neckRinsing: "Neck rinsing, blown bottle rinsing",
  },
  domesticWater: {
    toilet: "Toilet",
  },
};

// result Labels
export const resultLabels = {
  lineDetails: {
    csProductionPerDay: "No of c/s production per day (CS)",
    beveragesPerHour: "Liters Of Beverages per hour (KLPH)",
    beveragesPerDay: "Liters Of Beverages per Day (LPD)",
  },
  treatedWater: {
    beverages: "Beverages (KLPD)",
    concUnit: "No. of Conc Unit (Nos.)",
    syrupRequirement: "Simple Syrup Requirement (KLPD)",
    syrupTankCIP: "No. of Ready Syrup Tank CIP (Nos.)",
    readyTankCIP: "Water Consumption/CIPs of Ready Syrup Tank (KLPD)",
    fillerLineCIP: "Water Consumption/CIPs of Filler Line (KLPD)",
    sugarDissolvingSystem:
      "Water Consumption/CIPs of Sugar Dissolving System (KLPD)",
    totalWaterConsumptionCIP: "Total Water Consumption for CIP per Day (KLPD)",
    filterCleaning:
      "Filter Cleaning - Including back wash of LLACF & BWR PSF (KLPD)",
    ufCEB: "UF CEB (KLPD)",
    roReject: "RO Reject (KLPD)",
  },
  chlorinatedWater: {
    bottleWasher: "Bottle Washer (KLPD)",
    vaccumPump: "Vacuum Pump (KLPD)",
    coolingTunnel: "Cooling Tunnel (KLPD)",
    rinserBlowDown: "Bottle Washer, Hydro, Rinser Blow Down (KLPD)",
  },
  unchlorinatedWater: {
    coolingTowerMakeUpWater: "Cooling Tower Make Up Water (KLPD)",
    boiler: "Boiler (including 70% Condensate Recovery) (KLPD)",
  },
  domesticWater: {
    backwashRegeneration: "Filter Backwash Including Regeneration (KLPD)",
  },
  summary: {
    treatedWaterRequired: "Total Treated Water Required WTP (KLPD)",
    chlorinedWaterRequired: "Total Chlorinated Water Required (KLPD)",
    unchlorinedWaterRequired: "Total Un-chlorinated Soft Water Required (KLPD)",
    domesticWaterRequired: "Domestic Water Required (KLPD)",
    rawWaterRequired: "Total Raw Water Requirements (KLPD)",
    wur: "WUR (KLPD)",
    effluentETP: "Effluent to ETP (KLPD)",
    postTertiaryTreatment: "Water Reuse Post Tertiary Treatment (KLPD)",
    wastewaterDischarge: "Wastewater Discharge for Gardening (KLPD)",
    domesticEffluent: "Domestic Effluent (Water goes to STP) (KLPD)",
  },
};

// Dropdown options
export const dropdownOptions: DropdownOptionsType = {
  me: Array.from({ length: 101 }, (_, i) => ({
    value: i,
    label: String(i),
  })),
  operationHours: Array.from({ length: 25 }, (_, i) => ({
    value: i,
    label: String(i),
  })),
  packSize: [
    { value: 0.15, label: "0.15" },
    { value: 0.20, label: "0.20" },
    { value: 0.25, label: "0.25" },
    { value: 0.3, label: "0.3" },
    { value: 0.4, label: "0.4" },
    { value: 0.5, label: "0.5" },
    { value: 0.6, label: "0.6" },
    { value: 0.75, label: "0.75" },
    { value: 1.0, label: "1.0" },
    { value: 1.25, label: "1.25" },
    { value: 1.5, label: "1.5" },
    { value: 1.75, label: "1.75" },
    { value: 2.0, label: "2.0" },
    { value: 2.25, label: "2.25" },
  ],
  canteenPantry: Array.from({ length: 10 }, (_, i) => ({
    value: i + 1,
    label: String(i + 1),
  })),
  baseCooling: Array.from({ length: 4 }, (_, i) => ({
    value: i,
    label: String(i),
  })),
  softenerRegen: Array.from({ length: 15 }, (_, i) => ({
    value: i + 1,
    label: String(i + 1),
  })),
  neckRinsing: Array.from({ length: 3 }, (_, i) => ({
    value: i,
    label: String(i),
  })),
  toilet: Array.from({ length: 16 }, (_, i) => ({
    value: i,
    label: String(i),
  })),
};

// machine configs
export const machineConfigs = {
  "PET-CSD": {
    lineDetails: {
      lineSpeed: 495,
      me: 95,
      operationHours: 24,
      packSize: 2.25,
      bottlesPerCase: 24,
    },
    treatedWater: {
      lineCIP: 2,
      sugarCIP: 1,
      pfdFlushing: 5,
      canteenPantry: 10,
      baseCooling: 3,
    },
    chlorinatedWater: {
      softenerRegen: 15,
      neckRinsing: 2,
    },
    unchlorinatedWater: {
      conveyorLubrication: 3,
      sealCooling: 5,
      ahu: 5,
      warmer: 5,
      floorCleaning: 2,
    },
    domesticWater: {
      toilet: 15,
    },
  },
  "PET-WATER": {
    lineDetails: {
      lineSpeed: 437,
      me: 95,
      operationHours: 24,
      packSize: 2.0,
      bottlesPerCase: 9,
    },
    treatedWater: {
      lineCIP: 1,
      sugarCIP: 0,
      pfdFlushing: 5,
      canteenPantry: 0,
      baseCooling: 3,
    },
    chlorinatedWater: {
      softenerRegen: 0,
      neckRinsing: 0,
    },
    unchlorinatedWater: {
      conveyorLubrication: 3,
      sealCooling: 2,
      ahu: 5,
      warmer: 0,
      floorCleaning: 2,
    },
    domesticWater: {
      toilet: 0,
    },
  },
  TETRA: {
    lineDetails: {
      lineSpeed: 400,
      me: 95,
      operationHours: 24,
      packSize: 0.25,
      bottlesPerCase: 24,
    },
    treatedWater: {
      lineCIP: 2,
      sugarCIP: 0,
      pfdFlushing: 1,
      canteenPantry: 0,
      baseCooling: 2,
    },
    chlorinatedWater: {
      softenerRegen: 10,
      neckRinsing: 2,
    },
    unchlorinatedWater: {
      conveyorLubrication: 2,
      sealCooling: 5,
      ahu: 5,
      warmer: 0,
      floorCleaning: 2,
    },
    domesticWater: {
      toilet: 0,
    },
  },
};

export type DropdownOptionKeys = keyof typeof dropdownOptions;
