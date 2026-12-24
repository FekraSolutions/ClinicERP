const { execSync } = require('child_process');
try {
  execSync('npx prisma generate');
} catch (e) {
  console.error('Prisma generate failed', e);
}

// ... your existing imports like const express = require('express');
const express = require("express");
const cors = require("cors");
const { prisma } = require("./prisma.config");

const app = express();
const PORT = 5000;

app.use(cors({
  origin: "*",
  credentials: true
}));

// Manually handle the OPTIONS preflight
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.sendStatus(200);
});



// Add this right below the cors block to manually handle OPTIONS
app.options('*', cors());

app.use(express.json());      // parse JSON body

// Test route
app.get("/", (req, res) => {
  res.send("ClinicERP Backend Running");
});

// Login route
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { username }
    });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (user.password !== password) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const isExpired =
  user.subscriptionEnd && new Date() > new Date(user.subscriptionEnd);

if (user.subscriptionStatus !== "active" || isExpired) {
  return res.status(403).json({
    message:
      "Account pending activation or subscription expired. Please subscribe or renew to continue.",
  });
}

    
    res.json({ message: "Login successful", user });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Login failed" });
  }
});



app.get("/invoices/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);

    // Fetch all invoices for this user
    const invoices = await prisma.invoice.findMany({
      where: { userId }
    });

    res.json(invoices);
  } catch (error) {
    console.error("Error fetching invoices:", error);
    res.status(500).json({ error: "Failed to fetch invoices" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Get database rows for logged user
app.get("/database/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);

    const rows = await prisma.databaseRow.findMany({
      where: { userId }
    });

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch data" });
  }
});


// Save database rows
app.post("/database/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const rows = req.body;

    // Delete old rows
    await prisma.databaseRow.deleteMany({
      where: { userId }
    });

    // Insert new rows
    const dataToInsert = rows.map(row => ({
      employeeName: row.employeeName || null,
      doctorName: row.doctorName || null,
      serviceName: row.serviceName || null,
      servicePrice: row.servicePrice ? parseFloat(row.servicePrice) : null,
      inventoryItemName: row.inventoryItemName || null,
      purchasePrice: row.purchasePrice ? parseFloat(row.purchasePrice) : null,
      salePrice: row.salePrice ? parseFloat(row.salePrice) : null,
      userId
    }));

    await prisma.databaseRow.createMany({
      data: dataToInsert
    });

    res.json({ message: "Saved successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to save data" });
  }
});


// Get invoices for logged user
app.get("/invoices/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);

    const invoices = await prisma.invoice.findMany({
      where: { userId },
      orderBy: { date: "desc" }
    });

    res.json(invoices);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch invoices" });
  }
});

// Insert new invoice from Reception page
app.post("/reception/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId); // ensure number
    const data = req.body;

    // Convert values to correct types
    const price = parseFloat(data.price || 0);
    const paid = parseFloat(data.paid || 0);
    const discountAmount = parseFloat(data.discountAmount || 0);
    const sessions = parseInt(data.sessions || 0, 10);
    const age = data.age ? parseInt(data.age, 10) : null;
    const date = new Date(data.date); // ensure Date object

    // Auto-calculate price after discount and remaining
    const priceAfterDiscount = price - discountAmount;
    const remaining = priceAfterDiscount - paid;

    const invoice = await prisma.invoice.create({
      data: {
        date,
        time: data.time,
        patientName: data.patientName,
        age,
        patientId: data.patientId,
        phone: data.phone,
        address: data.address,
        email: data.email,
        service: data.service,
        doctor: data.doctor,
        price,
        payMethod: data.payMethod,
        paid,
        discountAmount,
        sessions,
        priceAfterDiscount,
        remaining,
        companyName: data.companyName,
        companyAddress: data.companyAddress,
        registrationNumber: data.registrationNumber,
        taxNumber: data.taxNumber,
        userId // link to the logged-in user
      }
    });

    res.json({ message: "Invoice saved successfully", invoice });
  } catch (error) {
    console.error("Failed to save invoice:", error);
    res.status(500).json({ error: "Failed to save invoice" });
  }
});
// Get expenses for logged user
app.get("/expenses/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const expenses = await prisma.expense.findMany({
      where: { userId },
      orderBy: { id: "asc" }
    });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch expenses" });
  }
});

