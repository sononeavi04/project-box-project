import { all, get, run } from '../db.js'
import { categories } from './categories.js'
import { boards } from './items/boards.js'
import { sensors } from './items/sensors.js'
import { robotics } from './items/robotics.js'
import { motors } from './items/motors.js'
import { iot } from './items/iot.js'
import { comm } from './items/comm.js'
import { power } from './items/power.js'
import { kits } from './items/kits.js'
import { testing } from './items/testing.js'
import { seedDemoAccounts } from './demo.js'

const CATEGORY_SLUG = {
  boards: 'development-boards',
  sensors: 'sensors-modules',
  robotics: 'robotics-components',
  motors: 'motors-drivers',
  iot: 'iot-components',
  comm: 'communication-modules',
  power: 'power-supply',
  kits: 'project-kits',
  testing: 'testing-equipment',
}

export const products = [
  ...boards,
  ...sensors,
  ...robotics,
  ...motors,
  ...iot,
  ...comm,
  ...power,
  ...kits,
  ...testing,
]

export function seedDatabase() {
  const categoryCount = get('SELECT COUNT(*) AS count FROM categories').count

  if (categoryCount === 0) {
    for (const category of categories) {
      run(
        'INSERT INTO categories (slug, name, tagline, image, sort_order) VALUES (?, ?, ?, ?, ?)',
        category.slug,
        category.name,
        category.tagline,
        category.image,
        category.sortOrder,
      )
    }
    console.log(`[seed] inserted ${categories.length} categories`)
  }

  const productCount = get('SELECT COUNT(*) AS count FROM products').count
  if (productCount === 0) {
    const bySlug = new Map(all('SELECT id, slug FROM categories').map((row) => [row.slug, row.id]))
    for (const item of products) {
      run(
        `INSERT INTO products
          (slug, name, category_id, tagline, description, specs, included, instructions, image, brand,
           condition, daily_price, weekly_price, deposit, total_stock, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        item.slug,
        item.name,
        bySlug.get(CATEGORY_SLUG[item.category] ?? item.category),
        item.tagline,
        item.description,
        JSON.stringify(item.specs ?? []),
        JSON.stringify(item.included ?? []),
        item.instructions,
        item.image,
        item.brand,
        item.condition,
        item.dailyPrice,
        item.weeklyPrice,
        item.deposit,
        item.totalStock,
        item.featured ? 1 : 0,
      )
    }
    console.log(`[seed] inserted ${products.length} products`)
  }

  seedDemoAccounts()
}
