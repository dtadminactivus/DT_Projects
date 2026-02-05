import {
  CalculationResult,
  InputData,
  MachineCalculationSection,
  MachineType,
} from "@/app/types";

type FormulaFunction = (
  machineData: InputData,
  calculatedValues: CalculationResult
) => number;

interface FormulaConfig {
  formula: FormulaFunction | Record<MachineType | "default", FormulaFunction>;
  dependencies?: string[];
  isMachineSpecific?: boolean;
}

export const machineConfigs: Record<MachineType, InputData> = {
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

const sharedFormulas = {
  effluentETP: (data: InputData, calculatedValues: CalculationResult) => {
    const {
      totalWaterConsumptionCIP,
      filterCleaning,
      ufCEB,
    } = calculatedValues.treatedWater;
    const { bottleWasher, vaccumPump, coolingTunnel, rinserBlowDown } = calculatedValues.chlorinatedWater
    const {coolingTowerMakeUpWater, boiler } = calculatedValues.unchlorinatedWater
    const { backwashRegeneration } = calculatedValues.domesticWater
    const { pfdFlushing, baseCooling } = data.treatedWater;
    const { softenerRegen, neckRinsing } = data.chlorinatedWater;
    const { conveyorLubrication, sealCooling, warmer, floorCleaning } =
      data.unchlorinatedWater;

    return (
      totalWaterConsumptionCIP +
      filterCleaning +
      pfdFlushing +
      ufCEB +
      baseCooling +
      bottleWasher +
      softenerRegen +
      vaccumPump +
      coolingTunnel +
      rinserBlowDown +
      neckRinsing +
      conveyorLubrication +
      coolingTowerMakeUpWater * 0.4 +
      boiler * 0.3 +
      sealCooling +
      warmer +
      floorCleaning +
      backwashRegeneration
    );
  },
};

export const calculationFormulas: Record<
  MachineCalculationSection,
  Record<string, FormulaConfig>
> = {
  // Line Details Formulas
  lineDetails: {
    beveragesPerHour: {
      formula: (data: InputData) => {
        const { lineSpeed, packSize } = data.lineDetails;
        return (lineSpeed * packSize * 60) / 1000;
      },
    },
    csProductionPerDay: {
      formula: (data: InputData) => {
        const { lineSpeed, me, operationHours, bottlesPerCase } =
          data.lineDetails;
        return (lineSpeed * 60 * me * operationHours) / (bottlesPerCase * 100);
      },
    },
    beveragesPerDay: {
      formula: (data: InputData) => {
        const { lineSpeed, me, operationHours, packSize } = data.lineDetails;
        return (lineSpeed * me * operationHours * packSize * 60) / 100;
      },
    },
  },

  treatedWater: {
    beverages: {
      formula: (data: InputData, calculatedValues: CalculationResult) =>
        calculatedValues.lineDetails.beveragesPerDay / 1000,
      dependencies: ["lineDetails.beveragesPerDay"],
    },
    syrupRequirement: {
      isMachineSpecific: true,
      formula: {
        "PET-WATER": () => 0,
        "PET-CSD": (data: InputData, calculatedValues: CalculationResult) =>
          calculatedValues.treatedWater.beverages / 5.4,
        TETRA: (data: InputData, calculatedValues: CalculationResult) =>
          calculatedValues.treatedWater.beverages / 5.73,
        default: () => 0,
      },
      dependencies: ["treatedWater.beverages"],
    },
    concUnit: {
      isMachineSpecific: true,
      formula: {
        "PET-WATER": () => 0,
        "PET-CSD": (data: InputData, calculatedValues: CalculationResult) =>
          calculatedValues.treatedWater.syrupRequirement / 0.371,
        TETRA: (data: InputData, calculatedValues: CalculationResult) =>
          calculatedValues.lineDetails.beveragesPerDay / 2400,
        default: () => 0,
      },
      dependencies: [
        "treatedWater.syrupRequirement",
        "lineDetails.beveragesPerDay",
      ],
    },
    syrupTankCIP: {
      isMachineSpecific: true,
      formula: {
        "PET-WATER": () => 0,
        "PET-CSD": (data: InputData, calculatedValues: CalculationResult) =>
          calculatedValues.treatedWater.syrupRequirement / 30,
        TETRA: (data: InputData, calculatedValues: CalculationResult) =>
          calculatedValues.treatedWater.beverages / 50 + 2,
        default: () => 0,
      },
      dependencies: ["treatedWater.syrupRequirement", "treatedWater.beverages"],
    },
    readyTankCIP: {
      isMachineSpecific: true,
      formula: {
        "PET-WATER": () => 0,
        "PET-CSD": (data: InputData, calculatedValues: CalculationResult) =>
          ((25 * 12) / 60) * calculatedValues.treatedWater.syrupTankCIP,
        TETRA: (data: InputData, calculatedValues: CalculationResult) =>
          ((25 * 15) / 60) * calculatedValues.treatedWater.syrupTankCIP,
        default: () => 0,
      },
      dependencies: ["treatedWater.syrupTankCIP"],
    },
    fillerLineCIP: {
      isMachineSpecific: true,
      formula: {
        TETRA: (data: InputData) =>
          ((25 * 15) / 60) * data.treatedWater.lineCIP,
        "PET-WATER": (data: InputData) =>
          ((55 * 15) / 60) * data.treatedWater.lineCIP,
        "PET-CSD": (data: InputData) =>
          ((55 * 12) / 60) * data.treatedWater.lineCIP,
        default: (data: InputData) =>
          ((55 * 12) / 60) * data.treatedWater.lineCIP,
      },
    },
    sugarDissolvingSystem: {
      isMachineSpecific: true,
      formula: {
        "PET-WATER": () => 0,
        "PET-CSD": (data: InputData, calculatedValues: CalculationResult) =>
          ((30 * 12) / 60) * data.treatedWater.sugarCIP,
        TETRA: (data: InputData, calculatedValues: CalculationResult) =>
          ((30 * 12) / 60) * data.treatedWater.sugarCIP,
        default: () => 0,
      },
    },
    totalWaterConsumptionCIP: {
      formula:  (
        data: InputData,
        calculatedValues: CalculationResult
      ) => {
        const { readyTankCIP, fillerLineCIP, sugarDissolvingSystem } =
          calculatedValues.treatedWater;
        return readyTankCIP + fillerLineCIP + sugarDissolvingSystem;
      },
      dependencies: [
        "treatedWater.readyTankCIP",
        "treatedWater.fillerLineCIP",
        "treatedWater.sugarDissolvingSystem",
      ],
    },
    filterCleaning: {
      formula: (data: InputData, calculatedValues: CalculationResult) => {
        const { beveragesPerHour } = calculatedValues.lineDetails;
        return (beveragesPerHour * 1.2 * 4 * 12) / 60;
      },
      dependencies: ["lineDetails.beveragesPerHour"],
    },
    ufCEB: {
      isMachineSpecific: true,
      formula: {
        "PET-WATER": () => 0,
        "PET-CSD": (data: InputData, calculatedValues: CalculationResult) =>
          ((calculatedValues.treatedWater.beverages * 1.1) / 0.98) * (1 - 0.98),
        TETRA: (data: InputData, calculatedValues: CalculationResult) =>
          ((calculatedValues.treatedWater.beverages * 1.1) / 0.98) * (1 - 0.98),
        default: () => 0,
      },
      dependencies: ["treatedWater.beverages"],
    },
    roReject: {
      isMachineSpecific: true,
      formula: {
        "PET-WATER": (data: InputData, calculatedValues: CalculationResult) =>
          (calculatedValues.treatedWater.beverages / 0.65) * 0.35,
        "PET-CSD": () => 0,
        TETRA: () => 0,
        default: () => 0,
      },
      dependencies: ["treatedWater.beverages"],
    },
  },

  chlorinatedWater: {
    bottleWasher: {
      formula: () => 0,
    },
    vaccumPump: {
      formula: () => 0,
    },
    coolingTunnel: {
      formula: () => 0,
    },
    rinserBlowDown: {
      formula: () => 0,
    },
  },

  unchlorinatedWater: {
    coolingTowerMakeUpWater: {
      isMachineSpecific: true,
      formula: {
        "PET-CSD": () => 19 + 5 + 30,
        "PET-WATER": () => 1 * 19,
        TETRA: () => 1 * 10,
        default: () => 0,
      },
    },
    boiler: {
      isMachineSpecific: true,
      formula: {
        "PET-CSD": (data: InputData) => {
          const { operationHours, me } = data.lineDetails;
          return (
            ((((600 + 1000) * operationHours * me) / 100 + 2500 * 4) / 1000) *
            0.3
          );
        },
        "PET-WATER": () => (900 / 1000) * 2 * 0.3,
        TETRA: (data: InputData) => {
          const { operationHours, me } = data.lineDetails;
          return (((1500 * me * operationHours) / 100 + 2000 * 4) / 1000) * 0.3;
        },
        default:  (data: InputData) => {
          const { operationHours, me } = data.lineDetails;
          return (
            ((((600 + 1000) * operationHours * me) / 100 + 2500 * 4) / 1000) *
            0.3
          );
        },
      },
    },
  },

  domesticWater: {
    backwashRegeneration: {
      formula: () => 0,
    },
  },

  summary: {
    treatedWaterRequired: {
      formula: (data: InputData, calculatedValues: CalculationResult) => {
        const { totalWaterConsumptionCIP, filterCleaning, ufCEB, beverages } =
          calculatedValues.treatedWater;
        const { pfdFlushing, canteenPantry, baseCooling } = data.treatedWater;
        return (
          totalWaterConsumptionCIP +
          filterCleaning +
          pfdFlushing +
          ufCEB +
          canteenPantry +
          baseCooling +
          beverages
        );
      },
      dependencies: [
        "treatedWater.totalWaterConsumptionCIP",
        "treatedWater.filterCleaning",
        "treatedWater.ufCEB",
        "treatedWater.beverages",
      ],
    },
    chlorinedWaterRequired: {
      formula: (data: InputData, calculatedValues: CalculationResult) => {
        const { bottleWasher, vaccumPump, coolingTunnel, rinserBlowDown } =
          calculatedValues.chlorinatedWater;
        const { softenerRegen, neckRinsing } = data.chlorinatedWater;
        return (
          bottleWasher +
          softenerRegen +
          vaccumPump +
          coolingTunnel +
          rinserBlowDown +
          neckRinsing
        );
      },
      dependencies: [
        "chlorinatedWater.bottleWasher",
        "chlorinatedWater.rinserBlowDown",
        "chlorinatedWater.vaccumPump",
        "chlorinatedWater.coolingTunnel",
      ],
    },
    unchlorinedWaterRequired: {
      formula: (data: InputData, calculatedValues: CalculationResult) => {
        const { coolingTowerMakeUpWater, boiler } =
          calculatedValues.unchlorinatedWater;
        const { conveyorLubrication, sealCooling, ahu, warmer, floorCleaning } =
          data.unchlorinatedWater;
        return (
          coolingTowerMakeUpWater +
          conveyorLubrication +
          boiler +
          sealCooling +
          ahu +
          warmer +
          floorCleaning
        );
      },
      dependencies: [
        "unchlorinatedWater.coolingTowerMakeUpWater",
        "unchlorinatedWater.boiler",
      ],
    },
    domesticWaterRequired: {
      formula: (data: InputData, calculatedValues: CalculationResult) => {
        const { backwashRegeneration } = calculatedValues.domesticWater;
        const { toilet } = data.domesticWater;
        return backwashRegeneration + toilet;
      },
      dependencies: ["domesticWater.backwashRegeneration"],
    },
    rawWaterRequired: {
      formula: (data: InputData, calculatedValues: CalculationResult) => {
        const {
          treatedWaterRequired,
          chlorinedWaterRequired,
          unchlorinedWaterRequired,
          domesticWaterRequired,
        } = calculatedValues.summary;
        return (
          treatedWaterRequired +
          chlorinedWaterRequired +
          unchlorinedWaterRequired +
          domesticWaterRequired
        );
      },
      dependencies: [
        "summary.treatedWaterRequired",
        "summary.chlorinedWaterRequired",
        "summary.unchlorinedWaterRequired",
        "summary.domesticWaterRequired",
      ],
    },
    wur: {
      formula: (data: InputData, calculatedValues: CalculationResult) => {
        const { rawWaterRequired } = calculatedValues.summary;
        const { beverages } = calculatedValues.treatedWater;
        return rawWaterRequired / beverages;
      },
      dependencies: ["summary.rawWaterRequired", "treatedWater.beverages"],
    },
    effluentETP: {
      isMachineSpecific: true,
      formula: {
        "PET-CSD": sharedFormulas.effluentETP,
        "PET-WATER":(data: InputData, calculatedValues: CalculationResult) => {
          const {
            filterCleaning,
            ufCEB,
          } = calculatedValues.treatedWater;
          const { bottleWasher, vaccumPump, coolingTunnel, rinserBlowDown } = calculatedValues.chlorinatedWater
          const {coolingTowerMakeUpWater, boiler } = calculatedValues.unchlorinatedWater
          const { backwashRegeneration } = calculatedValues.domesticWater
          const { pfdFlushing, baseCooling } = data.treatedWater;
          const { softenerRegen, neckRinsing } = data.chlorinatedWater;
          const { conveyorLubrication, sealCooling, warmer, floorCleaning } =
            data.unchlorinatedWater;
      
          return (
            filterCleaning +
            pfdFlushing +
            ufCEB +
            baseCooling +
            bottleWasher +
            softenerRegen +
            vaccumPump +
            coolingTunnel +
            rinserBlowDown +
            neckRinsing +
            conveyorLubrication +
            coolingTowerMakeUpWater * 0.4 +
            boiler * 0.3 +
            sealCooling +
            warmer +
            floorCleaning +
            backwashRegeneration

          );
        },
        TETRA: sharedFormulas.effluentETP,
        default: sharedFormulas.effluentETP,
      },
      dependencies: [
        "treatedWater.filterCleaning",
        "treatedWater.ufCEB",
        "chlorinatedWater.bottleWasher",
        "chlorinatedWater.vaccumPump",
        "chlorinatedWater.coolingTunnel",
        "chlorinatedWater.rinserBlowDown",
        "unchlorinatedWater.coolingTowerMakeUpWater",
        "unchlorinatedWater.boiler",
        "domesticWater.backwashRegeneration",
      ],
    },
    postTertiaryTreatment: {
      formula: (data: InputData, calculatedValues: CalculationResult) => {
        const { coolingTowerMakeUpWater, boiler } =
          calculatedValues.unchlorinatedWater;
        const { floorCleaning } = data.unchlorinatedWater;
        return coolingTowerMakeUpWater * 0.6 + boiler + floorCleaning;
      },
      dependencies: [
        "unchlorinatedWater.coolingTowerMakeUpWater",
        "unchlorinatedWater.boiler",
      ],
    },
    domesticEffluent: {
      isMachineSpecific: true,
      formula: {
        "PET-CSD": (data: InputData) => {
          const { toilet } = data.domesticWater;
          const { canteenPantry } = data.treatedWater;
          return toilet + canteenPantry;
        },
        "PET-WATER": (data: InputData) => {
          const { toilet } = data.domesticWater;
          const { canteenPantry } = data.treatedWater;
          return toilet + canteenPantry;
        },
        TETRA: () => 0,
        default:  () => 0,
      },
    },
    wastewaterDischarge: {
      formula: (data: InputData, calculatedValues: CalculationResult) => {
        const { effluentETP, postTertiaryTreatment, domesticEffluent } =
          calculatedValues.summary;
        return effluentETP - postTertiaryTreatment + domesticEffluent;
      },
      dependencies: [
        "summary.effluentETP",
        "summary.postTertiaryTreatment",
        "summary.domesticEffluent",
      ],
    },
  },
};