// Save a single expense row
app.post("/expenses/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const { date, description, amount } = req.body;

    // 1. Get the current highest transactionId ONLY for this user
    const lastExpense = await prisma.expense.findFirst({
      where: { userId },
      orderBy: { transactionId: 'desc' },
    });

    // 2. If no expenses exist for this user, start at 1. Otherwise, increment.
    // We also handle the case where transactionId might be null for old rows
    const nextId = (lastExpense && lastExpense.transactionId) ? lastExpense.transactionId + 1 : 1;

    const newExpense = await prisma.expense.create({
      data: {
        transactionId: nextId,
        date: new Date(date),
        description,
        amount: parseFloat(amount),
        userId
      }
    });

    res.json(newExpense);
  } catch (error) {
    console.error("Save error:", error);
    res.status(500).json({ error: "Failed to save expense" });
  }
});

// Get all payroll records for a user
app.get("/payroll/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const records = await prisma.payroll.findMany({
      where: { userId },
      orderBy: { period: "desc" }
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch payroll" });
  }
});

// Save a new payroll record
app.post("/payroll/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const { employeeName, basicSalary, additions, deductions, period } = req.body;

    const netSalary = parseFloat(basicSalary) + parseFloat(additions) - parseFloat(deductions);

    const record = await prisma.payroll.create({
      data: {
        employeeName,
        basicSalary: parseFloat(basicSalary),
        additions: parseFloat(additions),
        deductions: parseFloat(deductions),
        netSalary,
        period: new Date(period),
        userId
      }
    });
    res.json(record);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to save payroll" });
  }
});


app.get("/income-statement/:userId", async (req, res) => {
  const { userId } = req.params;
  const { startDate, endDate } = req.query;

  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Ensure we don't crash on invalid dates
    if (isNaN(start) || isNaN(end)) {
      return res.status(400).json({ error: "Invalid date format" });
    }

    const dateFilter = { gte: start, lte: end };
    const uId = parseInt(userId);

    const [invoices, expenses, payroll] = await Promise.all([
      prisma.invoice.aggregate({
        where: { userId: uId, date: dateFilter },
        _sum: { priceAfterDiscount: true }, // Updated from totalAmount
      }),
      prisma.expense.aggregate({
        where: { userId: uId, date: dateFilter },
        _sum: { amount: true },
      }),
      prisma.payroll.aggregate({
        where: { userId: uId, period: dateFilter },
        _sum: { netSalary: true },
      })
    ]);

    res.json({
      revenue: invoices._sum?.priceAfterDiscount || 0,
      expenses: expenses._sum?.amount || 0,
      payroll: payroll._sum?.netSalary || 0,
    });

  } catch (error) {
    console.error("Backend Error:", error);
    res.status(500).json({ error: "Database aggregation failed" });
  }
});

// GET All Accounts Receivables (Debts)
app.get("/accounts-receivables/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const debts = await prisma.invoice.findMany({
      where: {
        userId: parseInt(userId),
        remaining: { gt: 0 }, // gt = "Greater Than"
      },
      orderBy: { date: 'desc' },
      select: {
        id: true,
        patientName: true,
        date: true,
        priceAfterDiscount: true,
        paid: true,
        remaining: true,
        phone: true
      }
    });
    res.json(debts);
  } catch (error) {
    res.status(500).json({ error: "Failed to load receivables" });
  }
});



// ==========================================
// PATIENT FILES & NOTES SYSTEM
// ==========================================

// 1. GET list of unique patients from Invoices
app.get("/patients-list/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const patients = await prisma.invoice.findMany({
      where: { userId: parseInt(userId) },
      distinct: ['patientName'], 
      select: { patientName: true, phone: true, patientId: true }
    });
    res.json(patients);
  } catch (error) {
    console.error("Fetch Patients Error:", error);
    res.status(500).json({ error: "Failed to load patients" });
  }
});

