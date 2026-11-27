import { useState } from "react";
import axios from "axios";

// Base URL of the FastAPI backend server
const API = "http://127.0.0.1:8000";

// Indian & daily food variety list (nutrients per 100g)
const INDIAN_FOOD_VARIETY = [
  {
    food_name: "Chapati / Roti (Whole Wheat)",
    calories_per_100g: 297,
    protein_per_100g: 11.0,
    carbs_per_100g: 55.0,
    fats_per_100g: 3.7,
    iron_mg_per_100g: 3.6,
    calcium_mg_per_100g: 42,
    vitamin_d_iu_per_100g: 0,
    vitamin_b12_mcg_per_100g: 0
  },
  {
    food_name: "Steamed White Rice (Chawal)",
    calories_per_100g: 130,
    protein_per_100g: 2.7,
    carbs_per_100g: 28.2,
    fats_per_100g: 0.3,
    iron_mg_per_100g: 0.8,
    calcium_mg_per_100g: 10,
    vitamin_d_iu_per_100g: 0,
    vitamin_b12_mcg_per_100g: 0
  },
  {
    food_name: "Dal Tadka (Yellow Lentils)",
    calories_per_100g: 148,
    protein_per_100g: 7.8,
    carbs_per_100g: 20.5,
    fats_per_100g: 4.2,
    iron_mg_per_100g: 2.9,
    calcium_mg_per_100g: 32,
    vitamin_d_iu_per_100g: 0,
    vitamin_b12_mcg_per_100g: 0
  },
  {
    food_name: "Palak Paneer",
    calories_per_100g: 165,
    protein_per_100g: 9.4,
    carbs_per_100g: 6.2,
    fats_per_100g: 11.5,
    iron_mg_per_100g: 2.6,
    calcium_mg_per_100g: 145,
    vitamin_d_iu_per_100g: 8,
    vitamin_b12_mcg_per_100g: 0.3
  },
  {
    food_name: "Rajma Masala (Kidney Beans)",
    calories_per_100g: 140,
    protein_per_100g: 8.1,
    carbs_per_100g: 21.0,
    fats_per_100g: 2.8,
    iron_mg_per_100g: 2.8,
    calcium_mg_per_100g: 38,
    vitamin_d_iu_per_100g: 0,
    vitamin_b12_mcg_per_100g: 0
  },
  {
    food_name: "Chole / Chickpea Curry",
    calories_per_100g: 164,
    protein_per_100g: 8.9,
    carbs_per_100g: 24.5,
    fats_per_100g: 4.1,
    iron_mg_per_100g: 3.1,
    calcium_mg_per_100g: 49,
    vitamin_d_iu_per_100g: 0,
    vitamin_b12_mcg_per_100g: 0
  },
  {
    food_name: "Poha (Flattened Rice)",
    calories_per_100g: 158,
    protein_per_100g: 3.2,
    carbs_per_100g: 28.0,
    fats_per_100g: 3.8,
    iron_mg_per_100g: 4.5,
    calcium_mg_per_100g: 18,
    vitamin_d_iu_per_100g: 0,
    vitamin_b12_mcg_per_100g: 0
  },
  {
    food_name: "Idli (Steamed Rice & Urad)",
    calories_per_100g: 156,
    protein_per_100g: 4.9,
    carbs_per_100g: 31.0,
    fats_per_100g: 1.1,
    iron_mg_per_100g: 1.2,
    calcium_mg_per_100g: 24,
    vitamin_d_iu_per_100g: 0,
    vitamin_b12_mcg_per_100g: 0
  },
  {
    food_name: "Masala Dosa",
    calories_per_100g: 168,
    protein_per_100g: 3.9,
    carbs_per_100g: 25.4,
    fats_per_100g: 5.6,
    iron_mg_per_100g: 1.5,
    calcium_mg_per_100g: 22,
    vitamin_d_iu_per_100g: 0,
    vitamin_b12_mcg_per_100g: 0
  },
  {
    food_name: "Dahi / Curd (Plain)",
    calories_per_100g: 98,
    protein_per_100g: 3.5,
    carbs_per_100g: 4.7,
    fats_per_100g: 7.0,
    iron_mg_per_100g: 0.2,
    calcium_mg_per_100g: 149,
    vitamin_d_iu_per_100g: 25,
    vitamin_b12_mcg_per_100g: 0.5
  },
  {
    food_name: "Aloo Paratha",
    calories_per_100g: 210,
    protein_per_100g: 4.8,
    carbs_per_100g: 31.5,
    fats_per_100g: 7.2,
    iron_mg_per_100g: 1.9,
    calcium_mg_per_100g: 26,
    vitamin_d_iu_per_100g: 0,
    vitamin_b12_mcg_per_100g: 0
  },
  {
    food_name: "Chicken Curry (Home Style)",
    calories_per_100g: 175,
    protein_per_100g: 18.5,
    carbs_per_100g: 4.5,
    fats_per_100g: 9.2,
    iron_mg_per_100g: 1.4,
    calcium_mg_per_100g: 20,
    vitamin_d_iu_per_100g: 18,
    vitamin_b12_mcg_per_100g: 0.6
  },
  {
    food_name: "Paneer (Cottage Cheese)",
    calories_per_100g: 265,
    protein_per_100g: 18.3,
    carbs_per_100g: 1.2,
    fats_per_100g: 20.8,
    iron_mg_per_100g: 0.2,
    calcium_mg_per_100g: 208,
    vitamin_d_iu_per_100g: 12,
    vitamin_b12_mcg_per_100g: 0.4
  },
  {
    food_name: "Toned Milk (Doodh)",
    calories_per_100g: 62,
    protein_per_100g: 3.2,
    carbs_per_100g: 4.8,
    fats_per_100g: 3.4,
    iron_mg_per_100g: 0.05,
    calcium_mg_per_100g: 120,
    vitamin_d_iu_per_100g: 45,
    vitamin_b12_mcg_per_100g: 0.5
  },
  {
    food_name: "Palak (Spinach) Sabzi",
    calories_per_100g: 28,
    protein_per_100g: 2.9,
    carbs_per_100g: 3.6,
    fats_per_100g: 0.5,
    iron_mg_per_100g: 2.7,
    calcium_mg_per_100g: 99,
    vitamin_d_iu_per_100g: 0,
    vitamin_b12_mcg_per_100g: 0
  }
];

