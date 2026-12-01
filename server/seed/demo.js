import bcrypt from 'bcryptjs'
import { all, get, priceForDays, run } from '../db.js'

const iso = (date) => date.toISOString().slice(0, 10)
const dayOffset = (offset) => {
  const date = new Date()
  date.setUTCHours(9, 0, 0, 0)
  date.setUTCDate(date.getUTCDate() + offset)
  return iso(date)
}
const daysBetween = (start, end) =>
  Math.max(1, Math.round((new Date(end) - new Date(start)) / 86_400_000) + 1)

const STUDENTS = [
  {
    fullName: 'Aditi Sharma',
    email: 'aditi@student.in',
    mobile: '9876543210',
    college: 'Vishwakarma Institute of Technology, Pune',
    course: 'B.Tech — Electronics & Telecommunication',
    studentId: 'VIT-2022-0417',
  },
  {
    fullName: 'Rohan Verma',
    email: 'rohan@student.in',
    mobile: '9123456780',
    college: 'Government Polytechnic, Nagpur',
    course: 'Diploma — Electrical Engineering',
    studentId: 'GPN-2023-1122',
  },
  {
    fullName: 'Sneha Iyer',
    email: 'sneha@student.in',
    mobile: '9988776655',
    college: 'PSG College of Technology, Coimbatore',
    course: 'B.Sc. — Physics',
    studentId: 'PSG-2021-8890',
  },
  {
    fullName: 'Karan Patel',
    email: 'karan@student.in',
    mobile: '9090909090',
    college: 'Nirma University, Ahmedabad',
    course: 'B.Tech — Robotics & Automation',
    studentId: 'NU-2024-3301',
  },
]

const RENTALS = [
  {
    student: 'aditi@student.in',
    items: [
      ['arduino-uno-r3', 1],
      ['hc-sr04-ultrasonic', 2],
    ],
    start: -34,
    end: -27,
    status: 'Returned',
    method: 'Cash on Pickup',
    payment: 'Paid',
  },
  {
    student: 'aditi@student.in',
    items: [['iot-home-automation-kit', 1]],
    start: -6,
    end: 3,
    status: 'Rented',
    method: 'UPI on Pickup',
    payment: 'Paid',
  },
  {
    student: 'aditi@student.in',
    items: [['dht11-temperature-humidity', 2]],
    start: -48,
    end: -41,
    status: 'Returned',
    method: 'Cash on Pickup',
    payment: 'Paid',
  },
  {
    student: 'rohan@student.in',
    items: [
      ['2wd-robot-chassis', 1],
      ['l298n-motor-driver', 1],
    ],
    start: -9,
    end: -2,
    status: 'Return Requested',
    method: 'UPI on Pickup',
    payment: 'Paid',
  },
  {
    student: 'sneha@student.in',
    items: [['digital-multimeter', 1]],
    start: 2,
    end: 9,
    status: 'Approved',
    method: 'Cash on Pickup',
    payment: 'Pending',
  },
  {
    student: 'karan@student.in',
    items: [['hc05-bluetooth-module', 1]],
    start: 4,
    end: 11,
    status: 'Pending Approval',
    method: 'Cash on Pickup',
    payment: 'Pending',
  },
  {
    student: 'rohan@student.in',
    items: [['esp32-devkit-v1', 1]],
    start: -1,
    end: 6,
    status: 'Ready for Pickup',
    method: 'UPI on Pickup',
    payment: 'Paid',
  },
  {
    student: 'sneha@student.in',
    items: [['raspberry-pi-4-2gb', 1]],
    start: -12,
    end: -4,
    status: 'Rented',
    method: 'UPI on Pickup',
    payment: 'Paid',
  },
  {
    student: 'karan@student.in',
    items: [['line-follower-robot-kit', 1]],
    start: -20,
    end: -12,
    status: 'Returned',
    method: 'Cash on Pickup',
    payment: 'Paid',
  },
  {
    student: 'aditi@student.in',
    items: [['nema17-stepper-motor', 1]],
    start: 6,
    end: 13,
    status: 'Cancelled',
    method: 'Cash on Pickup',
    payment: 'Pending',
  },
  {
    student: 'sneha@student.in',
    items: [
      ['sg90-micro-servo', 2],
      ['arduino-mega-2560', 1],
    ],
    start: -16,
    end: -8,
    status: 'Returned',
    method: 'Cash on Pickup',
    payment: 'Paid',
  },
]

