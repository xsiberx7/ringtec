// Source-versioned technical reference for the Rieter G 38 ring spinning machine.
// FE and SE are separate machine configurations. Optional compacting devices
// do not change the machine's base technology classification from "ring".
// Reference data only: never use these values as defaults, presets, or limits.

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

const REFERENCES = [
  {
    manufacturer: "Rieter",
    machineFamily: "RING",
    technology: "ring",
    model: "G 38",
    sourceRecords: [
      {
        id: "g38-product-page",
        sourceType: "manufacturer-official-product-page",
        title: "Ring Spinning Machine G 38 – High Speed and Flexibility",
        url: "https://www.rieter.com/products/systems/ring-spinning-machines/ring-spinning-machine-g-38",
        accessedAt: "2026-11-27",
        localizedUrl: "https://www.rieter.com/tr/ueruenler/sistemler/ring-iplikcilik-makinasi/ring-iplik-makinasi-g-38-1",
        specifications: [
          { key: "spindleSpeed", value: 28000, unit: "rpm", qualification: "up to; machine configuration and High-Speed Package applicability must be checked" },
          { key: "deliverySpeed", value: 40, unit: "m/min", qualification: "up to" },
          { key: "maximumSpindles", value: 1824, unit: "spindles", qualification: "product-page maximum; gauge-specific capacity is detailed in the technical brochure" },
          { key: "spindleGauge", value: "70 / 75", unit: "mm" }
        ],
        variants: [
          {
            id: "FE",
            name: "Fully electronic",
            specifications: [
              { key: "yarnCount", value: "4.5–160", unit: "Ne" },
              { key: "twistRange", value: "200–3000", unit: "T/m" },
              { key: "mechanicalDraft", value: "8–130", unit: "fold" },
              { key: "technologicalDraftRecommendation", value: "10–80", unit: "fold" },
              { key: "variospinDraft", value: "6–250", unit: "fold", qualification: "with VARIOspin option" }
            ]
          },
          {
            id: "SE",
            name: "Semi-electronic",
            specifications: [
              { key: "yarnCount", value: "6.5–160", unit: "Ne" },
              { key: "twistRange", value: "400–3000", unit: "T/m" },
              { key: "mechanicalDraft", value: "12–95", unit: "fold" },
              { key: "technologicalDraftRecommendation", value: "12–80", unit: "fold" }
            ]
          }
        ],
        equipmentNotes: [
          "FE uses electronic FLEXIdraft; SE uses a semi-electronic drafting system",
          "The product page states yarn count can be changed on the panel on FE; do not assume this capability for SE",
          "Optional plug-in compacting devices: COMPACTdrum, COMPACTapron, COMPACTeasy",
          "Optional systems are also described for slub, core and twin yarn production",
          "High-Speed Package: LENA 28 spindle, DUI 16 tube/spindle dimension and 34 mm ring",
          "The High-Speed Package is a configuration, not a universal default",
          "Rieter product-page claim: 25% faster doffing with a 90-second cycle; treat as a manufacturer claim for the described system, not a guaranteed cycle on every installed machine",
          "Rieter product-page claim: SERVOdisc cop transport is 12% faster for systems linked to the winding machine; applicability depends on the actual transport/link configuration",
          "Rieter describes short-balloon setting as standard on new machines and available as an upgrade for installed machines; do not assume it is fitted to an older machine",
          "Rieter reports trial outcomes of up to 10% fewer ends down, or alternatively a 3–6% spindle-speed increase at constant ends-down rate, and 8% longer traveler life; these are trial claims, not universal engineering recommendations or calculation factors",
          "Rieter states that the G38 with the High-Speed Package produces 12% more yarn; this claim applies to the described package configuration and is not a universal production factor",
          "Rieter states ISM Premium is standard on all its ring and compact-spinning machines; confirm the installed machine generation and actual equipment documentation"
        ]
      },
      {
        id: "g38-brochure-v5-tr",
        sourceType: "manufacturer-official-brochure",
        title: "Rieter G 38 Ring Spinning Machine",
        url: "https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-38-ring-spinning-machine-brochure-3236-v5-94319-tr.pdf",
        revision: "V5, Turkish",
        accessedAt: "2026-11-26",
        specifications: [
          { key: "maximumSpindlesAt70mmGauge", value: 1824, unit: "spindles" },
          { key: "maximumSpindlesAt75mmGauge", value: 1632, unit: "spindles" },
          { key: "minimumSpindles", value: 288, unit: "spindles", qualification: "144 on request" },
          { key: "spindlesPerSection", value: 48, unit: "spindles" },
          { key: "mainDriveMotor", value: "55; 75 / 90 / 110 IE4", unit: "kW", qualification: "depending on spindle count and motor option" },
          { key: "ringRailDrive", value: 1.75, unit: "kW" },
          { key: "draftingSystemDriveFEStandard", value: "5–15.1", unit: "kW" },
          { key: "draftingSystemDriveFEWithoutIMD", value: "4.4–8.8", unit: "kW" },
          { key: "draftingSystemDriveFEVARIOspin", value: "4.38–16.7", unit: "kW" },
          { key: "draftingSystemDriveSEStandard", value: "6.5–17.0", unit: "kW" },
          { key: "draftingSystemDriveSEWithoutIMD", value: "6.5–13.0", unit: "kW" },
          { key: "mainsVoltage", value: "380–440", unit: "V" },
          { key: "mainsFrequency", value: "50 / 60", unit: "Hz" },
          { key: "minimumCompressedAirSupplyPressure", value: 7, unit: "bar" },
          { key: "compressedAirConsumption", value: "1.5 / 1.75 / 2", unit: "Nm³/s", qualification: "As printed in Turkish V5; conflicts with official English V5 source unit Nm³/h. Preserve source transcription; do not use as an engineering input." },
          { key: "ringDiameterAt70mmGauge", value: "34; 36; 38; 40; 42; 45", unit: "mm" },
          { key: "ringDiameterAt75mmGauge", value: "42; 45; 48; 51; (54)", unit: "mm", qualification: "54 mm shown in parentheses in brochure" },
          { key: "tubeLengthAt70mmGauge", value: "180–230", unit: "mm" },
          { key: "tubeLengthAt75mmGauge", value: "220–250", unit: "mm" },
          { key: "tubeDui", value: "18; 20", unit: "DUI", qualification: "general options subject to spindle gauge/configuration" },
          { key: "highSpeedPackageTubeDui", value: 16, unit: "DUI", qualification: "with 34 mm ring and LENA 28 spindle" },
          { key: "machineLengthEquation", value: "L = (spindle count / 2 × spindle gauge) + IMD + C", unit: "mm", qualification: "C depends on suction and machine-end configuration; calculated separately by the G38 machine-length calculation" },
          { key: "intermediateDriveLength", value: 600, unit: "mm" },
          { key: "machineWidthAtSpindleCenter", value: 660, unit: "mm", qualification: "brochure p.31; reference dimension at spindle center" },
          { key: "machineWidthDofferInside", value: 1062, unit: "mm", qualification: "brochure p.31; doffer inside" },
          { key: "machineWidthDofferOutside", value: 1380, unit: "mm", qualification: "brochure p.31; doffer outside" },
          { key: "machineWidthWithROBOSpin", value: 1586, unit: "mm", qualification: "brochure p.31; width with optional ROBOSpin" }
        ],
        variants: [
          {
            id: "FE",
            specifications: [
              { key: "cottonAndAllMaterialYarnCount", value: "132–3.7 tex; Nm 7.5–270; Ne 4.5–160" },
              { key: "variospinYarnCount", value: "132–2.4 tex; Nm 7.5–423; Ne 4.5–250", qualification: "VARIOspin option" },
              { key: "mechanicalDraft", value: "8–130", unit: "fold" },
              { key: "technologicalDraft", value: "10–80", unit: "fold" },
              { key: "variospinDraft", value: "6–250", unit: "fold", qualification: "optional" },
              { key: "twistRange", value: "200–3000", unit: "T/m" }
            ]
          },
          {
            id: "SE",
            specifications: [
              { key: "cottonYarnCount", value: "90–3.7 tex; Nm 11–270; Ne 6.5–160" },
              { key: "manMadeFiberAndBlendYarnCount", value: "60–3.7 tex; Nm 17–270; Ne 10–160" },
              { key: "mechanicalDraft", value: "12–95", unit: "fold" },
              { key: "technologicalDraft", value: "12–80", unit: "fold" },
              { key: "twistRange", value: "400–3000", unit: "T/m" }
            ]
          }
        ],
        equipmentNotes: [
          "Brochure lists ring diameters, tube lengths and DUI options by machine configuration",
          "Exhaust-air power and flow depend on spindle count and suction configuration; do not infer a universal value",
          "Optional COMPACTdrum, COMPACTapron and COMPACTeasy are listed as add-on equipment",
          "The p.30 machine-length table limits single-sided suction to 1,440 spindles; the p.31 electrical power table also lists a 1,488–1,632 spindle single-sided suction power range. The machine-length calculation follows the explicit p.30 geometry constraint and does not infer a higher length limit from the power table."
        ]
      },
      {
        id: "g38-brochure-v5-en",
        sourceType: "manufacturer-official-brochure",
        title: "Rieter Ring Spinning Machine G 38",
        url: "https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-38-ring-spinning-machine-brochure-3236-v5-100402-en.pdf",
        revision: "V5, English",
        accessedAt: "2026-11-26",
        specifications: [
          { key: "compressedAirConsumptionUpTo1440Spindles", value: 1.5, unit: "Nm³/h" },
          { key: "compressedAirConsumptionUpTo1632Spindles", value: 1.75, unit: "Nm³/h" },
          { key: "compressedAirConsumptionUpTo1824Spindles", value: 2, unit: "Nm³/h" },
          { key: "minimumCompressedAirSupplyPressure", value: 7, unit: "bar" },
          { key: "singleSidedExhaustAirAt1632Spindles", value: 9400, unit: "m³/h" },
          { key: "doubleSidedExhaustAirAt1632Spindles", value: 9400, unit: "m³/h" },
          { key: "doubleSidedExhaustAirAt1824Spindles", value: 10500, unit: "m³/h" }
        ],
        equipmentNotes: [
          "The English V5 source explicitly prints compressed-air consumption in Nm³/h.",
          "The Turkish V5 source prints the same three consumption values with Nm³/s; both source records are retained without silently overwriting either transcription.",
          "The consumption values are reference-only and are not used as machine defaults, calculation limits, or engineering recommendations.",
          "The p.30 machine-length table states single-sided suction up to 1,440 spindles, while the p.31 electrical power table lists a 1,488–1,632 spindle single-sided suction power range. The geometry calculation follows the explicit p.30 machine-length constraint; the power table is not used to relax it."
        ]
      },
      {
        id: "g38-new-generation-brochure-v1-tr",
        sourceType: "manufacturer-official-brochure",
        title: "Yeni G 38 jenerasyonu ile üst düzey ring ve kompakt iplik üretimi",
        url: "https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-38-new-generation-v4-brochure-3694-v1-100153-tr.pdf",
        revision: "V1, Turkish",
        accessedAt: "2026-11-27",
        evidenceScope: "New-generation G 38 product brochure; source-specific performance and equipment descriptions, not universal operating targets.",
        specifications: [
          { key: "maximumSpindleSpeed", value: 28000, unit: "rpm", qualification: "mechanical maximum stated for the described high-speed configuration" },
          { key: "maximumDeliverySpeed", value: 40, unit: "m/min", qualification: "up to; depends on yarn characteristics and spinning parameters" },
          { key: "doffingCycle", value: 90, unit: "s", qualification: "brochure states 90 seconds on page 1 and less than 90 seconds in its summary; treat as a manufacturer claim for the described system" },
          { key: "servoDiscCopTransportRate", value: 45, unit: "cops/min", qualification: "up to; transfer to Autoconer X6 described in the brochure" },
          { key: "servoDiscTransportImprovement", value: 12, unit: "%", qualification: "faster than the previous solution, with winding-machine link applicability" },
          { key: "highSpeedPackageProductionIncrease", value: 12, unit: "%", qualification: "manufacturer comparison for the described High-Speed Package configuration; not a universal calculation factor" },
          { key: "highSpeedPackageCopContentIncrease", value: 10, unit: "%", qualification: "brochure comparison for DUI 16 and 34 mm ring configuration" },
          { key: "shortBalloonAlternativeProductionIncrease", value: 2, unit: "%", qualification: "up to, while keeping ends-down rate constant; alternative to reducing ends down" },
          { key: "shortBalloonExampleYarnCount", value: 60, unit: "Ne", qualification: "cotton example associated with a 21 ton/year production increase at +3000 rpm; example only" },
          { key: "highSpeedPackageComponents", value: "LENA 28 spindle; 34 mm ring; DUI 16 tube", qualification: "components are described as a matched package" }
        ],
        variants: [
          {
            id: "FE",
            name: "Fully electronic",
            specifications: [
              { key: "draftingSystem", value: "FLEXIdraft", qualification: "electronic drafting drive" },
              { key: "yarnCountChange", value: "electronic panel setting", qualification: "as described in the new-generation brochure" },
              { key: "variospin", value: "integrated option", qualification: "slub-yarn drive option" }
            ]
          },
          {
            id: "SE",
            name: "Semi-electronic",
            specifications: [
              { key: "draftingSystem", value: "semi-electronic drafting drive" },
              { key: "yarnCountChange", value: "manual drafting-system adjustment not required", qualification: "brochure description; confirm installed machine revision and configuration" }
            ]
          }
        ],
        equipmentNotes: [
          "The brochure describes the new generation as a modular G 38 platform with FE and SE drafting-system variants.",
          "Short-balloon setting balances balloon forces; the brochure describes either fewer ends down and longer traveler life, or up to 2% higher production at a constant ends-down rate. These are alternatives, not cumulative gains or universal guarantees.",
          "The +3000 rpm and +21 ton/year statement is a Ne 60 cotton example tied to the described package and production assumptions; do not use it as a general production multiplier.",
          "The High-Speed Package is the matched combination of LENA 28 spindle, 34 mm ring and DUI 16 tube. It is not a default for every G 38.",
          "The brochure reports up to 12% more production and 10% more cop content for its described High-Speed Package comparison; retain as manufacturer comparison claims only.",
          "SERVOdisc is described as up to 45 cops per minute to Autoconer X6 and 12% faster than the previous transport solution; applicability depends on the linked winding-machine configuration.",
          "The brochure describes the single-channel compacting arrangement as using the main suction unit without an additional suction installation or motors. Confirm the actual installed compacting equipment.",
          "Power monitoring is described as a standard configuration on the new G 38 generation; do not infer that it is installed on earlier generations.",
          "Double-sided suction can transport the same air volume with less energy than single-sided suction in the described system; no universal energy-saving percentage is encoded.",
          "The brochure is source-specific and does not override the machine's serial-number-specific operating instructions or installed equipment list."
        ]
      }
    ],
    optionalCapabilities: {
      compactingDevices: ["COMPACTdrum", "COMPACTapron", "COMPACTeasy"],
      note: "Optional compacting devices enable compact yarn production on this ring machine; they do not reclassify G 38 as a K-series compact spinning machine."
    }
  },
  {
    manufacturer: "Rieter",
    machineFamily: "RING",
    technology: "ring",
    model: "G 37",
    sourceRecords: [
      {
        id: "g37-brochure-v7-tr",
        sourceType: "manufacturer-official-brochure",
        title: "Rieter G 37 Ring İplik Makinası",
        url: "https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-37-ring-spinning-machine-brochure-3218-v7-99472-tr.pdf",
        revision: "V7, Turkish",
        accessedAt: "2026-11-27",
        specifications: [
          { key: "cottonYarnCount", value: "90–3.7", unit: "tex; Nm 11–270; Ne 6.5–160" },
          { key: "manMadeFiberAndBlendYarnCount", value: "60–3.7", unit: "tex; Nm 17–270; Ne 10–160" },
          { key: "twistRange", value: "400–3000", unit: "T/m" },
          { key: "mechanicalDraft", value: "12–95", unit: "fold" },
          { key: "technologicalDraft", value: "12–80", unit: "fold" },
          { key: "maximumSpindlesAt70mmGauge", value: 1824, unit: "spindles" },
          { key: "maximumSpindlesAt75mmGauge", value: 1632, unit: "spindles" },
          { key: "minimumSpindles", value: 288, unit: "spindles", qualification: "144 on request" },
          { key: "spindlesPerSection", value: 48, unit: "spindles" },
          { key: "spindleGauge", value: "70 / 75", unit: "mm" },
          { key: "ringDiameterAt70mmGauge", value: "34 / 36 / 38 / 40 / 42 / 45", unit: "mm" },
          { key: "ringDiameterAt75mmGauge", value: "42 / 45 / 48 / 51 / (54)", unit: "mm", qualification: "54 mm shown in parentheses in brochure" },
          { key: "tubeLengthAt70mmGauge", value: "180–230", unit: "mm" },
          { key: "tubeLengthAt75mmGauge", value: "220–250", unit: "mm" },
          { key: "tubeDui", value: "18; 20", unit: "DUI", qualification: "general Rieter spindle-range options; verify exact installed configuration" },
          { key: "highSpeedPackageTubeDui", value: 16, unit: "DUI", qualification: "with LENA 28 spindle and 34 mm ring" },
          { key: "machineWidthAtSpindleCenter", value: 660, unit: "mm", qualification: "brochure p.27; width over spindle center" },
          { key: "machineWidthDofferInside", value: 1062, unit: "mm", qualification: "brochure p.27; doffer bank inside" },
          { key: "machineWidthDofferOutside", value: 1380, unit: "mm", qualification: "brochure p.27; doffer bank outside" },
          { key: "machineWidthWithROBOSpin", value: 1586, unit: "mm", qualification: "brochure p.27; optional ROBOspin" },
          { key: "maximumSpindleSpeedWithHPS28OrLENA28", value: 28000, unit: "rpm", qualification: "up to; spindle/package applicability must be verified" },
          { key: "minimumCompressedAirSupplyPressure", value: 7, unit: "bar" },
          { key: "mainsVoltage", value: "380–440", unit: "V" },
          { key: "mainsFrequency", value: "50 / 60", unit: "Hz" },
          { key: "ringRailDrive", value: 1.75, unit: "kW" },
          { key: "requiredUnderpressure", value: "50–200", unit: "Pa" }
        ],
        variants: [
          {
            id: "SE",
            name: "Semi-electronic",
            specifications: [
              { key: "yarnCountCotton", value: "Ne 6.5–160" },
              { key: "yarnCountManMadeFiberAndBlends", value: "Ne 10–160" },
              { key: "twistRange", value: "400–3000", unit: "T/m" },
              { key: "mechanicalDraft", value: "12–95", unit: "fold" },
              { key: "technologicalDraft", value: "12–80", unit: "fold" }
            ]
          }
        ],
        equipmentNotes: [
          "G 37 is described in the Rieter ring-spinning portfolio as a semi-electronic ring spinning machine.",
          "Optional COMPACTdrum, COMPACTeasy and other compacting devices do not change the base machine classification from ring.",
          "The brochure lists a separate G 37 1200 economic configuration: 70 mm gauge, maximum 1,200 spindles, Ne 20–80 (Ne 10–80 optional), Novibra HPS 20 at up to 20,000 rpm, single-sided suction without inverter and 55 kW main motor.",
          "The G 37 1200 configuration is distinct from the general G 37 brochure maxima and must not be conflated with them.",
          "Exhaust-air flow and suction power depend on spindle count and suction configuration; published points are not universal defaults."
        ]
      },
      {
        id: "g37-brochure-v7-en",
        sourceType: "manufacturer-official-brochure",
        title: "Rieter Ring Spinning Machine G 37",
        url: "https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-37-ring-spinning-machine-brochure-3218-v7-99473-en.pdf",
        revision: "V7, English",
        accessedAt: "2026-11-27",
        specifications: [
          { key: "maximumSpindlesAt70mmGauge", value: 1824, unit: "spindles" },
          { key: "maximumSpindlesAt75mmGauge", value: 1632, unit: "spindles" },
          { key: "maximumSpindleSpeedWithHPS28OrLENA28", value: 28000, unit: "rpm", qualification: "up to" },
          { key: "exhaustAirAt1200SpindlesSingleSided", value: 6910, unit: "m³/h" },
          { key: "exhaustAirAt1632SpindlesSingleOrDoubleSided", value: 9400, unit: "m³/h" },
          { key: "exhaustAirAt1824SpindlesDoubleSided", value: 10510, unit: "m³/h" },
          { key: "exhaustAirAt1824SpindlesWithECOrizedSingleSided", value: 7220, unit: "m³/h" }
        ],
        equipmentNotes: [
          "English V7 brochure independently confirms the main technological and machine data recorded in the Turkish V7 brochure.",
          "The G 37 1200 economic configuration is a separate configuration and uses a 20,000 rpm spindle limit."
        ]
      },
      {
        id: "g37-ring-portfolio-v2",
        sourceType: "manufacturer-official-portfolio-brochure",
        title: "The Rieter Ring Spinning Portfolio",
        url: "https://www.rieter.com/fileadmin/user_upload/products/documents/systems/ring-spinning/rieter-ring-spinning-portfolio-3421-v2-95350-en.pdf",
        revision: "V2",
        accessedAt: "2026-11-27",
        evidenceScope: "Rieter describes G 37 as a semi-electronic ring spinning machine and describes the separate 1,200-spindle economic configuration."
      }
    ]
  }
];

export const RIETER_RING_MACHINE_REFERENCES = deepFreeze(REFERENCES);

export function listRieterRingMachineReferences() {
  return RIETER_RING_MACHINE_REFERENCES;
}

export function getRieterRingMachineReference(model) {
  if (typeof model !== "string" || !model.trim()) throw new Error("A Rieter ring machine model is required.");
  const normalized = model.trim().toUpperCase().replace(/\s+/g, "");
  return RIETER_RING_MACHINE_REFERENCES.find((entry) => entry.model.toUpperCase().replace(/\s+/g, "") === normalized) ?? null;
}
