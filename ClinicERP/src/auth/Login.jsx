import { useState, useEffect, useRef, useContext } from "react"
import { useNavigate } from "react-router-dom"
import { AuthContext } from "./AuthContext"

const HORIZONTAL_VIDEO_URL = "/Horizontal%20New%20Born%20Camel.mp4"
const VERTICAL_VIDEO_URL = "/Vertical%20New%20Born%20Camel.mp4"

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
  },
}

function getBrowserLang() {
  const browserLangs = navigator.languages || [navigator.language || "en"]
  return browserLangs.some((lang) => lang.toLowerCase().startsWith("ar"))
    ? "ar"
    : "en"
}

function Login() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768)
  const [lang] = useState(getBrowserLang)
  const videoRef = useRef(null)

  const { setUser } = useContext(AuthContext) // we’ll store user on success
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

    try {
      const res = await fetch("https://clinic-erp-beta.vercel.app/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (res.ok) {
        setUser(data.user)               // store logged-in user
        localStorage.setItem("user", JSON.stringify(data.user))
        navigate("/")                     // redirect to home
      } else {
        alert(data.message)              // show backend error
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

      {/* --- LAYER 1: DARK OVERLAY (Keeps text readable over video) --- */}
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

      {/* --- LAYER 2: GLASSMORPHISM LOGIN & MARKETING CARD --- */}
      <form
        onSubmit={handleSubmit}
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          width: "100%",
          maxWidth: "340px",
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
            margin: "0 0 18px 0",
            textAlign: "center",
            fontSize: "1.45rem",
            fontWeight: "700",
            color: "#ffffff",
          }}
        >
          {t.heading}
        </h2>
        <input
          type="text"
          placeholder={t.usernamePlaceholder}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{
            marginBottom: "10px",
            padding: "11px 12px",
            borderRadius: "8px",
            border: "1px solid rgba(255, 255, 255, 0.22)",
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            color: "#ffffff",
            outline: "none",
            fontSize: "0.95rem",
          }}
        />
        <input
          type="password"
          placeholder={t.passwordPlaceholder}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            marginBottom: "14px",
            padding: "11px 12px",
            borderRadius: "8px",
            border: "1px solid rgba(255, 255, 255, 0.22)",
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            color: "#ffffff",
            outline: "none",
            fontSize: "0.95rem",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "11px",
            borderRadius: "8px",
            backgroundColor: "#38bdf8",
            color: "#0f172a",
            fontWeight: "700",
            fontSize: "0.95rem",
            cursor: "pointer",
            border: "none",
            boxShadow: "0 4px 14px rgba(56, 189, 248, 0.35)",
          }}
        >
          {t.loginBtn}
        </button>

        {/* NEW SUBSCRIBE BUTTON - EXACT MATCH */}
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
            marginTop: "22px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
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

          {/* 2. BOOK A DEMO NOW (PREMIUM BUTTON) */}
          <div
            style={{
              marginTop: "6px",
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
              {/* WhatsApp - THE "VIP" CONTACT */}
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

              {/* Call & Email - Simple Links */}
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
    </div>
  )
}

export default Login
