// Read-only, source-versioned Rieter compact ring machine references.
// These records are technical references only: they are not machine presets,
// calculation limits, production recommendations, or default input values.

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
    technology: "compact",
    model: "K 46",
    sourceRecords: [
      {
        id: "k46-catalog",
        sourceType: "manufacturer-catalog-third-party-hosted",
        title: "K 46 Compact Spinning Machine",
        url: "https://pdf.directindustry.com/pdf/rieter/k-46-compact-spinning-machine/172425-658308.html",
        revision: "not identified in accessible catalog record",
        accessedAt: "2026-11-26",
        authorityNote: "Rieter-branded catalog hosted on DirectIndustry; verify against the machine-specific original documentation.",
        specifications: [
          { key: "yarnCount", value: "3.7–59 tex; Nm 17–270; Ne 10–160", qualification: "catalog range; machine/material applicability to be verified" },
          { key: "twistRange", value: "200–3000", unit: "T/m" },
          { key: "spindleSpeed", value: 25000, unit: "rpm", qualification: "up to" },
          { key: "mainDrivePower", value: "40 / 55 / 80", unit: "kW", qualification: "catalog says dependent on spindle count and yarn count" },
          { key: "mainsVoltage", value: "400–420", unit: "V" },
          { key: "mainsFrequency", value: "50 / 60", unit: "Hz" },
          { key: "compressedAirMinimumSupplyPressure", value: 7, unit: "bar" }
        ],
        equipmentNotes: [
          "Compact unit described with solid suction drum and suction inserts",
          "Electronic drafting FLEXIdraft and intermediate-drive option",
          "Four-spindle tape drive",
          "Detect air-guide element",
          "SERVOgrip doffing",
          "ISM is described as an option in this catalog"
        ]
      },
      {
        id: "k46-rieter-link69-2016",
        sourceType: "manufacturer-official-customer-magazine",
        title: "Rieter LINK 69/2016 — K 46 product news",
        url: "https://www.rieter.com/fileadmin/user_upload/services/documents/customer-magazines/link/69/rieter-customer-magazine-link-no-69-79697-en.pdf",
        revision: "LINK 69/2016",
        publishedAt: "2016",
        accessedAt: "2026-11-27",
        evidenceScope: "Rieter states that the then-current K 46 model was available with up to 1,824 spindles and equipped with the ECOrized suction system. This confirms a published maximum for that model generation; it does not establish an individual machine's gauge, installed spindle count, end geometry, IMD length or total machine length.",
        specifications: [
          { key: "maximumSpindles", value: 1824, unit: "spindles", qualification: "up to; K 46 model-generation statement in LINK 69/2016" },
          { key: "suctionSystem", value: "ECOrized", qualification: "described as equipped on the then-current K 46 models" },
          { key: "draftingPackage", value: "Q-Package", qualification: "announced as a new package; installed fitment is machine-specific" }
        ],
        equipmentNotes: [
          "This is an official Rieter source for the 1,824-spindle maximum.",
          "It does not publish the K 46 machine-length constants or gauge-specific machine-length formula.",
          "Do not infer the installed suction, IMD, ring diameter, tube length or exact machine geometry from this product-news item."
        ]
      },
      {
        id: "k46-rieter-maintenance-list",
        sourceType: "manufacturer-official",
        title: "Ring and Compact Spinning Maintenance Packages",
        url: "https://www.rieter.com/fileadmin/user_upload/services/documents/after-sales/maintenance-packages/ring-and-compact-spinning-maintenance-packages-brochure-3877-en.pdf",
        revision: "brochure revision as published at access",
        accessedAt: "2026-11-26",
        evidenceScope: "K 46 is listed in the Rieter compact spinning machine family; this listing does not validate individual machine options or technical ranges."
      },
      {
        id: "k46-rieter-case-study-2025",
        sourceType: "manufacturer-official-case-study",
        title: "Short-Balloon Setting Upgrade Maximizes Productivity",
        url: "https://www.rieter.com/sustainability/sustainability-stories/details/short-balloon-setting-upgrade-maximizes-productivity",
        publishedAt: "2025-06-18",
        accessedAt: "2026-11-27",
        evidenceScope: "Rieter confirms eight K 46 compact-spinning machines at Masood Fabrics Limited, installed in 2017, and reports one Ne 40 combed-cotton customer retrofit. This is case-study evidence, not a machine specification.",
        specifications: [
          { key: "documentedMachineInstallationYear", value: 2017, unit: "year", qualification: "Masood Fabrics Limited example only; not the model launch year" },
          { key: "documentedShortBalloonUpgradeSpindleSpeedBefore", value: 21800, unit: "rpm", qualification: "Ne 40 combed-cotton customer example before retrofit only" },
          { key: "documentedShortBalloonUpgradeSpindleSpeedAfter", value: 22300, unit: "rpm", qualification: "Same customer example after retrofit; not a K 46 rated maximum" },
          { key: "documentedEndsDownBefore", value: 60, unit: "ends / 1000 spindle-hours", qualification: "Customer example only" },
          { key: "documentedEndsDownAfter", value: 50, unit: "ends / 1000 spindle-hours", qualification: "Customer example only" },
          { key: "documentedProductionIncrease", value: 2.5, unit: "%", qualification: "Reported outcome for the described customer retrofit; not a universal production factor" }
        ],
        equipmentNotes: [
          "Rieter reports eight K 46 machines at Masood Fabrics Limited in the documented customer example.",
          "The 21,800 to 22,300 rpm change is a single Ne 40 combed-cotton case after short-balloon retrofit; never use these values as factory defaults, rated limits or recommendations.",
          "The official source does not provide a complete K 46 machine specification table. Do not infer spindle count, gauge, ring diameter, draft range, twist range, motor power or machine length from this case study."
        ]
      },
      {
        id: "k46-rieter-hps25-spindle-brochure",
        sourceType: "manufacturer-official-component-brochure",
        title: "Rieter Spindles — HPS 25",
        url: "https://www.rieter.com/fileadmin/user_upload/products/documents/after-sales/parts/rieter-spindles-brochure-en.pdf",
        revision: "revision not stated in accessible brochure extract",
        accessedAt: "2026-11-27",
        evidenceScope: "Rieter lists K 46 among HPS 25 spindle-compatible machine models. These are HPS 25 component specifications, not proof that HPS 25 is installed on a particular K 46 or that the complete machine is rated for the spindle's maximum speed.",
        specifications: [
          { key: "spindleType", value: "HPS 25", qualification: "Rieter spindle component" },
          { key: "spindleApplication", value: "Ne 20 and finer", qualification: "Rieter component brochure application statement" },
          { key: "spindleMaximumSpeed", value: 25000, unit: "rpm", qualification: "HPS 25 spindle component maximum only; not a K 46 machine limit" },
          { key: "spindleWharveDiameter", value: 18.5, unit: "mm" },
          { key: "spindleDUIOptions", value: "18 / 20", unit: "mm" },
          { key: "spindleTubeLength", value: 230, unit: "mm", qualification: "up to; HPS 25 component specification" }
        ],
        equipmentNotes: [
          "The official compatibility table includes K 46 among HPS 25 compatible machine models.",
          "Compatibility listing does not establish the spindle type fitted to an individual machine; verify the machine serial number and installed spindle documentation.",
          "Do not transfer the HPS 25 component maximum speed into a K 46 machine rated-speed field or operating recommendation."
        ]
      }
    ],
    referenceStatus: "PARTIAL_SOURCE_DATA",
    engineeringLimitations: [
      "The third-party-hosted K 46 catalog extract is not verified against the original machine-specific Rieter documentation.",
      "Do not enable K 46 machine-specific engineering limits or use catalog/case-study figures as defaults until the serial-number-specific manual, brochure and installed-equipment list are verified.",
      "Customer retrofit measurements are case-specific and must not become rated limits or production factors.",
      "The HPS 25 brochure confirms component-family compatibility with K 46 only; it does not prove installed spindle identity or establish a complete-machine speed limit."
    ]
  },
  {
    manufacturer: "Rieter",
    machineFamily: "RING",
    technology: "compact",
    model: "K 48",
    sourceRecords: [
      {
        id: "k48-product-page",
        sourceType: "manufacturer-official-product-page",
        title: "Kompakt İplik Makinası K 48",
        url: "https://www.rieter.com/tr/ueruenler/sistemler/kompakt-iplikcilik-makinalari/kompakt-iplik-makinasi-k-48",
        accessedAt: "2026-11-27",
        specifications: [
          { key: "yarnCount", value: "Ne 20–160; Ne 250 optional", qualification: "product-page summary" },
          { key: "rawMaterialRange", value: "Cotton >27 mm; man-made fibers and blends up to 51 mm", qualification: "product-page summary; exact fiber/material suitability remains configuration-dependent" },
          { key: "twistRange", value: "200–3000", unit: "T/m" },
          { key: "mechanicalDraft", value: "8–120", unit: "fold", qualification: "product-page value" },
          { key: "technologicalDraftRecommendation", value: "8–80", unit: "fold", qualification: "recommendation stated by Rieter" },
          { key: "spindleSpeed", value: 28000, unit: "rpm", qualification: "up to" },
          { key: "deliverySpeed", value: 40, unit: "m/min", qualification: "up to" },
          { key: "maximumSpindles", value: 1824, unit: "spindles", qualification: "overall maximum stated on the product page; gauge-specific capacity is detailed in the V6 brochure" },
          { key: "spindleGauge", value: "70 / 75", unit: "mm" }
        ],
        equipmentNotes: [
          "Highly wear-resistant compacting unit; the product page states that no additional suction system is required for this compacting design",
          "Detect air-guide element monitors the compacting process at each spinning position",
          "Optimized one-duct suction system for compacting",
          "ISM Premium",
          "SERVOdisc cop transport; Rieter states 12% faster cop transport for systems linked to the winding machine",
          "25% faster doffing with a 90-second cycle, as stated on the product page",
          "Short-balloon setting; applicability to an installed machine and any retrofit must be confirmed",
          "SERVOtrail roving-bobbin transport",
          "ROBOspin automated piecing",
          "Multilink / Multilot winding-machine connection",
          "High-Speed Package: LENA 28 spindle, DUI 16 tube/spindle dimension, 34 mm ring"
        ]
      },
      {
        id: "k48-brochure-v6-tr",
        sourceType: "manufacturer-official-brochure",
        title: "Kompakt İplik Makinası K 48",
        url: "https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-k-48-compact-spinning-machine-brochure-3237-v6-99474-tr.pdf",
        revision: "V6, Turkish",
        accessedAt: "2026-11-26",
        specifications: [
          { key: "cottonYarnCountStandard", value: "29.5–3.7 tex; Nm 34–270; Ne 20–160" },
          { key: "manMadeFiberAndBlendYarnCountStandard", value: "29.5–6 tex; Nm 34–169; Ne 20–100" },
          { key: "cottonYarnCountOptional", value: "29.5–2.4 tex; Nm 34–423; Ne 20–250" },
          { key: "twistRange", value: "200–3000", unit: "T/m" },
          { key: "mechanicalDraft", value: "8–130", unit: "fold", qualification: "V6 brochure value; do not merge with product-page value" },
          { key: "technologicalDraft", value: "8–80", unit: "fold" },
          { key: "variospinMechanicalDraft", value: "6–250", unit: "fold" },
          { key: "spindleSpeed", value: 28000, unit: "rpm", qualification: "mechanical, up to" },
          { key: "mainDriveMotor", value: "55; 75 / 90 / 110 IE4", unit: "kW", qualification: "dependent on spindle count and motor option" },
          { key: "minimumCompressedAirSupplyPressure", value: 7, unit: "bar" },
          { key: "maximumSpindlesAt70mmGauge", value: 1824, unit: "spindles" },
          { key: "maximumSpindlesAt75mmGauge", value: 1632, unit: "spindles" },
          { key: "minimumSpindles", value: 288, unit: "spindles", qualification: "144 on request" },
          { key: "spindlesPerSection", value: 48, unit: "spindles" },
          { key: "ringDiametersAt70mmGauge", value: "34 / 36 / 38 / 40 / 42 / 45", unit: "mm" },
          { key: "ringDiametersAt75mmGauge", value: "42 / 45 / 48 / 51 / 54", unit: "mm", qualification: "54 mm shown in parentheses in the brochure" },
          { key: "tubeLengthAt70mmGauge", value: "180–230", unit: "mm" },
          { key: "tubeLengthAt75mmGauge", value: "220–250", unit: "mm" },
          { key: "tubeSpindleDiameterOptions", value: "DUI 18 / DUI 20", qualification: "DUI 16 is associated with LENA 28 spindle and 34 mm ring" },
          { key: "draftingSystemDriveStandard", value: "5–17.5", unit: "kW" },
          { key: "draftingSystemDriveWithoutIMD", value: "4.4–8.8", unit: "kW" },
          { key: "draftingSystemDriveVARIOspin", value: "4.4–15.6", unit: "kW" },
          { key: "ringRailDrive", value: 1.75, unit: "kW" },
          { key: "mainsVoltage", value: "380–440", unit: "V" },
          { key: "mainsFrequency", value: "50 / 60", unit: "Hz" },
          { key: "compressedAirConsumption", value: "approx. 1.5 / 1.75 / 2", unit: "Nm³/h", qualification: "up to 1440 / 1632 / 1824 spindles respectively" },
          { key: "requiredUnderpressureAtTransitionPoint", value: "50–200", unit: "Pa" },
          { key: "intermediateDriveAt70mmGauge", value: 630, unit: "mm", qualification: "K 48 V6 machine-length diagram, page 30" },
          { key: "intermediateDriveAt75mmGauge", value: 600, unit: "mm", qualification: "K 48 V6 machine-length diagram, page 30" },
          { key: "machineWidthAtSpindleCenter", value: 660, unit: "mm" },
          { key: "machineWidthDofferInside", value: 1062, unit: "mm" },
          { key: "machineWidthDofferOutside", value: 1380, unit: "mm" },
          { key: "machineWidthWithROBOSpin", value: 1586, unit: "mm", qualification: "optional ROBOspin" },
          { key: "maximumSpindlesSingleSidedSuction", value: 1440, unit: "spindles" },
          { key: "minimumSpindlesDoubleSidedSuction", value: 1296, unit: "spindles", qualification: "with IMD" },
          { key: "fixedLengthC1", value: "5828 / 7284", unit: "mm", qualification: "single-sided / double-sided suction" },
          { key: "fixedLengthC2", value: "5185 / 6641", unit: "mm", qualification: "single-sided / double-sided suction" },
          { key: "fixedLengthC3", value: "4180 / 5636", unit: "mm", qualification: "single-sided / double-sided suction" }
        ],
        equipmentNotes: [
          "Wear-resistant sieve drum and Detect air-guide element",
          "Brochure describes compacting without a separate additional suction system",
          "High-Speed Package component compatibility must be verified against the machine configuration"
        ]
      }
    ]
  }
];

export const RIETER_COMPACT_RING_MACHINE_REFERENCES = deepFreeze(REFERENCES);

export function listRieterCompactRingMachineReferences() {
  return RIETER_COMPACT_RING_MACHINE_REFERENCES;
}

export function getRieterCompactRingMachineReference(model) {
  if (typeof model !== "string" || !model.trim()) throw new Error("A Rieter compact ring machine model is required.");
  const normalized = model.trim().toUpperCase().replace(/\s+/g, "");
  return RIETER_COMPACT_RING_MACHINE_REFERENCES.find((entry) => entry.model.toUpperCase().replace(/\s+/g, "") === normalized) ?? null;
}
