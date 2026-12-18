import { useState, useEffect, useContext } from "react"
import { useNavigate } from "react-router-dom"
import { AuthContext } from "./AuthContext"

const HORIZONTAL_VIDEO_URL =
  "https://drive.google.com/file/d/1-L0VsWAJ_ypHIbJtTGzvMxzqdy6a5agR/preview"
const VERTICAL_VIDEO_URL =
  "https://drive.google.com/file/d/1q1YmlUuTbzVQH_5sOBJeYeZy4yJ57sYj/preview"

const TRANSLATIONS = {
  en: {
    dir: "ltr",
    heading: "Login to ClinicERP",
    usernamePlaceholder: "Username",
    passwordPlaceholder: "Password",
    loginBtn: "Login",
    subscribeBtn: "Subscribe",
    watchTestBtn: "🎬 Watch App Test",
    demoHeading: "Book a Demo Now",
    demoSubtext: "Book a personal demo with our experts.",
    whatsappBtn: "💬 WhatsApp",
    callBtn: "📞 Call Now",
    emailBtn: "✉️ Email Us",
    serverError: "Server error, try again",
    videoTitle: "ClinicERP Preview Video",
  },
  ar: {
    dir: "rtl",
    heading: "تسجيل الدخول إلى ClinicERP",
    usernamePlaceholder: "اسم المستخدم",
    passwordPlaceholder: "كلمة المرور",
    loginBtn: "تسجيل الدخول",
    subscribeBtn: "اشترك الآن",
    watchTestBtn: "🎬 شاهد تجربة التطبيق",
    demoHeading: "احجز عرضًا تجريبيًا الآن",
    demoSubtext: "احجز عرضًا شخصيًا مع خبرائنا.",
    whatsappBtn: "💬 واتساب",
    callBtn: "📞 اتصل الآن",
    emailBtn: "✉️ راسلنا عبر البريد",
    serverError: "خطأ في الخادم، حاول مرة أخرى",
    videoTitle: "فيديو تعريفي لنظام ClinicERP",
  },
}

function getBrowserLang() {
  const browserLangs = navigator.languages || [navigator.language || "en"]
  const isArabic = browserLangs.some((lang) =>
    lang.toLowerCase().startsWith("ar")
  )
  return isArabic ? "ar" : "en"
}

function Login() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768)
  const [lang] = useState(getBrowserLang)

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

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const res = await fetch("https://clinic-erp-beta.vercel.app/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (res.ok) {
        setUser(data.user)
        localStorage.setItem("user", JSON.stringify(data.user))
        navigate("/")
      } else {
        alert(data.message)
      }
    } catch (err) {
      console.error(err)
      alert(t.serverError)
    }
  }

  return (
    <div
      dir={t.dir}
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "30px",
        minHeight: "100vh",
        padding: "24px",
        boxSizing: "border-box",
      }}
    >
      {/* --- VIDEO SECTION (Desktop: Horizontal | Mobile: Vertical) --- */}
      <div
        style={{
          width: "100%",
          maxWidth: isMobile ? "340px" : "640px",
          aspectRatio: isMobile ? "9 / 16" : "16 / 9",
          borderRadius: "10px",
          overflow: "hidden",
          boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
          backgroundColor: "#000",
        }}
      >
        <iframe
          src={isMobile ? VERTICAL_VIDEO_URL : HORIZONTAL_VIDEO_URL}
          title={t.videoTitle}
          width="100%"
          height="100%"
          style={{ border: "none", display: "block" }}
          allow="autoplay; encrypted-media; fullscreen"
          allowFullScreen
        />
      </div>

      {/* --- LOGIN & MARKETING SECTION --- */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          maxWidth: "320px",
        }}
      >
        <h2>{t.heading}</h2>
        <input
          type="text"
          placeholder={t.usernamePlaceholder}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ marginBottom: "10px", padding: "10px" }}
        />
        <input
          type="password"
          placeholder={t.passwordPlaceholder}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ marginBottom: "10px", padding: "10px" }}
        />
        <button
          type="submit"
          style={{
            padding: "10px",
            backgroundColor: "#1e293b",
            color: "white",
            cursor: "pointer",
          }}
        >
          {t.loginBtn}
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
            padding: "10px",
            backgroundColor: "#1e293b",
            color: "white",
            cursor: "pointer",
            textDecoration: "none",
            border: "none",
          }}
        >
          {t.subscribeBtn}
        </a>

        {/* --- MARKETING SECTION --- */}
        <div
          style={{
            marginTop: "30px",
            display: "flex",
            flexDirection: "column",
            gap: "15px",
          }}
        >
          {/* 1. WATCH APP TEST BUTTON */}
          <a
            href="https://youtu.be/pIg6ZAXfkQI"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "block",
              textAlign: "center",
              padding: "12px",
              backgroundColor: "#f0f0f0",
              color: "#333",
              textDecoration: "none",
              borderRadius: "5px",
              fontWeight: "500",
              border: "1px solid #ccc",
            }}
          >
            {t.watchTestBtn}
          </a>

          {/* 2. BOOK A DEMO NOW */}
          <div
            style={{
              marginTop: "10px",
              padding: "20px",
              border: "2px solid #FFD700",
              borderRadius: "10px",
              backgroundColor: "#fffcf0",
              textAlign: "center",
            }}
          >
            <h3 style={{ margin: "0 0 10px 0", color: "#856404" }}>
              {t.demoHeading}
            </h3>
            <p style={{ fontSize: "0.9rem", marginBottom: "15px" }}>
              {t.demoSubtext}
            </p>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {/* WhatsApp */}
              <a
                href="https://wa.me/201060469453"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  backgroundColor: "#25D366",
                  color: "white",
                  padding: "12px",
                  borderRadius: "5px",
                  textDecoration: "none",
                  fontWeight: "bold",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                }}
              >
                {t.whatsappBtn}
              </a>

              {/* Call & Email */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.85rem",
                }}
              >
                <a href="tel:00201060469453" style={{ color: "#007bff" }}>
                  {t.callBtn}
                </a>
                <a
                  href="mailto:fekrabusinesssolutions@gmail.com"
                  style={{ color: "#007bff" }}
                >
                  {t.emailBtn}
                </a>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

export default Login
