"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Save,
  Calculator,
  Printer,
  Info,
  FileText,
  Download,
  FileDown,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  fieldLabels,
  resultLabels,
  dropdownOptions,
  DropdownOptionKeys,
} from "@/lib/constants";
import {
  calculationHelpers,
  exportToExcel,
  getUnitOfMeasurement,
} from "@/lib/utils";
import { machineConfigs } from "@/lib/constants";
import Image from "next/image";
import {
  CalculationResult,
  InputData,
  MachineConfigSection,
  MachineType,
} from "./types";
import { CalculationService } from "@/services/calculationService";

const Home = () => {
  // options for line details
  const options = [
    { label: "PET-CSD (1000 BPM)", value: "PET-CSD" },
    { label: "PET-WATER (800 BPM)", value: "PET-WATER" },
    { label: "TETRA (400 BPM)", value: "TETRA" },
  ];

  const [selectedOptions, setSelectedOptions] = useState<MachineType[]>([]);
  const [formData, setFormData] = useState<Record<MachineType, InputData>>({
    "PET-CSD": {} as InputData,
    "PET-WATER": {} as InputData,
    TETRA: {} as InputData,
  });
  const [calculatedData, setCalculatedData] = useState<
    Record<MachineType, CalculationResult | null>
  >({
    "PET-CSD": null,
    "PET-WATER": null,
    TETRA: null,
  });
  const [totalCalculatedData, setTotalCalculatedData] =
    useState<CalculationResult>();
  const [isWTPLayoutModalOpen, setIsWTPLayoutModalOpen] = useState(false);
  const [isETPLayoutModalOpen, setIsETPLayoutModalOpen] = useState(false);

  const calculateResults = () => {
    const results = CalculationService.calculate(formData, selectedOptions);
    setCalculatedData(results.results);
    setTotalCalculatedData(results.total);
  };

  /**
   * Handles the change of an option in the machine type select field.
   *
   * Updates the selectedOptions state and the formData state based on the new selection.
   *
   * If the option is being added, it initializes the option in formData with the machine configs.
   * If the option is being removed, it deletes the option from formData.
   *
   * @param {MachineType} option - The machine type option that was changed.
   * @returns {MachineType[]} - The new selectedOptions state.
   */
  const handleOptionChange = (option: MachineType) => {
    setSelectedOptions((prev) => {
      const newSelectedOptions = prev.includes(option)
        ? prev.filter((opt) => opt !== option)
        : [...prev, option];

      // Update formData based on the new selection
      setFormData((prevFormData) => {
        const newFormData = { ...prevFormData };

        // If the option is being added, initialize it with machine configs
        if (!prev.includes(option)) {
          newFormData[option] = {
            ...machineConfigs[option],
          };
        }

        // If the option is being removed, delete it from formData
        if (prev.includes(option)) {
          delete newFormData[option];
        }

        return newFormData;
      });

      return newSelectedOptions;
    });
  };

  /**
   * Updates the formData state based on changes to a dropdown selection.
   *
   * Modifies the specific field within the section of the specified option with the new value.
   *
   * @param {any} option - The identifier for the option being updated.
   * @param {any} section - The section within the option that contains the field to update.
   * @param {any} field - The field within the section to update.
   * @param {any} value - The new value to set for the specified field.
   */
  const handleDropdownChange = (
    option: MachineType,
    section: keyof InputData,
    field: any,
    value: number
  ) => {
    setFormData((prev) => {
      const updatedPrev = prev as any;
      return {
        ...updatedPrev,
        [option]: {
          ...updatedPrev[option],
          [section]: {
            ...updatedPrev[option][section],
            [field]: value,
          },
        },
      };
    });
  };

  const generatePrintTable = () => {
    let tableHtml = `
    <table style="border-collapse: collapse; width: 100%; border: 1px solid #444;">
        <thead>
          <tr>
          <th style="border: 1px solid #444;"></th>
            ${selectedOptions
              .map(
                (option) =>
                  `<th style="border: 1px solid #444;">${
                    options.find((opt) => opt.value === option)?.label
                  }</th>`
              )
              .join("")}
            <th style="border: 1px solid #444;">Total</th>
          </tr>
        </thead>
        <tbody>
    `;

    Object.entries(resultLabels).forEach(([section, fields]) => {
      tableHtml += `
        <tr class="section-header">
          <td colspan="${
            selectedOptions.length + 2
          }" style="border: 1px solid #444; font-weight: bold; background-color: #f0f0f0;">${section
        .replace(/([A-Z])/g, " $1")
        .trim()
        .split(" ")
        .map(
          (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join(" ")}</td>
        </tr>
      `;

      Object.entries(fields).forEach(([key, label]) => {
        tableHtml += `
          <tr>
            <td style="border: 1px solid #444;">${label}</td>
            ${selectedOptions
              .map(
                (option) => `
              <td style="border: 1px solid #444;">${
                key === "wur"
                  ? calculatedData[option]?.[section]?.[key].toFixed(2)
                  : calculationHelpers.formatNumber(
                      calculatedData[option]?.[section]?.[key]
                    )
              }</td>
            `
              )
              .join("")}
            <td style="border: 1px solid #444;">${
              key === "wur"
                ? totalCalculatedData?.[section]?.[key].toFixed(2)
                : calculationHelpers.formatNumber(
                    totalCalculatedData?.[section]?.[key]
                  )
            }</td>
          </tr>
        `;
      });
    });

    tableHtml += `
      </tbody>
    </table>
    <div style="margin-top: 20px;">
      <p><strong>WTP Capacity (20 Hr Operation):</strong> ${calculationHelpers.formatNumber(
        totalCalculatedData?.wtp
      )} m³/Hr</p>
      <p><strong>ETP Capacity (24 Hr Operation):</strong> ${calculationHelpers.formatNumber(
        totalCalculatedData?.etp
      )} KLPD</p>
    </div>
  `;

    return tableHtml;
  };

  const handlePrint = () => {
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
  
    if (doc) {
      doc.open();
      doc.write(`
        <html>
          <head>
            <title>Water Balance Sheet - Print View</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              .section-header { background-color: #e6e6e6; font-weight: bold; }
              .header-container {
                display: flex;
                align-items: center;
                margin-bottom: 20px;
              }
              .logo-container {
                margin-right: 15px;
              }
              .logo-img {
                width: 350px;
                height: auto;
                max-height: 300px;
              }
            </style>
          </head>
          <body>
            <div class="header-container">
              <div class="logo-container">
                <img src="/logo/company_original.png" alt="Company Logo" class="logo-img" id="print-logo" />
              </div>
            </div>
            ${generatePrintTable()}
          </body>
        </html>
      `);
      doc.close();
  
      const iframeWindow = iframe.contentWindow;
  
      const checkLogoLoaded = () => {
        const logoImg = iframeWindow?.document.getElementById("print-logo") as HTMLImageElement;
        if (!logoImg || logoImg.complete) {
          // Print once image is loaded or if there's no image found
          iframeWindow?.focus();
          iframeWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 500);
        } else {
          logoImg.onload = () => {
            iframeWindow?.focus();
            iframeWindow?.print();
            setTimeout(() => {
              document.body.removeChild(iframe);
            }, 500);
          };
        }
      };
  
      // Wait for the iframe content to fully render
      setTimeout(checkLogoLoaded, 300);
    }
  };

  const handlePdfDownload = async () => {
    if (typeof window === "undefined") return;

    try {
      const jsPDFModule = await import("jspdf");
      const html2canvasModule = await import("html2canvas");

      const jsPDF = jsPDFModule.default;
      const html2canvas = html2canvasModule.default;

      // No need to load SVG content in advance when using img tag

      // Create the off-screen container
      const container = document.createElement("div");
      container.innerHTML = `
      <html>
        <head>
          <title>Water Balance Sheet - PDF</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            table { border-collapse: collapse; width: 100%; border: 1px solid #444; }
            th, td { border: 1px solid #444; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .section-header { background-color: #f0f0f0; font-weight: bold; }
            h1 { color: #127285; margin-bottom: 20px; }
            .header-container { 
              display: flex; 
              align-items: center; 
              margin-bottom: 20px;
            }
            .logo-container {
              margin-right: 15px;
            }
            .logo-img {
              width: 350px;
              height: auto;
              max-height: 300px;
            }
          </style>
        </head>
        <body>
          <div class="header-container">
            <div class="logo-container">
              <img src="/logo/company_original.png" alt="Company Logo" class="logo-img" />
            </div>
          </div>
          ${generatePrintTable()}
        </body>
      </html>
    `;
      container.style.position = "absolute";
      container.style.width = "800px";
      container.style.left = "-9999px";
      container.style.top = "0";
      container.style.backgroundColor = "white";
      container.style.padding = "20px";
      document.body.appendChild(container);

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgHeight = canvas.height;
      const imgWidth = canvas.width;
      const imgDataURL = canvas.toDataURL("image/jpeg", 1.0);

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const availableWidth = pdfWidth - 2 * margin;
      const ratio = availableWidth / imgWidth;
      const pageHeightPx = (pdfHeight - 2 * margin) / ratio;

      const pageCount = Math.ceil(imgHeight / pageHeightPx);

      for (let i = 0; i < pageCount; i++) {
        if (i > 0) pdf.addPage();

        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = imgWidth;
        pageCanvas.height = Math.min(
          pageHeightPx,
          imgHeight - i * pageHeightPx
        );

        const ctx = pageCanvas.getContext("2d");
        ctx.drawImage(
          canvas,
          0,
          i * pageHeightPx,
          imgWidth,
          pageCanvas.height,
          0,
          0,
          imgWidth,
          pageCanvas.height
        );

        const pageImgData = pageCanvas.toDataURL("image/jpeg", 1.0);

        pdf.addImage(
          pageImgData,
          "JPEG",
          margin,
          margin,
          availableWidth,
          pageCanvas.height * ratio
        );
      }

      pdf.save("WaterBalanceSheet.pdf");
      document.body.removeChild(container);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#127285]/5 to-white p-2 sm:p-4 space-y-4 sm:space-y-6 select-none">
      <Card className="shadow-sm border-0">
        {/* Header */}
        <CardHeader className="bg-[#127285] text-white">
          <div className="flex items-center justify-between w-full">
            <div className="relative h-16 sm:h-20 w-40 sm:w-48">
              <Image
                src="/logo/coco-cola.svg"
                alt="Left Logo"
                fill
                className="object-contain"
                sizes="(max-width: 768px) 160px, 200px"
                priority
              />
            </div>
            <CardTitle className="flex justify-center gap-2 text-base sm:text-lg md:text-xl font-bold font-sans">
              Water Balance Sheet
            </CardTitle>
            <div className="relative h-16 sm:h-20 w-40 sm:w-48">
              <Image
                src="/logo/activus.png"
                alt="Right Logo"
                fill
                className="object-contain"
                sizes="(max-width: 768px) 160px, 200px"
                priority
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-2 sm:p-6 bg-gradient-to-tr from-[#127285]/5 to-white">
          {/* Machine options selection */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-4 mb-3 mt-2 sm:mt-4">
            {options.map((opt) => (
              <label
                key={opt.value}
                className="flex items-center space-x-2 hover:bg-[#127285]/5 p-2 rounded-lg transition-colors cursor-pointer group"
              >
                <Checkbox
                  checked={selectedOptions.includes(opt.value as MachineType)}
                  onCheckedChange={() =>
                    handleOptionChange(opt.value as MachineType)
                  }
                  className="border-[#127285] data-[state=checked]:bg-[#127285] data-[state=checked]:border-[#127285]"
                />
                <span className="text-sm sm:text-base text-gray-700 group-hover:text-[#127285]">
                  {opt.label}
                </span>
              </label>
            ))}
          </div>

          {/* Dropdowns and Headers */}
          {selectedOptions.length > 0 && (
            <div className="border rounded mt-6">
              {/* table header */}
              <div className="grid grid-cols-[200px_1fr] border-b bg-[#f3f2f1]">
                {/* UOM full form Popover */}
                <div className="p-2 font-semibold text-sm border-r flex items-center">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger className="flex items-center text-sm font-semibold text-[#127285]">
                        UOM <Info className="ml-1 h-4 w-4" />
                      </TooltipTrigger>
                      <TooltipContent className="ml-8">
                        <p>Units of Measurement:</p>
                        <ul className="list-disc pl-5 mt-2 space-y-1">
                          <li>BPM - Bottles Per Minute</li>
                          <li>Hr - Hour</li>
                          <li>Lts - Liters</li>
                          <li>LPD - Liters Per Day</li>
                          <li>KLPD - Kiloliter Per Day</li>
                          <li>KLPH - Kiloliter Per Hour</li>
                          <li>Nos - Numbers</li>
                          <li>CS - Cases</li>
                          <li>m³ - Cubic Meter</li>
                        </ul>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                {/* Machine type headings */}
                <div className="grid grid-cols-3 gap-4 p-2">
                  {selectedOptions.map((option) => (
                    <div
                      key={option}
                      className="font-semibold text-sm text-left first:pl-4  text-[#127285]"
                    >
                      {options.find((opt) => opt.value === option)?.label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Dropdowns Section */}
              <div className="divide-y">
                {["lineDetails","treatedWater", "chlorinatedWater", "domesticWater"].map(
                  (section) => (
                    <div key={section} className="p-4">
                      <div className="font-semibold mb-3 text-[#127285]">
                        {section
                          .replace(/([A-Z])/g, " $1")
                          .trim()
                          .split(" ")
                          .map(
                            (word) =>
                              word.charAt(0).toUpperCase() +
                              word.slice(1).toLowerCase()
                          )
                          .join(" ")}
                      </div>
                      {Object.entries(
                        fieldLabels[section as keyof typeof fieldLabels]
                      ).map(([field, label]) => (
                        <div
                          key={field}
                          className="grid grid-cols-[200px_1fr] gap-4 mb-2"
                        >
                          <div className="text-sm text-gray-600">{label}</div>
                          <div className="grid grid-cols-3 gap-4">
                            {selectedOptions.map((option: MachineType) => (
                              <div
                                key={`${option}-${field}`}
                                className="flex items-center gap-2"
                              >
                                <Select
                                  value={formData[option][section][field]}
                                  onValueChange={(value) =>
                                    handleDropdownChange(
                                      option,
                                      section as MachineConfigSection,
                                      field as DropdownOptionKeys,
                                      Number(value)
                                    )
                                  }
                                >
                                  <SelectTrigger className="h-8 text-sm bg-white border-gray-300 hover:bg-gray-50 w-28">
                                    <SelectValue placeholder="Select..." />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {dropdownOptions[field]?.map((opt) => (
                                      <SelectItem
                                        key={opt.value}
                                        value={opt.value}
                                      >
                                        {opt.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <span className="text-sm text-gray-500">
                                  {getUnitOfMeasurement(field)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* Results table & calculate button */}
          <div className="space-y-2 sm:space-y-4">
            {/* Calculate button */}
            {selectedOptions.length > 0 && (
              <>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    onClick={() => calculateResults()}
                    className="mt-2 sm:mt-4 bg-[#127285] hover:bg-[#0e5a6a] text-white transition-colors shadow-md hover:shadow-lg flex items-center"
                  >
                    <Calculator className="mr-2 h-4 w-4" /> Calculate
                  </Button>
                </div>
              </>
            )}

            {/* Results section */}
            {(calculatedData["PET-CSD"] ||
              calculatedData["PET-WATER"] ||
              calculatedData["TETRA"]) && (
              <div className="mt-8 space-y-8">
                <Card className="shadow-lg rounded-xl">
                  <CardHeader className="bg-gradient-to-r from-[#127285]/10 to-[#1a8ca3]/10 text-center border-b rounded-lg">
                    <CardTitle className="text-lg text-[#127285] font-bold">
                      Calculated Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4 bg-gradient-to-tl from-[#127285]/5 to-white">
                    <div className="overflow-x-auto">
                      <div className="inline-block min-w-full">
                        <table className="min-w-full">
                          <thead>
                            <tr>
                              <th className="w-48 px-2 text-left text-sm font-semibold text-[#127285]"></th>
                              {selectedOptions.map((option) => (
                                <th
                                  key={option}
                                  className="px-2 text-center text-sm font-semibold text-[#127285] w-32"
                                >
                                  {
                                    options.find((opt) => opt.value === option)
                                      ?.label
                                  }
                                </th>
                              ))}
                              <th className="px-2 text-center text-sm font-semibold text-[#127285] w-32">
                                Total
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(resultLabels).map(
                              ([section, fields]) => (
                                <React.Fragment key={section}>
                                  <tr>
                                    <td
                                      colSpan={selectedOptions.length + 2}
                                      className="px-2 py-3 text-base font-semibold border-b-2 first:border-t border-[#127285]/20 text-[#127285]"
                                    >
                                      {section
                                        .replace(/([A-Z])/g, " $1")
                                        .trim()
                                        .trim()
                                        .split(" ")
                                        .map(
                                          (word) =>
                                            word.charAt(0).toUpperCase() +
                                            word.slice(1).toLowerCase()
                                        )
                                        .join(" ")}
                                    </td>
                                  </tr>
                                  {Object.entries(fields).map(
                                    ([key, label]) => (
                                      <tr
                                        key={key}
                                        className="hover:bg-[#127285]/5 transition-colors"
                                      >
                                        <td className="px-2 py-2 text-sm font-medium text-gray-600 border-b border-r border-[#127285]/50">
                                          {label}
                                        </td>
                                        {selectedOptions.map((option) => (
                                          <td
                                            key={`${option}-${key}`}
                                            className="px-2 py-2 text-right font-mono text-sm border-b border-r border-[#127285]/50"
                                          >
                                            {key == "wur"
                                              ? calculatedData[option]?.[
                                                  section
                                                ]?.[key].toFixed(2)
                                              : calculationHelpers.formatNumber(
                                                  calculatedData[option]?.[
                                                    section
                                                  ]?.[key]
                                                )}
                                          </td>
                                        ))}
                                        <td className="px-2 py-2 text-right font-mono text-sm font-semibold bg-[#127285]/5 border-b border-[#127285]/50">
                                          {key == "wur"
                                            ? totalCalculatedData?.[section]?.[
                                                key
                                              ].toFixed(2)
                                            : calculationHelpers.formatNumber(
                                                totalCalculatedData?.[
                                                  section
                                                ]?.[key]
                                              )}
                                        </td>
                                      </tr>
                                    )
                                  )}
                                </React.Fragment>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        onClick={() =>
                          exportToExcel(
                            formData,
                            calculatedData,
                            totalCalculatedData
                          )
                        }
                        className="mt-2 sm:mt-4 bg-[#1a8ca3] hover:bg-[#127285] text-white transition-colors shadow-md hover:shadow-lg flex items-center"
                      >
                        <Save className="mr-2 h-4 w-4" /> Export to Excel
                      </Button>
                      <Button
                        onClick={() => handlePrint()}
                        className="mt-2 sm:mt-4 bg-[#1a8ca3] hover:bg-[#127285] text-white transition-colors shadow-md hover:shadow-lg flex items-center"
                      >
                        <Printer className="mr-2 h-4 w-4" /> Print
                      </Button>
                      <Button
                        onClick={handlePdfDownload}
                        className="mt-2 sm:mt-4 bg-[#1a8ca3] hover:bg-[#127285] text-white transition-colors shadow-md hover:shadow-lg flex items-center"
                      >
                        <FileDown className="mr-2 h-4 w-4" /> Download PDF
                      </Button>
                    </div>

                    {/* New fields for WTP Capacity and ETP Capacity */}
                    <div className="mt-6 space-y-4">
                      {/* WTP Capacity */}
                      <div className="flex items-center justify-between p-4 bg-[#127285]/10 rounded-lg">
                        <div className="flex items-center">
                          <span className="text-sm font-semibold text-[#127285]">
                            WTP Capacity (20 Hr Operation):
                          </span>
                          <span className="text-sm font-mono pl-2">
                            {calculationHelpers.formatNumber(
                              totalCalculatedData?.wtp
                            )}{" "}
                            m³/Hr
                          </span>
                        </div>
                        <Dialog
                          open={isWTPLayoutModalOpen}
                          onOpenChange={setIsWTPLayoutModalOpen}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              className="bg-[#1a8ca3] hover:bg-[#127285] text-white transition-colors shadow-md hover:shadow-lg hover:text-white flex items-center"
                            >
                              <FileText className="mr-2 h-4 w-4" />
                              Generate Layout
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[80vw] sm:max-h-[80vh] overflow-hidden">
                            <DialogHeader>
                              <DialogTitle>WTP Layout</DialogTitle>
                            </DialogHeader>
                            <div className="mt-4 h-full">
                              <iframe
                                src="/docs/wtp-layout.pdf"
                                className="w-full h-[calc(80vh-100px)]"
                                title="WTP Layout PDF"
                              />
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                      {/* ETP Capacity */}
                      <div className="flex items-center justify-between p-4 bg-[#127285]/10 rounded-lg">
                        <div className="flex items-center">
                          <span className="text-sm font-semibold text-[#127285]">
                            ETP Capacity (24 Hr Operation):
                          </span>
                          <span className="text-sm font-mono pl-2">
                            {calculationHelpers.formatNumber(
                              totalCalculatedData?.etp
                            )}{" "}
                            KLPD
                          </span>
                        </div>
                        <Dialog
                          open={isETPLayoutModalOpen}
                          onOpenChange={setIsETPLayoutModalOpen}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              className="bg-[#1a8ca3] hover:bg-[#127285] text-white transition-colors shadow-md hover:shadow-lg hover:text-white flex items-center"
                            >
                              <FileText className="mr-2 h-4 w-4" />
                              Generate Layout
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[80vw] sm:max-h-[80vh] overflow-hidden">
                            <DialogHeader>
                              <DialogTitle>ETP Layout</DialogTitle>
                            </DialogHeader>
                            <div className="mt-4 h-full">
                              <iframe
                                src="/docs/wtp-layout.pdf"
                                className="w-full h-[calc(80vh-100px)]"
                                title="WTP Layout PDF"
                              />
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Home;