// 2. SAVE or UPDATE a Patient Note
app.post("/patient-notes", async (req, res) => {
  const { userId, patientName, patientId, content, id } = req.body;
  try {
    const note = await prisma.patientNote.upsert({
      where: { id: id || -1 },
      update: { content },
      create: { 
        userId: parseInt(userId), 
        patientName, 
        patientId, 
        content 
      },
    });
    res.json(note);
  } catch (error) {
    console.error("Save Note Error:", error);
    res.status(500).json({ error: "Save failed" });
  }
});

// 3. LOAD a specific note by Patient Name
app.get("/patient-notes/:userId/:name", async (req, res) => {
  try {
    const note = await prisma.patientNote.findFirst({
      where: { 
        userId: parseInt(req.params.userId), 
        patientName: req.params.name 
      }
    });
    res.json(note || { content: "" });
  } catch (error) {
    console.error("Load Note Error:", error);
    res.status(500).json({ error: "Load failed" });
  }
});

// 1. Fetch sessions for a specific user and date
app.get("/sessions/:userId/:date", async (req, res) => {
  const { userId, date } = req.params;
  try {
    const sessions = await prisma.session.findMany({
      where: { 
        userId: parseInt(userId), 
        date: date 
      },
      orderBy: { time: 'asc' }
    });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
});

// 2. Save a new session with OVERLAP CHECK
app.post("/sessions/:userId", async (req, res) => {
  const { userId } = req.params;
  const { date, time, patientName, patientPhone, patientEmail, doctorName } = req.body;

  try {
    // MECHANISM: Check if this specific doctor is already booked at this exact date/time
    const existingAppointment = await prisma.session.findFirst({
      where: {
        date: date,
        time: time,
        doctorName: doctorName,
        userId: parseInt(userId)
      }
    });

    if (existingAppointment) {
      return res.status(400).json({ 
        error: `Conflict: Dr. ${doctorName} already has a session at ${time} on ${date}.` 
      });
    }

    // If no conflict, create the session
    const newSession = await prisma.session.create({
      data: {
        date,
        time,
        patientName,
        patientPhone,
        patientEmail,
        doctorName,
        userId: parseInt(userId)
      }
    });
    res.json(newSession);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error while saving session" });
  }
});

// ==========================================
// CAMEL ERP — HOTELS ROUTES
// ==========================================

// --- 1. ROOMS ---
app.get("/hotels/rooms/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const rooms = await prisma.hotelRoom.findMany({
      where: { userId },
      orderBy: { roomNumber: "asc" },
    });
    res.json(rooms);
  } catch (err) {
    console.error("Fetch rooms error:", err);
    res.status(500).json({ error: "Failed to fetch rooms" });
  }
});

app.post("/hotels/rooms/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const { roomNumber, roomType, nightlyRate, status } = req.body;
    const room = await prisma.hotelRoom.create({
      data: {
        userId,
        roomNumber: String(roomNumber).trim(),
        roomType: String(roomType).trim(),
        nightlyRate: parseFloat(nightlyRate || 0),
        status: status || "Available",
      },
    });
    res.json(room);
  } catch (err) {
    console.error("Create room error:", err);
    res.status(500).json({ error: "Failed to create room" });
  }
});

app.put("/hotels/rooms/:roomId", async (req, res) => {
  try {
    const id = parseInt(req.params.roomId);
    const { roomNumber, roomType, nightlyRate, status } = req.body;
    const room = await prisma.hotelRoom.update({
      where: { id },
      data: {
        ...(roomNumber !== undefined && { roomNumber: String(roomNumber).trim() }),
        ...(roomType !== undefined && { roomType: String(roomType).trim() }),
        ...(nightlyRate !== undefined && { nightlyRate: parseFloat(nightlyRate) }),
        ...(status !== undefined && { status }),
      },
    });
    res.json(room);
  } catch (err) {
    console.error("Update room error:", err);
    res.status(500).json({ error: "Failed to update room" });
  }
});

