import { useState, useEffect, useContext } from "react"
import { AuthContext } from "../../auth/AuthContext"

const API_URL = "https://clinic-erp-beta.vercel.app"

export default function HotelsFolios() {
  const { user } = useContext(AuthContext)
  const [stays, setStays] = useState([])
  const [selectedStayId, setSelectedStayId] = useState("")
  const [itemDesc, setItemDesc] = useState("")
  const [itemAmount, setItemAmount] = useState("")
  const [newPaid, setNewPaid] = useState("")

  const loadStays = async () => {
    if (!user?.id) return
    const res = await fetch(`${API_URL}/hotels/stays/${user.id}`)
    const data = await res.json()
    if (Array.isArray(data)) {
      setStays(data)
      if (selectedStayId) {
        const current = data.find((s) => String(s.id) === String(selectedStayId))
        if (current) setNewPaid(String(current.paid))
      }
    }
  }

  useEffect(() => {
    loadStays()
  }, [user?.id])

  const stay = stays.find((s) => String(s.id) === String(selectedStayId))

  const handleSelectStay = (id) => {
    setSelectedStayId(id)
    const found = stays.find((s) => String(s.id) === String(id))
    setNewPaid(found ? String(found.paid) : "")
  }

  const handleAddCharge = async (e) => {
    e.preventDefault()
    if (!stay || !itemDesc || !itemAmount) return
    await fetch(`${API_URL}/hotels/stays/${stay.id}/folio`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, description: itemDesc, amount: itemAmount }),
    })
    setItemDesc("")
    setItemAmount("")
    loadStays()
  }

  const handleDeleteCharge = async (itemId) => {
    await fetch(`${API_URL}/hotels/folio/${itemId}`, { method: "DELETE" })
    loadStays()
  }

  const handleUpdatePayment = async () => {
    if (!stay) return
    await fetch(`${API_URL}/hotels/stays/${stay.id}/payment`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paid: newPaid }),
    })
    loadStays()
  }

  const getSummaryText = () => {
    if (!stay) return ""
    return [
      `Hotel Folio Invoice #${stay.id}`,
      `Guest: ${stay.guestName}`,
      `Room: ${stay.room?.roomNumber} (${stay.room?.roomType})`,
      `Dates: ${stay.checkIn.slice(0, 10)} to ${stay.checkOut.slice(0, 10)} (${stay.nights} nights)`,
      `Room Total: ${Number(stay.roomTotal).toFixed(2)}`,
      `Extras: ${Number(stay.extrasTotal).toFixed(2)}`,
      `Discount: ${Number(stay.discount).toFixed(2)}`,
      `Grand Total: ${Number(stay.grandTotal).toFixed(2)}`,
      `Paid: ${Number(stay.paid).toFixed(2)}`,
      `Remaining: ${Number(stay.remaining).toFixed(2)}`,
    ].join("\n")
  }

  const handleWhatsApp = () => {
    const phone = (stay?.guestPhone || "").replace(/[^0-9]/g, "")
    const text = encodeURIComponent(getSummaryText())
    window.open(`https://wa.me/${phone}?text=${text}`, "_blank")
  }

  const handleEmail = () => {
    const subject = encodeURIComponent(`Hotel Invoice #${stay.id} - ${stay.guestName}`)
    const body = encodeURIComponent(getSummaryText())
    window.location.href = `mailto:${stay.guestEmail || ""}?subject=${subject}&body=${body}`
  }

  return (
    <div style={{ textAlign: "left" }}>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #printable-folio, #printable-folio * { visibility: visible; }
          #printable-folio { position: absolute; left: 0; top: 0; width: 100%; padding: 20px; }
          .no-print { display: none !important; }
        }
      `}</style>

      <h2 className="no-print">🧾 Guest Folios & Invoices</h2>

      <div className="no-print" style={{ marginBottom: "20px" }}>
        <select
          value={selectedStayId}
          onChange={(e) => handleSelectStay(e.target.value)}
          style={{ padding: "10px", minWidth: "300px" }}
        >
          <option value="">Select a Guest Stay</option>
          {stays.map((s) => (
            <option key={s.id} value={s.id}>
              #{s.id} — Room {s.room?.roomNumber} — {s.guestName} ({s.status})
            </option>
          ))}
        </select>
      </div>

      {stay && (
        <div id="printable-folio" style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "24px", background: "#fff", maxWidth: "700px" }}>
          <h3 style={{ marginTop: 0 }}>Guest Folio #{stay.id}</h3>
          <p style={{ margin: "4px 0" }}><strong>Guest:</strong> {stay.guestName} {stay.guestPhone ? `| ${stay.guestPhone}` : ""}</p>
          <p style={{ margin: "4px 0" }}><strong>Room:</strong> {stay.room?.roomNumber} ({stay.room?.roomType})</p>
          <p style={{ margin: "4px 0 16px 0" }}><strong>Stay:</strong> {stay.checkIn.slice(0, 10)} → {stay.checkOut.slice(0, 10)} ({stay.nights} nights @ {Number(stay.nightlyRate).toFixed(2)})</p>

          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "16px" }}>
            <thead>
              <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
                <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Description</th>
                <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Amount</th>
                <th className="no-print" style={{ padding: "8px", border: "1px solid #cbd5e1" }}></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Room Charge ({stay.nights} nights)</td>
                <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>{Number(stay.roomTotal).toFixed(2)}</td>
                <td className="no-print" style={{ padding: "8px", border: "1px solid #cbd5e1" }}></td>
              </tr>
              {(stay.folioItems || []).map((item) => (
                <tr key={item.id}>
                  <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>{item.description}</td>
                  <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>{Number(item.amount).toFixed(2)}</td>
                  <td className="no-print" style={{ padding: "8px", border: "1px solid #cbd5e1" }}>
                    <button onClick={() => handleDeleteCharge(item.id)} style={{ color: "#dc2626", border: "none", background: "none", cursor: "pointer" }}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <form onSubmit={handleAddCharge} className="no-print" style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
            <input placeholder="Extra charge (e.g. Laundry, Minibar)" value={itemDesc} onChange={(e) => setItemDesc(e.target.value)} style={{ flex: 1, padding: "8px" }} />
            <input type="number" step="0.01" placeholder="Amount" value={itemAmount} onChange={(e) => setItemAmount(e.target.value)} style={{ width: "120px", padding: "8px" }} />
            <button type="submit" style={{ padding: "8px 14px", background: "#1e293b", color: "#fff", border: "none", cursor: "pointer" }}>Add Charge</button>
          </form>

          <div style={{ lineHeight: "1.8", marginBottom: "16px" }}>
            <div><strong>Discount:</strong> -{Number(stay.discount).toFixed(2)}</div>
            <div><strong>Grand Total:</strong> {Number(stay.grandTotal).toFixed(2)}</div>
            <div><strong>Paid:</strong> {Number(stay.paid).toFixed(2)}</div>
            <div><strong>Remaining:</strong> <span style={{ color: stay.remaining > 0 ? "#dc2626" : "#16a34a" }}>{Number(stay.remaining).toFixed(2)}</span></div>
          </div>

          <div className="no-print" style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "16px" }}>
            <input type="number" step="0.01" value={newPaid} onChange={(e) => setNewPaid(e.target.value)} placeholder="Total Paid" style={{ width: "140px", padding: "8px" }} />
            <button onClick={handleUpdatePayment} style={{ padding: "8px 14px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer" }}>Update Paid</button>
          </div>

          <div className="no-print" style={{ display: "flex", gap: "10px" }}>
            <button onClick={() => window.print()} style={{ padding: "8px 16px", background: "#1e293b", color: "#fff", border: "none", cursor: "pointer" }}>🖨️ Print</button>
            <button onClick={handleWhatsApp} style={{ padding: "8px 16px", background: "#25D366", color: "#fff", border: "none", cursor: "pointer" }}>💬 WhatsApp</button>
            <button onClick={handleEmail} style={{ padding: "8px 16px", background: "#475569", color: "#fff", border: "none", cursor: "pointer" }}>✉️ Email</button>
          </div>
        </div>
      )}
    </div>
  )
}
