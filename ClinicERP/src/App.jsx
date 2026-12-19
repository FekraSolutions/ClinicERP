import { Routes, Route } from "react-router-dom"
import Sidebar from "./components/Sidebar"
import ProtectedRoute from "./auth/ProtectedRoute"
import Login from "./auth/Login"
import Home from "./pages/Home"
import Database from "./pages/Database"
import Reception from "./pages/Reception"
import Expenses from "./pages/Expenses"
import Sessions from "./pages/Sessions"
import IncomeStatement from "./pages/IncomeStatement"
import Invoices from "./pages/Invoices"
import PatientsFiles from "./pages/PatientsFiles"
import Payroll from "./pages/Payroll"
import AccountsReceivables from "./pages/AccountsReceivables"
import HotelsRooms from "./pages/hotels/HotelsRooms"
import HotelsFrontDesk from "./pages/hotels/HotelsFrontDesk"
import HotelsHousekeeping from "./pages/hotels/HotelsHousekeeping"
import HotelsFolios from "./pages/hotels/HotelsFolios"

function App() {
  return (
    <Routes>
      {/* Login Page */}
      <Route path="/login" element={<Login />} />

      {/* Protected ERP Area */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f8fafc" }}>
              <Sidebar />
              <main
                style={{
                  flex: 1,
                  padding: "32px 36px",
                  overflowY: "auto",
                  height: "100vh",
                  boxSizing: "border-box",
                }}
              >
                <Routes>
                  {/* Shared / Home */}
                  <Route path="/" element={<Home />} />
                  <Route path="/expenses" element={<Expenses />} />
                  <Route path="/income-statement" element={<IncomeStatement />} />
                  <Route path="/payroll" element={<Payroll />} />

                  {/* Clinic ERP */}
                  <Route path="/database" element={<Database />} />
                  <Route path="/reception" element={<Reception />} />
                  <Route path="/sessions" element={<Sessions />} />
                  <Route path="/invoices" element={<Invoices />} />
                  <Route path="/patients-files" element={<PatientsFiles />} />
                  <Route path="/accounts-receivables" element={<AccountsReceivables />} />

                  {/* Camel ERP — Hotels */}
                  <Route path="/hotels/rooms" element={<HotelsRooms />} />
                  <Route path="/hotels/front-desk" element={<HotelsFrontDesk />} />
                  <Route path="/hotels/housekeeping" element={<HotelsHousekeeping />} />
                  <Route path="/hotels/folios" element={<HotelsFolios />} />
                </Routes>
              </main>
            </div>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

export default App
