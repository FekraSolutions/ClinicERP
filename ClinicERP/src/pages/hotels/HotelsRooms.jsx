import { useState, useEffect, useContext } from "react"
import { AuthContext } from "../../auth/AuthContext"

const API_URL = "https://clinic-erp-beta.vercel.app"
const STATUS_OPTIONS = ["Available", "Occupied", "Dirty", "Cleaning", "Maintenance"]

export default function HotelsRooms() {
  const { user } = useContext(AuthContext)
  const [rooms, setRooms] = useState([])
  const [form, setForm] = useState({ roomNumber: "", roomType: "Single", nightlyRate: "", status: "Available" })
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchRooms = async () => {
    if (!user?.id) return
    const res = await fetch(`${API_URL}/hotels/rooms/${user.id}`)
    const data = await res.json()
    if (Array.isArray(data)) setRooms(data)
  }

  useEffect(() => {
    fetchRooms()
  }, [user?.id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.roomNumber || !form.nightlyRate) return alert("Room number and rate are required")
    setLoading(true)
    try {
      const url = editingId ? `${API_URL}/hotels/rooms/${editingId}` : `${API_URL}/hotels/rooms/${user.id}`
      const method = editingId ? "PUT" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error("Save failed")
      setForm({ roomNumber: "", roomType: "Single", nightlyRate: "", status: "Available" })
      setEditingId(null)
      fetchRooms()
    } catch {
      alert("Error saving room")
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (room) => {
    setEditingId(room.id)
    setForm({
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      nightlyRate: room.nightlyRate,
      status: room.status,
    })
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this room?")) return
    const res = await fetch(`${API_URL}/hotels/rooms/${id}`, { method: "DELETE" })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      return alert(err.error || "Cannot delete room")
    }
    fetchRooms()
  }

  return (
    <div style={{ textAlign: "left" }}>
      <h2>🏨 Rooms & Rates</h2>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "24px", alignItems: "center" }}>
        <input
          placeholder="Room # (e.g. 101)"
          value={form.roomNumber}
          onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
          style={{ padding: "8px", width: "140px" }}
        />
        <input
          placeholder="Type (Single / Double / Suite)"
          value={form.roomType}
          onChange={(e) => setForm({ ...form, roomType: e.target.value })}
          style={{ padding: "8px", width: "200px" }}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Nightly Rate"
          value={form.nightlyRate}
          onChange={(e) => setForm({ ...form, nightlyRate: e.target.value })}
          style={{ padding: "8px", width: "130px" }}
        />
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          style={{ padding: "8px" }}
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button type="submit" disabled={loading} style={{ padding: "8px 16px", background: "#1e293b", color: "#fff", border: "none", cursor: "pointer" }}>
          {editingId ? "Update Room" : "Add Room"}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null)
              setForm({ roomNumber: "", roomType: "Single", nightlyRate: "", status: "Available" })
            }}
            style={{ padding: "8px 12px", cursor: "pointer" }}
          >
            Cancel
          </button>
        )}
      </form>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
            <th style={{ padding: "10px", border: "1px solid #cbd5e1" }}>Room #</th>
            <th style={{ padding: "10px", border: "1px solid #cbd5e1" }}>Type</th>
            <th style={{ padding: "10px", border: "1px solid #cbd5e1" }}>Nightly Rate</th>
            <th style={{ padding: "10px", border: "1px solid #cbd5e1" }}>Status</th>
            <th style={{ padding: "10px", border: "1px solid #cbd5e1" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((r) => (
            <tr key={r.id}>
              <td style={{ padding: "10px", border: "1px solid #cbd5e1", fontWeight: "bold" }}>{r.roomNumber}</td>
              <td style={{ padding: "10px", border: "1px solid #cbd5e1" }}>{r.roomType}</td>
              <td style={{ padding: "10px", border: "1px solid #cbd5e1" }}>{Number(r.nightlyRate).toFixed(2)}</td>
              <td style={{ padding: "10px", border: "1px solid #cbd5e1" }}>{r.status}</td>
              <td style={{ padding: "10px", border: "1px solid #cbd5e1", display: "flex", gap: "8px" }}>
                <button onClick={() => handleEdit(r)} style={{ padding: "4px 10px", cursor: "pointer" }}>Edit</button>
                <button onClick={() => handleDelete(r.id)} style={{ padding: "4px 10px", background: "#ef4444", color: "#fff", border: "none", cursor: "pointer" }}>Delete</button>
              </td>
            </tr>
          ))}
          {rooms.length === 0 && (
            <tr>
              <td colSpan="5" style={{ padding: "16px", textAlign: "center", color: "#64748b" }}>No rooms added yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
