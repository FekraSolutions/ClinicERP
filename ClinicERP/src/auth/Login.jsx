import { useState, useEffect, useRef, useContext } from "react"
import { useNavigate } from "react-router-dom"
import { AuthContext } from "./AuthContext"

const API_URL = "https://clinic-erp-beta.vercel.app"
const HORIZONTAL_VIDEO_URL = "/Horizontal%20New%20Born%20Camel.mp4"
const VERTICAL_VIDEO_URL = "/Vertical%20New%20Born%20Camel.mp4"

const NICHE_OPTIONS = {
  en: [
    { value: "clinic", label: "Clinics" },
    { value: "hotels", label: "Hotels" },
    { value: "schools", label: "Schools" },
    { value: "freelancers", label: "Freelancers" },
  ],
  ar: [
    { value: "clinic", label: "العيادات (Clinics)" },
    { value: "hotels", label: "الفنادق (Hotels)" },
    { value: "schools", label: "المدارس (Schools)" },
    { value: "freelancers", label: "المستقلون (Freelancers)" },
  ],
}

const TRANSLATIONS = {
  en: {
    dir: "ltr",
    loginHeading: "Login to Camel ERP",
    signupHeading: "Create Your Camel ERP Account",
    loginTab: "Login",
    signupTab: "Sign Up",
    usernamePlaceholder: "Email or Username",
    emailPlaceholder: "Email address",
    passwordPlaceholder: "Password",
    nicheLabel: "Select your business type",
    loginBtn: "Login",
    signupBtn: "Create Account",
    subscribeBtn: "Subscribe",
    watchTestBtn: "🎬 Watch App Test",
    demoHeading: "Book a Demo Now",
    demoSubtext: "Book a personal demo with our experts.",
    whatsappBtn: "💬 WhatsApp",
    callBtn: "📞 Call Now",
    emailBtn: "✉️ Email Us",
    serverError: "Server error, try again",
    missingFields: "Please enter your email and password.",
  },
  ar: {
    dir: "rtl",
    loginHeading: "تسجيل الدخول إلى Camel ERP",
    signupHeading: "إنشاء حساب Camel ERP جديد",
    loginTab: "تسجيل الدخول",
    signupTab: "إنشاء حساب",
    usernamePlaceholder: "البريد الإلكتروني أو اسم المستخدم",
    emailPlaceholder: "البريد الإلكتروني",
    passwordPlaceholder: "كلمة المرور",
    nicheLabel: "اختر نوع نشاطك",
    loginBtn: "تسجيل الدخول",
    signupBtn: "إنشاء الحساب",
    subscribeBtn: "اشترك الآن",
    watchTestBtn: "🎬 شاهد تجربة التطبيق",
    demoHeading: "احجز عرضًا تجريبيًا الآن",
    demoSubtext: "احجز عرضًا شخصيًا مع خبرائنا.",
    whatsappBtn: "💬 واتساب",
    callBtn: "📞 اتصل الآن",
    emailBtn: "✉️ راسلنا عبر البريد",
    serverError: "خطأ في الخادم، حاول مرة أخرى",
    missingFields: "يرجى إدخال البريد الإلكتروني وكلمة المرور.",
  },
}

function getBrowserLang() {
  const browserLangs = navigator.languages || [navigator.language || "en"]
  return browserLangs.some((l) => l.toLowerCase().startsWith("ar")) ? "ar" : "en"
}

