import { useEffect, useMemo, useState } from 'react'
import { Search, ShieldCheck, ShieldOff } from 'lucide-react'
import { api } from '../../lib/api'
import { useToast } from '../../context/ToastContext.jsx'
import { formatDate, inr } from '../../lib/format'
import StatusBadge from '../../components/StatusBadge.jsx'

export default function AdminStudents() {
  const toast = useToast()
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    api
      .get('/admin/students')
      .then((data) => setStudents(data.students))
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    if (!needle) return students
    return students.filter((student) =>
      [student.fullName, student.email, student.college, student.studentId]
        .join(' ')
        .toLowerCase()
        .includes(needle),
    )
  }, [students, search])

  const toggleStatus = async (student) => {
    const next = student.status === 'active' ? 'blocked' : 'active'
    if (
      next === 'blocked' &&
      !window.confirm(
        `Suspend ${student.fullName}? They will not be able to sign in or book new rentals.`,
      )
    )
      return
    try {
      const data = await api.patch(`/admin/students/${student.id}/status`, { status: next })
      toast.success(data.message)
      load()
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
        <div className="relative min-w-[200px] flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, email, college or student ID"
            className="input py-2 pl-9 text-[13px]"
          />
        </div>
        <span className="rounded-lg bg-navy-50 px-3 py-2 text-[12px] font-bold text-navy-700">
          {filtered.length} student(s)
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-[12.5px]">
            <thead className="bg-navy-50/80 text-[10.5px] uppercase tracking-wide text-navy-500">
              <tr>
                <th className="px-4 py-3 font-bold">Student</th>
                <th className="px-4 py-3 font-bold">College / course</th>
                <th className="px-4 py-3 font-bold">Student ID</th>
                <th className="px-4 py-3 font-bold">Rentals</th>
                <th className="px-4 py-3 font-bold">Spend</th>
                <th className="px-4 py-3 font-bold">Joined</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 text-right font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-navy-500">
                    Loading students…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-navy-500">
                    No students found.
                  </td>
                </tr>
              ) : (
                filtered.map((student) => (
                  <tr key={student.id} className="hover:bg-navy-50/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-900">{student.fullName}</p>
                      <p className="text-[10.5px] text-navy-400">{student.email}</p>
                      <p className="text-[10.5px] text-navy-400">{student.mobile}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-navy-700">{student.college}</p>
                      <p className="text-[10.5px] text-navy-400">{student.course}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11.5px] text-navy-600">
                      {student.studentId}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-900">{student.rentalCount}</p>
                      <p className="text-[10.5px] text-navy-400">{student.activeCount} active</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-navy-900">
                      {inr(student.totalSpend)}
                    </td>
                    <td className="px-4 py-3 text-navy-600">{formatDate(student.createdAt)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={student.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(student)}
                        className={`btn btn-sm ${
                          student.status === 'active'
                            ? 'border border-navy-200 bg-white text-rose-600 hover:border-rose-300 hover:bg-rose-50'
                            : 'btn-primary'
                        }`}
                      >
                        {student.status === 'active' ? (
                          <>
                            <ShieldOff size={13} /> Suspend
                          </>
                        ) : (
                          <>
                            <ShieldCheck size={13} /> Activate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