export default function App() {
  // Navigation & authentication state
  const [user, setUser] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [tab, setTab] = useState("dashboard");
  const [msg, setMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);

  // Login / Signup form inputs
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });

  // User health profile inputs
  const [profile, setProfile] = useState({
    age: 24,
    gender: "Male",
    weight_kg: 68,
    height_cm: 172,
    medical_conditions: "None",
    dietary_restrictions: "Vegetarian",
    health_goals: "Boost Energy & Iron"
  });

  // Food diary search & multiple food selection queue
  const [foodQuery, setFoodQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [defaultMealType, setDefaultMealType] = useState("Lunch");
  const [selectedMeals, setSelectedMeals] = useState([]);
  const [dailySummary, setDailySummary] = useState(null);

  // Symptom severity (0-3) & blood test report values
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

  // ML model predictions & SHAP explanation data
  const [predictions, setPredictions] = useState(null);

  // Compute combined auto-calculated nutrients across all selected foods in queue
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

  // Fetches fresh daily nutrient summary and ML deficiency predictions for user
  const fetchDashboardData = async (uid) => {
    const activeId = uid || user?.id;
    if (!activeId) return;
    setIsSyncing(true);
    try {
      const [sumRes, predRes] = await Promise.all([
        axios.get(`${API}/diary/daily-summary/${activeId}?_t=${Date.now()}`),
        axios.get(`${API}/ml/predict/${activeId}?_t=${Date.now()}`)
      ]);
      setDailySummary({ ...sumRes.data });
      setPredictions({ ...predRes.data });
    } catch (e) {
      setErrMsg(e.response?.data?.detail || "Could not refresh dashboard data from backend.");
    } finally {
      setIsSyncing(false);
    }
  };

  // Handles user signup or login submission
  const handleAuth = async (e) => {
    e.preventDefault();
    setMsg("");
    setErrMsg("");
    try {
      const url = isLogin ? `${API}/auth/login` : `${API}/auth/signup`;
      const payload = isLogin
        ? { email: authForm.email, password: authForm.password }
        : authForm;
      const res = await axios.post(url, payload);
      const loggedUser = { id: res.data.user_id, name: res.data.name };
      setUser(loggedUser);
      setTab("dashboard");
      await fetchDashboardData(loggedUser.id);
    } catch (err) {
      setErrMsg(err.response?.data?.detail || "Server error: Make sure backend is running on port 8000.");
    }
  };

  // Updates user health profile and refreshes dashboard immediately
  const saveProfile = async (e) => {
    e.preventDefault();
    setMsg("");
    setErrMsg("");
    try {
      const res = await axios.put(`${API}/auth/profile/${user.id}`, profile);
      await fetchDashboardData(user.id);
      setMsg(`Profile saved! Calculated BMI: ${res.data.bmi} — Dashboard updated.`);
      setTab("dashboard");
    } catch (err) {
      setErrMsg(err.response?.data?.detail || "Failed to save profile.");
    }
  };

  // Searches Indian food items & OpenFoodFacts products
  const searchFood = async () => {
    setErrMsg("");
    const q = foodQuery.trim() || "dal";
    try {
      const res = await axios.get(`${API}/diary/search-food?query=${encodeURIComponent(q)}`);
      setSearchResults(res.data.results || []);
    } catch (err) {
      setErrMsg("Food search failed.");
    }
  };

  // Toggles multiple food selection in the queue (add if not selected, remove if already selected)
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

  // Updates grams or meal_type for an individual selected food item
  const updateSelectedMealField = (uid, field, value) => {
    setSelectedMeals((prev) =>
      prev.map((m) => (m.uid === uid ? { ...m, [field]: value } : m))
    );
  };

  // Logs all selected foods in batch and immediately refreshes Dashboard totals & ML predictions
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
          axios.post(`${API}/diary/log-food`, {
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
      await fetchDashboardData(user.id);
      setMsg(`${countLogged} food item(s) logged (${loggedCal} kcal total) — Dashboard updated!`);
      setTab("dashboard");
    } catch (err) {
      setErrMsg(err.response?.data?.detail || "Failed to log selected meals.");
    }
  };

  // Saves symptom assessment scores and refreshes ML predictions immediately
  const saveSymptoms = async (e) => {
    e.preventDefault();
    setMsg("");
    setErrMsg("");
    try {
      await axios.post(`${API}/health/symptoms`, { user_id: user.id, ...symptoms });
      await fetchDashboardData(user.id);
      setMsg("Symptom assessment saved — Dashboard & ML risk scores updated!");
      setTab("dashboard");
    } catch (err) {
      setErrMsg(err.response?.data?.detail || "Failed to save symptoms.");
    }
  };

  // Submits blood test lab values and refreshes Bayesian ML scores immediately
  const saveLab = async (e) => {
    e.preventDefault();
    setMsg("");
    setErrMsg("");
    try {
      const fd = new FormData();
      fd.append("user_id", user.id);
      Object.entries(lab).forEach(([k, v]) => fd.append(k, v));
      await axios.post(`${API}/health/lab-report`, fd);
      await fetchDashboardData(user.id);
      setMsg("Lab report saved — Dashboard & Bayesian ML scores updated!");
      setTab("dashboard");
    } catch (err) {
      setErrMsg(err.response?.data?.detail || "Failed to save lab report.");
    }
  };

  // Reusable inline styles
  const boxStyle = { background: "#fff", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", marginBottom: "20px" };
  const inputStyle = { width: "100%", padding: "10px", margin: "6px 0 14px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" };
  const btnStyle = { background: "#16a34a", color: "#fff", padding: "10px 18px", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" };

  // View 1: Authentication (Login / Signup Screen)
  if (!user) {
    return (
      <div style={{ minHeight: "100vh", background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ ...boxStyle, width: "380px" }}>
          <h2 style={{ color: "#15803d", marginBottom: "4px" }}>NutriScan AI</h2>
          <p style={{ color: "#666", fontSize: "14px", marginTop: 0 }}>Smart Nutritional Deficiency Detection</p>
          {errMsg && <p style={{ color: "#dc2626", fontSize: "13px", fontWeight: "bold" }}>{errMsg}</p>}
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
            <span style={{ color: "#16a34a", cursor: "pointer", fontWeight: "bold" }} onClick={() => { setIsLogin(!isLogin); setErrMsg(""); }}>
              {isLogin ? "Sign Up" : "Login"}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // View 2: Main Nutritional Health Dashboard & Navigation Tabs
  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      {/* Top Navigation Bar */}
      <div style={{ background: "#14532d", color: "#fff", padding: "14px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <strong style={{ fontSize: "20px" }}>NutriScan AI</strong>
          <span style={{ marginLeft: "12px", fontSize: "13px", opacity: 0.85 }}>Welcome, {user.name} (ID: {user.id})</span>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          {["dashboard", "profile", "diary", "health"].map((t) => (
            <button key={t} onClick={async () => { setTab(t); setMsg(""); setErrMsg(""); if (t === "dashboard") await fetchDashboardData(user.id); }}
              style={{ background: tab === t ? "#22c55e" : "transparent", color: "#fff", border: "1px solid #22c55e", padding: "6px 14px", borderRadius: "6px", cursor: "pointer", textTransform: "capitalize" }}>
              {t === "health" ? "Symptoms & Lab" : t}
            </button>
          ))}
          <button onClick={() => { setUser(null); setDailySummary(null); setPredictions(null); setSelectedMeals([]); }}
            style={{ background: "#dc2626", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer" }}>
            Logout
          </button>
        </div>
      </div>

      <div style={{ maxWidth: "1000px", margin: "24px auto", padding: "0 16px" }}>
        {msg && <div style={{ background: "#dcfce7", color: "#166534", padding: "12px", borderRadius: "8px", marginBottom: "16px", fontWeight: "bold" }}>{msg}</div>}
        {errMsg && <div style={{ background: "#fee2e2", color: "#991b1b", padding: "12px", borderRadius: "8px", marginBottom: "16px", fontWeight: "bold" }}>{errMsg}</div>}

        {/* Tab 1: Dashboard Overview & ML Deficiency Risk Table */}
        {tab === "dashboard" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2>Nutritional Health & Deficiency Dashboard</h2>
              <button style={btnStyle} type="button" onClick={() => fetchDashboardData(user.id)}>
                {isSyncing ? "Updating..." : "Refresh Dashboard"}
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px", marginBottom: "20px" }}>
              <div style={boxStyle}>
                <div style={{ color: "#666", fontSize: "13px" }}>Today's Calories</div>
                <div style={{ fontSize: "24px", fontWeight: "bold", color: "#15803d" }}>{dailySummary?.daily_totals?.calories ?? 0} kcal</div>
              </div>
              <div style={boxStyle}>
                <div style={{ color: "#666", fontSize: "13px" }}>Protein Intake</div>
                <div style={{ fontSize: "24px", fontWeight: "bold", color: "#2563eb" }}>{dailySummary?.daily_totals?.protein_g ?? 0} g</div>
              </div>
              <div style={boxStyle}>
                <div style={{ color: "#666", fontSize: "13px" }}>Iron Intake</div>
                <div style={{ fontSize: "24px", fontWeight: "bold", color: "#d97706" }}>{dailySummary?.daily_totals?.iron_mg ?? 0} mg</div>
              </div>
              <div style={boxStyle}>
                <div style={{ color: "#666", fontSize: "13px" }}>Clinical Lab Data</div>
                <div style={{ fontSize: "18px", fontWeight: "bold", color: predictions?.lab_report_used ? "#16a34a" : "#64748b" }}>
                  {predictions?.lab_report_used ? "Applied (High Conf.)" : "Pending (Diet+Symptoms)"}
                </div>
              </div>
            </div>

            {/* Today's Logged Meals List */}
            <div style={boxStyle}>
              <h3>Today's Logged Meals ({dailySummary?.entries_count ?? 0})</h3>
              {dailySummary?.logs?.length ? (
                <ul style={{ margin: 0, paddingLeft: "18px" }}>
                  {dailySummary.logs.map((entry) => (
                    <li key={entry.id} style={{ marginBottom: "6px" }}>
                      <strong>{entry.food_name}</strong> ({entry.meal_type}) — {entry.portion_grams}g — {entry.calories} kcal
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ color: "#64748b", margin: 0 }}>No meals logged today yet. Go to "Diary" to select multiple Indian foods.</p>
              )}
            </div>

            <div style={boxStyle}>
              <h3>Deficiency Risk Scores & SHAP Contributing Factors</h3>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #e2e8f0" }}>
                    <th style={{ padding: "10px" }}>Nutrient</th>
                    <th style={{ padding: "10px" }}>Risk Score</th>
                    <th style={{ padding: "10px" }}>Severity</th>
                    <th style={{ padding: "10px" }}>Top Contributing Factors</th>
                  </tr>
                </thead>
                <tbody>
                  {predictions?.deficiency_predictions?.map((item) => (
                    <tr key={item.nutrient} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "10px", fontWeight: "bold" }}>{item.nutrient.replace("_", " ")}</td>
                      <td style={{ padding: "10px" }}>{item.risk_score_percent}%</td>
                      <td style={{ padding: "10px" }}>
                        <span style={{
                          padding: "4px 10px", borderRadius: "12px", fontSize: "12px", color: "#fff",
                          background: item.severity === "High" ? "#dc2626" : item.severity === "Moderate" ? "#f59e0b" : "#16a34a"
                        }}>
                          {item.severity}
                        </span>
                      </td>
                      <td style={{ padding: "10px", fontSize: "13px", color: "#475569" }}>
                        {item.top_contributing_factors.map((f) => `${f.factor} (${f.value})`).join(", ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: User Health Profile Form */}
        {tab === "profile" && (
          <div style={boxStyle}>
            <h3>User Health Profile</h3>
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

        {/* Tab 3: Multiple Indian Food Selection & Instant Dashboard Update */}
        {tab === "diary" && (
          <div style={boxStyle}>
            <h3>Indian Food Diary (Select Multiple Foods & Auto-Calculate)</h3>

            <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "14px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "14px", fontWeight: "bold", color: "#14532d" }}>Default Meal Type:</span>
              <select
                style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid #ccc" }}
                value={defaultMealType}
                onChange={(e) => setDefaultMealType(e.target.value)}
              >
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Snack">Snack</option>
                <option value="Dinner">Dinner</option>
              </select>
              <span style={{ fontSize: "13px", color: "#475569" }}>
                Selected items: <strong>{selectedMeals.length}</strong> (Click multiple items to add/remove)
              </span>
            </div>

            {/* Indian Food Multi-Select Variety */}
            <div style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "14px", fontWeight: "bold", marginBottom: "8px", color: "#14532d" }}>
                Indian Food Variety (Click multiple items):
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {INDIAN_FOOD_VARIETY.map((item) => {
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
                        background: isSelected ? "#16a34a" : "#f0fdf4",
                        color: isSelected ? "#fff" : "#14532d",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: isSelected ? "bold" : "normal"
                      }}
                    >
                      {isSelected ? "✓ " : "+ "}{item.food_name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Search Indian & OpenFoodFacts Foods */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
              <input
                style={{ ...inputStyle, margin: 0 }}
                placeholder="Search Indian food (e.g., roti, chawal, dal, paneer, poha, idli, rajma)..."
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
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    marginBottom: "6px",
                    cursor: "pointer",
                    background: isSelected ? "#dcfce7" : "#f8fafc"
                  }}
                >
                  <strong>{isSelected ? "✓ " : "+ "}{f.food_name}</strong> ({f.source}) — {f.calories_per_100g} kcal/100g | Protein: {f.protein_per_100g}g | Iron: {f.iron_mg_per_100g}mg
                </div>
              );
            })}

            {/* Selected Foods Queue with Individual Portion Inputs */}
            <form onSubmit={logSelectedMeals} style={{ marginTop: "16px" }}>
              <div style={{ fontWeight: "bold", marginBottom: "8px", color: "#14532d" }}>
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
                          gridTemplateColumns: "2fr 1fr 1fr auto auto",
                          gap: "10px",
                          alignItems: "center",
                          padding: "10px 12px",
                          background: "#f8fafc",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px"
                        }}
                      >
                        <div>
                          <strong>{m.food_name}</strong>
                          <div style={{ fontSize: "12px", color: "#475569" }}>{m.calories_per_100g} kcal / 100g</div>
                        </div>

                        <select
                          style={{ padding: "8px", borderRadius: "6px", border: "1px solid #ccc" }}
                          value={m.meal_type}
                          onChange={(e) => updateSelectedMealField(m.uid, "meal_type", e.target.value)}
                        >
                          <option value="Breakfast">Breakfast</option>
                          <option value="Lunch">Lunch</option>
                          <option value="Snack">Snack</option>
                          <option value="Dinner">Dinner</option>
                        </select>

                        <input
                          style={{ padding: "8px", borderRadius: "6px", border: "1px solid #ccc" }}
                          type="number"
                          placeholder="Grams"
                          value={m.portion_grams}
                          onChange={(e) => updateSelectedMealField(m.uid, "portion_grams", e.target.value)}
                        />

                        <div style={{ fontSize: "13px", fontWeight: "bold", color: "#15803d", whiteSpace: "nowrap" }}>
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
                <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "16px" }}>
                  No foods selected yet. Tap one or more Indian foods above to add them here.
                </p>
              )}

              {/* Combined Auto-Calculated Nutrients Preview */}
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "8px", padding: "12px", marginBottom: "16px" }}>
                <div style={{ fontWeight: "bold", color: "#15803d", marginBottom: "6px" }}>
                  Combined Auto-Calculated Intake ({selectedMeals.length} item(s)):
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", fontSize: "14px" }}>
                  <span><strong>Calories:</strong> {batchTotals.calories.toFixed(1)} kcal</span>
                  <span><strong>Protein:</strong> {batchTotals.protein_g.toFixed(1)} g</span>
                  <span><strong>Carbs:</strong> {batchTotals.carbs_g.toFixed(1)} g</span>
                  <span><strong>Fats:</strong> {batchTotals.fats_g.toFixed(1)} g</span>
                  <span><strong>Iron:</strong> {batchTotals.iron_mg.toFixed(2)} mg</span>
                  <span><strong>Calcium:</strong> {batchTotals.calcium_mg.toFixed(1)} mg</span>
                </div>
              </div>

              <button style={btnStyle} type="submit">Log All Selected Meals & Update Dashboard</button>
            </form>
          </div>
        )}

        {/* Tab 4: Symptom Assessment & Blood Test Lab Report */}
        {tab === "health" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            <div style={boxStyle}>
              <h3>Symptom Assessment (0 = None to 3 = Severe)</h3>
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
              <h3>Blood Test Lab Values</h3>
              <form onSubmit={saveLab}>
                {["hemoglobin", "vitamin_d", "vitamin_b12", "iron", "calcium"].map((k) => (
                  <div key={k}>
                    <label style={{ textTransform: "capitalize" }}>{k.replace("_", " ")}</label>
                    <input style={inputStyle} type="number" step="0.1" value={lab[k]}
                      onChange={(e) => setLab({ ...lab, [k]: +e.target.value })} />
                  </div>
                ))}
                <button style={btnStyle} type="submit">Save Lab Report</button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}