function Login() {
  const [mode, setMode] = useState("login") // "login" | "signup"
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [niche, setNiche] = useState("clinic")
  const [submitting, setSubmitting] = useState(false)
    const [showDemoModal, setShowDemoModal] = useState(false)
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768)
  const [lang] = useState(getBrowserLang)
  const videoRef = useRef(null)

  const { setUser } = useContext(AuthContext)
  const navigate = useNavigate()
  const t = TRANSLATIONS[lang]

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)")
    const handleChange = (e) => setIsMobile(e.matches)
    setIsMobile(mediaQuery.matches)
    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [])

  const handleVideoEnded = () => {
    const video = videoRef.current
    if (video) {
      video.pause()
      if (Number.isFinite(video.duration)) {
        video.currentTime = video.duration
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!identifier.trim() || !password) {
      return alert(t.missingFields)
    }

    setSubmitting(true)
    try {
      const endpoint = mode === "signup" ? "/signup" : "/login"
      const payload =
        mode === "signup"
          ? { email: identifier.trim(), password, niche }
          : { username: identifier.trim(), password }

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

if (res.status === 201 && data.pendingActivation) {
  alert(data.message)
  window.open(
    "https://fekrasolutions.github.io/Remote-Virtual-Assistance/subscription.html",
    "_blank",
    "noopener"
  )
  setMode("login")
} else if (res.ok && data.user) {
  setUser(data.user)
  localStorage.setItem("user", JSON.stringify(data.user))
  navigate("/")
} else {
  alert(data.message || data.error || t.serverError)
}

    } catch (err) {
      console.error(err)
      alert(t.serverError)
    } finally {
      setSubmitting(false)
    }
  }
  const handleDemoLogin = async (selectedNiche) => {
    setSubmitting(true)
    try {
      const res = await fetch(`${API_URL}/demo-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche: selectedNiche }),
      })
      const data = await res.json()
      if (res.ok && data.user) {
        setShowDemoModal(false)
        setUser(data.user)
        localStorage.setItem("user", JSON.stringify(data.user))
        navigate("/")
      } else {
        alert(data.message || t.serverError)
      }
    } catch (err) {
      console.error(err)
      alert(t.serverError)
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle = {
    marginBottom: "10px",
    padding: "11px 12px",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.22)",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    color: "#ffffff",
    outline: "none",
    fontSize: "0.95rem",
    width: "100%",
    boxSizing: "border-box",
  }

  return (
    <div
      dir={t.dir}
      style={{
        position: "relative",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        width: "100%",
        padding: "24px",
        boxSizing: "border-box",
        overflow: "hidden",
        backgroundColor: "#0f172a",
      }}
    >
      {/* --- LAYER 0: FULL-SCREEN BACKGROUND VIDEO (Plays once, pauses on last frame) --- */}
      <video
        ref={videoRef}
        key={isMobile ? "mobile" : "desktop"}
        src={isMobile ? VERTICAL_VIDEO_URL : HORIZONTAL_VIDEO_URL}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={handleVideoEnded}
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          minWidth: "100vw",
          minHeight: "100vh",
          width: "auto",
          height: "auto",
          transform: "translate(-50%, -50%)",
          objectFit: "cover",
          zIndex: 0,
          pointerEvents: "none",
        }}
      />

      {/* --- LAYER 1: DARK OVERLAY --- */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1,
          background:
            "linear-gradient(135deg, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0.52) 50%, rgba(2, 6, 23, 0.78) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* --- LAYER 2: GLASSMORPHISM LOGIN & SIGN-UP CARD --- */}
      <form
        onSubmit={handleSubmit}
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          width: "100%",
          maxWidth: "350px",
          padding: "28px 24px",
          borderRadius: "16px",
          backgroundColor: "rgba(15, 23, 42, 0.68)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "1px solid rgba(255, 255, 255, 0.16)",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45)",
          boxSizing: "border-box",
          color: "#f8fafc",
        }}
      >
        <h2
          style={{
            margin: "0 0 14px 0",
            textAlign: "center",
            fontSize: "1.4rem",
            fontWeight: "700",
            color: "#ffffff",
          }}
        >
          {mode === "signup" ? t.signupHeading : t.loginHeading}
        </h2>

        {/* Mode Switcher */}
        <div
          style={{
            display: "flex",
            gap: "6px",
            marginBottom: "16px",
            padding: "4px",
            borderRadius: "10px",
            backgroundColor: "rgba(255, 255, 255, 0.08)",
          }}
        >
          <button
            type="button"
            onClick={() => setMode("login")}
            style={{
              flex: 1,
              padding: "8px",
              borderRadius: "7px",
              border: "none",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "0.9rem",
              backgroundColor: mode === "login" ? "#38bdf8" : "transparent",
              color: mode === "login" ? "#0f172a" : "#e2e8f0",
            }}
          >
            {t.loginTab}
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            style={{
              flex: 1,
              padding: "8px",
              borderRadius: "7px",
              border: "none",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "0.9rem",
              backgroundColor: mode === "signup" ? "#38bdf8" : "transparent",
              color: mode === "signup" ? "#0f172a" : "#e2e8f0",
            }}
          >
            {t.signupTab}
          </button>
        </div>

        <input
          type={mode === "signup" ? "email" : "text"}
          placeholder={mode === "signup" ? t.emailPlaceholder : t.usernamePlaceholder}
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          style={inputStyle}
        />

        <input
          type="password"
          placeholder={t.passwordPlaceholder}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        {mode === "signup" && (
          <div style={{ marginBottom: "12px" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.82rem",
                color: "#cbd5e1",
                marginBottom: "6px",
              }}
            >
              {t.nicheLabel}
            </label>
            <select
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              style={{
                ...inputStyle,
                marginBottom: 0,
                backgroundColor: "#1e293b",
                cursor: "pointer",
              }}
            >
              {NICHE_OPTIONS[lang].map((opt) => (
                <option key={opt.value} value={opt.value} style={{ color: "#ffffff" }}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: "11px",
            borderRadius: "8px",
            backgroundColor: "#38bdf8",
            color: "#0f172a",
            fontWeight: "700",
            fontSize: "0.95rem",
            cursor: submitting ? "wait" : "pointer",
            border: "none",
            boxShadow: "0 4px 14px rgba(56, 189, 248, 0.35)",
          }}
        >
          {mode === "signup" ? t.signupBtn : t.loginBtn}
        </button>

                <button
          type="button"
          onClick={() => setShowDemoModal(true)}
          disabled={submitting}
          style={{
            marginTop: "10px",
            padding: "11px",
            borderRadius: "8px",
            backgroundColor: "#22c55e",
            color: "#0f172a",
            fontWeight: "700",
            fontSize: "0.95rem",
            cursor: submitting ? "wait" : "pointer",
            border: "none",
          }}
        >
          {lang === "ar" ? "🚀 جرّب الآن (نسخة تجريبية)" : "🚀 Try Now (Live Demo)"}
        </button>

        
        {/* SUBSCRIBE BUTTON */}
        <a
          href="https://fekrasolutions.github.io/Remote-Virtual-Assistance/subscription.html"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "block",
            textAlign: "center",
            marginTop: "10px",
            padding: "11px",
            borderRadius: "8px",
            backgroundColor: "rgba(255, 255, 255, 0.12)",
            color: "#f8fafc",
            fontWeight: "600",
            fontSize: "0.95rem",
            cursor: "pointer",
            textDecoration: "none",
            border: "1px solid rgba(255, 255, 255, 0.22)",
          }}
        >
          {t.subscribeBtn}
        </a>

        {/* --- MARKETING SECTION --- */}
        <div
          style={{
            marginTop: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <a
            href="https://youtu.be/pIg6ZAXfkQI"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "block",
              textAlign: "center",
              padding: "10px",
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              color: "#e2e8f0",
              textDecoration: "none",
              borderRadius: "8px",
              fontWeight: "500",
              fontSize: "0.9rem",
              border: "1px solid rgba(255, 255, 255, 0.18)",
            }}
          >
            {t.watchTestBtn}
          </a>

          <div
            style={{
              marginTop: "4px",
              padding: "16px",
              border: "1px solid rgba(250, 204, 21, 0.65)",
              borderRadius: "12px",
              background:
                "linear-gradient(145deg, rgba(250, 204, 21, 0.16), rgba(15, 23, 42, 0.55))",
              textAlign: "center",
            }}
          >
            <h3 style={{ margin: "0 0 6px 0", color: "#fde047", fontSize: "1.05rem" }}>
              {t.demoHeading}
            </h3>
            <p style={{ fontSize: "0.85rem", margin: "0 0 12px 0", color: "#e2e8f0" }}>
              {t.demoSubtext}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <a
                href="https://wa.me/201060469453"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  backgroundColor: "#25D366",
                  color: "white",
                  padding: "11px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontWeight: "bold",
                  boxShadow: "0 4px 12px rgba(37, 211, 102, 0.35)",
                }}
              >
                {t.whatsappBtn}
              </a>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.85rem",
                  padding: "0 4px",
                }}
              >
                <a href="tel:00201060469453" style={{ color: "#7dd3fc", textDecoration: "none" }}>
                  {t.callBtn}
                </a>
                <a
                  href="mailto:fekrabusinesssolutions@gmail.com"
                  style={{ color: "#7dd3fc", textDecoration: "none" }}
                >
                  {t.emailBtn}
                </a>
              </div>
            </div>
          </div>
        </div>
      </form>

            {/* --- DEMO NICHE PICKER POP-UP --- */}
      {showDemoModal && (
        <div
          onClick={() => !submitting && setShowDemoModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            backgroundColor: "rgba(2, 6, 23, 0.78)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "320px",
              backgroundColor: "#0f172a",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              borderRadius: "16px",
              padding: "24px",
              textAlign: "center",
              color: "#f8fafc",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.5)",
            }}
          >
            <h3 style={{ margin: "0 0 18px 0", fontSize: "1.15rem" }}>
              {lang === "ar" ? "اختر النسخة التجريبية" : "Which demo would you like to try?"}
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleDemoLogin("clinic")}
                style={{
                  padding: "12px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "#38bdf8",
                  color: "#0f172a",
                  fontWeight: "700",
                  fontSize: "0.95rem",
                  cursor: submitting ? "wait" : "pointer",
                }}
              >
                {lang === "ar" ? "🏥 العيادات (Clinics)" : "🏥 Clinics"}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleDemoLogin("hotels")}
                style={{
                  padding: "12px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "#22c55e",
                  color: "#0f172a",
                  fontWeight: "700",
                  fontSize: "0.95rem",
                  cursor: submitting ? "wait" : "pointer",
                }}
              >
                {lang === "ar" ? "🏨 الفنادق (Hotels)" : "🏨 Hotels"}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowDemoModal(false)}
                style={{
                  marginTop: "6px",
                  padding: "8px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.16)",
                  backgroundColor: "transparent",
                  color: "#cbd5e1",
                  cursor: "pointer",
                }}
              >
                {lang === "ar" ? "إلغاء" : "Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Login
