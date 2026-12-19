import { useContext } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { AuthContext } from "../auth/AuthContext"

const linkStyle = ({ isActive }) => ({
  display: "flex",
  alignItems: "center",
  gap: "10px",
  padding: "9px 12px",
  borderRadius: "8px",
  textDecoration: "none",
  fontSize: "0.9rem",
  fontWeight: isActive ? "600" : "500",
  color: isActive ? "#0f172a" : "#cbd5e1",
  backgroundColor: isActive ? "#38bdf8" : "transparent",
  transition: "background-color 0.15s, color 0.15s",
})

const sectionLabelStyle = {
  fontSize: "0.7rem",
  fontWeight: "700",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "#64748b",
  margin: "16px 0 6px 8px",
}

const NICHE_LABELS = {
  clinic: "Clinics",
  hotels: "Hotels",
  schools: "Schools",
  freelancers: "Freelancers",
}

function Sidebar() {
  const { user, logout } = useContext(AuthContext)
  const navigate = useNavigate()
  const niche = user?.niche || "clinic"

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <aside
      style={{
        width: "240px",
        minWidth: "240px",
        height: "100vh",
        position: "sticky",
        top: 0,
        backgroundColor: "#0f172a",
        color: "#f8fafc",
        display: "flex",
        flexDirection: "column",
        padding: "20px 14px",
        boxSizing: "border-box",
        overflowY: "auto",
      }}
    >
      {/* Brand Header */}
      <div
        style={{
          padding: "4px 8px 16px 8px",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          marginBottom: "8px",
        }}
      >
        <div style={{ fontSize: "1.15rem", fontWeight: "700", color: "#fff" }}>
          🐪 Camel ERP
        </div>
        {user?.username && (
          <div style={{ fontSize: "0.78rem", color: "#94a3b8", marginTop: "4px" }}>
            {user.username}
          </div>
        )}
        <div style={{ fontSize: "0.72rem", color: "#38bdf8", marginTop: "2px" }}>
          {NICHE_LABELS[niche] || "Clinics"} Workspace
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ display: "flex", flexDirection: "column", gap: "3px", flex: 1 }}>
        <NavLink to="/" end style={linkStyle}>
          🏠 Dashboard
        </NavLink>

        {/* Hotels ERP Section */}
        {niche === "hotels" && (
          <>
            <div style={sectionLabelStyle}>Hotels ERP</div>
            <NavLink to="/hotels/rooms" style={linkStyle}>
              🏨 Rooms & Rates
            </NavLink>
            <NavLink to="/hotels/front-desk" style={linkStyle}>
              🛎️ Front Desk
            </NavLink>
            <NavLink to="/hotels/housekeeping" style={linkStyle}>
              🧹 Housekeeping
            </NavLink>
            <NavLink to="/hotels/folios" style={linkStyle}>
              🧾 Folios & Invoices
            </NavLink>
          </>
        )}

        {/* Clinic ERP Section */}
        {niche === "clinic" && (
          <>
            <div style={sectionLabelStyle}>Clinic ERP</div>
            <NavLink to="/database" style={linkStyle}>
              🗂️ Database
            </NavLink>
            <NavLink to="/reception" style={linkStyle}>
              🩺 Reception
            </NavLink>
            <NavLink to="/sessions" style={linkStyle}>
              📅 Sessions
            </NavLink>
            <NavLink to="/invoices" style={linkStyle}>
              📄 Invoices
            </NavLink>
            <NavLink to="/patients-files" style={linkStyle}>
              📁 Patient Files
            </NavLink>
            <NavLink to="/accounts-receivables" style={linkStyle}>
              💳 Receivables
            </NavLink>
          </>
        )}

        {/* Placeholder for upcoming niches */}
        {(niche === "schools" || niche === "freelancers") && (
          <>
            <div style={sectionLabelStyle}>{NICHE_LABELS[niche]} ERP</div>
            <div style={{ fontSize: "0.82rem", color: "#94a3b8", padding: "6px 12px" }}>
              Modules coming soon.
            </div>
          </>
        )}

        {/* Shared Finance & HR */}
        <div style={sectionLabelStyle}>Finance & HR</div>
        <NavLink to="/expenses" style={linkStyle}>
          💸 Expenses
        </NavLink>
        <NavLink to="/payroll" style={linkStyle}>
          👥 Payroll
        </NavLink>
        <NavLink to="/income-statement" style={linkStyle}>
          📊 Income Statement
        </NavLink>

        {/* External Learn Link */}
        <div style={sectionLabelStyle}>Resources</div>
        <a
          href="https://fekrasolutions.github.io/Remote-Virtual-Assistance/"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "9px 12px",
            borderRadius: "8px",
            textDecoration: "none",
            fontSize: "0.9rem",
            fontWeight: "500",
            color: "#cbd5e1",
          }}
        >
          📚 Learn
        </a>
      </nav>

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        style={{
          marginTop: "16px",
          padding: "10px",
          borderRadius: "8px",
          border: "1px solid rgba(255,255,255,0.16)",
          backgroundColor: "rgba(239, 68, 68, 0.14)",
          color: "#fca5a5",
          fontWeight: "600",
          cursor: "pointer",
        }}
      >
        🚪 Logout
      </button>
    </aside>
  )
}

export default Sidebar
