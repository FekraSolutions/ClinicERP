import { useState, useEffect, useContext, useMemo } from "react"
import { AuthContext } from "../../auth/AuthContext"

const API_URL = "https://clinic-erp-beta.vercel.app"

export default function HotelsFrontDesk() {
  const { user } = useContext(AuthContext)
  const [rooms, setRooms] = useState([])
  const [stays, setStays] = useState([])

  const today = new Date().toISOString().split("T")[0]
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0]

  const [form, setForm] = useState({
    roomId: "",
    guestName: "",
    guestPhone: "",
    guestIdNumber: "",
    guestEmail: "",
    checkIn: today,
    checkOut: tomorrow,
    nightlyRate: "",
    discount: "0",
    paid: "0",
    payMethod: "Cash",
    status: "CheckedIn",
  })

  const loadData = async () => {
    if (!user?.id) return
    const [rRes, sRes] = await Promise.all([
      fetch(`${API_URL}/hotels/rooms/${user.id}`),
      fetch(`${API_URL}/hotels/stays/${user.id}`),
    ])
    const [rData, sData] = await Promise.all([rRes.json(), sRes.json()])
    if (Array.isArray(rData)) setRooms(rData)
    if (Array.isArray(sData)) setStays(sData)
  }

  useEffect(() => {
    loadData()
  }, [user?.id])

  // Build unique guest directory for autofill
  const knownGuests = useMemo(() => {
    const map = new Map()
    stays.forEach((s) => {
      if (s.guestName && !map.has(s.guestName.toLowerCase())) {
        map.set(s.guestName.toLowerCase(), {
          guestName: s.guestName,
          guestPhone: s.guestPhone || "",
          guestIdNumber: s.guestIdNumber || "",
          guestEmail: s.guestEmail || "",
        })
      }
    })
    return Array.from(map.values())
  }, [stays])

  const handleGuestNameChange = (value) => {
    const match = knownGuests.find((g) => g.guestName.toLowerCase() === value.toLowerCase())
    if (match) {
      setForm((prev) => ({
        ...prev,
        guestName: match.guestName,
        guestPhone: match.guestPhone,
        guestIdNumber: match.guestIdNumber,
        guestEmail: match.guestEmail,
      }))
    } else {
      setForm((prev) => ({ ...prev, guestName: value }))
    }
  }

  const handleRoomChange = (roomId) => {
    const room = rooms.find((r) => String(r.id) === String(roomId))
    setForm((prev) => ({
      ...prev,
      roomId,
      nightlyRate: room ? String(room.nightlyRate) : prev.nightlyRate,
    }))
  }

  const nights = useMemo(() => {
    const diff = Math.ceil((new Date(form.checkOut) - new Date(form.checkIn)) / 86400000)
    return diff > 0 ? diff : 1
  }, [form.checkIn, form.checkOut])

  const roomTotal = nights * parseFloat(form.nightlyRate || 0)
  const grandTotal = Math.max(roomTotal - parseFloat(form.discount || 0), 0)
  const remaining = Math.max(grandTotal - parseFloat(form.paid || 0), 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.roomId || !form.guestName) return alert("Please select a room and enter guest name")
    const res = await fetch(`${API_URL}/hotels/stays/${user.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (!res.ok) return alert("Failed to save reservation / check-in")
    setForm({
      roomId: "",
      guestName: "",
      guestPhone: "",
      guestIdNumber: "",
      guestEmail: "",
      checkIn: today,
      checkOut: tomorrow,
      nightlyRate: "",
      discount: "0",
      paid: "0",
      payMethod: "Cash",
      status: "CheckedIn",
    })
    loadData()
  }

  const updateStayStatus = async (stayId, status) => {
    await fetch(`${API_URL}/hotels/stays/${stayId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    loadData()
  }

  return (
    <div style={{ textAlign: "left" }}>
      <h2>🛎️ Front Desk — Reservations & Check-In</h2>

      <datalist id="hotel-guests-list">
        {knownGuests.map((g, i) => (
          <option key={i} value={g.guestName} />
        ))}
      </datalist>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "10px",
          padding: "16px",
          background: "#f8fafc",
          border: "1px solid #cbd5e1",
          borderRadius: "8px",
          marginBottom: "24px",
        }}
      >
        <select value={form.roomId} onChange={(e) => handleRoomChange(e.target.value)} style={{ padding: "8px" }}>
          <option value="">Select Room</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              Room {r.roomNumber} ({r.roomType}) - {r.status} - {r.nightlyRate}
            </option>
          ))}
        </select>

        <input
          list="hotel-guests-list"
          placeholder="Guest Name"
          value={form.guestName}
          onChange={(e) => handleGuestNameChange(e.target.value)}
          style={{ padding: "8px" }}
        />
        <input
          placeholder="Phone"
          value={form.guestPhone}
          onChange={(e) => setForm({ ...form, guestPhone: e.target.value })}
          style={{ padding: "8px" }}
        />
        <input
          placeholder="ID / Passport #"
          value={form.guestIdNumber}
          onChange={(e) => setForm({ ...form, guestIdNumber: e.target.value })}
          style={{ padding: "8px" }}
        />
        <input
          type="email"
          placeholder="Email (optional)"
          value={form.guestEmail}
          onChange={(e) => setForm({ ...form, guestEmail: e.target.value })}
          style={{ padding: "8px" }}
        />
        <input
          type="date"
          value={form.checkIn}
          onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
          style={{ padding: "8px" }}
        />
        <input
          type="date"
          value={form.checkOut}
          onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
          style={{ padding: "8px" }}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Nightly Rate"
          value={form.nightlyRate}
          onChange={(e) => setForm({ ...form, nightlyRate: e.target.value })}
          style={{ padding: "8px" }}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Discount"
          value={form.discount}
          onChange={(e) => setForm({ ...form, discount: e.target.value })}
          style={{ padding: "8px" }}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Deposit / Paid"
          value={form.paid}
          onChange={(e) => setForm({ ...form, paid: e.target.value })}
          style={{ padding: "8px" }}
        />
        <select value={form.payMethod} onChange={(e) => setForm({ ...form, payMethod: e.target.value })} style={{ padding: "8px" }}>
          <option value="Cash">Cash</option>
          <option value="Card">Card</option>
          <option value="Transfer">Bank Transfer</option>
        </select>
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} style={{ padding: "8px" }}>
          <option value="CheckedIn">Check-In Now</option>
          <option value="Reserved">Reservation</option>
        </select>

        <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "8px" }}>
          <div>
            <strong>Nights:</strong> {nights} &nbsp;|&nbsp;
            <strong>Room Total:</strong> {roomTotal.toFixed(2)} &nbsp;|&nbsp;
            <strong>Grand Total:</strong> {grandTotal.toFixed(2)} &nbsp;|&nbsp;
            <strong>Remaining:</strong> <span style={{ color: remaining > 0 ? "#dc2626" : "#16a34a" }}>{remaining.toFixed(2)}</span>
          </div>
          <button type="submit" style={{ padding: "10px 20px", background: "#1e293b", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }}>
            Save Stay
          </button>
        </div>
      </form>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
            <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Room</th>
            <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Guest</th>
            <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Dates</th>
            <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Total</th>
            <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Paid</th>
            <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Remaining</th>
            <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Status</th>
            <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {stays.map((s) => (
            <tr key={s.id}>
              <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>{s.room?.roomNumber}</td>
              <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>
                <strong>{s.guestName}</strong>
                {s.guestPhone && <div style={{ fontSize: "0.85em", color: "#475569" }}>{s.guestPhone}</div>}
              </td>
              <td style={{ padding: "8px", border: "1px solid #cbd5e1", fontSize: "0.9em" }}>
                {s.checkIn.slice(0, 10)} → {s.checkOut.slice(0, 10)} ({s.nights}n)
              </td>
              <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>{Number(s.grandTotal).toFixed(2)}</td>
              <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>{Number(s.paid).toFixed(2)}</td>
              <td style={{ padding: "8px", border: "1px solid #cbd5e1", color: s.remaining > 0 ? "#dc2626" : "#16a34a" }}>
                {Number(s.remaining).toFixed(2)}
              </td>
              <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>{s.status}</td>
              <td style={{ padding: "8px", border: "1px solid #cbd5e1", display: "flex", gap: "6px" }}>
                {s.status === "Reserved" && (
                  <button onClick={() => updateStayStatus(s.id, "CheckedIn")} style={{ padding: "4px 8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer" }}>
                    Check In
                  </button>
                )}
                {s.status === "CheckedIn" && (
                  <button onClick={() => updateStayStatus(s.id, "CheckedOut")} style={{ padding: "4px 8px", background: "#f59e0b", color: "#fff", border: "none", cursor: "pointer" }}>
                    Check Out
                  </button>
                )}
              </td>
            </tr>
          ))}
          {stays.length === 0 && (
            <tr>
              <td colSpan="8" style={{ padding: "16px", textAlign: "center", color: "#64748b" }}>No stays recorded yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
