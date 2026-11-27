// Source-versioned technical references for Rieter ring and compact spinning machines.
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
        accessedAt: "2026-11-26",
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
          { key: "intermediateDriveLength", value: 600, unit: "mm" }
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
          { key: "ringDiameterAt75mmGauge", value: "42 / 45 / 48 / 51 / 54", unit: "mm", qualification: "54 mm shown in parentheses in brochure" },
          { key: "tubeLengthAt70mmGauge", value: "180–230", unit: "mm" },
          { key: "tubeLengthAt75mmGauge", value: "220–250", unit: "mm" },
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

  {
    manufacturer: "Rieter",
    machineFamily: "COMPACT",
    technology: "compact",
    model: "K 48",
    sourceRecords: [
      {
        id: "k48-product-page",
        sourceType: "manufacturer-official-product-page",
        title: "Compact-Spinning Machine K 48 – High Flexibility",
        url: "https://www.rieter.com/products/systems/compact-spinning-machines/compact-spinning-machine-k-48",
        accessedAt: "2026-11-27",
        specifications: [
          { key: "yarnCount", value: "20–160 (250 optional)", unit: "Ne" },
          { key: "rawMaterials", value: "Cotton (>27 mm); man-made fibers and blends up to 51 mm" },
          { key: "twistRange", value: "200–3000", unit: "T/m" },
          { key: "mechanicalDraft", value: "8–120", unit: "fold", qualification: "Current product-page value" },
          { key: "technologicalDraftRecommendation", value: "8–80", unit: "fold" },
          { key: "spindleSpeed", value: 28000, unit: "rpm", qualification: "up to; High-Speed Package applicability and installed spindle must be verified" },
          { key: "deliverySpeed", value: 40, unit: "m/min", qualification: "up to; depends on yarn specification and spinning parameters" },
          { key: "maximumSpindles", value: 1824, unit: "spindles", qualification: "product-page maximum; verify gauge-specific machine configuration" },
          { key: "spindleGauge", value: "70 / 75", unit: "mm" }
        ],
        equipmentNotes: [
          "K 48 is a fully electronic compact-spinning machine with FLEXIdraft.",
          "The High-Speed Package is the matched combination LENA 28 spindle, 34 mm ring and DUI 16 tube; do not treat 28,000 rpm as a universal operating target.",
          "The machine uses an integrated compacting unit and optimized one-duct suction arrangement; confirm installed equipment and revision.",
          "ROBOspin, ISM premium, SERVOdisc, SERVOtrail and winding-machine link options must be checked against the installed machine configuration.",
          "Rieter product-page statements about energy savings and doffing are manufacturer claims, not calculation multipliers."
        ]
      },
      {
        id: "k48-brochure-v6-en",
        sourceType: "manufacturer-official-brochure",
        title: "Rieter Compact-Spinning Machine K 48",
        url: "https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-k-48-compact-spinning-machine-brochure-3237-v6-95005-en.pdf",
        revision: "V6, English",
        accessedAt: "2026-11-27",
        specifications: [
          { key: "cottonYarnCountStandard", value: "29.5–3.7 tex; Nm 34–270; Ne 20–160" },
          { key: "manMadeFiberAndBlendYarnCountStandard", value: "29.5–6 tex; Nm 34–169; Ne 20–100" },
          { key: "cottonYarnCountOptional", value: "29.5–2.4 tex; Nm 34–423; Ne 20–250", qualification: "Optional range; verify machine and drafting configuration" },
          { key: "twistRange", value: "200–3000", unit: "T/m" },
          { key: "mechanicalDraft", value: "8–130", unit: "fold", qualification: "V6 brochure value; kept separate from current product-page value" },
          { key: "technologicalDraft", value: "8–80", unit: "fold" },
          { key: "variospinMechanicalDraft", value: "6–250", unit: "fold", qualification: "VARIOspin option" },
          { key: "maximumSpindlesAt70mmGauge", value: 1824, unit: "spindles" },
          { key: "maximumSpindlesAt75mmGauge", value: 1632, unit: "spindles" },
          { key: "minimumSpindles", value: 288, unit: "spindles", qualification: "144 on request" },
          { key: "spindlesPerSection", value: 48, unit: "spindles" },
          { key: "spindleSpeed", value: 28000, unit: "rpm", qualification: "High-Speed Package / suitable spindle configuration" },
          { key: "deliverySpeed", value: 40, unit: "m/min", qualification: "up to; yarn and process dependent" },
          { key: "ringDiameterAt70mmGauge", value: "34; 36; 38; 40; 42; 45", unit: "mm" },
          { key: "ringDiameterAt75mmGauge", value: "42; 45; 48; 51; (54)", unit: "mm", qualification: "54 mm shown in parentheses in brochure" },
          { key: "highSpeedPackage", value: "LENA 28 spindle; DUI 16 tube; 34 mm ring" }
        ],
        equipmentNotes: [
          "The V6 brochure is a distinct source revision; its 8–130 mechanical draft value is not silently substituted for the current product-page 8–120 value.",
          "The brochure's Ne 60 and +3000 rpm production comparison is a manufacturer example, not a general production factor.",
          "The brochure describes the compacting system, suction, spindle, ring and tube as coordinated components; calculate only from the verified installed configuration."
        ]
      }
    ]
  },
  {
    manufacturer: "Rieter",
    machineFamily: "COMPACT",
    technology: "compact",
    model: "K 46",
    sourceRecords: [
      {
        id: "k46-rieter-success-story-2025",
        sourceType: "manufacturer-official-success-story",
        title: "Short-Balloon Setting Upgrade Maximizes Productivity",
        url: "https://www.rieter.com/sustainability/sustainability-stories/details/short-balloon-setting-upgrade-maximizes-productivity",
        accessedAt: "2026-11-27",
        evidenceScope: "Confirms K 46 as an installed Rieter compact-spinning machine and documents one customer retrofit example; not a general technical specification.",
        specifications: [
          { key: "documentedMachineInstallationYear", value: 2017, unit: "year", qualification: "Masood Fabrics Limited example only; not the model launch year" },
          { key: "documentedShortBalloonUpgradeSpindleSpeedBefore", value: 21800, unit: "rpm", qualification: "Ne 40 combed cotton compact-yarn customer example only" },
          { key: "documentedShortBalloonUpgradeSpindleSpeedAfter", value: 22300, unit: "rpm", qualification: "Same customer example after retrofit; not a K 46 rated maximum" },
          { key: "documentedEndsDownBefore", value: 60, unit: "ends / 1000 spindle-hours", qualification: "Customer example only" },
          { key: "documentedEndsDownAfter", value: 50, unit: "ends / 1000 spindle-hours", qualification: "Customer example only" },
          { key: "documentedProductionIncrease", value: 2.5, unit: "%", qualification: "Reported outcome for the described customer retrofit; not a universal production factor" }
        ],
        equipmentNotes: [
          "Rieter reports eight K 46 machines at Masood Fabrics Limited in the documented customer example.",
          "The 21,800 to 22,300 rpm change is a single Ne 40 combed-cotton case after short-balloon retrofit; never use these values as factory defaults, rated limits or recommendations.",
          "The official source does not provide a complete K 46 machine specification table. Do not infer spindle count, gauge, ring diameter, draft range, twist range, motor power or machine length from this case study.",
          "A serial-number-specific brochure, operating manual and installed-equipment list are still required before enabling K 46 machine-specific engineering limits."
        ]
      },
      {
        id: "k46-rieter-maintenance-compatibility-2025",
        sourceType: "manufacturer-official-after-sales-brochure",
        title: "Ring and Compact-Spinning Maintenance Packages",
        url: "https://www.rieter.com/fileadmin/user_upload/services/documents/after-sales/maintenance-packages/ring-and-compact-spinning-maintenance-packages-brochure-3877-en.pdf",
        accessedAt: "2026-11-27",
        evidenceScope: "Rieter lists K 46 in the compact-spinning machine maintenance compatibility table; this confirms model identity and service classification only.",
        equipmentNotes: [
          "The compatibility table lists K 46 as a compact-spinning machine.",
          "Maintenance-kit compatibility is not a source for process limits, mechanical dimensions or calculation constants."
        ]
      }
    ],
    referenceStatus: "PARTIAL_SOURCE_DATA",
    engineeringLimitations: [
      "No verified K 46 technical brochure specification table is currently encoded.",
      "Machine-specific calculators must remain unavailable for unverified K 46 limits until an official K 46 brochure/manual or serial-number-specific source is obtained.",
      "Customer retrofit measurements must remain labeled as case-study evidence and must not become presets or rated limits."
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
