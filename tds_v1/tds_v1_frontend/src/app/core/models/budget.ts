export interface WareHousePlanCost {
  fullGoods: WareHousePlanCostDetails
  pickingLoadAssembly: WareHousePlanCostDetails
  openRawMaterials:WareHousePlanCostDetails
  closedConditionedRmStorage:WareHousePlanCostDetails
  rgbOrOtherExternalStorage:WareHousePlanCostDetails
  specialtyStorageOilChemicalsEtc:WareHousePlanCostDetails
  mezzanines:WareHousePlanCostDetails
}

export interface WareHousePlanCostDetails {
  name: string,
  areaM2: number,
  ratePerM2: number,
  totalCost: number,
  storageCapacityTonnesPerM2: number
}