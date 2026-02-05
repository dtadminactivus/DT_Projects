import {
  InputData,
  MachineType,
  CalculationResult,
  MachineConfigSection,
} from "@/app/types";
import { calculationFormulas } from "@/config/calculationConfig";

export class CalculationService {
  private static calculatedValues: CalculationResult = {} as CalculationResult;

  private static calculateValue(
    machineType: MachineType,
    section: MachineConfigSection,
    field: string,
    data: InputData
  ): number {
    console.log(`Calculating ${section}.${field} for ${machineType}`);

    const formulaConfig = calculationFormulas[section][field];

    if (!formulaConfig) {
      console.error(`No formula config found for ${section}.${field}`);
      return 0;
    }

    // Check if dependencies need to be calculated first
    if (formulaConfig?.dependencies) {
      for (const dep of formulaConfig.dependencies) {
        const [depSection, depField] = dep.split(".") as [
          MachineConfigSection,
          string
        ];
        if (!(this.calculatedValues[depSection] as any)?.[depField]) {
          this.calculateValue(machineType, depSection, depField, data);
        }
      }
    }

    // Get the appropriate formula based on machine type if machine-specific
    let formula: (
      data: InputData,
      calculatedValues: CalculationResult
    ) => number;

    if (formulaConfig?.isMachineSpecific) {
      const machineFormulas = formulaConfig.formula as Record<
        string,
        (data: InputData, calculatedValues: CalculationResult) => number
      >;

      formula = machineFormulas[machineType] || machineFormulas.default;
    } else {
      formula = formulaConfig.formula as (
        data: InputData,
        calculatedValues: CalculationResult
      ) => number;
    }

    // Calculate the value
    let result: number;
    try {
      result = formula(data, this.calculatedValues);
    } catch (error) {
      console.error(`Error calculating ${section}.${field}:`, error);
      return 0;
    }

    // Store the calculated value
    if (!this.calculatedValues[section]) {
      this.calculatedValues[section] = {} as any;
    }
    (this.calculatedValues[section] as any)[field] = result;

    return result;
  }

  static calculate(
    data: Record<MachineType, InputData>,
    machineType: MachineType[]
  ): {
    results: Record<MachineType, CalculationResult | null>;
    total: CalculationResult;
  } {
    const results: Record<MachineType, CalculationResult | null> = {
      "PET-CSD": null,
      "PET-WATER": null,
      TETRA: null,
    };

    const total: CalculationResult = {
      lineDetails: {
        csProductionPerDay: 0,
        beveragesPerHour: 0,
        beveragesPerDay: 0,
      },
      treatedWater: {
        beverages: 0,
        concUnit: 0,
        syrupRequirement: 0,
        syrupTankCIP: 0,
        readyTankCIP: 0,
        fillerLineCIP: 0,
        sugarDissolvingSystem: 0,
        totalWaterConsumptionCIP: 0,
        filterCleaning: 0,
        ufCEB: 0,
        roReject: 0,
      },
      chlorinatedWater: {
        bottleWasher: 0,
        vaccumPump: 0,
        coolingTunnel: 0,
        rinserBlowDown: 0,
      },
      unchlorinatedWater: {
        coolingTowerMakeUpWater: 0,
        boiler: 0,
      },
      domesticWater: {
        backwashRegeneration: 0,
      },
      summary: {
        treatedWaterRequired: 0,
        chlorinedWaterRequired: 0,
        unchlorinedWaterRequired: 0,
        domesticWaterRequired: 0,
        rawWaterRequired: 0,
        wur: 0,
        effluentETP: 0,
        postTertiaryTreatment: 0,
        wastewaterDischarge: 0,
        domesticEffluent: 0,
      },
      wtp: 0,
      etp: 0,
    };

    machineType.forEach((machineType) => {
      // Initialize calculatedValues for this machine type
      this.calculatedValues = {
        lineDetails: {
          csProductionPerDay: 0,
          beveragesPerHour: 0,
          beveragesPerDay: 0,
        },
        treatedWater: {
          beverages: 0,
          concUnit: 0,
          syrupRequirement: 0,
          syrupTankCIP: 0,
          readyTankCIP: 0,
          fillerLineCIP: 0,
          sugarDissolvingSystem: 0,
          totalWaterConsumptionCIP: 0,
          filterCleaning: 0,
          ufCEB: 0,
          roReject: 0,
        },
        chlorinatedWater: {
          bottleWasher: 0,
          vaccumPump: 0,
          coolingTunnel: 0,
          rinserBlowDown: 0,
        },
        unchlorinatedWater: {
          coolingTowerMakeUpWater: 0,
          boiler: 0,
        },
        domesticWater: {
          backwashRegeneration: 0,
        },
        summary: {
          treatedWaterRequired: 0,
          chlorinedWaterRequired: 0,
          unchlorinedWaterRequired: 0,
          domesticWaterRequired: 0,
          rawWaterRequired: 0,
          wur: 0,
          effluentETP: 0,
          postTertiaryTreatment: 0,
          wastewaterDischarge: 0,
          domesticEffluent: 0,
        },
        wtp: 0,
        etp: 0,
      };

      // Calculate all sections and fields for this machine type
      (Object.keys(calculationFormulas) as MachineConfigSection[]).forEach(
        (section) => {
          Object.keys(calculationFormulas[section]).forEach((field) => {
            this.calculateValue(machineType, section, field, data[machineType]);
          });
        }
      );

      // Store the results for this machine type
      results[machineType] = { ...this.calculatedValues };

      Object.keys(total).forEach((section) => {
        if (typeof total[section] === "object") {
          Object.keys(total[section]).forEach((field) => {
            total[section][field] += this.calculatedValues[section][field];
          });
        }
      });
    });

    total.wtp = total.summary.treatedWaterRequired / 20;
    total.etp = total.summary.effluentETP;
    total.summary.wur = total.summary.rawWaterRequired / total.treatedWater.beverages;

    return { results, total };
  }
}
