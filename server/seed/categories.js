import { IMAGES } from './shared.js'

export const categories = [
  {
    slug: 'development-boards',
    name: 'Arduino & Development Boards',
    tagline: 'Uno, Mega, Nano, ESP32, Raspberry Pi and more — ready to code from day one.',
    image: IMAGES.boards,
    sortOrder: 1,
  },
  {
    slug: 'sensors-modules',
    name: 'Sensors & Modules',
    tagline: 'Ultrasonic, temperature, motion, gas and IMU modules for every experiment.',
    image: IMAGES.sensors,
    sortOrder: 2,
  },
  {
    slug: 'robotics-components',
    name: 'Robotics Components',
    tagline: 'Servos, chassis, wheels and arms for line followers and robot builds.',
    image: IMAGES.robotics,
    sortOrder: 3,
  },
  {
    slug: 'motors-drivers',
    name: 'Motors & Motor Drivers',
    tagline: 'DC, stepper and brushless motors with matched driver boards.',
    image: IMAGES.motors,
    sortOrder: 4,
  },
  {
    slug: 'iot-components',
    name: 'IoT Components',
    tagline: 'Wi-Fi boards, relays and cloud-ready modules for smart projects.',
    image: IMAGES.iot,
    sortOrder: 5,
  },
  {
    slug: 'communication-modules',
    name: 'Communication Modules',
    tagline: 'Bluetooth, GSM, LoRa, RF and RFID kits for connected prototypes.',
    image: IMAGES.comm,
    sortOrder: 6,
  },
  {
    slug: 'power-supply',
    name: 'Power Supply & Batteries',
    tagline: 'Adapters, converters, Li-ion packs and safe charging modules.',
    image: IMAGES.power,
    sortOrder: 7,
  },
  {
    slug: 'project-kits',
    name: 'Complete Project Kits',
    tagline: 'Everything a final-year demo needs, packed in one carry case.',
    image: IMAGES.kits,
    sortOrder: 8,
  },
  {
    slug: 'testing-equipment',
    name: 'Testing & Measurement',
    tagline: 'Multimeters, oscilloscopes, soldering stations and bench supplies.',
    image: IMAGES.testing,
    sortOrder: 9,
  },
]
