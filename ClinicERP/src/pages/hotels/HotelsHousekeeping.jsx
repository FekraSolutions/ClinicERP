import { useState, useEffect, useContext } from "react"
import { AuthContext } from "../../auth/AuthContext"

const API_URL = "https://clinic-erp-beta.vercel.app"

const STATUS_COLORS = {
  Available: "#16a34a",
  Occupied: "#2563eb",
  Dirty: "#dc2626",
  Cleaning: "#d97706",
  Maintenance: "#475569",
}

export default function HotelsHousekeeping() {
  const { user } = useContext(AuthContext)
  const [rooms, setRooms] = useState([])

  const fetchRooms = async () => {
    if (!user?.id) return
    const res = await fetch(`${API_URL}/hotels/rooms/${user.id}`)
    const data = await res.json()
    if (Array.isArray(data)) setRooms(data)
  }

  useEffect(() => {
    fetchRooms()
  }, [user?.id])

  const setStatus = async (roomId, status) => {
    await fetch(`${API_URL}/hotels/rooms/${roomId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    fetchRooms()
  }

  return (
    <div style={{ textAlign: "left" }}>
      <h2>🧹 Housekeeping Status Board</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px", marginTop: "16px" }}>
        {rooms.map((r) => (
          <div
            key={r.id}
            style={{
              border: `2px solid ${STATUS_COLORS[r.status] || "#cbd5e1"}`,
              borderRadius: "10px",
              padding: "16px",
              background: "#ffffff",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>Room {r.roomNumber}</h3>
              <span
                style={{
                  background: STATUS_COLORS[r.status] || "#64748b",
                  color: "#fff",
                  padding: "3px 8px",
                  borderRadius: "999px",
                  fontSize: "0.75rem",
                }}
              >
                {r.status}
              </span>
            </div>
            <p style={{ margin: "6px 0 12px 0", color: "#475569", fontSize: "0.9rem" }}>{r.roomType}</p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {r.status !== "Available" && (
                <button onClick={() => setStatus(r.id, "Available")} style={{ padding: "5px 8px", background: "#16a34a", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                  Ready
                </button>
              )}
              {r.status !== "Cleaning" && (
                <button onClick={() => setStatus(r.id, "Cleaning")} style={{ padding: "5px 8px", background: "#d97706", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                  Cleaning
                </button>
              )}
              {r.status !== "Dirty" && (
                <button onClick={() => setStatus(r.id, "Dirty")} style={{ padding: "5px 8px", background: "#dc2626", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                  Dirty
                </button>
              )}
              {r.status !== "Maintenance" && (
                <button onClick={() => setStatus(r.id, "Maintenance")} style={{ padding: "5px 8px", background: "#475569", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                  Maint.
                </button>
              )}
            </div>
          </div>
        ))}
        {rooms.length === 0 && <p style={{ color: "#64748b" }}>Add rooms first to see the housekeeping board.</p>}
      </div>
    </div>
  )
}
