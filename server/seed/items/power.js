import { product } from '../shared.js'

export const power = [
  product({
    slug: '12v-2a-adapter',
    name: '12V 2A DC Power Adapter',
    category: 'power',
    brand: 'Generic',
    tagline: 'Clean 12V supply for motors, relays and drivers.',
    description:
      'A regulated 12V adapter with a 5.5 mm barrel jack and screw-terminal adapter. Recommended whenever a project drives motors or relays that would overload a USB supply.',
    dailyPrice: 19,
    weeklyPrice: 95,
    deposit: 300,
    totalStock: 20,
    specs: [
      ['Output', '12V DC, 2A'],
      ['Input', '100 – 240V AC'],
      ['Connector', '5.5 × 2.1 mm barrel'],
      ['Cable length', '1.2 m'],
      ['Protection', 'Short circuit and over-current'],
    ],
    included: ['12V 2A adapter', 'Barrel to screw-terminal adapter', 'Safety card'],
  }),
  product({
    slug: 'lm2596-buck-converter',
    name: 'LM2596 Adjustable Buck Converter',
    category: 'power',
    brand: 'Generic',
    tagline: 'Step 12V down to any voltage between 1.25V and 35V.',
    description:
      'A compact switching regulator for powering logic boards from a higher-voltage battery or adapter. Output is set with a multi-turn potentiometer and read on your multimeter.',
    dailyPrice: 22,
    weeklyPrice: 110,
    deposit: 200,
    totalStock: 25,
    specs: [
      ['Input', '4V – 35V DC'],
      ['Output', '1.25V – 35V adjustable'],
      ['Current', 'Up to 3A (2A continuous)'],
      ['Efficiency', 'Up to 92%'],
      ['Switching', '150 kHz'],
    ],
    instructions:
      'Set the output voltage with a multimeter before connecting your board. Never short the output terminals and keep the module ventilated above 1.5A.',
  }),
  product({
    slug: '18650-battery-pack',
    name: '18650 Li-ion Battery Pack (2S)',
    category: 'power',
    brand: 'Generic',
    tagline: '7.4V rechargeable pack with holder and protection board.',
    description:
      'A portable power source for robots and field projects, supplied charged with a protection board and a 2-cell holder. Charge only with the supplied module.',
    dailyPrice: 35,
    weeklyPrice: 175,
    deposit: 500,
    totalStock: 18,
    condition: 'Good',
    specs: [
      ['Configuration', '2S1P, 7.4V nominal'],
      ['Capacity', '2200 mAh per cell'],
      ['Protection', 'Over-charge, over-discharge, short circuit'],
      ['Output', 'DC jack + bare wire leads'],
      ['Cycles', '300+'],
    ],
    instructions:
      'Never discharge below 6V or leave the pack charging unattended. Stop using a cell that swells or heats up and hand it to the lab staff immediately.',
  }),
  product({
    slug: 'tp4056-charging-module',
    name: 'TP4056 Li-ion Charging Module',
    category: 'power',
    brand: 'Generic',
    tagline: 'Safe single-cell charging with protection circuitry.',
    description:
      'A micro-USB charging board with DW01 protection for single 18650 cells. Small, reliable and standard in battery-powered student projects.',
    dailyPrice: 15,
    weeklyPrice: 75,
    deposit: 150,
    totalStock: 25,
    specs: [
      ['Input', '5V micro USB'],
      ['Charge current', '1A (adjustable)'],
      ['Battery', 'Single 3.7V Li-ion'],
      ['Protection', 'Over-charge, over-discharge, over-current'],
      ['Indicators', 'Charging / full LEDs'],
    ],
  }),
  product({
    slug: 'smps-5v-10a',
    name: '5V 10A Switch Mode Power Supply',
    category: 'power',
    brand: 'Generic',
    tagline: 'Bench-grade 5V rail for LED matrices and servo arrays.',
    description:
      'When a phone charger is not enough: this enclosed SMPS delivers a steady 5V at 10A for LED panels, multiple servos and test rigs, with screw terminals for output.',
    dailyPrice: 59,
    weeklyPrice: 299,
    deposit: 700,
    totalStock: 8,
    condition: 'Excellent',
    specs: [
      ['Output', '5V DC, 10A (50W)'],
      ['Input', '110 – 240V AC'],
      ['Terminals', 'Screw type, L / N / PE / +V / -V'],
      ['Cooling', 'Aluminium case, vented'],
      ['Protection', 'Overload and short circuit'],
    ],
    instructions:
      'This unit connects to mains power and must be wired by lab staff or a supervisor. Keep the terminals covered and switch off at the socket before changing any connection.',
  }),
]
