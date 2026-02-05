export type MachineType = "PET-CSD" | "PET-WATER" | "TETRA";

export type MachineConfigSection = "lineDetails" | "treatedWater" | "chlorinatedWater" | "unchlorinatedWater" | "domesticWater";

export type MachineCalculationSection = MachineConfigSection | "summary";

export interface LineDetails {
  lineSpeed: number;
  me: number;
  operationHours: number;
  packSize: number;
  bottlesPerCase: number;
}

export interface TreatedWater {
  lineCIP: number;
  sugarCIP: number;
  pfdFlushing: number;
  canteenPantry: number;
  baseCooling: number;
}

export interface ChlorinatedWater {
  softenerRegen: number;
  neckRinsing: number;
}

export interface UnchlorinatedWater {
  conveyorLubrication: number;
  sealCooling: number;
  ahu: number;
  warmer: number;
  floorCleaning: number;
}

export interface DomesticWater {
  toilet: number;
}

export interface InputData {
  lineDetails: LineDetails;
  treatedWater: TreatedWater;
  chlorinatedWater: ChlorinatedWater;
  unchlorinatedWater: UnchlorinatedWater;
  domesticWater: DomesticWater;
}

export type CalculationResult = {
  lineDetails: {
    csProductionPerDay: number;
    beveragesPerHour: number;
    beveragesPerDay: number;
  };
  treatedWater: {
    beverages: number;
    concUnit: number;
    syrupRequirement: number;
    syrupTankCIP: number;
    readyTankCIP: number;
    fillerLineCIP: number;
    sugarDissolvingSystem: number;
    totalWaterConsumptionCIP: number;
    filterCleaning: number;
    ufCEB: number;
    roReject: number;
  };
  chlorinatedWater: {
    bottleWasher: number;
    vaccumPump: number;
    coolingTunnel: number;
    rinserBlowDown: number;
  };
  unchlorinatedWater: {
    coolingTowerMakeUpWater: number;
    boiler: number;
  };
  domesticWater: {
    backwashRegeneration: number;
  };
  summary: {
    treatedWaterRequired: number;
    chlorinedWaterRequired: number;
    unchlorinedWaterRequired: number;
    domesticWaterRequired: number;
    rawWaterRequired: number;
    wur: number;
    effluentETP: number;
    postTertiaryTreatment: number;
    wastewaterDischarge: number;
    domesticEffluent: number;
  };
  wtp: number;
  etp: number;
};

interface DropdownOption {
  value: number;
  label: string;
}

// Define which fields can have dropdown options
type DropdownFields = 'me' | 'operationHours' | 'packSize' | 'canteenPantry' | 'baseCooling' | 'softenerRegen' | 'neckRinsing' | 'toilet';

// Type for the entire dropdownOptions object
export type DropdownOptionsType = {
  [K in DropdownFields]: DropdownOption[];
};