function addDaysToToday(offset) {
  const date = new Date()
  date.setUTCHours(9, 0, 0, 0)
  date.setUTCDate(date.getUTCDate() + offset)
  return date
}

export function seedDemoAccounts() {
  const adminExists = get("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
  if (!adminExists) {
    run(
      `INSERT INTO users (role, full_name, email, mobile, college, course, student_id, password_hash)
       VALUES ('admin', ?, ?, ?, ?, ?, ?, ?)`,
      'Nikhil Rao',
      'admin@projectbox.in',
      '9000012345',
      'ProjectBox Operations',
      'Platform Administrator',
      'ADMIN-001',
      bcrypt.hashSync('Admin@123', 10),
    )
    console.log('[seed] admin account created (admin@projectbox.in)')
  }

  if (get('SELECT COUNT(*) AS count FROM users WHERE role = ?', 'student').count > 0) return

  const passwordHash = bcrypt.hashSync('Student@123', 10)
  for (const student of STUDENTS) {
    run(
      `INSERT INTO users (role, full_name, email, mobile, college, course, student_id, password_hash)
       VALUES ('student', ?, ?, ?, ?, ?, ?, ?)`,
      student.fullName,
      student.email,
      student.mobile,
      student.college,
      student.course,
      student.studentId,
      passwordHash,
    )
  }

  let counter = 0
  for (const rental of RENTALS) {
    const student = get('SELECT id FROM users WHERE email = ?', rental.student)
    if (!student) continue
    const startDate = dayOffset(rental.start)
    const endDate = dayOffset(rental.end)
    const days = daysBetween(startDate, endDate)

    const lines = rental.items
      .map(([slug, quantity]) => {
        const product = get('SELECT * FROM products WHERE slug = ?', slug)
        if (!product) return null
        return {
          product,
          quantity,
          lineAmount: priceForDays(days, product.daily_price, product.weekly_price) * quantity,
          depositAmount: product.deposit * quantity,
        }
      })
      .filter(Boolean)

    const rentalAmount = lines.reduce((sum, line) => sum + line.lineAmount, 0)
    const depositAmount = lines.reduce((sum, line) => sum + line.depositAmount, 0)
    const totalAmount = rentalAmount + depositAmount
    counter += 1
    const code = `PB-${new Date().getFullYear()}-${String(1040 + counter).padStart(4, '0')}`
    const createdAt = addDaysToToday(rental.start - 1).toISOString().slice(0, 19).replace('T', ' ')

    run(
      `INSERT INTO rentals
        (code, user_id, start_date, end_date, days, rental_amount, deposit_amount, additional_charges,
         total_amount, status, payment_method, payment_status, pickup_location, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`,
      code,
      student.id,
      startDate,
      endDate,
      days,
      rentalAmount,
      depositAmount,
      totalAmount,
      rental.status,
      rental.method,
      rental.payment,
      'ProjectBox Lab Store, Block C, Ground Floor',
      createdAt,
      createdAt,
    )
    const rentalId = get('SELECT id FROM rentals WHERE code = ?', code).id

    for (const line of lines) {
      run(
        `INSERT INTO rental_items (rental_id, product_id, quantity, daily_price, weekly_price, line_amount, deposit_amount)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        rentalId,
        line.product.id,
        line.quantity,
        line.product.daily_price,
        line.product.weekly_price,
        line.lineAmount,
        line.depositAmount,
      )
    }

    run(
      `INSERT INTO payments (rental_id, user_id, amount, method, status, reference, paid_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      rentalId,
      student.id,
      totalAmount,
      rental.method,
      rental.payment,
      rental.payment === 'Paid' ? `PB-MAN-${1000 + counter}` : null,
      rental.payment === 'Paid' ? createdAt : null,
    )
  }

  console.log(`[seed] ${STUDENTS.length} demo students with ${RENTALS.length} rental records`)
  if (all('SELECT id FROM rentals LIMIT 1').length) {
    console.log('[seed] demo data ready')
  }
}
