// The classification tree. Exactly 3 levels: Category > Subcategory > Part.
// Edit freely — this is the single source of truth for both the prompt sent
// to Gemini and the validation of its response.

const TAXONOMY = {
  "Body": {
    "Exterior": [
      "Door Handle", "Bumper", "Spoiler", "Windshield", "Side Mirror",
      "Headlight", "Taillight", "Fender", "Hood", "Grille", "Window Glass",
    ],
    "Interior": [
      "Seat", "Gauge Cluster", "Dashboard Trim", "Center Console",
      "Door Panel", "Steering Wheel", "Sun Visor", "Floor Mat",
      "AC Vent", "AC Control Panel",
    ],
  },
  "Engine & Transmission": {
    "Filters": ["Oil Filter", "Air Filter", "Fuel Filter", "Cabin Filter"],
    "Ignition": ["Spark Plug", "Ignition Coil", "Glow Plug"],
    "Belts & Chains": ["Drive Belt", "Timing Belt", "Timing Chain", "Serpentine Belt"],
    "Cooling": ["Radiator", "Radiator Fan", "Water Pump", "Thermostat"],
    "Transmission": ["Clutch Kit", "Transmission Filter", "Torque Converter", "Gearbox Mount"],
  },
  "Drivetrain": {
    "Suspension": ["Shock Absorber", "Strut", "Coil Spring", "Control Arm", "Control Arm Bushing", "Sway Bar Link"],
    "Steering": ["Tie Rod End", "Steering Rack", "Power Steering Pump"],
    "Differential & Axles": ["Differential", "CV Joint", "Axle Boot", "Drive Shaft"],
    "Brakes": ["Brake Pad", "Brake Disc", "Brake Caliper", "Brake Line", "Brake Booster"],
    "Wheels & Tires": ["Tire", "Wheel Bearing", "Wheel Rim"],
  },
  "Electrical": {
    "Power & Wiring": ["Fuse", "Fuse Box", "Wiring Harness", "Battery", "Relay"],
    "Switches & Controls": ["Power Window Switch", "Ignition Switch", "Headlight Switch", "Button / Knob"],
    "Displays & Infotainment": ["Instrument Display", "Infotainment Screen", "Speedometer"],
    "Audio": ["Speaker", "Amplifier", "Head Unit", "Subwoofer"],
    "Connectors": ["Electrical Plug / Connector", "Sensor Connector"],
  },
};

// Renders the tree as plain text for embedding in the Gemini prompt.
function renderTaxonomyForPrompt() {
  const lines = [];
  for (const [category, subs] of Object.entries(TAXONOMY)) {
    lines.push(`- ${category}`);
    for (const [sub, parts] of Object.entries(subs)) {
      lines.push(`  - ${sub}: ${parts.join(", ")}`);
    }
  }
  return lines.join("\n");
}

// Confirms a (category, subcategory, part) triple is a real path in the tree.
function isValidPath(category, subcategory, part) {
  const subs = TAXONOMY[category];
  if (!subs) return false;
  const parts = subs[subcategory];
  if (!parts) return false;
  return parts.includes(part);
}

module.exports = { TAXONOMY, renderTaxonomyForPrompt, isValidPath };