app.delete("/hotels/rooms/:roomId", async (req, res) => {
  try {
    const id = parseInt(req.params.roomId);
    await prisma.hotelRoom.delete({ where: { id } });
    res.json({ message: "Room deleted" });
  } catch (err) {
    console.error("Delete room error:", err);
    res.status(500).json({ error: "Cannot delete room (may have existing stays)" });
  }
});

// --- 2. STAYS (FRONT DESK & RESERVATIONS) ---
app.get("/hotels/stays/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const stays = await prisma.hotelStay.findMany({
      where: { userId },
      include: { room: true, folioItems: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(stays);
  } catch (err) {
    console.error("Fetch stays error:", err);
    res.status(500).json({ error: "Failed to fetch stays" });
  }
});

app.post("/hotels/stays/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const data = req.body;

    const checkIn = new Date(data.checkIn);
    const checkOut = new Date(data.checkOut);
    const diffDays = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const nights = Math.max(diffDays, 1);

    const nightlyRate = parseFloat(data.nightlyRate || 0);
    const roomTotal = nights * nightlyRate;
    const discount = parseFloat(data.discount || 0);
    const grandTotal = Math.max(roomTotal - discount, 0);
    const paid = parseFloat(data.paid || 0);
    const remaining = Math.max(grandTotal - paid, 0);
    const status = data.status || "Reserved";

    const stay = await prisma.hotelStay.create({
      data: {
        userId,
        roomId: parseInt(data.roomId),
        guestName: data.guestName,
        guestPhone: data.guestPhone || null,
        guestIdNumber: data.guestIdNumber || null,
        guestEmail: data.guestEmail || null,
        checkIn,
        checkOut,
        nights,
        nightlyRate,
        roomTotal,
        extrasTotal: 0,
        discount,
        grandTotal,
        paid,
        remaining,
        payMethod: data.payMethod || "Cash",
        status,
      },
      include: { room: true, folioItems: true },
    });

    if (status === "CheckedIn") {
      await prisma.hotelRoom.update({
        where: { id: stay.roomId },
        data: { status: "Occupied" },
      });
    }

    res.json(stay);
  } catch (err) {
    console.error("Create stay error:", err);
    res.status(500).json({ error: "Failed to save stay" });
  }
});

// Update stay status (Reserved -> CheckedIn -> CheckedOut) + sync room status
app.put("/hotels/stays/:stayId/status", async (req, res) => {
  try {
    const id = parseInt(req.params.stayId);
    const { status } = req.body;

    const stay = await prisma.hotelStay.update({
      where: { id },
      data: { status },
      include: { room: true, folioItems: true },
    });

    if (status === "CheckedIn") {
      await prisma.hotelRoom.update({
        where: { id: stay.roomId },
        data: { status: "Occupied" },
      });
    } else if (status === "CheckedOut") {
      await prisma.hotelRoom.update({
        where: { id: stay.roomId },
        data: { status: "Dirty" },
      });
    }

    res.json(stay);
  } catch (err) {
    console.error("Update stay status error:", err);
    res.status(500).json({ error: "Failed to update stay status" });
  }
});

// Update stay payment or discount
app.put("/hotels/stays/:stayId/payment", async (req, res) => {
  try {
    const id = parseInt(req.params.stayId);
    const existing = await prisma.hotelStay.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "Stay not found" });

    const paid = req.body.paid !== undefined ? parseFloat(req.body.paid) : existing.paid;
    const discount = req.body.discount !== undefined ? parseFloat(req.body.discount) : existing.discount;
    const payMethod = req.body.payMethod || existing.payMethod;
    const grandTotal = Math.max(existing.roomTotal + existing.extrasTotal - discount, 0);
    const remaining = Math.max(grandTotal - paid, 0);

    const updated = await prisma.hotelStay.update({
      where: { id },
      data: { paid, discount, payMethod, grandTotal, remaining },
      include: { room: true, folioItems: true },
    });
    res.json(updated);
  } catch (err) {
    console.error("Update payment error:", err);
    res.status(500).json({ error: "Failed to update payment" });
  }
});

