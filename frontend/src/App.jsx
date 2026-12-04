import { useState, useEffect } from "react";
import axios from "axios";

// Base endpoint for the FastAPI nutritional intelligence backend
const DEFAULT_API = "http://127.0.0.1:8000";

// Standardized Indian food nutrient profiles (per 100g) aligned with FSSAI / ICMR-NIN IFCT data
const FSSAI_INDIAN_FOODS = [
  { food_name: "Chapati / Roti (Whole Wheat)", source: "FSSAI / ICMR-IFCT", calories_per_100g: 297, protein_per_100g: 11.0, carbs_per_100g: 55.0, fats_per_100g: 3.7, iron_mg_per_100g: 3.6, calcium_mg_per_100g: 42, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Steamed White Rice (Chawal)", source: "FSSAI / ICMR-IFCT", calories_per_100g: 130, protein_per_100g: 2.7, carbs_per_100g: 28.2, fats_per_100g: 0.3, iron_mg_per_100g: 0.8, calcium_mg_per_100g: 10, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Dal Tadka (Yellow Lentils)", source: "FSSAI / ICMR-IFCT", calories_per_100g: 148, protein_per_100g: 7.8, carbs_per_100g: 20.5, fats_per_100g: 4.2, iron_mg_per_100g: 2.9, calcium_mg_per_100g: 32, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Palak Paneer", source: "FSSAI / ICMR-IFCT", calories_per_100g: 165, protein_per_100g: 9.4, carbs_per_100g: 6.2, fats_per_100g: 11.5, iron_mg_per_100g: 2.6, calcium_mg_per_100g: 145, vitamin_d_iu_per_100g: 8, vitamin_b12_mcg_per_100g: 0.3 },
  { food_name: "Rajma Masala (Kidney Beans)", source: "FSSAI / ICMR-IFCT", calories_per_100g: 140, protein_per_100g: 8.1, carbs_per_100g: 21.0, fats_per_100g: 2.8, iron_mg_per_100g: 2.8, calcium_mg_per_100g: 38, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Chole / Chickpea Curry", source: "FSSAI / ICMR-IFCT", calories_per_100g: 164, protein_per_100g: 8.9, carbs_per_100g: 24.5, fats_per_100g: 4.1, iron_mg_per_100g: 3.1, calcium_mg_per_100g: 49, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Poha (Flattened Rice)", source: "FSSAI / ICMR-IFCT", calories_per_100g: 158, protein_per_100g: 3.2, carbs_per_100g: 28.0, fats_per_100g: 3.8, iron_mg_per_100g: 4.5, calcium_mg_per_100g: 18, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Idli (Steamed Rice & Urad)", source: "FSSAI / ICMR-IFCT", calories_per_100g: 156, protein_per_100g: 4.9, carbs_per_100g: 31.0, fats_per_100g: 1.1, iron_mg_per_100g: 1.2, calcium_mg_per_100g: 24, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Masala Dosa", source: "FSSAI / ICMR-IFCT", calories_per_100g: 168, protein_per_100g: 3.9, carbs_per_100g: 25.4, fats_per_100g: 5.6, iron_mg_per_100g: 1.5, calcium_mg_per_100g: 22, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Dahi / Curd (Plain)", source: "FSSAI Dairy Standard", calories_per_100g: 98, protein_per_100g: 3.5, carbs_per_100g: 4.7, fats_per_100g: 7.0, iron_mg_per_100g: 0.2, calcium_mg_per_100g: 149, vitamin_d_iu_per_100g: 25, vitamin_b12_mcg_per_100g: 0.5 },
  { food_name: "Aloo Paratha", source: "FSSAI / ICMR-IFCT", calories_per_100g: 210, protein_per_100g: 4.8, carbs_per_100g: 31.5, fats_per_100g: 7.2, iron_mg_per_100g: 1.9, calcium_mg_per_100g: 26, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Chicken Curry (Home Style)", source: "FSSAI / ICMR-IFCT", calories_per_100g: 175, protein_per_100g: 18.5, carbs_per_100g: 4.5, fats_per_100g: 9.2, iron_mg_per_100g: 1.4, calcium_mg_per_100g: 20, vitamin_d_iu_per_100g: 18, vitamin_b12_mcg_per_100g: 0.6 },
  { food_name: "Paneer (Cottage Cheese)", source: "FSSAI Dairy Standard", calories_per_100g: 265, protein_per_100g: 18.3, carbs_per_100g: 1.2, fats_per_100g: 20.8, iron_mg_per_100g: 0.2, calcium_mg_per_100g: 208, vitamin_d_iu_per_100g: 12, vitamin_b12_mcg_per_100g: 0.4 },
  { food_name: "Toned Milk (Fortified Doodh)", source: "FSSAI +F Standard", calories_per_100g: 62, protein_per_100g: 3.2, carbs_per_100g: 4.8, fats_per_100g: 3.4, iron_mg_per_100g: 0.05, calcium_mg_per_100g: 120, vitamin_d_iu_per_100g: 45, vitamin_b12_mcg_per_100g: 0.5 },
  { food_name: "Palak (Spinach) Sabzi", source: "FSSAI / ICMR-IFCT", calories_per_100g: 28, protein_per_100g: 2.9, carbs_per_100g: 3.6, fats_per_100g: 0.5, iron_mg_per_100g: 2.7, calcium_mg_per_100g: 99, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Ragi (Finger Millet) Roti", source: "FSSAI / ICMR-IFCT", calories_per_100g: 260, protein_per_100g: 7.3, carbs_per_100g: 52.0, fats_per_100g: 1.9, iron_mg_per_100g: 3.9, calcium_mg_per_100g: 344, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Sprouted Moong Salad", source: "FSSAI / ICMR-IFCT", calories_per_100g: 82, protein_per_100g: 6.8, carbs_per_100g: 13.5, fats_per_100g: 0.5, iron_mg_per_100g: 1.8, calcium_mg_per_100g: 27, vitamin_d_iu_per_100g: 0, vitamin_b12_mcg_per_100g: 0 },
  { food_name: "Boiled Egg (Whole)", source: "FSSAI / ICMR-IFCT", calories_per_100g: 155, protein_per_100g: 12.6, carbs_per_100g: 1.1, fats_per_100g: 10.6, iron_mg_per_100g: 1.8, calcium_mg_per_100g: 50, vitamin_d_iu_per_100g: 82, vitamin_b12_mcg_per_100g: 1.1 }
];

// Primary sidebar navigation items
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard Overview" },
  { id: "diary", label: "Indian Food Diary" },
  { id: "health", label: "Symptoms & Lab Report" },
  { id: "mealplan", label: "Meal Plan & Recipes" },
  { id: "progress", label: "Supplements & Progress" },
  { id: "profile", label: "Health Profile" },
  { id: "settings", label: "Settings" }
];

// Color palette for micronutrient risk bar visualization
const BAR_COLORS = ["#eab308", "#ef4444", "#38bdf8", "#f97316", "#22c55e", "#6366f1", "#ec4899", "#14b8a6", "#a855f7", "#f59e0b"];

export default function App() {
  const [user, setUser] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [tab, setTab] = useState("dashboard");
  const [isMobile, setIsMobile] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [apiUrl, setApiUrl] = useState(DEFAULT_API);
  const [showRefreshNotice, setShowRefreshNotice] = useState(true);
  const [msg, setMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);

  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });

  const [personalInfo, setPersonalInfo] = useState({
    name: "",
    email: "",
    phone: "",
    city: ""
  });

  const [profile, setProfile] = useState({
    age: 24,
    gender: "Male",
    weight_kg: 68,
    height_cm: 172,
    medical_conditions: "None",
    dietary_restrictions: "Vegetarian",
    health_goals: "Boost Energy & Iron"
  });

  const [foodQuery, setFoodQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [defaultMealType, setDefaultMealType] = useState("Lunch");
  const [selectedMeals, setSelectedMeals] = useState([]);
  const [dailySummary, setDailySummary] = useState(null);

  const [symptoms, setSymptoms] = useState({
    fatigue_score: 2,
    hair_loss_score: 1,
    skin_issues_score: 0,
    muscle_weakness_score: 1,
    mood_changes_score: 1,
    notes: ""
  });
  const [lab, setLab] = useState({
    hemoglobin: 11.5,
    vitamin_d: 22,
    vitamin_b12: 180,
    iron: 55,
    calcium: 8.8
  });
  const [labFile, setLabFile] = useState(null);

  const [predictions, setPredictions] = useState(null);
  const [planData, setPlanData] = useState(null);

  // Sync responsive layout with browser window size
  useEffect(() => {
    const updateSize = () => {
      const mobile = window.innerWidth < 900;
      setIsMobile(mobile);
      if (!mobile) setDrawerOpen(false);
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    if (user) {
      setPersonalInfo((prev) => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || authForm.email || prev.email
      }));
    }
  }, [user, authForm.email]);

  const batchTotals = selectedMeals.reduce(
    (acc, item) => {
      const factor = Math.max(Number(item.portion_grams) || 0, 0) / 100;
      acc.calories += (Number(item.calories_per_100g) || 0) * factor;
      acc.protein_g += (Number(item.protein_per_100g) || 0) * factor;
      acc.carbs_g += (Number(item.carbs_per_100g) || 0) * factor;
      acc.fats_g += (Number(item.fats_per_100g) || 0) * factor;
      acc.iron_mg += (Number(item.iron_mg_per_100g) || 0) * factor;
      acc.calcium_mg += (Number(item.calcium_mg_per_100g) || 0) * factor;
      return acc;
    },
    { calories: 0, protein_g: 0, carbs_g: 0, fats_g: 0, iron_mg: 0, calcium_mg: 0 }
  );

  // Fetch daily summary, ML predictions, and personalized meal/progress plan
  const fetchDashboardData = async (uid, forceNotice = false) => {
    const activeId = uid || user?.id;
    if (!activeId) return;
    setIsSyncing(true);
    setErrMsg("");
    try {
      const [sumRes, predRes, planRes] = await Promise.all([
        axios.get(`${apiUrl}/diary/daily-summary/${activeId}?_t=${Date.now()}`),
        axios.get(`${apiUrl}/ml/predict/${activeId}?_t=${Date.now()}`),
        axios.get(`${apiUrl}/recommendations/plan/${activeId}?_t=${Date.now()}`).catch(() => ({ data: null }))
      ]);
      setDailySummary(sumRes.data || null);
      setPredictions(predRes.data || null);
      if (planRes.data) setPlanData(planRes.data);
      if (forceNotice && showRefreshNotice) {
        setMsg(`Dashboard refreshed at ${new Date().toLocaleTimeString()} — Diet, ML & Meal Plan synced.`);
      }
    } catch (e) {
      setErrMsg(e.response?.data?.detail || "Could not refresh dashboard data from backend.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setMsg("");
    setErrMsg("");
    try {
      const url = isLogin ? `${apiUrl}/auth/login` : `${apiUrl}/auth/signup`;
      const payload = isLogin
        ? { email: authForm.email, password: authForm.password }
        : authForm;
      const res = await axios.post(url, payload);
      const loggedUser = {
        id: res.data.user_id,
        name: res.data.name,
        email: authForm.email
      };
      setUser(loggedUser);
      setPersonalInfo((prev) => ({
        ...prev,
        name: res.data.name || authForm.name || prev.name,
        email: authForm.email || prev.email
      }));
      setTab("dashboard");
      setDrawerOpen(false);
      await fetchDashboardData(loggedUser.id, false);
    } catch (err) {
      setErrMsg(err.response?.data?.detail || "Server error: Make sure backend is running on port 8000.");
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setMsg("");
    setErrMsg("");
    try {
      const res = await axios.put(`${apiUrl}/auth/profile/${user.id}`, profile);
      await fetchDashboardData(user.id, false);
      setMsg(`Profile saved! Calculated BMI: ${res.data.bmi} — Dashboard & Meal Plan updated.`);
      setTab("dashboard");
    } catch (err) {
      setErrMsg(err.response?.data?.detail || "Failed to save profile.");
    }
  };

  const savePersonalSettings = async (e) => {
    e.preventDefault();
    setMsg("");
    setErrMsg("");
    try {
      const updatedName = personalInfo.name.trim() || user.name;
      setUser((prev) => ({
        ...prev,
        name: updatedName,
        email: personalInfo.email
      }));
      const res = await axios.put(`${apiUrl}/auth/profile/${user.id}`, profile);
      await fetchDashboardData(user.id, false);
      setMsg(`Personal & profile details saved for ${updatedName} (BMI: ${res.data.bmi}).`);
    } catch (err) {
      setErrMsg(err.response?.data?.detail || "Failed to update personal details.");
    }
  };

  const searchFood = async () => {
    setErrMsg("");
    const q = foodQuery.trim() || "dal";
    try {
      const res = await axios.get(`${apiUrl}/diary/search-food?query=${encodeURIComponent(q)}`);
      setSearchResults(Array.isArray(res.data?.results) ? res.data.results : []);
    } catch (err) {
      setErrMsg("Food search failed.");
    }
  };

  const toggleFoodSelection = (item) => {
    setSelectedMeals((prev) => {
      const existsIndex = prev.findIndex((m) => m.food_name === item.food_name);
      if (existsIndex >= 0) {
        return prev.filter((_, idx) => idx !== existsIndex);
      }
      return [
        ...prev,
        {
          uid: `${item.food_name}-${Date.now()}-${Math.random()}`,
          food_name: item.food_name,
          meal_type: defaultMealType,
          portion_grams: 150,
          calories_per_100g: item.calories_per_100g ?? 120,
          protein_per_100g: item.protein_per_100g ?? 4,
          carbs_per_100g: item.carbs_per_100g ?? 18,
          fats_per_100g: item.fats_per_100g ?? 3,
          iron_mg_per_100g: item.iron_mg_per_100g ?? 1.5,
          calcium_mg_per_100g: item.calcium_mg_per_100g ?? 35,
          vitamin_d_iu_per_100g: item.vitamin_d_iu_per_100g ?? 0,
          vitamin_b12_mcg_per_100g: item.vitamin_b12_mcg_per_100g ?? 0
        }
      ];
    });
  };

  const updateSelectedMealField = (uid, field, value) => {
    setSelectedMeals((prev) =>
      prev.map((m) => (m.uid === uid ? { ...m, [field]: value } : m))
    );
  };

  const logSelectedMeals = async (e) => {
    e.preventDefault();
    setMsg("");
    setErrMsg("");

    if (!selectedMeals.length) {
      setErrMsg("Please select at least one Indian food item first.");
      return;
    }

    const invalidItem = selectedMeals.find((m) => !(Number(m.portion_grams) > 0));
    if (invalidItem) {
      setErrMsg(`Please enter a valid portion in grams for "${invalidItem.food_name}".`);
      return;
    }

    try {
      await Promise.all(
        selectedMeals.map((m) =>
          axios.post(`${apiUrl}/diary/log-food`, {
            user_id: user.id,
            meal_type: m.meal_type || defaultMealType,
            food_name: m.food_name,
            portion_grams: Number(m.portion_grams),
            calories_per_100g: Number(m.calories_per_100g) || 0,
            protein_per_100g: Number(m.protein_per_100g) || 0,
            carbs_per_100g: Number(m.carbs_per_100g) || 0,
            fats_per_100g: Number(m.fats_per_100g) || 0,
            iron_mg_per_100g: Number(m.iron_mg_per_100g) || 0,
            calcium_mg_per_100g: Number(m.calcium_mg_per_100g) || 0,
            vitamin_d_iu_per_100g: Number(m.vitamin_d_iu_per_100g) || 0,
            vitamin_b12_mcg_per_100g: Number(m.vitamin_b12_mcg_per_100g) || 0
          })
        )
      );

      const countLogged = selectedMeals.length;
      const loggedCal = batchTotals.calories.toFixed(1);
      setSelectedMeals([]);
      await fetchDashboardData(user.id, false);
      setMsg(`${countLogged} food item(s) logged (${loggedCal} kcal total) — Dashboard & Meal Plan updated.`);
      setTab("dashboard");
    } catch (err) {
      setErrMsg(err.response?.data?.detail || "Failed to log selected meals.");
    }
  };

  const saveSymptoms = async (e) => {
    e.preventDefault();
    setMsg("");
    setErrMsg("");
    try {
      await axios.post(`${apiUrl}/health/symptoms`, { user_id: user.id, ...symptoms });
      await fetchDashboardData(user.id, false);
      setMsg("Symptom assessment saved — Dashboard & ML risk scores updated.");
      setTab("dashboard");
    } catch (err) {
      setErrMsg(err.response?.data?.detail || "Failed to save symptoms.");
    }
  };

  const saveLab = async (e) => {
    e.preventDefault();
    setMsg("");
    setErrMsg("");
    try {
      const fd = new FormData();
      fd.append("user_id", user.id);
      Object.entries(lab).forEach(([k, v]) => fd.append(k, v));
      await axios.post(`${apiUrl}/health/lab-report`, fd);

      if (labFile) {
        const fileFd = new FormData();
        fileFd.append("user_id", user.id);
        fileFd.append("file", labFile);
        await axios.post(`${apiUrl}/health/upload-lab-file`, fileFd).catch(() => {});
        setLabFile(null);
      }

      await fetchDashboardData(user.id, false);
      setMsg("Lab report saved — Dashboard & Bayesian ML scores updated.");
      setTab("dashboard");
    } catch (err) {
      setErrMsg(err.response?.data?.detail || "Failed to save lab report.");
    }
  };

  const theme = darkMode
    ? {
        pageBg: "#0f172a",
        sidebarBg: "#052e16",
        cardBg: "#1e293b",
        subCardBg: "#0f172a",
        text: "#f8fafc",
        muted: "#94a3b8",
        border: "#334155",
        inputBg: "#0f172a",
        accentGreen: "#22c55e"
      }
    : {
        pageBg: "#f8fafc",
        sidebarBg: "#14532d",
        cardBg: "#ffffff",
        subCardBg: "#f8fafc",
        text: "#0f172a",
        muted: "#64748b",
        border: "#cbd5e1",
        inputBg: "#ffffff",
        accentGreen: "#16a34a"
      };

  const boxStyle = {
    background: theme.cardBg,
    color: theme.text,
    padding: isMobile ? "15px" : "20px",
    borderRadius: "10px",
    boxShadow: darkMode ? "0 2px 10px rgba(0,0,0,0.45)" : "0 2px 8px rgba(0,0,0,0.08)",
    border: `1px solid ${theme.border}`,
    marginBottom: "18px"
  };
  const inputStyle = {
    width: "100%",
    padding: "10px",
    margin: "6px 0 14px",
    borderRadius: "6px",
    border: `1px solid ${theme.border}`,
    background: theme.inputBg,
    color: theme.text,
    boxSizing: "border-box"
  };
  const btnStyle = {
    background: theme.accentGreen,
    color: "#fff",
    padding: "10px 16px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
    whiteSpace: "nowrap"
  };

  const predList = Array.isArray(predictions?.deficiency_predictions)
    ? predictions.deficiency_predictions
    : [];

  if (!user) {
    return (
      <div style={{ minHeight: "100vh", background: darkMode ? "#0b1120" : "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
        <div style={{ ...boxStyle, width: "100%", maxWidth: "390px", marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ color: "#22c55e", marginBottom: "4px", marginTop: 0 }}>NutriScan AI</h2>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              title="Toggle Theme"
              aria-label="Toggle Theme"
              style={{
                background: darkMode ? "#334155" : "#dcfce7",
                color: darkMode ? "#f8fafc" : "#14532d",
                border: "none",
                width: "34px",
                height: "34px",
                borderRadius: "50%",
                cursor: "pointer",
                fontSize: "16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
          </div>
          <p style={{ color: theme.muted, fontSize: "14px", marginTop: 0 }}>Smart Nutritional Deficiency Detection</p>
          {errMsg && <p style={{ color: "#ef4444", fontSize: "13px", fontWeight: "bold" }}>{errMsg}</p>}
          <form onSubmit={handleAuth}>
            {!isLogin && (
              <input style={inputStyle} placeholder="Full Name" required
                value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} />
            )}
            <input style={inputStyle} type="email" placeholder="Email Address" required
              value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} />
            <input style={inputStyle} type="password" placeholder="Password" required
              value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
            <button style={{ ...btnStyle, width: "100%" }} type="submit">
              {isLogin ? "Login to Dashboard" : "Create Account & Enter"}
            </button>
          </form>
          <p style={{ textAlign: "center", marginTop: "14px", fontSize: "14px" }}>
            {isLogin ? "New user? " : "Already have an account? "}
            <span style={{ color: "#22c55e", cursor: "pointer", fontWeight: "bold" }} onClick={() => { setIsLogin(!isLogin); setErrMsg(""); }}>
              {isLogin ? "Sign Up" : "Login"}
            </span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", minHeight: "100vh", background: theme.pageBg, color: theme.text }}>
      {isMobile && (
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 30,
            background: theme.sidebarBg,
            color: "#fff",
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 2px 8px rgba(0,0,0,0.25)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-label="Toggle Navigation Menu"
              style={{
                background: "rgba(255,255,255,0.14)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.25)",
                borderRadius: "8px",
                width: "38px",
                height: "38px",
                fontSize: "20px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {drawerOpen ? "✕" : "☰"}
            </button>
            <div>
              <div style={{ fontSize: "17px", fontWeight: "bold", lineHeight: 1.1 }}>NutriScan AI</div>
              <div style={{ fontSize: "11px", opacity: 0.85 }}>{user.name}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle Theme"
            style={{
              background: "rgba(255,255,255,0.14)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.25)",
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
        </header>
      )}

      {isMobile && drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.45)",
            zIndex: 35
          }}
        />
      )}

      <aside
        style={{
          width: "250px",
          flexShrink: 0,
          background: theme.sidebarBg,
          color: "#fff",
          padding: "20px 14px",
          display: isMobile && !drawerOpen ? "none" : "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: isMobile ? "fixed" : "sticky",
          top: 0,
          left: 0,
          height: "100vh",
          zIndex: isMobile ? 40 : 1,
          boxSizing: "border-box",
          overflowY: "auto"
        }}
      >
        <div>
          <div style={{ padding: "0 8px 18px", borderBottom: "1px solid rgba(255,255,255,0.18)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: "21px", fontWeight: "bold" }}>NutriScan AI</div>
              <div style={{ fontSize: "12px", opacity: 0.85, marginTop: "4px" }}>
                {user.name} (ID: {user.id})
              </div>
            </div>
            {isMobile && (
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close Menu"
                style={{ background: "transparent", color: "#fff", border: "none", fontSize: "20px", cursor: "pointer" }}
              >
                ✕
              </button>
            )}
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "18px" }}>
            {NAV_ITEMS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={async () => {
                    setTab(item.id);
                    setDrawerOpen(false);
                    setMsg("");
                    setErrMsg("");
                    if (item.id === "dashboard" || item.id === "mealplan" || item.id === "progress") {
                      await fetchDashboardData(user.id, false);
                    }
                  }}
                  style={{
                    textAlign: "left",
                    padding: "11px 14px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: active ? "bold" : "normal",
                    background: active ? "#22c55e" : "rgba(255,255,255,0.06)",
                    color: "#fff"
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "20px" }}>
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle Theme"
            style={{
              background: "rgba(255,255,255,0.14)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.25)",
              width: "40px",
              height: "40px",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "17px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0
            }}
          >
            {darkMode ? "☀️" : "🌙"}
          </button>

          <button
            type="button"
            onClick={() => { setUser(null); setDrawerOpen(false); setDailySummary(null); setPredictions(null); setPlanData(null); setSelectedMeals([]); }}
            style={{
              background: "#dc2626",
              color: "#fff",
              border: "none",
              padding: "10px 14px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
              flex: 1
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, maxWidth: "1050px", width: "100%", margin: "0 auto", padding: isMobile ? "16px 12px" : "24px 22px", boxSizing: "border-box" }}>
        {msg && (
          <div style={{ background: darkMode ? "#14532d" : "#dcfce7", color: darkMode ? "#dcfce7" : "#166534", padding: "12px", borderRadius: "8px", marginBottom: "16px", fontWeight: "bold" }}>
            {msg}
          </div>
        )}
        {errMsg && (
          <div style={{ background: darkMode ? "#7f1d1d" : "#fee2e2", color: darkMode ? "#fecaca" : "#991b1b", padding: "12px", borderRadius: "8px", marginBottom: "16px", fontWeight: "bold" }}>
            {errMsg}
          </div>
        )}

        {/* Section 1: Dashboard Overview */}
        {tab === "dashboard" && (
          <div>
            <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", justifyContent: "space-between", alignItems: isMobile ? "stretch" : "center", gap: "12px", marginBottom: "14px" }}>
              <h2 style={{ margin: 0, fontSize: isMobile ? "20px" : "24px" }}>Nutritional Health & Deficiency Dashboard</h2>
              <button style={btnStyle} type="button" onClick={() => fetchDashboardData(user.id, true)}>
                {isSyncing ? "Updating..." : "Refresh Dashboard"}
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: "12px", marginBottom: "18px" }}>
              <div style={{ ...boxStyle, marginBottom: 0 }}>
                <div style={{ color: theme.muted, fontSize: "12px" }}>Today's Calories</div>
                <div style={{ fontSize: "22px", fontWeight: "bold", color: "#22c55e" }}>{dailySummary?.daily_totals?.calories ?? 0} kcal</div>
              </div>
              <div style={{ ...boxStyle, marginBottom: 0 }}>
                <div style={{ color: theme.muted, fontSize: "12px" }}>Protein Intake</div>
                <div style={{ fontSize: "22px", fontWeight: "bold", color: "#3b82f6" }}>{dailySummary?.daily_totals?.protein_g ?? 0} g</div>
              </div>
              <div style={{ ...boxStyle, marginBottom: 0 }}>
                <div style={{ color: theme.muted, fontSize: "12px" }}>Iron Intake</div>
                <div style={{ fontSize: "22px", fontWeight: "bold", color: "#f59e0b" }}>{dailySummary?.daily_totals?.iron_mg ?? 0} mg</div>
              </div>
              <div style={{ ...boxStyle, marginBottom: 0 }}>
                <div style={{ color: theme.muted, fontSize: "12px" }}>Clinical Lab Data</div>
                <div style={{ fontSize: "16px", fontWeight: "bold", color: predictions?.lab_report_used ? "#22c55e" : theme.muted }}>
                  {predictions?.lab_report_used ? "Applied (Bayesian)" : "Pending (Diet+Symp.)"}
                </div>
              </div>
            </div>

            {predList.length > 0 && (
              <div style={boxStyle}>
                <h3 style={{ marginTop: 0 }}>Micronutrient Deficiency Risk Chart (%)</h3>
                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(auto-fit, minmax(75px, 1fr))", gap: "12px", alignItems: "end", minHeight: "160px", paddingTop: "12px" }}>
                  {predList.map((item, idx) => {
                    const pct = Math.min(Math.max(Number(item.risk_score_percent) || 0, 5), 100);
                    return (
                      <div key={item.nutrient} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                        <span style={{ fontSize: "12px", fontWeight: "bold" }}>{item.risk_score_percent}%</span>
                        <div style={{ width: "100%", height: "100px", display: "flex", alignItems: "flex-end", justifyContent: "center", background: theme.subCardBg, borderRadius: "6px", padding: "4px" }}>
                          <div style={{ width: "75%", height: `${pct}%`, background: BAR_COLORS[idx % BAR_COLORS.length], borderRadius: "4px 4px 0 0" }} />
                        </div>
                        <span style={{ fontSize: "11px", color: theme.muted, textAlign: "center", textTransform: "capitalize" }}>
                          {String(item.nutrient || "").replace("_", " ")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={boxStyle}>
              <h3 style={{ marginTop: 0 }}>Today's Logged Meals ({dailySummary?.entries_count ?? 0})</h3>
              {Array.isArray(dailySummary?.logs) && dailySummary.logs.length > 0 ? (
                <ul style={{ margin: 0, paddingLeft: "18px" }}>
                  {dailySummary.logs.map((entry) => (
                    <li key={entry.id} style={{ marginBottom: "6px" }}>
                      <strong>{entry.food_name}</strong> ({entry.meal_type}) — {entry.portion_grams}g — {entry.calories} kcal
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ color: theme.muted, margin: 0 }}>No meals logged today yet. Open "Indian Food Diary" from the menu.</p>
              )}
            </div>

            <div style={boxStyle}>
              <h3 style={{ marginTop: 0 }}>Deficiency Risk Scores & SHAP Contributing Factors</h3>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", minWidth: "560px", borderCollapse: "collapse", textAlign: "left" }}>
                  <thead>
                    <tr style={{ borderBottom: `2px solid ${theme.border}` }}>
                      <th style={{ padding: "10px" }}>Nutrient</th>
                      <th style={{ padding: "10px" }}>Risk Score</th>
                      <th style={{ padding: "10px" }}>Severity</th>
                      <th style={{ padding: "10px" }}>Top Contributing Factors</th>
                    </tr>
                  </thead>
                  <tbody>
                    {predList.map((item) => (
                      <tr key={item.nutrient} style={{ borderBottom: `1px solid ${theme.border}` }}>
                        <td style={{ padding: "10px", fontWeight: "bold" }}>{String(item.nutrient || "").replace("_", " ")}</td>
                        <td style={{ padding: "10px" }}>{item.risk_score_percent}%</td>
                        <td style={{ padding: "10px" }}>
                          <span style={{
                            padding: "4px 10px", borderRadius: "12px", fontSize: "12px", color: "#fff",
                            background: item.severity === "High" ? "#dc2626" : item.severity === "Moderate" ? "#d97706" : "#16a34a"
                          }}>
                            {item.severity}
                          </span>
                        </td>
                        <td style={{ padding: "10px", fontSize: "13px", color: theme.muted }}>
                          {Array.isArray(item.top_contributing_factors)
                            ? item.top_contributing_factors.map((f) => `${f.factor} (${f.value})`).join(", ")
                            : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Section 2: FSSAI / ICMR-NIN Indian Food Diary */}
        {tab === "diary" && (
          <div style={boxStyle}>
            <h3 style={{ marginTop: 0 }}>Indian Food Diary (FSSAI & ICMR-IFCT Reference Database)</h3>

            <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "14px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "14px", fontWeight: "bold" }}>Default Meal Type:</span>
              <select
                style={{ padding: "8px 12px", borderRadius: "6px", border: `1px solid ${theme.border}`, background: theme.inputBg, color: theme.text }}
                value={defaultMealType}
                onChange={(e) => setDefaultMealType(e.target.value)}
              >
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Snack">Snack</option>
                <option value="Dinner">Dinner</option>
              </select>
              <span style={{ fontSize: "13px", color: theme.muted }}>
                Selected items: <strong>{selectedMeals.length}</strong>
              </span>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "14px", fontWeight: "bold", marginBottom: "8px" }}>
                Indian Food Catalog (Select multiple items):
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {FSSAI_INDIAN_FOODS.map((item) => {
                  const isSelected = selectedMeals.some((m) => m.food_name === item.food_name);
                  return (
                    <button
                      key={item.food_name}
                      type="button"
                      onClick={() => toggleFoodSelection(item)}
                      style={{
                        padding: "7px 12px",
                        borderRadius: "20px",
                        border: "1px solid #16a34a",
                        background: isSelected ? "#16a34a" : theme.subCardBg,
                        color: isSelected ? "#fff" : theme.text,
                        cursor: "pointer",
                        fontSize: "12px",
                        fontWeight: isSelected ? "bold" : "normal"
                      }}
                    >
                      {isSelected ? "✓ " : "+ "}{item.food_name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: "10px", marginBottom: "12px" }}>
              <input
                style={{ ...inputStyle, margin: 0 }}
                placeholder="Search Indian food (e.g., roti, chawal, dal, paneer, ragi, poha, idli)..."
                value={foodQuery}
                onChange={(e) => setFoodQuery(e.target.value)}
              />
              <button style={btnStyle} type="button" onClick={searchFood}>Search Food</button>
            </div>

            {searchResults.map((f, idx) => {
              const isSelected = selectedMeals.some((m) => m.food_name === f.food_name);
              return (
                <div
                  key={idx}
                  onClick={() => toggleFoodSelection(f)}
                  style={{
                    padding: "8px 12px",
                    border: `1px solid ${theme.border}`,
                    borderRadius: "6px",
                    marginBottom: "6px",
                    cursor: "pointer",
                    fontSize: "13px",
                    background: isSelected ? (darkMode ? "#14532d" : "#dcfce7") : theme.subCardBg
                  }}
                >
                  <strong>{isSelected ? "✓ " : "+ "}{f.food_name}</strong> ({f.source}) — {f.calories_per_100g} kcal/100g | Protein: {f.protein_per_100g}g | Iron: {f.iron_mg_per_100g}mg
                </div>
              );
            })}

            <form onSubmit={logSelectedMeals} style={{ marginTop: "16px" }}>
              <div style={{ fontWeight: "bold", marginBottom: "8px" }}>
                Selected Foods Queue ({selectedMeals.length})
              </div>

              {selectedMeals.length ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}>
                  {selectedMeals.map((m) => {
                    const itemKcal = (((Number(m.calories_per_100g) || 0) * (Math.max(Number(m.portion_grams) || 0, 0))) / 100).toFixed(1);
                    return (
                      <div
                        key={m.uid}
                        style={{
                          display: "grid",
                          gridTemplateColumns: isMobile ? "1fr" : "2fr 1fr 1fr auto auto",
                          gap: "10px",
                          alignItems: "center",
                          padding: "10px 12px",
                          background: theme.subCardBg,
                          border: `1px solid ${theme.border}`,
                          borderRadius: "8px"
                        }}
                      >
                        <div>
                          <strong>{m.food_name}</strong>
                          <div style={{ fontSize: "12px", color: theme.muted }}>{m.calories_per_100g} kcal / 100g</div>
                        </div>

                        <select
                          style={{ padding: "8px", borderRadius: "6px", border: `1px solid ${theme.border}`, background: theme.inputBg, color: theme.text }}
                          value={m.meal_type}
                          onChange={(e) => updateSelectedMealField(m.uid, "meal_type", e.target.value)}
                        >
                          <option value="Breakfast">Breakfast</option>
                          <option value="Lunch">Lunch</option>
                          <option value="Snack">Snack</option>
                          <option value="Dinner">Dinner</option>
                        </select>

                        <input
                          style={{ padding: "8px", borderRadius: "6px", border: `1px solid ${theme.border}`, background: theme.inputBg, color: theme.text }}
                          type="number"
                          placeholder="Grams"
                          value={m.portion_grams}
                          onChange={(e) => updateSelectedMealField(m.uid, "portion_grams", e.target.value)}
                        />

                        <div style={{ fontSize: "13px", fontWeight: "bold", color: "#22c55e", whiteSpace: "nowrap" }}>
                          {itemKcal} kcal
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleFoodSelection(m)}
                          style={{ background: "#dc2626", color: "#fff", border: "none", padding: "6px 10px", borderRadius: "6px", cursor: "pointer" }}
                        >
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p style={{ color: theme.muted, fontSize: "14px", marginBottom: "16px" }}>
                  No foods selected yet. Select one or more Indian foods above to add them to the queue.
                </p>
              )}

              <div style={{ background: theme.subCardBg, border: `1px solid ${theme.border}`, borderRadius: "8px", padding: "12px", marginBottom: "16px" }}>
                <div style={{ fontWeight: "bold", color: "#22c55e", marginBottom: "6px" }}>
                  Combined Auto-Calculated Intake ({selectedMeals.length} item(s)):
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", fontSize: "13px" }}>
                  <span><strong>Calories:</strong> {batchTotals.calories.toFixed(1)} kcal</span>
                  <span><strong>Protein:</strong> {batchTotals.protein_g.toFixed(1)} g</span>
                  <span><strong>Carbs:</strong> {batchTotals.carbs_g.toFixed(1)} g</span>
                  <span><strong>Fats:</strong> {batchTotals.fats_g.toFixed(1)} g</span>
                  <span><strong>Iron:</strong> {batchTotals.iron_mg.toFixed(2)} mg</span>
                  <span><strong>Calcium:</strong> {batchTotals.calcium_mg.toFixed(1)} mg</span>
                </div>
              </div>

              <button style={{ ...btnStyle, width: isMobile ? "100%" : "auto" }} type="submit">Log All Selected Meals & Update Dashboard</button>
            </form>
          </div>
        )}

        {/* Section 3: Symptoms & Lab Report (with File Upload) */}
        {tab === "health" && (
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "18px" }}>
            <div style={boxStyle}>
              <h3 style={{ marginTop: 0 }}>Symptom Assessment (0 = None to 3 = Severe)</h3>
              <form onSubmit={saveSymptoms}>
                {["fatigue_score", "hair_loss_score", "skin_issues_score", "muscle_weakness_score", "mood_changes_score"].map((k) => (
                  <div key={k}>
                    <label style={{ textTransform: "capitalize" }}>{k.replace("_", " ")}</label>
                    <input style={inputStyle} type="number" min="0" max="3" value={symptoms[k]}
                      onChange={(e) => setSymptoms({ ...symptoms, [k]: +e.target.value })} />
                  </div>
                ))}
                <button style={btnStyle} type="submit">Submit Symptoms</button>
              </form>
            </div>
            <div style={boxStyle}>
              <h3 style={{ marginTop: 0 }}>Blood Test Lab Values & Report Upload</h3>
              <form onSubmit={saveLab}>
                {["hemoglobin", "vitamin_d", "vitamin_b12", "iron", "calcium"].map((k) => (
                  <div key={k}>
                    <label style={{ textTransform: "capitalize" }}>{k.replace("_", " ")}</label>
                    <input style={inputStyle} type="number" step="0.1" value={lab[k]}
                      onChange={(e) => setLab({ ...lab, [k]: +e.target.value })} />
                  </div>
                ))}
                <label>Upload Lab Report PDF / Image (Optional)</label>
                <input
                  style={inputStyle}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.txt"
                  onChange={(e) => setLabFile(e.target.files?.[0] || null)}
                />
                <button style={btnStyle} type="submit">Save Lab Report</button>
              </form>
            </div>
          </div>
        )}

        {/* Section 4: Personalized Diet Recommendations, 7-Day Meal Plan & Recipes */}
        {tab === "mealplan" && (
          <div>
            <div style={boxStyle}>
              <h3 style={{ marginTop: 0 }}>Targeted Food Recommendations ({planData?.dietary_preference || profile.dietary_restrictions})</h3>
              {Array.isArray(planData?.food_recommendations) && planData.food_recommendations.length > 0 ? (
                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: "12px" }}>
                  {planData.food_recommendations.map((rec) => (
                    <div key={rec.nutrient} style={{ background: theme.subCardBg, border: `1px solid ${theme.border}`, borderRadius: "8px", padding: "14px" }}>
                      <div style={{ fontWeight: "bold", color: "#22c55e", marginBottom: "4px" }}>
                        {rec.nutrient} ({rec.risk_score_percent}% Risk)
                      </div>
                      <ul style={{ margin: "6px 0 0", paddingLeft: "18px", fontSize: "13px" }}>
                        {rec.recommended_foods.map((food) => (
                          <li key={food} style={{ marginBottom: "4px" }}>{food}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: theme.muted, margin: 0 }}>Log meals or symptoms to generate targeted deficiency-correcting foods.</p>
              )}
            </div>

            <div style={boxStyle}>
              <h3 style={{ marginTop: 0 }}>7-Day Personalized Indian Meal Planner</h3>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", minWidth: "620px", borderCollapse: "collapse", textAlign: "left" }}>
                  <thead>
                    <tr style={{ borderBottom: `2px solid ${theme.border}` }}>
                      <th style={{ padding: "10px" }}>Day</th>
                      <th style={{ padding: "10px" }}>Breakfast</th>
                      <th style={{ padding: "10px" }}>Lunch</th>
                      <th style={{ padding: "10px" }}>Evening Snack</th>
                      <th style={{ padding: "10px" }}>Dinner</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(planData?.meal_plan_7_days || []).map((row) => (
                      <tr key={row.day} style={{ borderBottom: `1px solid ${theme.border}`, fontSize: "13px" }}>
                        <td style={{ padding: "10px", fontWeight: "bold" }}>{row.day}</td>
                        <td style={{ padding: "10px" }}>{row.breakfast}</td>
                        <td style={{ padding: "10px" }}>{row.lunch}</td>
                        <td style={{ padding: "10px" }}>{row.evening_snack}</td>
                        <td style={{ padding: "10px" }}>{row.dinner}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={boxStyle}>
              <h3 style={{ marginTop: 0 }}>Deficiency-Correcting Indian Recipes</h3>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "14px" }}>
                {(planData?.recipes || []).map((r) => (
                  <div key={r.title} style={{ background: theme.subCardBg, border: `1px solid ${theme.border}`, borderRadius: "8px", padding: "14px" }}>
                    <div style={{ fontSize: "12px", color: "#22c55e", fontWeight: "bold" }}>Target: {r.target_nutrient} • {r.prep_time}</div>
                    <h4 style={{ margin: "6px 0 8px" }}>{r.title}</h4>
                    <div style={{ fontSize: "13px", marginBottom: "6px" }}><strong>Ingredients:</strong> {r.ingredients}</div>
                    <div style={{ fontSize: "13px", color: theme.muted }}><strong>Preparation:</strong> {r.steps}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Section 5: Supplement Guidance, Longitudinal Progress (4/8/12 Weeks) & Model Evaluation */}
        {tab === "progress" && (
          <div>
            <div style={boxStyle}>
              <h3 style={{ marginTop: 0 }}>Targeted Supplement Guidance</h3>
              {(planData?.supplement_guidance || []).map((s) => (
                <div key={s.nutrient} style={{ padding: "12px", background: theme.subCardBg, border: `1px solid ${theme.border}`, borderRadius: "8px", marginBottom: "10px" }}>
                  <strong>{s.nutrient}</strong> ({s.severity} Risk): <span style={{ color: theme.muted }}>{s.guidance}</span>
                </div>
              ))}
            </div>

            <div style={boxStyle}>
              <h3 style={{ marginTop: 0 }}>Longitudinal Progress Tracker (4, 8 & 12-Week Adherence Projection)</h3>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: "12px" }}>
                {(planData?.longitudinal_progress || []).map((p) => (
                  <div key={p.stage} style={{ background: theme.subCardBg, border: `1px solid ${theme.border}`, borderRadius: "8px", padding: "14px" }}>
                    <div style={{ fontSize: "12px", color: theme.muted }}>{p.stage}</div>
                    <div style={{ fontSize: "20px", fontWeight: "bold", color: "#22c55e", marginTop: "6px" }}>
                      Health Score: {p.health_score}/100
                    </div>
                    <div style={{ fontSize: "13px", color: "#f59e0b", marginTop: "4px" }}>
                      Avg Risk: {p.avg_risk_percent}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {planData?.model_evaluation?.mean_accuracy_percent && (
              <div style={boxStyle}>
                <h3 style={{ marginTop: 0 }}>ML Model Validation Summary</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", fontSize: "14px" }}>
                  <span><strong>Dataset:</strong> {planData.model_evaluation.dataset_source}</span>
                  <span><strong>Mean Accuracy:</strong> {planData.model_evaluation.mean_accuracy_percent}%</span>
                  <span><strong>Macro F1 Score:</strong> {planData.model_evaluation.macro_f1_percent}%</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Section 6: User Health Profile */}
        {tab === "profile" && (
          <div style={boxStyle}>
            <h3 style={{ marginTop: 0 }}>User Health Profile</h3>
            <form onSubmit={saveProfile}>
              <label>Age</label>
              <input style={inputStyle} type="number" value={profile.age} onChange={(e) => setProfile({ ...profile, age: +e.target.value })} />
              <label>Gender</label>
              <input style={inputStyle} value={profile.gender} onChange={(e) => setProfile({ ...profile, gender: e.target.value })} />
              <label>Weight (kg)</label>
              <input style={inputStyle} type="number" value={profile.weight_kg} onChange={(e) => setProfile({ ...profile, weight_kg: +e.target.value })} />
              <label>Height (cm)</label>
              <input style={inputStyle} type="number" value={profile.height_cm} onChange={(e) => setProfile({ ...profile, height_cm: +e.target.value })} />
              <label>Medical Conditions</label>
              <input style={inputStyle} value={profile.medical_conditions} onChange={(e) => setProfile({ ...profile, medical_conditions: e.target.value })} />
              <label>Dietary Restrictions</label>
              <input style={inputStyle} value={profile.dietary_restrictions} onChange={(e) => setProfile({ ...profile, dietary_restrictions: e.target.value })} />
              <label>Health Goals</label>
              <input style={inputStyle} value={profile.health_goals} onChange={(e) => setProfile({ ...profile, health_goals: e.target.value })} />
              <button style={btnStyle} type="submit">Save Health Profile</button>
            </form>
          </div>
        )}

        {/* Section 7: Account Settings & Personal Details */}
        {tab === "settings" && (
          <div style={boxStyle}>
            <h3 style={{ marginTop: 0 }}>Settings & Personal Details</h3>

            <form onSubmit={savePersonalSettings}>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "14px" }}>
                <div>
                  <label>Full Name</label>
                  <input
                    style={inputStyle}
                    value={personalInfo.name}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, name: e.target.value })}
                  />
                </div>
                <div>
                  <label>Email Address</label>
                  <input
                    style={inputStyle}
                    type="email"
                    value={personalInfo.email}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                  />
                </div>
                <div>
                  <label>Phone Number</label>
                  <input
                    style={inputStyle}
                    placeholder="+91 XXXXX XXXXX"
                    value={personalInfo.phone}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label>City</label>
                  <input
                    style={inputStyle}
                    placeholder="City"
                    value={personalInfo.city}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, city: e.target.value })}
                  />
                </div>
                <div>
                  <label>Age</label>
                  <input
                    style={inputStyle}
                    type="number"
                    value={profile.age}
                    onChange={(e) => setProfile({ ...profile, age: +e.target.value })}
                  />
                </div>
                <div>
                  <label>Gender</label>
                  <input
                    style={inputStyle}
                    value={profile.gender}
                    onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                  />
                </div>
                <div>
                  <label>Weight (kg)</label>
                  <input
                    style={inputStyle}
                    type="number"
                    value={profile.weight_kg}
                    onChange={(e) => setProfile({ ...profile, weight_kg: +e.target.value })}
                  />
                </div>
                <div>
                  <label>Height (cm)</label>
                  <input
                    style={inputStyle}
                    type="number"
                    value={profile.height_cm}
                    onChange={(e) => setProfile({ ...profile, height_cm: +e.target.value })}
                  />
                </div>
              </div>

              <label>Dietary Restrictions</label>
              <input
                style={inputStyle}
                value={profile.dietary_restrictions}
                onChange={(e) => setProfile({ ...profile, dietary_restrictions: e.target.value })}
              />

              <label>Health Goals</label>
              <input
                style={inputStyle}
                value={profile.health_goals}
                onChange={(e) => setProfile({ ...profile, health_goals: e.target.value })}
              />

              <button style={btnStyle} type="submit">Save Personal & Profile Details</button>
            </form>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "16px 0", marginTop: "18px", borderTop: `1px solid ${theme.border}`, borderBottom: `1px solid ${theme.border}` }}>
              <div>
                <strong>Refresh Notification Banner</strong>
                <div style={{ fontSize: "13px", color: theme.muted }}>Show confirmation banner when clicking Refresh Dashboard</div>
              </div>
              <input
                type="checkbox"
                checked={showRefreshNotice}
                onChange={(e) => setShowRefreshNotice(e.target.checked)}
                style={{ width: "18px", height: "18px", cursor: "pointer", flexShrink: 0 }}
              />
            </div>

            <div style={{ marginTop: "14px" }}>
              <label>FastAPI Backend Base URL</label>
              <input
                style={inputStyle}
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
              />
              <button
                type="button"
                style={btnStyle}
                onClick={async () => {
                  setMsg("Backend URL & preferences saved.");
                  await fetchDashboardData(user.id, false);
                }}
              >
                Save Backend Settings
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}