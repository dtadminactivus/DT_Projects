import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { saveAs } from "file-saver";
import * as XLSX from "sheetjs-style";
import { MachineConfigSection, MachineType } from "@/app/types";
import { machineConfigs } from "@/config/calculationConfig";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const exportToExcel = (
  formData: any,
  calculatedData: any,
  calculatedTotalData: any
) => {
  // Create headers and structure matching the image format
  const excelData = [
    ["Water Balance Sheet"],
    ["Sr No", "Description", "UOM", "Phase 1"],
    ["", "", "", "P11", "P12", "P13", "Phase 1 Total"],
    ["", "Year of Operation", "", "2021", "2021", "2021", "2021"],
    [
      "",
      "Line details",
      "",
      "PET-CSD (1000 BPM)",
      "PET-WATER (800 BPM)",
      "TETRA (400 BPM)",
      "",
    ],
    [
      "1",
      "Line Speed",
      "BPM",
      formData["PET-CSD"]?.lineDetails?.lineSpeed || "",
      formData["PET-WATER"]?.lineDetails?.lineSpeed || "",
      formData["TETRA"]?.lineDetails?.lineSpeed || "",
      "",
    ],
    [
      "2",
      "ME",
      "%",
      formData["PET-CSD"]?.lineDetails?.me || "",
      formData["PET-WATER"]?.lineDetails?.me || "",
      formData["TETRA"]?.lineDetails?.me || "",
      "",
    ],
    [
      "3",
      "Operation hour",
      "Hr",
      formData["PET-CSD"]?.lineDetails?.operationHours || "",
      formData["PET-WATER"]?.lineDetails?.operationHours || "",
      formData["TETRA"]?.lineDetails?.operationHours || "",
      "",
    ],
    [
      "4",
      "Pack size",
      "Lts",
      formData["PET-CSD"]?.lineDetails?.packSize || "",
      formData["PET-WATER"]?.lineDetails?.packSize || "",
      formData["TETRA"]?.lineDetails?.packSize || "",
      "",
    ],
    [
      "5",
      "Bottles Per Case",
      "Nos",
      formData["PET-CSD"]?.lineDetails?.bottlesPerCase || "",
      formData["PET-WATER"]?.lineDetails?.bottlesPerCase || "",
      formData["TETRA"]?.lineDetails?.bottlesPerCase || "",
      "",
    ],
    [
      "6",
      "No of c/s production per day",
      "CS",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.lineDetails?.csProductionPerDay || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.lineDetails?.csProductionPerDay || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.lineDetails?.csProductionPerDay || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.lineDetails?.csProductionPerDay
      ),
    ],
    [
      "7",
      "Liters Of Beverages per hour",
      "KLPH",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.lineDetails?.beveragesPerHour || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.lineDetails?.beveragesPerHour || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.lineDetails?.beveragesPerHour || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.lineDetails?.beveragesPerHour
      ),
    ],
    [
      "8",
      "Liters Of Beverages per Day",
      "Lts per Day",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.lineDetails?.beveragesPerDay || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.lineDetails?.beveragesPerDay || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.lineDetails?.beveragesPerDay || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.lineDetails?.beveragesPerDay
      ),
    ],
    ["", "Treated water", "", "", "", "", ""],
    [
      "9",
      "Beverages",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.treatedWater?.beverages || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.treatedWater?.beverages || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.treatedWater?.beverages || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.treatedWater?.beverages
      ),
    ],
    [
      "10",
      "No Of Conc Unit ",
      "Nos.",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.treatedWater?.concUnit || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.treatedWater?.concUnit || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.treatedWater?.concUnit || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.treatedWater?.concUnit
      ),
    ],
    [
      "11",
      "Simple Syrup requirement",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.treatedWater?.syrupRequirement || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.treatedWater?.syrupRequirement || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.treatedWater?.syrupRequirement || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.treatedWater?.syrupRequirement
      ),
    ],
    [
      "12",
      "No of Line CIP",
      "Nos",
      formData["PET-CSD"]?.treatedWater?.lineCIP || "",
      formData["PET-WATER"]?.treatedWater?.lineCIP || "",
      formData["TETRA"]?.treatedWater?.lineCIP || "",
      calculatedTotalData?.treatedWater?.lineCIP,
    ],
    [
      "13",
      "No of Ready Syrup Tank CIP",
      "Nos",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.treatedWater?.syrupTankCIP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.treatedWater?.syrupTankCIP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.treatedWater?.syrupTankCIP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.treatedWater?.syrupTankCIP
      ),
    ],
    [
      "14",
      "No of Sugar Dissolving System CIP",
      "Nos",
      formData["PET-CSD"]?.treatedWater?.sugarCIP || "",
      formData["PET-WATER"]?.treatedWater?.sugarCIP || "",
      formData["TETRA"]?.treatedWater?.sugarCIP || "",
      calculatedTotalData?.treatedWater?.sugarCIP,
    ],
    [
      "15",
      "Water Consumption /CIPs of Ready sy.tank",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.treatedWater?.readyTankCIP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.treatedWater?.readyTankCIP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.treatedWater?.readyTankCIP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.treatedWater?.readyTankCIP
      ),
    ],
    [
      "16",
      "Water Consumption/CIPs of Filler Line",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.treatedWater?.fillerLineCIP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.treatedWater?.fillerLineCIP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.treatedWater?.fillerLineCIP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.treatedWater?.fillerLineCIP
      ),
    ],
    [
      "17",
      "Water Consumption/CIPs of Sugar Dissolving System",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.treatedWater?.sugarDissolvingSystem || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.treatedWater?.sugarDissolvingSystem || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.treatedWater?.sugarDissolvingSystem || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.treatedWater?.sugarDissolvingSystem
      ),
    ],
    [
      "18",
      "Total Water Consumption for all type cip per day",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.treatedWater?.totalWaterConsumptionCIP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.treatedWater?.totalWaterConsumptionCIP ||
          ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.treatedWater?.totalWaterConsumptionCIP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.treatedWater?.totalWaterConsumptionCIP
      ),
    ],
    [
      "19",
      "Filter cleaning- Including back wash of LLACF & BWR PSF",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.treatedWater?.filterCleaning || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.treatedWater?.filterCleaning || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.treatedWater?.filterCleaning || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.treatedWater?.filterCleaning
      ),
    ],
    [
      "20",
      "PFD Flushing/ lubrication",
      "KLPD",
      formData["PET-CSD"]?.treatedWater?.pfdFlushing || "",
      formData["PET-WATER"]?.treatedWater?.pfdFlushing || "",
      formData["TETRA"]?.treatedWater?.pfdFlushing || "",
      calculatedTotalData?.treatedWater?.pfdFlushing,
    ],
    [
      "21",
      "UF CEB",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.treatedWater?.ufCEB || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.treatedWater?.ufCEB || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.treatedWater?.ufCEB || ""
      ),
      calculationHelpers.formatNumber(calculatedTotalData?.treatedWater?.ufCEB),
    ],
    [
      "22",
      "Canteen/Pantry",
      "KLPD",
      formData["PET-CSD"]?.treatedWater?.canteenPantry || "",
      formData["PET-WATER"]?.treatedWater?.canteenPantry || "",
      formData["TETRA"]?.treatedWater?.canteenPantry || "",
      calculatedTotalData?.treatedWater?.canteenPantry,
    ],
    [
      "23",
      "Base Cooling/COP",
      "KLPD",
      formData["PET-CSD"]?.treatedWater?.baseCooling || "",
      formData["PET-WATER"]?.treatedWater?.baseCooling || "",
      formData["TETRA"]?.treatedWater?.baseCooling || "",
      calculatedTotalData?.treatedWater?.baseCooling,
    ],
    [
      "24",
      "RO Reject",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.treatedWater?.roReject || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.treatedWater?.roReject || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.treatedWater?.roReject || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.treatedWater?.roReject
      ),
    ],
    ["", "Chlorinated water", "", "", "", "", ""],
    [
      "25",
      "Bottle washer",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.chlorinatedWater?.bottleWasher || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.chlorinatedWater?.bottleWasher || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.chlorinatedWater?.bottleWasher || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.chlorinatedWater?.bottleWasher
      ),
    ],
    [
      "26",
      "Softener  & De-Alkalizer regen ",
      "KLPD",
      formData["PET-CSD"]?.chlorinatedWater?.softenerRegen || "",
      formData["PET-WATER"]?.chlorinatedWater?.softenerRegen || "",
      formData["TETRA"]?.chlorinatedWater?.softenerRegen || "",
      calculatedTotalData?.chlorinatedWater?.softenerRegen,
    ],
    [
      "27",
      "Vacuum pump",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.chlorinatedWater?.vaccumPump || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.chlorinatedWater?.vaccumPump || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.chlorinatedWater?.vaccumPump || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.chlorinatedWater?.vaccumPump
      ),
    ],
    [
      "28",
      "Cooling tunnel",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.chlorinatedWater?.coolingTunnel || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.chlorinatedWater?.coolingTunnel || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.chlorinatedWater?.coolingTunnel || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.chlorinatedWater?.coolingTunnel
      ),
    ],
    [
      "29",
      "Bottle washer, hydro, Rinser Blow down",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.chlorinatedWater?.rinserBlowDown || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.chlorinatedWater?.rinserBlowDown || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.chlorinatedWater?.rinserBlowDown || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.chlorinatedWater?.rinserBlowDown
      ),
    ],
    [
      "30",
      "Neck rinsing, blown bottle rinsing",
      "KLPD",
      formData["PET-CSD"]?.chlorinatedWater?.neckRinsing || "",
      formData["PET-WATER"]?.chlorinatedWater?.neckRinsing || "",
      formData["TETRA"]?.chlorinatedWater?.neckRinsing || "",
      calculatedTotalData?.chlorinatedWater?.neckRinsing,
    ],
    ["", "Unchlorinated water", "", "", "", "", ""],
    [
      "31",
      "Cooling tower make up water (evaporation and blow down)",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.unchlorinatedWater
          ?.coolingTowerMakeUpWater || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.unchlorinatedWater
          ?.coolingTowerMakeUpWater || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.unchlorinatedWater?.coolingTowerMakeUpWater ||
          ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.unchlorinatedWater?.coolingTowerMakeUpWater
      ),
    ],
    [
      "32",
      "Conveyor lubrication",
      "KLPD",
      formData["PET-CSD"]?.unchlorinatedWater?.conveyorLubrication || "",
      formData["PET-WATER"]?.unchlorinatedWater?.conveyorLubrication || "",
      formData["TETRA"]?.unchlorinatedWater?.conveyorLubrication || "",
      calculatedTotalData?.unchlorinatedWater?.conveyorLubrication,
    ],
    [
      "33",
      "Boiler (including 70% Condensate recovery)",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.unchlorinatedWater?.boiler || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.unchlorinatedWater?.boiler || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.unchlorinatedWater?.boiler || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.unchlorinatedWater?.boiler
      ),
    ],
    [
      "34",
      "Seal Cooling",
      "KLPD",
      formData["PET-CSD"]?.unchlorinatedWater?.sealCooling || "",
      formData["PET-WATER"]?.unchlorinatedWater?.sealCooling || "",
      formData["TETRA"]?.unchlorinatedWater?.sealCooling || "",
      calculatedTotalData?.unchlorinatedWater?.sealCooling,
    ],
    [
      "35",
      "AHU",
      "KLPD",
      formData["PET-CSD"]?.unchlorinatedWater?.ahu || "",
      formData["PET-WATER"]?.unchlorinatedWater?.ahu || "",
      formData["TETRA"]?.unchlorinatedWater?.ahu || "",
      calculatedTotalData?.unchlorinatedWater?.ahu,
    ],
    [
      "36",
      "Warmer",
      "KLPD",
      formData["PET-CSD"]?.unchlorinatedWater?.warmer || "",
      formData["PET-WATER"]?.unchlorinatedWater?.warmer || "",
      formData["TETRA"]?.unchlorinatedWater?.warmer || "",
      calculatedTotalData?.unchlorinatedWater?.warmer,
    ],
    [
      "37",
      "Floor Cleaning",
      "KLPD",
      formData["PET-CSD"]?.unchlorinatedWater?.floorCleaning || "",
      formData["PET-WATER"]?.unchlorinatedWater?.floorCleaning || "",
      formData["TETRA"]?.unchlorinatedWater?.floorCleaning || "",
      calculatedTotalData?.unchlorinatedWater?.floorCleaning,
    ],
    ["", "Domestic water", "", "", "", "", ""],
    [
      "38",
      "Filter Backwash including regeneration",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.domesticWater?.backwashRegeneration || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.domesticWater?.backwashRegeneration || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.domesticWater?.backwashRegeneration || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.domesticWater?.backwashRegeneration
      ),
    ],
    [
      "39",
      "Toilet",
      "KLPD",
      formData["PET-CSD"]?.domesticWater?.toilet || "",
      formData["PET-WATER"]?.domesticWater?.toilet || "",
      formData["TETRA"]?.domesticWater?.toilet || "",
      calculatedTotalData?.domesticWater?.toilet,
    ],
    ["", "Summary", "", "", "", "", ""],
    [
      "40",
      "Total Treated water required  WTP",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.summary?.treatedWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.summary?.treatedWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.summary?.treatedWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.summary?.treatedWaterRequired
      ),
    ],
    [
      "41",
      "Total Chlorinated water Required",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.summary?.chlorinedWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.summary?.chlorinedWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.summary?.chlorinedWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.summary?.chlorinedWaterRequired
      ),
    ],
    [
      "42",
      "Total Un-chlorinated Soft water Required",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.summary?.unchlorinedWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.summary?.unchlorinedWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.summary?.unchlorinedWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.summary?.unchlorinedWaterRequired
      ),
    ],
    [
      "43",
      "Domestic water required",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.summary?.domesticWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.summary?.domesticWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.summary?.domesticWaterRequired || ""
      ),

      calculationHelpers.formatNumber(
        calculatedTotalData?.summary?.domesticWaterRequired
      ),
    ],
    [
      "44",
      "Total Raw Water Requirements",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.summary?.rawWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.summary?.rawWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.summary?.rawWaterRequired || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.summary?.rawWaterRequired
      ),
    ],
    [
      "45",
      "WUR",
      "KLPD",
      Number(calculatedData["PET-CSD"]?.summary?.wur).toFixed(2),
      Number(calculatedData["PET-WATER"]?.summary?.wur).toFixed(2),
      Number(calculatedData["TETRA"]?.summary?.wur).toFixed(2),
      Number(calculatedTotalData?.summary?.wur).toFixed(2),
    ],
    [
      "46",
      "Effluent to ETP",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.summary?.effluentETP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.summary?.effluentETP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.summary?.effluentETP || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.summary?.effluentETP
      ),
    ],
    [
      "47",
      "Water reuse post tertiary treatment ",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.summary?.postTertiaryTreatment || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.summary?.postTertiaryTreatment || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.summary?.postTertiaryTreatment || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.summary?.postTertiaryTreatment
      ),
    ],
    [
      "48",
      "Wastewater discharge for gardening (including treated water from STP)",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.summary?.wastewaterDischarge || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.summary?.wastewaterDischarge || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.summary?.wastewaterDischarge || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.summary?.wastewaterDischarge
      ),
    ],
    [
      "49",
      "Domestic effluent (Water goes to STP)",
      "KLPD",
      calculationHelpers.formatNumber(
        calculatedData["PET-CSD"]?.summary?.domesticEffluent || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["PET-WATER"]?.summary?.domesticEffluent || ""
      ),
      calculationHelpers.formatNumber(
        calculatedData["TETRA"]?.summary?.domesticEffluent || ""
      ),
      calculationHelpers.formatNumber(
        calculatedTotalData?.summary?.domesticEffluent
      ),
    ],
    ["", "", "", "", "", "", ""],
    ["", "", "", "", "", "", ""],
    [
      "",
      "WTP Capacity(20 hrs Operations)",
      "m3/hr",
      calculationHelpers.formatNumber(calculatedTotalData?.wtp),
      "",
      "",
      "",
    ],
    [
      "",
      "ETP Capacity(24hrs operation)",
      "KLPD",
      calculationHelpers.formatNumber(calculatedTotalData?.etp),
      "",
      "",
      "",
    ],
  ];

  // Create workbook and worksheet
  const ws = XLSX.utils.aoa_to_sheet(excelData);

  // Set column widths
  const colWidths = [
    { wch: 5 }, // Sr No
    { wch: 40 }, // Description
    { wch: 10 }, // UOM
    { wch: 15 }, // PF1
    { wch: 15 }, // PF2
    { wch: 15 }, // PF3
    { wch: 15 }, // Phase 1 Total
  ];
  ws["!cols"] = colWidths;

  // Merge cells for the title
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }, // Water Balance Sheet title
    { s: { r: 1, c: 3 }, e: { r: 1, c: 6 } }, // Phase 1 title
  ];

  // Define the section header style
  const sectionHeaderStyle = {
    font: { bold: true },
    alignment: { horizontal: "center", vertical: "center" },
  };

  const yellowStyle = {
    fill: {
      fgColor: { rgb: "FFFF00" },
      type: "pattern",
      patternType: "solid",
    },
  };

  function applyStyleToRange(
    ws: any,
    startCell: any,
    endCell: any,
    style: any
  ) {
    const startCol = startCell.match(/[A-Z]+/)[0];
    const startRow = parseInt(startCell.match(/\d+/)[0]);
    const endCol = endCell.match(/[A-Z]+/)[0];
    const endRow = parseInt(endCell.match(/\d+/)[0]);

    const startColIndex = XLSX.utils.decode_col(startCol);
    const endColIndex = XLSX.utils.decode_col(endCol);

    for (let row = startRow - 1; row < endRow; row++) {
      for (let col = startColIndex; col <= endColIndex; col++) {
        const cellRef = XLSX.utils.encode_cell({ r: row, c: col });
        if (!ws[cellRef]) {
          ws[cellRef] = { v: "", t: "s" }; // Create empty cell if it doesn't exist
        }
        ws[cellRef].s = style;
      }
    }
  }

  applyStyleToRange(ws, "B54", "G59", yellowStyle);
  applyStyleToRange(ws, "B62", "D63", yellowStyle);

  // Apply styles to the merged title
  ws["A1"].s = {
    font: { bold: true, sz: 22 },
    alignment: { horizontal: "center", vertical: "center" },
  };

  ws["D2"].s = {
    font: { sz: 14 },
    alignment: { horizontal: "center", vertical: "center" },
  };

  const sectionHeaders = [
    "Line details",
    "Treated water",
    "Chlorinated water",
    "Unchlorinated water",
    "Domestic water",
    "Summary",
  ];

  excelData.forEach((row, index) => {
    const cellValue = row[1]?.toString();
    if (cellValue && sectionHeaders.includes(cellValue)) {
      // Apply style to entire row
      for (let col = 0; col < 7; col++) {
        const cellRef = XLSX.utils.encode_cell({ r: index, c: col });
        ws[cellRef].s = sectionHeaderStyle;
      }
    }
  });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Water Balance");

  // Generate Excel file
  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const data = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(data, "WaterBalanceSheet.xlsx");
};

export const getUnitOfMeasurement = (field: string) => {
  switch (field) {
    case "canteenPantry":
    case "baseCooling":
    case "softenerRegen":
    case "neckRinsing":
    case "toilet":
      return "KLPD";
    case "me":
      return "%";
    case "operationHours":
      return "Hr";
    case "packSize":
      return "Lts";
    default:
      return "";
  }
};

export const calculationHelpers = {
  toNumber: (value: any): number => {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  },

  formatNumber: (value: any) => {
    if (value === null || value === undefined) return "-";
    if (typeof value === "string") {
      const parsedValue = parseFloat(value);
      if (isNaN(parsedValue)) return 0;
      value = parsedValue;
    }

    const roundedValue = Math.round(value);
    if (roundedValue === 0) return "-";

    return roundedValue.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  },

  getMachineSection: (
    machineType: MachineType,
    section: MachineConfigSection
  ) => {
    return machineConfigs[machineType][section];
  },
};
