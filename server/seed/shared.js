export const IMAGES = {
  boards: '/images/boards.jpg',
  sensors: '/images/sensors.jpg',
  robotics: '/images/robotics.jpg',
  motors: '/images/motors.jpg',
  iot: '/images/iot.jpg',
  comm: '/images/comm.jpg',
  power: '/images/power.jpg',
  kits: '/images/kits.jpg',
  testing: '/images/testing.jpg',
}

const DEFAULT_INCLUDED = {
  boards: ['Board with pre-soldered headers', 'USB data cable', 'Anti-static pouch', 'Quick-start card'],
  sensors: ['Sensor module', '4-pin dupont cable', 'Anti-static pouch'],
  robotics: ['Assembled module', 'Mounting hardware', 'Wiring guide card'],
  motors: ['Motor / driver module', 'Connecting wires', 'Data pinout card'],
  iot: ['Module with antenna where applicable', 'Jumper wires', 'Pinout reference card'],
  comm: ['Module with antenna', 'Dupont cables', 'Pinout reference card'],
  power: ['Adapter / module', 'Output cable', 'Safety instruction card'],
  kits: ['All components for the project', 'Breadboard and jumper wire set', 'Printed circuit guide', 'Carry case'],
  testing: ['Instrument', 'Test leads and probes', 'Protective cover', 'Calibration note'],
}

const DEFAULT_INSTRUCTIONS = {
  boards:
    'Power the board only through the USB port or the regulated VIN pin. Never connect more than 5V to the 3.3V logic pins. Return the board in its anti-static pouch with the USB cable.',
  sensors:
    'Power from the 3.3V or 5V rail depending on the label and keep signal wires away from motor cables. Do not force the connector pins; they bend easily.',
  robotics:
    'Mount the module with the supplied hardware and test it unloaded first. Keep the moving parts clear of cables before powering the servo or wheel motor.',
  motors:
    'Never connect a motor directly to the board pins — always go through the driver module. Match the supply voltage printed on the label and tighten the terminal screws by hand.',
  iot: 'Use a 3.3V tolerant supply and keep the antenna clear of metal surfaces for a stable signal. Disconnect power before moving jumper wires.',
  comm: 'Connect the module with the power off, then power it up with a supply that can handle the peak current. Keep the antenna straight and away from ground planes.',
  power:
    'Check polarity before plugging in and never exceed the rated load. Let the unit cool down before packing it back in its box.',
  kits:
    'Build the project step by step as listed in the printed guide. Test each block separately before wiring the full circuit, and pack every component back into its slot.',
  testing:
    'Only measure within the rated range printed on the instrument and discharge capacitors before probing. Return probes and leads together with the unit.',
}

export function product(input) {
  return {
    brand: 'ProjectBox Select',
    condition: 'Excellent',
    featured: false,
    image: IMAGES[input.category],
    included: DEFAULT_INCLUDED[input.category] ?? [],
    instructions: DEFAULT_INSTRUCTIONS[input.category] ?? '',
    ...input,
  }
}
