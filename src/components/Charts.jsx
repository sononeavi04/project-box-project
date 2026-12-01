import { compactInr } from '../lib/format'

export function BarChart({ data, valueKey = 'revenue', labelKey = 'label', height = 190 }) {
  const values = data.map((row) => Number(row[valueKey]) || 0)
  const max = Math.max(...values, 1)
  const width = 640
  const gap = 14
  const barWidth = (width - gap * (data.length - 1)) / Math.max(data.length, 1)

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[190px] w-full overflow-visible"
        role="img"
        aria-label="Revenue for the last eight weeks"
      >
        {[0.25, 0.5, 0.75, 1].map((ratio) => (
          <line
            key={ratio}
            x1="0"
            x2={width}
            y1={height - 44 - (height - 60) * ratio}
            y2={height - 44 - (height - 60) * ratio}
            stroke="#e6ebf3"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
        ))}
        {data.map((row, index) => {
          const value = Number(row[valueKey]) || 0
          const barHeight = Math.max(((height - 60) * value) / max, value > 0 ? 4 : 1)
          const x = index * (barWidth + gap)
          const y = height - 44 - barHeight
          return (
            <g key={`${row[labelKey]}-${index}`}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="6"
                fill="url(#barGradient)"
              >
                <title>{`${row[labelKey]}: ${compactInr(value)}`}</title>
              </rect>
              <text
                x={x + barWidth / 2}
                y={height - 26}
                textAnchor="middle"
                className="fill-navy-400 text-[11px] font-semibold"
              >
                {row[labelKey]}
              </text>
              <text
                x={x + barWidth / 2}
                y={y - 7}
                textAnchor="middle"
                className="fill-navy-700 text-[10px] font-bold"
              >
                {value > 0 ? compactInr(value) : ''}
              </text>
            </g>
          )
        })}
        <defs>
          <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}

export function Sparkline({ data, valueKey = 'bookings', labelKey = 'label' }) {
  const values = data.map((row) => Number(row[valueKey]) || 0)
  const max = Math.max(...values, 1)
  const width = 640
  const height = 140
  const step = width / Math.max(values.length - 1, 1)
  const points = values.map((value, index) => {
    const x = index * step
    const y = height - 30 - ((height - 50) * value) / max
    return [x, y]
  })
  const path = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x},${y}`).join(' ')
  const area = `${path} L${width},${height - 30} L0,${height - 30} Z`

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-[140px] w-full"
      role="img"
      aria-label="Bookings per week"
    >
      <defs>
        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#areaGradient)" />
      <path d={path} fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
      {points.map(([x, y], index) => (
        <g key={index}>
          <circle cx={x} cy={y} r="3.5" fill="#fff" stroke="#059669" strokeWidth="2" />
          <text
            x={x}
            y={height - 8}
            textAnchor="middle"
            className="fill-navy-400 text-[10px] font-semibold"
          >
            {data[index]?.[labelKey]}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function ProgressRow({ label, value, total, tone = 'brand' }) {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0
  const tones = {
    brand: 'bg-brand-500',
    mint: 'bg-mint-500',
    amber: 'bg-amber-400',
    navy: 'bg-navy-700',
    rose: 'bg-rose-400',
  }
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[12px]">
        <span className="font-semibold text-navy-700">{label}</span>
        <span className="font-bold text-navy-900">{value}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-navy-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${tones[tone] || tones.brand}`}
          style={{ width: `${Math.max(percentage, value > 0 ? 4 : 0)}%` }}
        />
      </div>
    </div>
  )
}