// --- 3. FOLIO ITEMS (EXTRA CHARGES) ---
app.post("/hotels/stays/:stayId/folio", async (req, res) => {
  try {
    const stayId = parseInt(req.params.stayId);
    const { userId, description, amount } = req.body;
    const parsedAmount = parseFloat(amount || 0);

    const stay = await prisma.hotelStay.findUnique({ where: { id: stayId } });
    if (!stay) return res.status(404).json({ error: "Stay not found" });

    await prisma.hotelFolioItem.create({
      data: {
        stayId,
        userId: parseInt(userId || stay.userId),
        description,
        amount: parsedAmount,
      },
    });

    const items = await prisma.hotelFolioItem.findMany({ where: { stayId } });
    const extrasTotal = items.reduce((sum, item) => sum + item.amount, 0);
    const grandTotal = Math.max(stay.roomTotal + extrasTotal - stay.discount, 0);
    const remaining = Math.max(grandTotal - stay.paid, 0);

    const updatedStay = await prisma.hotelStay.update({
      where: { id: stayId },
      data: { extrasTotal, grandTotal, remaining },
      include: { room: true, folioItems: true },
    });

    res.json(updatedStay);
  } catch (err) {
    console.error("Add folio item error:", err);
    res.status(500).json({ error: "Failed to add folio charge" });
  }
});

app.delete("/hotels/folio/:itemId", async (req, res) => {
  try {
    const id = parseInt(req.params.itemId);
    const item = await prisma.hotelFolioItem.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ error: "Item not found" });

    await prisma.hotelFolioItem.delete({ where: { id } });

    const stay = await prisma.hotelStay.findUnique({ where: { id: item.stayId } });
    const items = await prisma.hotelFolioItem.findMany({ where: { stayId: item.stayId } });
    const extrasTotal = items.reduce((sum, i) => sum + i.amount, 0);
    const grandTotal = Math.max(stay.roomTotal + extrasTotal - stay.discount, 0);
    const remaining = Math.max(grandTotal - stay.paid, 0);

    const updatedStay = await prisma.hotelStay.update({
      where: { id: item.stayId },
      data: { extrasTotal, grandTotal, remaining },
      include: { room: true, folioItems: true },
    });

    res.json(updatedStay);
  } catch (err) {
    console.error("Delete folio item error:", err);
    res.status(500).json({ error: "Failed to delete folio charge" });
  }
});

// Sign-Up route (no extra DB migration needed: stores email in `username`)
app.post("/signup", async (req, res) => {
  try {
    const { email, password, niche } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const allowedNiches = ["clinic", "hotels", "schools", "freelancers"];
    const selectedNiche = allowedNiches.includes(niche) ? niche : "clinic";

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const existing = await prisma.user.findUnique({
      where: { username: normalizedEmail },
    });

    if (existing) {
      return res.status(400).json({ message: "An account with this email already exists" });
    }

    await prisma.user.create({
      data: {
        username: normalizedEmail,
        password,
        niche: selectedNiche,
        subscriptionStatus: "pending",
        subscriptionEnd: null,
      },
    });

    res.status(201).json({
      message:
        "Account created! Please complete your subscription to activate access.",
      pendingActivation: true,
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Signup failed" });
  }
});

// Demo login route
app.post("/demo-login", async (req, res) => {
  try {
    const niche = req.body?.niche === "hotels" ? "hotels" : "clinic";
    const demoUsername =
      niche === "hotels" ? "demo-hotels@camelerp.com" : "demo@camelerp.com";

    const user = await prisma.user.findUnique({
      where: { username: demoUsername },
    });

    if (!user) {
      return res.status(404).json({ message: "Demo account not found" });
    }

    res.json({ message: "Demo login successful", user });
  } catch (error) {
    console.error("Demo login error:", error);
    res.status(500).json({ message: "Demo login failed" });
  }
});
