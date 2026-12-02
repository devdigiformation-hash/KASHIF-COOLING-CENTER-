import { PrismaClient } from "@prisma/client";
import { hashPassword, hashPin } from "../src/lib/auth";
import { BRAND } from "../src/lib/config";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Kashif Cooling Center database...");

  // 1. Users (Owner, Manager, Technician)
  const ownerEmail =
    process.env.ADMIN_SEED_OWNER_EMAIL || "owner@kashifcooling.demo";
  const ownerPassword =
    process.env.ADMIN_SEED_OWNER_PASSWORD || "KashifOwner!2026";
  const techEmail =
    process.env.ADMIN_SEED_TECH_EMAIL || "tech@kashifcooling.demo";
  const techPassword =
    process.env.ADMIN_SEED_TECH_PASSWORD || "KashifTech!2026";

  const owner = await prisma.user.upsert({
    where: { email: ownerEmail },
    update: {},
    create: {
      email: ownerEmail,
      name: "Kashif Admin (Owner)",
      passwordHash: hashPassword(ownerPassword),
      role: "OWNER",
      phone: "03170062959",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "manager@kashifcooling.demo" },
    update: {},
    create: {
      email: "manager@kashifcooling.demo",
      name: "Operations Manager",
      passwordHash: hashPassword(ownerPassword),
      role: "MANAGER",
      phone: "03170062959",
      isActive: true,
    },
  });

  const tech1 = await prisma.user.upsert({
    where: { email: techEmail },
    update: {},
    create: {
      email: techEmail,
      name: "Bilal Ahmed (Senior HVAC Tech)",
      passwordHash: hashPassword(techPassword),
      role: "TECHNICIAN",
      phone: "03000000001",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "tech2@kashifcooling.demo" },
    update: {},
    create: {
      email: "tech2@kashifcooling.demo",
      name: "Usman Raza (Appliance Tech)",
      passwordHash: hashPassword(techPassword),
      role: "TECHNICIAN",
      phone: "03000000002",
      isActive: true,
    },
  });

  // 2. Service Categories (7 core routes)
  const services = [
    {
      slug: "ac-service",
      name: "AC Service",
      tagline: "Deep Jet Wash, Filter Sanitization & Seasonal Tune-Up",
      shortDescription:
        "Thorough indoor coil wash, outdoor condenser flushing, drain-line clearing, and airflow temperature verification for split & inverter AC units.",
      fullDescription:
        "Routine servicing restores cooling efficiency, lowers compressor load during peak Pakistani summers, and eliminates musty airflow odors. Our technician inspects indoor evaporator fins, blower wheel, outdoor condenser coils, electrical terminals, and condensate drainage before providing a clean performance sign-off.",
      checklistJson: JSON.stringify([
        "Indoor air filter & evaporator coil pressure wash with protective cover",
        "Outdoor condenser coil dust & debris flushing",
        "Condensate drain pan & pipe clearing to prevent indoor water leaks",
        "Ampere draw, supply-air temperature & suction pressure check",
        "Electrical terminal tightening & remote mode verification",
      ]),
      commonFaultsJson: JSON.stringify([
        "Weak airflow or warm air during afternoon heat",
        "Water dripping from indoor unit fascia",
        "Unusual smell when fan starts",
        "Higher than normal electricity draw from dusty coils",
      ]),
      supportedUnitsJson: JSON.stringify([
        "Wall-Mounted Split AC (1.0 – 2.0 Ton)",
        "DC Inverter Split AC",
        "Floor-Standing / Cabinet AC",
      ]),
      estimatedRangeText:
        "Estimate confirmed after inspection & unit tonnage check",
      imageUrl: "/media/services/ac-service.webp",
      iconName: "Snowflake",
      sortOrder: 1,
    },
    {
      slug: "ac-repair",
      name: "AC Repair",
      tagline: "Fault Diagnostics, PCB, Leak Detection & Compressor Care",
      shortDescription:
        "Structured troubleshooting for inverter error codes, refrigerant leaks, capacitor failures, fan motors, and tripping breakers.",
      fullDescription:
        "When an AC shuts down or flashes an error code, guesswork wastes money. We perform structured electrical and pressure diagnostics, nitrogen pressure leak checks where required, flare/brazing repairs, PCB inspection, and post-repair thermal testing with itemized quote approval before work proceeds.",
      checklistJson: JSON.stringify([
        "Inverter PCB & error-code diagnostic testing",
        "Refrigerant pressure & nitrogen leak detection",
        "Capacitor, sensor (thermistor) & relay replacement",
        "Indoor/outdoor fan motor & compressor terminal inspection",
        "Vacuuming & calibrated refrigerant charging when needed",
      ]),
      commonFaultsJson: JSON.stringify([
        "Outdoor compressor not starting or tripping breaker",
        "Ice formation on indoor evaporator coil or suction pipe",
        "Blinking error codes (E1, E5, F0, etc.)",
        "Indoor unit running but cooling absent",
      ]),
      supportedUnitsJson: JSON.stringify([
        "DC Inverter & Non-Inverter Split ACs",
        "Floor-Standing Units",
        "Light Commercial Cassette Units",
      ]),
      estimatedRangeText:
        "Diagnostic estimate shared before parts or gas work",
      imageUrl: "/media/services/ac-repair.webp",
      iconName: "Wrench",
      sortOrder: 2,
    },
    {
      slug: "ac-installation",
      name: "AC Installation",
      tagline: "Precision Mounting, Copper Piping, Vacuuming & Relocation",
      shortDescription:
        "Level indoor mounting, flare-nut torque sealing, proper vacuuming before gas release, and safe AC uninstallation/relocation.",
      fullDescription:
        "Most premature AC leaks come from rushed installations without proper vacuuming or poor drainage slope. Our team handles new unit mounting, bracket anchoring, copper piping routing, vacuum pump evacuation, leak testing, and careful uninstallation when relocating.",
      checklistJson: JSON.stringify([
        "Spirit-level indoor plate mounting & vibration-isolated outdoor brackets",
        "Copper line flaring, insulation sleeving & drain gradient setup",
        "Deep vacuum evacuation to remove moisture before valve opening",
        "Soap/pressure joint leak verification",
        "Full cooling cycle & amp-draw handover check",
      ]),
      commonFaultsJson: JSON.stringify([
        "New AC box unpacking & first-time installation",
        "Safe gas pump-down & uninstallation for house shifting",
        "Re-piping concealed or extended copper lines",
      ]),
      supportedUnitsJson: JSON.stringify([
        "1.0 Ton / 1.5 Ton / 2.0 Ton Split Units",
        "Floor-Standing Units",
      ]),
      estimatedRangeText:
        "Quoted based on piping length, bracket needs & site access",
      imageUrl: "/media/services/ac-installation.webp",
      iconName: "Settings",
      sortOrder: 3,
    },
    {
      slug: "fridge-repair",
      name: "Fridge Repair",
      tagline: "Single-Door, Double-Door & Inverter Refrigerator Care",
      shortDescription:
        "Cooling loss diagnostics, defrost heater & timer checks, thermostat calibration, door gasket sealing, and compressor relay service.",
      fullDescription:
        "Modern no-frost and inverter refrigerators rely on coordinated airflow fans, defrost sensors, and control boards. We diagnose why the freezer stays cold while the lower compartment warms up, fix sealed-system leaks, replace faulty relays or fans, and verify stable cabinet temperatures.",
      checklistJson: JSON.stringify([
        "Compressor relay, overload & inverter board diagnostics",
        "Defrost heater, bi-metal thermostat & air damper inspection",
        "Evaporator fan motor airflow check",
        "Door magnetic gasket seal & cabinet leveling inspection",
        "Leak testing, filter-drier replacement & vacuum recharge if needed",
      ]),
      commonFaultsJson: JSON.stringify([
        "Freezer cold but lower fridge compartment warm",
        "Continuous compressor running or frequent clicking",
        "Excessive frost build-up blocking air vents",
        "Water pooling inside crisper drawer",
      ]),
      supportedUnitsJson: JSON.stringify([
        "No-Frost & Direct-Cool Refrigerators",
        "Side-by-Side & French-Door Units",
        "Inverter Refrigerators",
      ]),
      estimatedRangeText: "Estimate provided after on-site fault inspection",
      imageUrl: "/media/services/fridge-repair.webp",
      iconName: "Refrigerator",
      sortOrder: 4,
    },
    {
      slug: "freezer-repair",
      name: "Freezer Repair",
      tagline: "Chest Deep Freezers, Upright Freezers & Commercial Chillers",
      shortDescription:
        "Heavy-duty cooling diagnostics, thermostat & capillary checks, condenser cleaning, and reliable deep-freeze recovery.",
      fullDescription:
        "Deep freezers operate continuously under demanding ambient temperatures. Whether for household bulk storage or shop display freezers, we inspect condenser heat dissipation, thermostat cut-off cycles, compressor windings, and refrigerant charge to prevent spoilage.",
      checklistJson: JSON.stringify([
        "Compressor amp-draw & starting capacitor testing",
        "Thermostat calibration & continuous-run fault check",
        "Condenser coil cleaning & fan motor verification",
        "Line leak inspection, capillary check & vacuum recharge",
        "Lid seal & hinge alignment verification",
      ]),
      commonFaultsJson: JSON.stringify([
        "Deep freezer running without freezing items solid",
        "Loud buzzing followed by thermal overload click",
        "Broken thermostat knob or non-stopping compressor",
      ]),
      supportedUnitsJson: JSON.stringify([
        "Single & Double-Lid Chest Deep Freezers",
        "Upright Domestic Freezers",
        "Light Commercial Display Chillers",
      ]),
      estimatedRangeText: "Estimate confirmed upon workshop or site check",
      imageUrl: "/media/services/freezer-repair.webp",
      iconName: "ThermometerSnowflake",
      sortOrder: 5,
    },
    {
      slug: "oven-repair",
      name: "Oven Repair",
      tagline: "Microwave Ovens, Built-In Electric Ovens & Cooking Ranges",
      shortDescription:
        "Safe high-voltage microwave diagnostics, heating element replacement, ignition & thermostat checks, and door interlock servicing.",
      fullDescription:
        "Appliance heating faults require careful electrical isolation and safety testing. We service solo/grill microwaves, built-in electric ovens, and gas-electric cooking ranges — checking magnetrons, HV diodes, heating elements, thermal fuses, selector switches, and gas ignition modules.",
      checklistJson: JSON.stringify([
        "Heating element, bake/broil coil & thermal fuse testing",
        "Microwave magnetron, HV capacitor & diode safety checks",
        "Door interlock micro-switch & control panel inspection",
        "Oven thermostat temperature calibration",
        "Cooking range spark igniter & thermocouple servicing",
      ]),
      commonFaultsJson: JSON.stringify([
        "Microwave turns on & rotates but does not heat food",
        "Built-in oven tripping breaker or uneven baking heat",
        "Sparking inside cavity or unresponsive touch keypad",
      ]),
      supportedUnitsJson: JSON.stringify([
        "Microwave & Convection Ovens",
        "Built-In Electric Ovens",
        "Domestic Gas/Electric Cooking Ranges",
      ]),
      estimatedRangeText: "Quoted clearly after safety & component check",
      imageUrl: "/media/services/oven-repair.webp",
      iconName: "Flame",
      sortOrder: 6,
    },
    {
      slug: "home-appliances",
      name: "Home Appliances Service",
      tagline: "Water Dispensers, Washing Machines & Household Cooling Units",
      shortDescription:
        "Targeted diagnostics & maintenance for common home appliances — confirm your specific appliance type in your booking request.",
      fullDescription:
        "Need help with another household cooling or kitchen appliance? Submit your appliance brand, model, and issue details. Our intake desk confirms supportability and dispatches the right technician — never guessing or overpromising on unsupported electronics.",
      checklistJson: JSON.stringify([
        "Supported units: Water dispensers (hot & cold compressor cooling)",
        "Supported units: Top-load & front-load washing machines (drain, spin, inlet)",
        "Supported units: Room air coolers (pump, motor & pad service)",
        "Pre-visit confirmation for specialized or imported appliances",
      ]),
      commonFaultsJson: JSON.stringify([
        "Water dispenser not chilling or leaking from internal tank",
        "Washing machine not draining, spinning, or filling",
        "Unusual vibration, noise, or power-board issue",
      ]),
      supportedUnitsJson: JSON.stringify([
        "Water Dispensers",
        "Washing Machines",
        "Evaporative Air Coolers",
        "Other domestic appliances (subject to model confirmation)",
      ]),
      estimatedRangeText:
        "Supportability & quote confirmed before technician visit",
      imageUrl: "/media/services/home-appliances.webp",
      iconName: "Cpu",
      sortOrder: 7,
    },
  ];

  for (const s of services) {
    await prisma.serviceCategory.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
  }

  // 3. Coverage Areas (Editable in Admin; sample local zones)
  const areas = [
    { name: "Bedian Road & DHA Phase 5–8 (Sample Area)", city: "Lahore", sortOrder: 1 },
    { name: "DHA Phase 1–4 (Sample Area)", city: "Lahore", sortOrder: 2 },
    { name: "Gulberg & Model Town (Sample Area)", city: "Lahore", sortOrder: 3 },
    { name: "Johar Town & Bahria Town (Sample Area)", city: "Lahore", sortOrder: 4 },
    { name: "Cantt & Cavalry Ground (Sample Area)", city: "Lahore", sortOrder: 5 },
    { name: "Other Area (Confirm via WhatsApp / Admin)", city: "Pakistan", sortOrder: 6 },
  ];

  for (const area of areas) {
    await prisma.coverageArea.upsert({
      where: { name: area.name },
      update: area,
      create: area,
    });
  }

  // 4. Site Settings
  const defaultSettings: Array<[string, string]> = [
    ["heroTitle", "Precision Cooling & Appliance Care"],
    [
      "heroSubtitle",
      "AC service, repair & installation alongside refrigerator, deep freezer, oven, and home appliance diagnostics — tracked transparently from booking to handover.",
    ],
    ["slogan", BRAND.slogan],
    ["whatsappNumber", BRAND.creator.whatsappNumber],
    ["whatsappDisplay", BRAND.creator.whatsappDisplay],
    ["contactEmail", BRAND.creator.contactEmail],
    ["sampleAddress", BRAND.creator.sampleAddress],
    ["sampleAddressNotice", BRAND.creator.sampleAddressNotice],
    ["operatingHours", "Mon – Sat: 09:00 AM – 08:30 PM (Asia/Karachi)"],
    [
      "noticeBanner",
      "Official showcase by DigiFormation — WhatsApp enquiries connect directly to 03170062959.",
    ],
  ];

  for (const [key, value] of defaultSettings) {
    await prisma.siteSetting.upsert({
      where: { key },
      update:
        key === "whatsappNumber" ||
        key === "whatsappDisplay" ||
        key === "noticeBanner"
          ? { value }
          : {},
      create: { key, value },
    });
  }

  // 5. FAQs
  const existingFaqs = await prisma.faqItem.count();
  if (existingFaqs === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          question: "How does booking a service request work?",
          answer:
            "Choose your service category, describe the appliance issue, upload optional photos, and pick a preferred date and time window. Your request receives a secure tracking reference (e.g. KCC-XXXXXX) and PIN immediately.",
          category: "Booking",
          sortOrder: 1,
        },
        {
          question: "Are my selected date and time guaranteed immediately?",
          answer:
            "Your selected window is a preference until our dispatch team reviews technician availability and confirms the slot. You can track confirmation in real time on the Track Request page.",
          category: "Scheduling",
          sortOrder: 2,
        },
        {
          question: "Why are fixed prices not listed online?",
          answer:
            "Appliance faults vary by unit tonnage, model, piping access, and required parts. After inspection, we provide a clear itemized estimate in PKR for your approval before carrying out paid repairs.",
          category: "Estimates & Billing",
          sortOrder: 3,
        },
        {
          question: "Do you offer a service or parts warranty?",
          answer:
            "Any workmanship or replacement-part coverage terms are confirmed on your job sheet and issued invoice by admin at completion, based on the specific service performed.",
          category: "Warranty",
          sortOrder: 4,
        },
        {
          question: "How do I track my active service request?",
          answer:
            "Visit Track Request and enter your reference code together with your 6-digit verification PIN or registered mobile number. Sequential public IDs are never exposed.",
          category: "Tracking",
          sortOrder: 5,
        },
        {
          question: "Who operates the contact number on this showcase website?",
          answer:
            "This website is built by DigiFormation (digiformation.co.uk) for Kashi Cooling Center. WhatsApp enquiries connect directly to 03170062959.",
          category: "Contact Info",
          sortOrder: 6,
        },
      ],
    });
  }

  // 6. Lightweight Parts Inventory
  const parts = [
    {
      sku: "PART-CAP-35",
      name: "Dual Run Capacitor 35+5 µF (440V)",
      category: "AC Electrical",
      unit: "pcs",
      quantity: 14,
      reorderLevel: 5,
      unitCostPkr: 1450,
    },
    {
      sku: "PART-GAS-R410A",
      name: "R-410A Refrigerant Cylinder (Refill Allocation)",
      category: "Refrigerant",
      unit: "kg",
      quantity: 11,
      reorderLevel: 4,
      unitCostPkr: 2600,
    },
    {
      sku: "PART-FLARE-12",
      name: "Heavy Brass Flare Nut Set (1/4 & 1/2 in)",
      category: "Copper Fittings",
      unit: "set",
      quantity: 20,
      reorderLevel: 6,
      unitCostPkr: 450,
    },
    {
      sku: "PART-FRG-RELAY",
      name: "PTC Compressor Start Relay + Overload",
      category: "Refrigeration",
      unit: "pcs",
      quantity: 8,
      reorderLevel: 4,
      unitCostPkr: 950,
    },
    {
      sku: "PART-OVN-FUSE",
      name: "Ceramic Thermal Fuse 15A 250V",
      category: "Oven & Heating",
      unit: "pcs",
      quantity: 3,
      reorderLevel: 4,
      unitCostPkr: 380,
    },
  ];

  for (const part of parts) {
    await prisma.inventoryItem.upsert({
      where: { sku: part.sku },
      update: {},
      create: part,
    });
  }

  // 7. DEMO Service Request + Job + Invoice (Unmistakably labelled DEMO)
  const demoRef = "KCC-DEMO2026";
  const existingDemo = await prisma.serviceRequest.findUnique({
    where: { referenceCode: demoRef },
  });

  if (!existingDemo) {
    const demoReq = await prisma.serviceRequest.create({
      data: {
        referenceCode: demoRef,
        verificationPinHash: hashPin("202600"),
        customerName: "[DEMO] Tariq Mahmood",
        customerPhone: "03001234567",
        customerEmail: "",
        address: "House 14-B (DEMO RECORD — Sample Address)",
        areaName: "Bedian Road & DHA Phase 5–8 (Sample Area)",
        serviceSlug: "ac-service",
        applianceType: "1.5 Ton DC Inverter Split AC",
        applianceBrand: "Sample Brand",
        applianceModel: "INV-18K",
        faultDescription:
          "[DEMO RECORD] Seasonal deep jet-wash servicing and airflow temperature verification before summer.",
        preferredDate: "2026-12-05",
        preferredWindow: "Afternoon (12:00 PM – 03:00 PM)",
        status: "COMPLETED",
        priority: "STANDARD",
        isDemo: true,
        consentAccepted: true,
        assignedTechId: tech1.id,
        scheduledDate: "2026-12-05",
        scheduledWindow: "Afternoon (12:00 PM – 03:00 PM)",
        adminNotes: "DEMO showcase record. Use PIN 202600 to preview customer tracking.",
        timeline: {
          create: [
            {
              status: "NEW",
              note: "[DEMO] Service request submitted online.",
              actorName: "Customer Portal",
              isCustomerVisible: true,
            },
            {
              status: "SCHEDULED",
              note: "[DEMO] Afternoon window confirmed by dispatch desk.",
              actorName: owner.name,
              isCustomerVisible: true,
            },
            {
              status: "TECHNICIAN_ASSIGNED",
              note: `[DEMO] Assigned to ${tech1.name}.`,
              actorName: owner.name,
              isCustomerVisible: true,
            },
            {
              status: "COMPLETED",
              note: "[DEMO] Indoor/outdoor wash completed and itemized demo invoice issued.",
              actorName: tech1.name,
              isCustomerVisible: true,
            },
          ],
        },
        job: {
          create: {
            diagnosis:
              "[DEMO] Heavy dust buildup on indoor evaporator fins and outdoor condenser coils; drain line partially blocked.",
            workPerformed:
              "[DEMO] Performed protective jet-wash on indoor coil, flushed outdoor condenser, cleared drain pipe, verified 11°C supply drop.",
            partsUsedJson: JSON.stringify([
              { name: "Coil Cleaner Solution (Demo)", qty: 1, unit: "allocation" },
            ]),
            technicianNotes:
              "[DEMO] Unit cooling normally after service. No refrigerant leak observed.",
          },
        },
      },
    });

    await prisma.invoice.create({
      data: {
        invoiceNumber: "INV-DEMO-0001",
        requestId: demoReq.id,
        lineItemsJson: JSON.stringify([
          {
            description: "[DEMO] Split AC Complete Jet-Wash Service (1.5 Ton)",
            qty: 1,
            unitPricePkr: 3500,
            totalPkr: 3500,
          },
          {
            description: "[DEMO] Condensate Drain Line Pressure Flush",
            qty: 1,
            unitPricePkr: 500,
            totalPkr: 500,
          },
        ]),
        taxRatePercent: 0,
        taxLabel: "Tax (0% — configurable in Admin)",
        subtotalPkr: 4000,
        taxAmountPkr: 0,
        totalPkr: 4000,
        paymentStatus: "PAID",
        notes:
          "DEMO INVOICE ONLY — Sample figures for showcase evaluation. Verify real pricing in Admin before live operations.",
        isDemo: true,
      },
    });

    // Second active demo request for Scheduling / In Progress testing
    await prisma.serviceRequest.create({
      data: {
        referenceCode: "KCC-DEMO2027",
        verificationPinHash: hashPin("202700"),
        customerName: "[DEMO] Ayesha Siddiqui",
        customerPhone: "03009876543",
        customerEmail: "",
        address: "Street 4, Sample Block (DEMO RECORD)",
        areaName: "Gulberg & Model Town (Sample Area)",
        serviceSlug: "fridge-repair",
        applianceType: "No-Frost Double-Door Refrigerator",
        applianceBrand: "Sample Brand",
        applianceModel: "NF-420",
        faultDescription:
          "[DEMO RECORD] Freezer compartment is cold, but lower fresh-food section is not cooling properly.",
        preferredDate: "2026-12-06",
        preferredWindow: "Morning (09:00 AM – 12:00 PM)",
        status: "ESTIMATE_PENDING",
        priority: "URGENT",
        isDemo: true,
        consentAccepted: true,
        assignedTechId: tech1.id,
        scheduledDate: "2026-12-06",
        scheduledWindow: "Morning (09:00 AM – 12:00 PM)",
        adminNotes: "DEMO active workflow record.",
        timeline: {
          create: [
            {
              status: "NEW",
              note: "[DEMO] Urgent refrigerator request logged.",
              actorName: "Customer Portal",
              isCustomerVisible: true,
            },
            {
              status: "ESTIMATE_PENDING",
              note: "[DEMO] Technician inspecting defrost damper & sensor.",
              actorName: owner.name,
              isCustomerVisible: true,
            },
          ],
        },
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
