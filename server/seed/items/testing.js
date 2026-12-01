import { product } from '../shared.js'

export const testing = [
  product({
    slug: 'digital-multimeter',
    name: 'Digital Multimeter (DT-830D)',
    category: 'testing',
    brand: 'Generic',
    tagline: 'Voltage, current, resistance and continuity in one meter.',
    description:
      'Every lab bench needs one. This compact meter measures DC/AC voltage, current, resistance and diode continuity, and doubles as a cable tester for your jumper wires.',
    dailyPrice: 29,
    weeklyPrice: 145,
    deposit: 800,
    totalStock: 8,
    specs: [
      ['DC voltage', '200 mV – 1000V'],
      ['AC voltage', '200V – 750V'],
      ['DC current', '200 µA – 10A'],
      ['Resistance', '200 Ω – 2 MΩ'],
      ['Extras', 'Continuity and diode test'],
    ],
    included: ['Multimeter', 'Red and black probes', '9V battery', 'Protective pouch', 'User note'],
    instructions:
      'Select the correct range before measuring and never probe mains with the leads in the current socket. Switch the dial to OFF before packing the meter.',
  }),
  product({
    slug: 'dso138-oscilloscope',
    name: 'DSO138 Digital Oscilloscope Kit',
    category: 'testing',
    brand: 'JYE Tech',
    tagline: 'A pocket oscilloscope for watching sensor and PWM waveforms.',
    description:
      'An assembled 2.4-inch oscilloscope kit that lets you actually see the signals your code produces. Great for debugging PWM, UART and sensor timing in a project viva.',
    dailyPrice: 129,
    weeklyPrice: 649,
    deposit: 2000,
    totalStock: 3,
    condition: 'Excellent',
    specs: [
      ['Bandwidth', '200 kHz'],
      ['Sample rate', '1 MSa/s'],
      ['Channels', '1'],
      ['Display', '2.4 inch TFT'],
      ['Input range', '10 mV – 5V per division'],
      ['Probe', '10× probe included'],
    ],
    instructions:
      'Never exceed 50V on the input and use the 10× probe for anything above 5V. Keep the screen away from moisture and return the probe attached.',
  }),
  product({
    slug: 'soldering-station-60w',
    name: 'Soldering Station 60W with Stand',
    category: 'testing',
    brand: 'Generic',
    tagline: 'Adjustable temperature iron for clean joints on your board.',
    description:
      'A temperature-controlled 60W station with a ceramic heater, sponge and brass wool. Needed whenever a project moves from breadboard to perfboard.',
    dailyPrice: 69,
    weeklyPrice: 349,
    deposit: 1200,
    totalStock: 5,
    specs: [
      ['Power', '60W'],
      ['Temperature', '200 – 450 °C adjustable'],
      ['Heating', 'Ceramic element'],
      ['Tips', 'Conical and chisel included'],
      ['Extras', 'Stand, sponge, brass wool'],
    ],
    included: ['Soldering station', 'Iron with cable', '2 spare tips', 'Stand with sponge', 'Brass wool', 'Safety card'],
    instructions:
      'Always return the iron to its stand and switch off after use. Solder only in a ventilated area, and never touch the metal shaft until it has cooled completely.',
  }),
  product({
    slug: 'bench-power-supply',
    name: 'Adjustable Bench Power Supply 30V/5A',
    category: 'testing',
    brand: 'Generic',
    tagline: 'Stable, current-limited output for testing your circuit safely.',
    description:
      'A single-output bench supply with fine voltage and current control plus current limiting — the safest way to power a new circuit for the first time.',
    dailyPrice: 149,
    weeklyPrice: 749,
    deposit: 2500,
    totalStock: 3,
    condition: 'Excellent',
    specs: [
      ['Output', '0 – 30V DC'],
      ['Current', '0 – 5A adjustable'],
      ['Display', 'Dual LED voltage / current'],
      ['Modes', 'CV and CC with limiting'],
      ['Protection', 'Overload, over-temperature'],
    ],
    instructions:
      'Set the current limit low before connecting a new board. Switch off the output before changing any leads, and return both test leads with the unit.',
  }),
  product({
    slug: 'component-tester',
    name: 'Digital Component Tester (LCR-T4)',
    category: 'testing',
    brand: 'Generic',
    tagline: 'Identifies transistors, capacitors, resistors and diodes instantly.',
    description:
      'Clip any component into the ZIF socket and the tester identifies it, its pinout and its value. A huge time saver during hardware debugging sessions.',
    dailyPrice: 59,
    weeklyPrice: 299,
    deposit: 900,
    totalStock: 4,
    specs: [
      ['Tests', 'Resistors, capacitors, inductors, diodes, BJT, MOSFET'],
      ['Display', '128 × 64 LCD'],
      ['Supply', '9V battery'],
      ['Capacitance', '25 pF – 100 mF'],
      ['Extras', 'ESR and frequency measurement'],
    ],
  }),
]
