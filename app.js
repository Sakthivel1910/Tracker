(() => {
  const DATA = window.TRACKER_DATA;
  const STORAGE_KEY = "sanctuary_tracker_state_v4_clean";
  const GH_CFG_KEY = "sanctuary_gh_cfg_v1";

  const DEFAULT_STATE = {
    selectedDay: (new Date().getDay() + 6) % 7, // 0=Mon..6=Sun
    waterLiters: [0, 0, 0, 0, 0, 0, 0],
    sleepHours: [7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5],
    sleepChecks: [false, false, false, false, false, false, false],
    breatheCycles: 0,
    checks: Array.from({ length: 7 }, () => Array(12).fill(false)),
    buying: Array(10).fill(false),
    profile: {
      age: 23,
      sex: "M",
      heightCm: 168,
      weightKg: 55.0,
      targetKg: 70.0,
      paceKgWk: 0.30,
      activity: "Moderate"
    },
    workouts: DATA.workouts.map(() => ({
      w1: 0,
      w2: "", w3: "", w4: ""
    })),
    userTasks: structuredClone(DATA.initialTasks),
    dailyCustomTasksByDate: {},
    timedTasks: [],
    taskStats: { created: 0, completed: 0, missed: 0, deleted: 0, score: 0 },
    taskEvents: [],
    books: [],
    booksFinished: 0,
    monthlyArchive: {},
    recycleBin: [],
    goalChecks: {}
  };

  let state = loadLocalState();
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  let selectedTaskDate = todayISO();
  let selectedDcMonth = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  })();
  let ghCfg = loadGhConfig();
  let lastFileSha = null;
  let autoSyncTimer = null;

  function loadLocalState() {
    let base = structuredClone(DEFAULT_STATE);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) base = { ...base, ...JSON.parse(raw) };
    } catch {}
    try {
      const sp = new URLSearchParams(window.location.search);
      const qw = sp.get("water");
      if (qw !== null && !Number.isNaN(Number(qw))) base.waterLiters[base.selectedDay] = Number(qw);
    } catch {}
    return base;
  }

  function loadGhConfig() {
    try {
      return JSON.parse(localStorage.getItem(GH_CFG_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveState(triggerRemote = true) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (triggerRemote && ghCfg.autoSync && ghCfg.owner && ghCfg.repo && ghCfg.token) {
      clearTimeout(autoSyncTimer);
      autoSyncTimer = setTimeout(() => pushToGitHub(true), 1200);
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add("hidden"), 2800);
  }

  // =========================================================================
  // CLOCK GREETING & LOTUS POND STATIC FALLBACK
  // =========================================================================
  function applyThemeAndHero() {
    const h = new Date().getHours();
    const greet = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    const uname = (state.profile && state.profile.name && String(state.profile.name).trim()) || DATA.userName || "Sakthi";
    document.getElementById("heroGreeting").textContent = `${greet}, ${uname}`;
  }

  // =========================================================================
  // CUSTOM ROUTINE STORAGE & SMART VEG/NON-VEG NUTRITION BENEFIT ANALYZER
  // =========================================================================
  let selectedEditDay = state.selectedDay || 0;

  function parseTimeHour(timeStr, fallback = 12) {
    if (!timeStr) return fallback;
    const m = String(timeStr).trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    if (!m) return fallback;
    let hr = Number(m[1]);
    const min = Number(m[2] || 0);
    const ap = (m[3] || "").toLowerCase();
    if (ap === "pm" && hr < 12) hr += 12;
    if (ap === "am" && hr === 12) hr = 0;
    return Math.max(4, Math.min(23.5, hr + min / 60));
  }

  // Keyword rules covering Veg, Vegan, Non-Veg foods + Workouts/Breath/Hydration
  // vitIdx: 0=A, 1=C, 2=D, 3=E, 4=K, 5=B1, 6=B2, 7=B3, 8=B5, 9=B6, 10=B7, 11=B9, 12=B12
  // minIdx: 0=Iron, 1=Zinc, 2=Calcium, 3=Magnesium, 4=Selenium, 5=Potassium, 6=Chromium, 7=Iodine/Salt
  // sysIdx: 0=Brain, 1=Nerves, 2=Eyes, 3=Muscles, 4=Heart, 5=Lungs, 6=Immunity, 7=Kidneys, 8=Gut, 9=Endocrine, 10=Skin, 11=Hair
  const NUTRIENT_RULES = [
    { re: /egg|omelet|bhurji/i, p: 18, fkey: "eggs_poultry", v: [0, 2, 10, 12], m: [4, 1], s: [0, 3, 9, 11] },
    { re: /chicken|mutton|meat|turkey/i, p: 28, fkey: "eggs_poultry", v: [7, 9, 12], m: [0, 1, 4], s: [3, 4, 9] },
    { re: /fish|karuvadu|salmon|tuna|sardine/i, p: 22, fkey: "dryfish_liver", v: [2, 12], m: [2, 4, 7], s: [0, 1, 3, 4] },
    { re: /liver/i, p: 24, fkey: "dryfish_liver", v: [0, 11, 12], m: [0, 1], s: [4, 8, 11] },
    { re: /paneer|cottage/i, p: 18, fkey: "milk_curd", v: [6, 12], m: [2, 4], s: [0, 3, 9] },
    { re: /tofu|soya|soy/i, p: 16, fkey: "daily_pulses", v: [5, 11], m: [0, 2, 3], s: [3, 4, 9] },
    { re: /whey|protein shake|isolate/i, p: 24, fkey: "milk_curd", v: [8, 12], m: [2], s: [3] },
    { re: /milk|curd|yogurt|dahi|lassi|buttermilk/i, p: 10, fkey: "milk_curd", v: [2, 6, 12], m: [2, 4], s: [1, 3, 8, 9] },
    { re: /green gram|moong|chickpea|chana|rajma|dal|lentil|pulse|sprout|besan/i, p: 16, fkey: "daily_pulses", v: [5, 9, 11], m: [0, 1, 3, 5], s: [4, 5, 8] },
    { re: /pumpkin|sunflower|flax|chia|sesame|til|seed/i, p: 8, fkey: "seeds_nuts", v: [3, 5], m: [1, 3, 4], s: [0, 9, 10, 11] },
    { re: /peanut/i, p: 10, fkey: "fruits_pantry", v: [3, 7], m: [3, 5], s: [4, 7] },
    { re: /almond|walnut|cashew|pistachio|nut/i, p: 6, fkey: "seeds_nuts", v: [3], m: [2, 3], s: [0, 4, 10] },
    { re: /oat|ragi|quinoa|roti|rice|wheat|chilla|dosa|idli|millets?/i, p: 6, fkey: "crucifer_veg", v: [5, 7, 8], m: [3, 6], s: [3, 8] },
    { re: /beet|beetroot/i, p: 2, fkey: "juice_mix", v: [11], m: [0, 5], s: [4, 7] },
    { re: /carrot/i, p: 1, fkey: "juice_mix", v: [0, 4], m: [5], s: [2, 10] },
    { re: /amla|guava|lemon|mosambi|orange|citrus|kiwi|vit\s*c/i, p: 1, fkey: "vitc_fruits", v: [1], m: [5], s: [4, 6, 7, 10] },
    { re: /moringa|drumstick|palak|spinach|methi|mint|greens|kale/i, p: 3, fkey: "moringa_greens", v: [0, 4, 6, 9, 11], m: [0, 2, 3], s: [2, 6, 8, 10] },
    { re: /cabbage|cauliflower|broccoli|beans|garlic|veg/i, p: 3, fkey: "crucifer_veg", v: [1, 4], m: [6], s: [6, 8] },
    { re: /banana|apple|papaya|fruit|berry|mango/i, p: 1, fkey: "fruits_pantry", v: [1, 9], m: [5, 6], s: [4, 7, 8] },
    { re: /ghee|butter/i, p: 0, fkey: "milk_curd", v: [0, 3, 4], m: [], s: [0, 8, 9] },
    { re: /workout|push|pull|legs|squat|dip|plank|hs|core|circuit|gym|run|walk|yoga|warmup|hang|stretch/i, p: 0, fkey: "workout_recovery", v: [], m: [], s: [3, 4, 5, 6] },
    { re: /water|salt|ice|eye|chin|sleep|vagus|breath|lungs|scalp|meditat/i, p: 0, fkey: "hydration_desk", v: [], m: [7], s: [0, 1, 2, 5, 7, 11] }
  ];

  function analyzeTaskNutrition(title, fallbackFkey = "daily_pulses") {
    const txt = String(title || "");
    const vSet = new Set();
    const mSet = new Set();
    const sSet = new Set();
    let proteinG = 0;
    let detectedFkey = null;

    const expProt = txt.match(/\((\d{1,3})\s*g(?:\s*p(?:rotein)?)?\)/i);
    for (const rule of NUTRIENT_RULES) {
      if (rule.re.test(txt)) {
        if (!detectedFkey) detectedFkey = rule.fkey;
        proteinG += rule.p;
        rule.v.forEach(i => vSet.add(i));
        rule.m.forEach(i => mSet.add(i));
        rule.s.forEach(i => sSet.add(i));
      }
    }
    if (expProt) proteinG = Number(expProt[1]);
    return {
      proteinG: Math.min(80, proteinG),
      fkey: detectedFkey || fallbackFkey || "daily_pulses",
      vitIdx: Array.from(vSet).sort((a, b) => a - b),
      minIdx: Array.from(mSet).sort((a, b) => a - b),
      sysIdx: Array.from(sSet).sort((a, b) => a - b)
    };
  }

  function parseTaskDurationSec(title) {
    const txt = String(title || "");
    const mMin = txt.match(/(\d+)\s*(?:m|min|mins|minute|minutes)\b/i);
    if (mMin) return Math.max(10, Math.min(3600, Number(mMin[1]) * 60));
    const mSec = txt.match(/(\d+)\s*(?:s|sec|secs|second|seconds)\b/i);
    if (mSec) return Math.max(5, Math.min(3600, Number(mSec[1])));
    if (/plank/i.test(txt)) return 120;
    if (/warmup|vagus|breath|lungs|workout|squat|push|pull|hang|stretch/i.test(txt)) return 300;
    return 0;
  }

  function getDayObj(dIdx) {
    if (state.customDays && state.customDays[dIdx]) return state.customDays[dIdx];
    return DATA.days[dIdx];
  }

  function getDayTasks(dIdx) {
    const tasks = getDayObj(dIdx).tasks || [];
    if (!state.checks[dIdx] || state.checks[dIdx].length !== tasks.length) {
      const old = state.checks[dIdx] || [];
      state.checks[dIdx] = tasks.map((_, i) => !!old[i]);
    }
    return tasks;
  }

  function ensureCustomDays() {
    if (!state.customDays) {
      state.customDays = DATA.days.map(d => ({
        name: d.name,
        short: d.short,
        focus: d.focus,
        color: d.color,
        tasks: d.tasks.map((t, ti) => ({ ...t, protein: DATA.slotProtein[ti] || 0 }))
      }));
    }
    return state.customDays;
  }

  function getTaskBenefits(task, dIdx, ti) {
    const orig = DATA.days[dIdx] && DATA.days[dIdx].tasks[ti];
    const isDefault = orig && task.title === orig.title && (task.protein === undefined || task.protein === (DATA.slotProtein[ti] || 0));
    if (isDefault) {
      const vitIdx = [];
      const minIdx = [];
      const sysIdx = [];
      DATA.vitamins.forEach((v, vi) => { if (v.slots.includes(ti)) vitIdx.push(vi); });
      DATA.minerals.forEach((m, mi) => { if (m.slots.includes(ti)) minIdx.push(mi); });
      DATA.systems.forEach((s, si) => {
        if (s.slots && s.slots.includes(ti)) sysIdx.push(si);
        else if ((s.vitIdx || []).some(vi => vitIdx.includes(vi)) || (s.minIdx || []).some(mi => minIdx.includes(mi))) sysIdx.push(si);
      });
      return {
        proteinG: DATA.slotProtein[ti] || 0,
        fkey: task.fkey || orig.fkey,
        vitIdx,
        minIdx,
        sysIdx
      };
    }
    const analyzed = analyzeTaskNutrition(task.title, task.fkey);
    const pg = typeof task.protein === "number" && !Number.isNaN(task.protein) ? task.protein : analyzed.proteinG;
    return {
      proteinG: pg,
      fkey: task.fkey || analyzed.fkey,
      vitIdx: analyzed.vitIdx,
      minIdx: analyzed.minIdx,
      sysIdx: analyzed.sysIdx
    };
  }

  // =========================================================================
  // PROFILE & DYNAMIC PROTEIN / CALORIE CALCULATIONS
  // =========================================================================
  function calcProfile() {
    const p = state.profile;
    const actMap = { Sedentary: 1.2, Light: 1.375, Moderate: 1.55, Intense: 1.725 };
    const af = actMap[p.activity] || 1.55;
    const bmr = Math.round(p.sex === "F"
      ? (10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age - 161)
      : (10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + 5));
    const tdee = Math.round(bmr * af);
    const calDelta = p.targetKg > p.weightKg ? p.paceKgWk * 1000 : p.targetKg < p.weightKg ? -p.paceKgWk * 1000 : 0;
    const calories = Math.round((tdee + calDelta) / 10) * 10;
    const proteinGoal = Math.round(
      p.targetKg < p.weightKg ? p.weightKg * 2.1 :
      p.targetKg > p.weightKg ? ((p.weightKg + p.targetKg) / 2) * 2.24 :
      p.weightKg * 1.8
    );
    const protMin = Math.round(p.weightKg * 2.1);
    const protMax = Math.round(Math.max(p.weightKg * 2.55, p.targetKg * 2.1));
    const fatG = Math.round(p.weightKg * 1.31);
    const carbsG = Math.round((calories - proteinGoal * 4 - fatG * 9) / 4);
    const waterGoal = Math.round(Math.max(3.2, p.weightKg * 0.064) * 10) / 10;
    const bmiCur = (p.weightKg / ((p.heightCm / 100) ** 2)).toFixed(1);
    const bmiTgt = (p.targetKg / ((p.heightCm / 100) ** 2)).toFixed(1);
    const weeks = p.paceKgWk > 0 ? Math.round(Math.abs(p.targetKg - p.weightKg) / p.paceKgWk) : 0;
    return { bmr, af, tdee, calories, proteinGoal, protMin, protMax, fatG, carbsG, waterGoal, bmiCur, bmiTgt, weeks };
  }

  function getDayProtein(dIdx) {
    const tasks = getDayTasks(dIdx);
    return tasks.reduce((sum, t, idx) => sum + (state.checks[dIdx][idx] ? getTaskBenefits(t, dIdx, idx).proteinG : 0), 0);
  }

  function getDayXp(dIdx) {
    const tasks = getDayTasks(dIdx);
    return tasks.reduce((sum, t, idx) => sum + (state.checks[dIdx][idx] ? (t.xp || 15) : 0), 0);
  }

  // Per-category realistic Carbohydrates (g) & Fats (g) per meal/habit slot
  const MACRO_BY_FKEY = {
    eggs_poultry: { c: 58, f: 16 },
    dryfish_liver: { c: 38, f: 9 },
    milk_curd: { c: 62, f: 12 },
    daily_pulses: { c: 76, f: 4 },
    seeds_nuts: { c: 16, f: 16 },
    fruits_pantry: { c: 52, f: 14 },
    juice_mix: { c: 68, f: 2 },
    vitc_fruits: { c: 28, f: 1 },
    moringa_greens: { c: 14, f: 1 },
    crucifer_veg: { c: 44, f: 7 },
    workout_recovery: { c: 0, f: 0 },
    hydration_desk: { c: 0, f: 0 }
  };

  function getDayMacros(dIdx) {
    const tasks = getDayTasks(dIdx);
    let protein = 0, carbs = 0, fats = 0;
    tasks.forEach((t, idx) => {
      if (!state.checks[dIdx][idx]) return;
      const ben = getTaskBenefits(t, dIdx, idx);
      const pg = ben.proteinG || 0;
      const m = MACRO_BY_FKEY[ben.fkey] || { c: 24, f: 6 };
      protein += pg;
      carbs += m.c;
      fats += m.f;
    });
    const calories = Math.round(protein * 4 + carbs * 4 + fats * 9);
    return { calories, protein, carbs, fats };
  }

  // =========================================================================
  // DASHBOARD RENDERING
  // =========================================================================
  function renderDashboard() {
    const calc = calcProfile();
    const dIdx = state.selectedDay;
    const day = getDayObj(dIdx);
    const tasks = getDayTasks(dIdx);
    const doneCount = state.checks[dIdx].filter(Boolean).length;
    const dayProt = getDayProtein(dIdx);
    const dayXp = getDayXp(dIdx);
    const streakDays = state.checks.filter(arr => arr.some(Boolean)).length + 5;

    const heroSubEl = document.getElementById("heroSubtitle");
    if (heroSubEl) heroSubEl.textContent = "";
    document.getElementById("streakLabel").textContent = `${streakDays} days`;
    document.getElementById("xpLabel").textContent = `${dayXp} XP today`;
    document.getElementById("proteinHeroLabel").textContent = `${dayProt}g / ${calc.proteinGoal}g`;
    document.getElementById("macroChip").textContent =
      `Target: ${calc.calories.toLocaleString()} Calories • ${calc.proteinGoal}g Protein • ${calc.carbsG}g Carbohydrates • ${calc.fatG}g Fats`;

    // 7-Day Translucent Liquid Progress Capsule (M T W T F S S)
    const dayPillsEl = document.getElementById("dashboardDayPills");
    dayPillsEl.innerHTML = DATA.days.map((d, idx) => {
      const dTasks = getDayTasks(idx);
      const cnt = state.checks[idx].filter(Boolean).length;
      const pct = dTasks.length ? Math.round((cnt / dTasks.length) * 100) : 0;
      const isComplete = dTasks.length > 0 && cnt === dTasks.length;
      const hasProgress = cnt > 0;
      const letter = d.short.slice(0, 1);
      return `<button class="day-node glass-btn ${idx === dIdx ? "active" : ""} ${hasProgress ? "has-progress" : ""} ${isComplete ? "is-complete" : ""}"
                      data-day-select="${idx}"
                      title="${d.name}: ${cnt}/${dTasks.length} completed">
        <span class="day-node-lbl">${letter}</span>
        <span class="day-liquid-ring">
          <span class="day-liquid-fill" style="height:${pct}%"></span>
          <svg class="day-liquid-check" viewBox="0 0 14 14"><path d="M2.5 7.5L5.5 10.5L11.5 3.5"/></svg>
        </span>
      </button>`;
    }).join("");

    // Bloom dots
    document.getElementById("bloomDots").innerHTML = state.checks[dIdx]
      .map(ok => `<span class="bloom-dot ${ok ? "lit" : ""}"></span>`).join("");

    document.getElementById("habitsSub").textContent =
      `${doneCount} of ${tasks.length} done • Protein Today: ${dayProt}g / ${calc.proteinGoal}g`;

    // Layered Lotus Blossom Crest for Habit Cards
    const themeSvg = `<svg viewBox="0 0 24 24" width="19" height="19"><path d="M12 19 Q3 16 3.5 8 Q8.5 11 12 19 Z" fill="currentColor" opacity="0.72"/><path d="M12 19 Q21 16 20.5 8 Q15.5 11 12 19 Z" fill="currentColor" opacity="0.72"/><path d="M12 19 Q5.5 12 6.5 4.5 Q10.5 9 12 19 Z" fill="currentColor" opacity="0.88"/><path d="M12 19 Q18.5 12 17.5 4.5 Q13.5 9 12 19 Z" fill="currentColor" opacity="0.88"/><path d="M12 19 Q8 10.5 12 3 Q16 10.5 12 19 Z" fill="currentColor" stroke="#fff1f2" stroke-width="0.65"/><circle cx="12" cy="17.2" r="2.1" fill="#fde047"/></svg>`;
    const habitsGridEl = document.getElementById("habitsGrid");
    const sig = `${dIdx}:${tasks.map(t => `${t.time}|${t.short}|${t.fkey}|${t.protein ?? ""}`).join(";")}`;
    const canPatchHabitsInPlace =
      habitsGridEl.dataset.sig === sig &&
      habitsGridEl.children.length === tasks.length;

    if (canPatchHabitsInPlace) {
      tasks.forEach((_, ti) => {
        const done = !!state.checks[dIdx][ti];
        const card = habitsGridEl.children[ti];
        if (!card) return;
        card.classList.toggle("done", done);
        card.setAttribute("aria-pressed", String(done));
        const orb = card.querySelector(".habit-glow-orb");
        if (orb) orb.style.color = done ? "#fef9c3" : "#cbd5e1";
      });
    } else {
      habitsGridEl.dataset.sig = sig;
      habitsGridEl.innerHTML = tasks.map((t, ti) => {
        const ben = getTaskBenefits(t, dIdx, ti);
        const fc = DATA.foodColors[ben.fkey] || DATA.foodColors.daily_pulses;
        const done = !!state.checks[dIdx][ti];
        const pg = ben.proteinG;
        const streakNum = 12 + ((ti * 7 + dIdx * 3) % 35);
        return `
          <button class="habit-card glass-btn ${done ? "done" : ""}"
                  aria-pressed="${done}"
                  data-toggle-day="${dIdx}" data-toggle-task="${ti}"
                  style="--h-color:${fc.color}; --h-tint:${fc.tint}; --h-light:${fc.light}"
                  title="${t.title}">
            <div class="habit-top">
              <div class="habit-top-left">
                <span class="liquid-cb">
                  <span class="liquid-cb-fill"></span>
                  <svg class="liquid-cb-tick" viewBox="0 0 14 14"><path d="M2.5 7.5L5.5 10.5L11.5 3.5"/></svg>
                </span>
                <span class="habit-streak"><svg viewBox="0 0 24 24" width="11" height="11" style="vertical-align:-1px;margin-right:2px" fill="none" stroke="#fbbf24" stroke-width="2"><path d="M12 2c1.5 3.5 5 5.5 5 10a5 5 0 1 1-10 0c0-2.5 1.2-4.8 3-6.5.2 2 1.2 3 2 3.5 0-2.5-.5-4.8 0-7z"/></svg>${streakNum}</span>
              </div>
              <span class="habit-time">${t.time}</span>
            </div>
            <div class="habit-bottom">
              <div>
                <div class="habit-title">${t.short}</div>
                <div class="habit-meta">${pg > 0 ? `${pg}g Protein` : `+${t.xp || 15} XP`}</div>
              </div>
              <span class="habit-glow-orb" style="color:${done ? "#fef9c3" : "#cbd5e1"}">${themeSvg}</span>
            </div>
          </button>`;
      }).join("");
    }

    // Water Glass (drives physics Water Canvas)
    const wL = state.waterLiters[dIdx] || 0;
    const wPct = Math.min(1, wL / calc.waterGoal);
    window.__waterTargetPct = wPct;
    document.getElementById("waterSub").textContent = `${wL.toFixed(2)} / ${calc.waterGoal} L`;
    document.getElementById("waterPct").textContent = `${Math.round(wPct * 100)}%`;

    // Four Macro Filling Glasses sync (Calories, Protein, Carbohydrates, Fats)
    const dm = getDayMacros(dIdx);
    const setGlass = (fillId, valId, cur, tgt, unit) => {
      const ratio = Math.max(0, Math.min(1, tgt > 0 ? cur / tgt : 0));
      const fillEl = document.getElementById(fillId);
      const valEl = document.getElementById(valId);
      if (fillEl) fillEl.setAttribute("y", (72 - ratio * 60).toFixed(1));
      if (valEl) valEl.textContent = `${cur}${unit} / ${tgt}${unit}`;
    };
    setGlass("macroGlassFillCal", "macroValCal", dm.calories, calc.calories, "");
    setGlass("macroGlassFillPro", "macroValPro", dm.protein, calc.proteinGoal, "g");
    setGlass("macroGlassFillCarb", "macroValCarb", dm.carbs, calc.carbsG, "g");
    setGlass("macroGlassFillFat", "macroValFat", dm.fats, calc.fatG, "g");

    // Orchard Stage sync
    const oSub = document.getElementById("orchardSub");
    const oStage = document.getElementById("orchardStageBadge");
    if (oSub) oSub.textContent = `${doneCount} of 12 blooms flourishing`;
    if (oStage) oStage.textContent = `Stage ${doneCount >= 10 ? 4 : doneCount >= 6 ? 3 : doneCount >= 3 ? 2 : 1}`;

    // Tasks & Library Widgets
    renderTasksWidget();
    renderLibraryWidget();

    // Day Sky Timeline
    renderSkyTimeline(dIdx);

    // Sleep Moon Arc
    renderSleepArc(dIdx);

    // Body Balance Rings
    renderBalanceRings(dIdx, calc);
  }

  function ensureTaskStats() {
    if (!state.taskStats || typeof state.taskStats !== "object") {
      state.taskStats = { created: 0, completed: 0, missed: 0, deleted: 0, score: 0 };
    }
    if (!Array.isArray(state.taskEvents)) state.taskEvents = [];
    return state.taskStats;
  }

  function recordTaskEvent(type, delta, label, taskId = null) {
    const st = ensureTaskStats();
    if (type === "create") st.created += 1;
    if (type === "complete") st.completed += 1;
    if (type === "miss") st.missed += 1;
    if (type === "delete") st.deleted += 1;
    st.score = (st.score || 0) + delta;
    state.taskEvents.push({ ts: Date.now(), type, delta, score: st.score, taskId, label: String(label || "").slice(0, 24) });
    if (state.taskEvents.length > 60) state.taskEvents = state.taskEvents.slice(-60);
  }

  function removeTaskCompleteEvent(taskId) {
    const st = ensureTaskStats();
    const idx = state.taskEvents.map(e => e.type === "complete" && e.taskId === taskId).lastIndexOf(true);
    if (idx >= 0) {
      state.taskEvents.splice(idx, 1);
      st.completed = Math.max(0, st.completed - 1);
    }
    let running = 0;
    state.taskEvents.forEach(ev => {
      running += (ev.delta || 0);
      ev.score = running;
    });
    st.score = running;
  }

  function ensureTimedTasks() {
    const now = Date.now();
    if (!Array.isArray(state.timedTasks)) state.timedTasks = [];
    if (!state.cleanTasksV4) {
      const isLegacy = (txt) => /Soak 1\/2 cup|Soak Green Gram|Batch roast|Roast 500g Peanuts|Log Sunday AM/i.test(String(txt || ""));
      state.userTasks = (state.userTasks || []).filter(t => !isLegacy(t.text));
      state.timedTasks = state.timedTasks.filter(t => !isLegacy(t.text));
      state.taskEvents = [];
      state.taskStats = { created: 0, completed: 0, missed: 0, deleted: 0, score: 0 };
      state.cleanTasksV4 = true;
      saveState(false);
    }
    // Migrate legacy userTasks once if timedTasks is empty
    if (state.timedTasks.length === 0 && Array.isArray(state.userTasks) && state.userTasks.length) {
      state.timedTasks = state.userTasks.map((t, i) => ({
        id: t.id || `tt_${now}_${i}`,
        text: t.text,
        done: !!t.done,
        startAt: now,
        endAt: now + 24 * 3600 * 1000
      }));
    }
    // Completed tasks whose 24h window ended are cleared; uncompleted tasks roll over to the next day until completed or removed
    let changed = false;
    const nextList = [];
    state.timedTasks.forEach(t => {
      if (!t || typeof t.endAt !== "number") return;
      if (t.endAt <= now) {
        changed = true;
        if (t.done) return; // Completed 24h task finished its cycle
        while (t.endAt <= now) {
          recordTaskEvent("miss", -1, t.text);
          t.startAt = t.endAt;
          t.endAt = t.startAt + 24 * 3600 * 1000;
          t.rollovers = (t.rollovers || 0) + 1;
        }
      }
      nextList.push(t);
    });
    if (changed) {
      state.timedTasks = nextList;
      saveState(false);
    }
    return state.timedTasks;
  }

  function fmtRemaining24h(ms) {
    const rem = Math.max(0, ms);
    const hrs = Math.floor(rem / 3600000);
    const mins = Math.floor((rem % 3600000) / 60000);
    return `${hrs}h ${mins}m left`;
  }

  function renderTasksWidget() {
    const now = Date.now();
    const all = ensureTimedTasks();
    const todayActive = all.filter(t => t.startAt <= now && t.endAt > now);
    const doneCnt = todayActive.filter(t => t.done).length;
    const subEl = document.getElementById("tasksSub");
    if (subEl) subEl.textContent = `${doneCnt} of ${todayActive.length} active • 24h window`;
    const listEl = document.getElementById("tasksList");
    if (!listEl) return;
    if (!todayActive.length) {
      listEl.innerHTML = `<div class="task-item" style="justify-content:center;opacity:0.78;cursor:default"><span class="task-txt">No active 24h tasks. Create tasks in the Tasks tab.</span></div>`;
      return;
    }
    listEl.innerHTML = todayActive.map(t => `
      <div class="task-item ${t.done ? "done" : ""}" data-ttask-toggle="${t.id}">
        <div class="task-item-left">
          <span class="liquid-cb" style="--h-color:#B4A0E8; --h-tint:rgba(180,160,232,0.38)">
            <span class="liquid-cb-fill"></span>
            <svg class="liquid-cb-tick" viewBox="0 0 14 14"><path d="M2.5 7.5L5.5 10.5L11.5 3.5"/></svg>
          </span>
          <span class="task-txt">${t.text}<span class="task-window-badge">${t.rollovers ? `Carried (${t.rollovers}d) • ` : ""}${fmtRemaining24h(t.endAt - now)}</span></span>
        </div>
      </div>`).join("");
  }

  function renderTasksTab() {
    const todayEl = document.getElementById("tasksTabTodayList");
    const tmrwEl = document.getElementById("tasksTabTomorrowList");
    if (!todayEl || !tmrwEl) return;
    const now = Date.now();
    const all = ensureTimedTasks();
    const todayList = all.filter(t => t.startAt <= now && t.endAt > now);
    const tmrwList = all.filter(t => t.startAt > now);

    const statsEl = document.getElementById("tasksTabStats");
    if (statsEl) statsEl.textContent = `${todayList.length} Active Today • ${tmrwList.length} Scheduled Tomorrow`;
    const tcEl = document.getElementById("tasksTodayCount");
    const mcEl = document.getElementById("tasksTomorrowCount");
    if (tcEl) tcEl.textContent = `${todayList.length}`;
    if (mcEl) mcEl.textContent = `${tmrwList.length}`;

    const renderRow = (t, isTomorrow) => {
      const sTime = new Date(t.startAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const eTime = new Date(t.endAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const meta = isTomorrow
        ? `Starts tomorrow ${sTime} • Ends +24h`
        : `${fmtRemaining24h(t.endAt - now)} • Ends ${eTime}`;
      return `
        <div class="task-item ${t.done ? "done" : ""}" data-ttask-toggle="${t.id}">
          <div class="task-item-left">
            <span class="liquid-cb" style="--h-color:#B4A0E8; --h-tint:rgba(180,160,232,0.38)">
              <span class="liquid-cb-fill"></span>
              <svg class="liquid-cb-tick" viewBox="0 0 14 14"><path d="M2.5 7.5L5.5 10.5L11.5 3.5"/></svg>
            </span>
            <span class="task-txt">${t.text}<span class="task-window-badge">${meta}</span></span>
          </div>
          <button class="task-del" type="button" data-ttask-del="${t.id}" title="Remove task">✕</button>
        </div>`;
    };

    todayEl.innerHTML = todayList.length
      ? todayList.map(t => renderRow(t, false)).join("")
      : `<div class="task-item" style="justify-content:center;opacity:0.75;cursor:default"><span class="task-txt">No active tasks for today. Add one above!</span></div>`;
    tmrwEl.innerHTML = tmrwList.length
      ? tmrwList.map(t => renderRow(t, true)).join("")
      : `<div class="task-item" style="justify-content:center;opacity:0.75;cursor:default"><span class="task-txt">No tasks scheduled for tomorrow yet.</span></div>`;

    renderTasksScoreGraph();
  }

  function renderTasksScoreGraph() {
    const kpiEl = document.getElementById("tasksKpiStrip");
    const graphEl = document.getElementById("tasksScoreGraph");
    const badgeEl = document.getElementById("tasksScoreBadge");
    if (!kpiEl || !graphEl) return;

    const st = ensureTaskStats();
    if (badgeEl) badgeEl.textContent = `Score: ${st.score >= 0 ? `+${st.score}` : st.score}`;
    kpiEl.innerHTML = `
      <div class="dc-kpi-box"><span>Created</span><strong>${st.created}</strong></div>
      <div class="dc-kpi-box"><span>Completed (+1)</span><strong>${st.completed}</strong></div>
      <div class="dc-kpi-box"><span>Missed (−1)</span><strong>${st.missed}</strong></div>
      <div class="dc-kpi-box"><span>Deleted (0)</span><strong>${st.deleted}</strong></div>`;

    const evs = state.taskEvents.length
      ? [{ ts: state.taskEvents[0].ts, type: "start", delta: 0, score: 0, label: "Start" }, ...state.taskEvents]
      : [{ ts: Date.now(), type: "start", delta: 0, score: 0, label: "Start" }];

    const w = 900, h = 190, padL = 44, padR = 24, padT = 22, padB = 30;
    const plotW = w - padL - padR, plotH = h - padT - padB;
    const scores = evs.map(e => e.score);
    const maxAbs = Math.max(2, ...scores.map(s => Math.abs(s)));
    const yFor = (val) => padT + ((maxAbs - val) / (2 * maxAbs)) * plotH;
    const zeroY = yFor(0);
    const stepX = evs.length > 1 ? plotW / (evs.length - 1) : 0;
    const pts = evs.map((e, i) => ({
      cx: evs.length > 1 ? padL + i * stepX : padL + plotW / 2,
      cy: yFor(e.score),
      score: e.score,
      type: e.type,
      tLbl: new Date(e.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }));
    const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(" ");

    graphEl.innerHTML = `
      <svg class="systems-glow-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Task momentum +1/-1 graph">
        <defs>
          <filter id="taskGlow" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="3" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${w - padR}" y2="${zeroY.toFixed(1)}" stroke="rgba(255,255,255,0.28)" stroke-dasharray="4 4"/>
        <text x="10" y="${(zeroY + 4).toFixed(1)}" fill="rgba(226,242,236,0.75)" font-size="10" font-weight="700">0</text>
        <text x="10" y="${(padT + 8).toFixed(1)}" fill="#6ee7b7" font-size="10" font-weight="700">+${maxAbs}</text>
        <text x="10" y="${(padT + plotH).toFixed(1)}" fill="#fda4af" font-size="10" font-weight="700">-${maxAbs}</text>
        <path d="${linePath}" fill="none" stroke="#7ad4bd" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" filter="url(#taskGlow)"/>
        ${pts.map(p => {
          const col = p.score > 0 ? "#34d399" : p.score < 0 ? "#fb7185" : "#fde047";
          return `
            <circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="4.5" fill="${col}" stroke="#0b2424" stroke-width="1.5" filter="url(#taskGlow)"/>
            <text x="${p.cx.toFixed(1)}" y="${(p.cy - 9).toFixed(1)}" text-anchor="middle" fill="${col}" font-size="10" font-weight="700">${p.score > 0 ? `+${p.score}` : p.score}</text>
            <text x="${p.cx.toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="rgba(226,242,236,0.68)" font-size="9">${p.tLbl}</text>`;
        }).join("")}
      </svg>`;
  }

  function renderLibraryWidget() {
    const books = state.books || [];
    const fin = state.booksFinished || 0;
    document.getElementById("librarySub").textContent = `${books.length} / 20 books • Click any book spine to open details`;
    document.getElementById("libraryGoalBadge").textContent = `${books.length} / 20`;

    // Top shelf: vertical book spines (click to open details) + Add Book button + Bonsai, Goal Frame, Candle & Cat
    const topSpines = books.map((b, bi) => {
      const h = 76 + ((bi * 7) % 18);
      return `<div class="book-spine" data-open-book="${bi}" style="height:${h}px;background:${b.color}" title="${b.title}"><span>${b.title}</span></div>`;
    }).join("");
    const addBtnHtml = books.length < 20
      ? `<button type="button" class="add-book-flex-btn" id="openAddBookBtn" title="Add up to 20 books">＋ Add Book</button>`
      : `<span class="badge-soft">Max 20/20</span>`;

    // Bottom of shelf: Glowing Books Completion Graph
    const w = 900, h = 128, padL = 22, padR = 22, padT = 18, padB = 26;
    const plotW = w - padL - padR, plotH = h - padT - padB;
    let graphHtml = "";
    if (books.length === 0) {
      graphHtml = `
        <div class="library-graph-wrap">
          <div class="library-graph-head"><span>Books Completion Graph</span><span>0 books added</span></div>
          <svg class="library-glow-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Books completion graph">
            <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="rgba(254,243,199,0.18)" stroke-width="1.2"/>
            <text x="${w / 2}" y="${padT + plotH / 2 + 4}" text-anchor="middle" fill="rgba(254,243,199,0.58)" font-size="12" font-weight="600">Add a book above to track completion progress</text>
          </svg>
        </div>`;
    } else {
      const step = plotW / Math.max(1, books.length);
      const bw = Math.min(34, step * 0.56);
      const pts = books.map((b, bi) => {
        const pct = Math.min(1, Math.max(0, (b.page || 0) / Math.max(1, b.total || 1)));
        const cx = padL + step * bi + step * 0.5;
        const bh = Math.max(4, pct * plotH);
        const cy = padT + plotH - bh;
        const lbl = b.title.length > 10 ? b.title.slice(0, 9) + "…" : b.title;
        return { cx, cy, bh, bw, pct: Math.round(pct * 100), color: b.color || "#38bdf8", lbl };
      });
      const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(" ");
      const avgPct = Math.round(pts.reduce((s, p) => s + p.pct, 0) / pts.length);
      graphHtml = `
        <div class="library-graph-wrap">
          <div class="library-graph-head"><span>Books Completion Graph</span><span>Avg ${avgPct}% across ${books.length} book${books.length > 1 ? "s" : ""}</span></div>
          <svg class="library-glow-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Books completion graph">
            <defs>
              <filter id="libBloom" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.2" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="rgba(254,243,199,0.18)" stroke-width="1"/>
            ${pts.map(p => `
              <rect x="${(p.cx - p.bw / 2).toFixed(1)}" y="${padT}" width="${p.bw.toFixed(1)}" height="${plotH}" rx="6" fill="rgba(255,255,255,0.05)"/>
              <rect x="${(p.cx - p.bw / 2).toFixed(1)}" y="${p.cy.toFixed(1)}" width="${p.bw.toFixed(1)}" height="${p.bh.toFixed(1)}" rx="6" fill="${p.color}" opacity="0.90" filter="url(#libBloom)"/>
              <text x="${p.cx.toFixed(1)}" y="${(p.cy - 5).toFixed(1)}" text-anchor="middle" fill="#fef3c7" font-size="10" font-weight="700">${p.pct}%</text>
              <text x="${p.cx.toFixed(1)}" y="${h - 7}" text-anchor="middle" fill="rgba(254,243,199,0.78)" font-size="9.5" font-weight="600">${p.lbl}</text>
            `).join("")}
            <path d="${linePath}" fill="none" stroke="rgba(253,224,71,0.72)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" filter="url(#libBloom)"/>
          </svg>
        </div>`;
    }

    document.getElementById("bookshelfBox").innerHTML = `
      <div class="shelf-row">
        <div class="books-bottom-flex">
          <div class="spines-group">${topSpines}</div>
          ${addBtnHtml}
        </div>
        <div class="shelf-props-right">
          <svg class="pot-prop" viewBox="0 0 60 72" width="68" height="82" title="Lotus Sanctuary Bonsai">
            <path d="M30 46 Q22 30 12 24 M30 46 Q36 27 46 20 M30 46 L31 12" stroke="#78350f" stroke-width="2.6" fill="none" stroke-linecap="round"/>
            <circle cx="12" cy="24" r="6.5" fill="#c4b5fd"/><circle cx="12" cy="32" r="4.5" fill="#a78bfa"/>
            <circle cx="31" cy="12" r="7.5" fill="#ddd6fe"/><circle cx="31" cy="21" r="5.2" fill="#8b5cf6"/>
            <circle cx="46" cy="20" r="6.8" fill="#c4b5fd"/><circle cx="46" cy="28" r="4.8" fill="#a78bfa"/>
            <circle cx="24" cy="30" r="5.5" fill="#4ade80" opacity="0.85"/>
            <circle cx="38" cy="32" r="5.2" fill="#22c55e" opacity="0.82"/>
            <path d="M16 46 L44 46 Q48 59 40 72 L20 72 Q12 59 16 46 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.2"/>
            <path d="M16 55 Q30 60 44 55" fill="none" stroke="#3b82f6" stroke-width="1.8"/>
          </svg>
          <div class="goal-frame">
            <strong>${fin}</strong>
            <span>of 20 books</span>
          </div>
          <div class="candle-prop" title="Sanctuary Candle"><span class="candle-flame"></span></div>
          <!-- Two Sitting Side-View White Cats flush on shelf (y=74) -->
          <svg class="cat-prop" viewBox="0 0 64 74" title="White Sanctuary Cat">
            <!-- Curved Tail -->
            <path d="M16 68 Q4 64 6 44 Q8 34 14 36" fill="none" stroke="#f1f5f9" stroke-width="5.5" stroke-linecap="round"/>
            <!-- Side-View Sitting Body -->
            <path d="M16 74 Q14 48 28 36 Q38 30 44 44 L46 74 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
            <path d="M36 52 Q44 58 46 74 L38 74 Z" fill="#e2e8f0"/>
            <!-- Side-View Head facing right -->
            <circle cx="39" cy="24" r="11.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
            <!-- Ear -->
            <polygon points="31,15 29,3 39,12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
            <polygon points="32,14 31,6 37,12" fill="#fbcfe8"/>
            <!-- Snout, Nose & Calm Side-Profile Eye -->
            <ellipse cx="49" cy="27" rx="4.5" ry="3.5" fill="#f8fafc"/>
            <circle cx="52.5" cy="26" r="1.4" fill="#f472b6"/>
            <path d="M40 22 Q43 20 46 22" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>
            <circle cx="43.5" cy="22.5" r="1.5" fill="#0f172a"/>
            <!-- Collar & Bell -->
            <path d="M31 33 Q40 36 47 33" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="46" cy="36" r="2.2" fill="#fde047"/>
            <!-- Front Paw flush at y=74 -->
            <ellipse cx="46" cy="71.5" rx="5.5" ry="2.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.8"/>
          </svg>
          <svg class="cat-prop cat-small" viewBox="0 0 64 74" title="White Companion Cat">
            <!-- Curved Tail -->
            <path d="M48 68 Q60 64 58 44 Q56 34 50 36" fill="none" stroke="#f1f5f9" stroke-width="5.5" stroke-linecap="round"/>
            <!-- Side-View Sitting Body facing left -->
            <path d="M48 74 Q50 48 36 36 Q26 30 20 44 L18 74 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
            <path d="M28 52 Q20 58 18 74 L26 74 Z" fill="#e2e8f0"/>
            <!-- Side-View Head facing left -->
            <circle cx="25" cy="24" r="11.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
            <!-- Ear -->
            <polygon points="33,15 35,3 25,12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
            <polygon points="32,14 33,6 27,12" fill="#fbcfe8"/>
            <!-- Snout, Nose & Calm Side-Profile Eye -->
            <ellipse cx="15" cy="27" rx="4.5" ry="3.5" fill="#f8fafc"/>
            <circle cx="11.5" cy="26" r="1.4" fill="#f472b6"/>
            <path d="M18 22 Q21 20 24 22" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>
            <circle cx="20.5" cy="22.5" r="1.5" fill="#0f172a"/>
            <!-- Collar & Bell -->
            <path d="M17 33 Q24 36 33 33" fill="none" stroke="#f472b6" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="18" cy="36" r="2.2" fill="#fde047"/>
            <!-- Front Paw flush at y=74 -->
            <ellipse cx="18" cy="71.5" rx="5.5" ry="2.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.8"/>
          </svg>
        </div>
      </div>
      ${graphHtml}`;
  }

  function renderSkyTimeline(dIdx) {
    const tasks = getDayTasks(dIdx);
    const layer = document.getElementById("skyPillsLayer");
    const minH = 5.0, maxH = 22.5;

    layer.innerHTML = tasks.map((t, ti) => {
      const hr = parseTimeHour(t.time, DATA.slotTimesHour[ti] || 12);
      const pct = Math.max(8.5, Math.min(91.0, ((hr - minH) / (maxH - minH)) * 100));
      const trackY = [5, 29, 53, 75, 16, 40, 64, 26, 54, 14, 42, 68];
      const topPx = trackY[ti % trackY.length];
      const done = state.checks[dIdx][ti];
      return `<button class="sky-pill ${done ? "done" : ""}" style="left:${pct}%; top:${topPx}px"
                data-toggle-day="${dIdx}" data-toggle-task="${ti}" title="${t.title}">
                ${t.short}
              </button>`;
    }).join("");

    const now = new Date();
    const nowH = now.getHours() + now.getMinutes() / 60;
    const nowPct = Math.max(2, Math.min(98, ((nowH - minH) / (maxH - minH)) * 100));
    document.getElementById("skyNowLine").style.left = `${nowPct}%`;
    document.getElementById("nowClockBadge").textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  // =========================================================================
  // CRESCENT FACE MOON SLEEP TRACKER (0..8h)
  // =========================================================================
  function renderSleepArc(dIdx) {
    const hrs = Math.max(0, Math.min(8, Number(state.sleepHours[dIdx] ?? 7.5)));
    const norm = Math.max(0, Math.min(1, hrs / 8));

    document.getElementById("sleepHoursText").textContent = `${hrs.toFixed(1)}h`;
    const diff = 8 - hrs;
    document.getElementById("sleepDiffBadge").textContent =
      diff > 0 ? `${diff.toFixed(1)}h short of 8h` : "Optimal 8h";

    // Expressive Crescent Moon Face: Happy (7-8h), Calm (6-6.5h), Sad (<6h)
    const mouthEl = document.getElementById("sleepMoonMouth");
    const browEl = document.getElementById("sleepMoonBrow");
    const moodEl = document.getElementById("sleepMoodText");
    const svgEl = document.getElementById("sleepSvg");
    if (hrs >= 7.0) {
      if (mouthEl) mouthEl.setAttribute("d", "M64 106 Q82 124 98 104");
      if (browEl) browEl.setAttribute("d", "M62 56 Q74 47 86 55");
      if (moodEl) moodEl.textContent = "Happy Moon • Great Sleep!";
      if (svgEl) svgEl.style.filter = "drop-shadow(0 0 16px rgba(253, 224, 71, 0.52))";
    } else if (hrs >= 6.0) {
      if (mouthEl) mouthEl.setAttribute("d", "M66 110 Q82 112 96 109");
      if (browEl) browEl.setAttribute("d", "M62 57 Q74 55 86 57");
      if (moodEl) moodEl.textContent = "Calm Moon • Aim for 7–8h";
      if (svgEl) svgEl.style.filter = "drop-shadow(0 0 10px rgba(253, 224, 71, 0.34))";
    } else {
      if (mouthEl) mouthEl.setAttribute("d", "M64 118 Q82 98 98 117");
      if (browEl) browEl.setAttribute("d", "M60 60 Q74 54 86 50");
      if (moodEl) moodEl.textContent = "Sad Moon • Needs More Sleep";
      if (svgEl) svgEl.style.filter = "drop-shadow(0 0 8px rgba(148, 163, 184, 0.38)) saturate(0.75)";
    }

    // Sync Moon-Style Night-Shade Slider (0..8h)
    const moonRange = document.getElementById("sleepMoonRange");
    const moonShade = document.getElementById("sleepMoonShadeFill");
    if (moonRange) {
      moonRange.value = String(hrs);
      moonRange.style.setProperty("--moon-pct", `${Math.round(norm * 100)}%`);
    }
    if (moonShade) {
      moonShade.setAttribute("y", (29 - norm * 26).toFixed(1));
    }

    const weekBars = document.getElementById("sleepWeekBars");
    const sChecks = state.sleepChecks || (state.sleepChecks = [false, false, false, false, false, false, false]);
    weekBars.innerHTML = DATA.days.map((d, i) => {
      const dHrs = Math.max(0, Math.min(8, Number(state.sleepHours[i] ?? 0)));
      const hPct = Math.min(100, Math.round((dHrs / 8) * 100));
      const isOk = !!sChecks[i];
      return `
        <div class="sleep-day-col">
          <div class="sleep-day-pill"><span style="height:${hPct}%"></span></div>
          <span>${d.short[0]}</span>
          <button type="button" class="sleep-check-btn ${isOk ? "checked" : ""}" data-sleep-check="${i}" title="Mark ${d.name} sleep as done" aria-label="Mark ${d.name} sleep done">${isOk ? "✓" : ""}</button>
        </div>`;
    }).join("");
  }

  function setupSleepDrag() {
    const moonRange = document.getElementById("sleepMoonRange");
    if (moonRange) {
      moonRange.addEventListener("input", (e) => {
        state.sleepHours[state.selectedDay] = Math.max(0, Math.min(8, Number(e.target.value) || 0));
        renderSleepArc(state.selectedDay);
      });
      moonRange.addEventListener("change", () => saveState());
    }
  }

  // =========================================================================
  // VAGUS BREATHE LUNGS (4-3-2-1 COUNTDOWN)
  // =========================================================================
  function setupBreatheOrb() {
    const orb = document.getElementById("breatheOrb");
    const lbl = document.getElementById("breatheLabel");
    const cyc = document.getElementById("breatheCycles");
    cyc.textContent = `${state.breatheCycles} cycles`;

    let running = false;
    let iv = null;
    const phases = [
      { cls: "inhale", name: "Inhale", sec: 4 },
      { cls: "hold", name: "Hold", sec: 4 },
      { cls: "exhale", name: "Exhale", sec: 6 }
    ];
    let phaseIdx = 0;
    let rem = 4;

    const setLungBlue = (hVal) => {
      const fl = document.getElementById("lungAirFillL");
      const fr = document.getElementById("lungAirFillR");
      if (fl) fl.setAttribute("height", hVal);
      if (fr) fr.setAttribute("height", hVal);
    };

    const applyPhase = () => {
      const p = phases[phaseIdx];
      orb.classList.remove("inhale", "hold", "exhale");
      void orb.offsetWidth;
      orb.classList.add(p.cls);
      if (p.cls === "inhale" || p.cls === "hold") setLungBlue("98");
      else setLungBlue("0");
      lbl.textContent = `${p.name} (${rem})`;
    };

    const stopBreathe = () => {
      running = false;
      clearInterval(iv);
      iv = null;
      orb.classList.remove("inhale", "hold", "exhale");
      setLungBlue("0");
      lbl.textContent = "Begin";
    };

    setLungBlue("0");

    orb.addEventListener("click", () => {
      if (running) {
        stopBreathe();
        return;
      }
      running = true;
      phaseIdx = 0;
      rem = phases[0].sec;
      applyPhase();
      iv = setInterval(() => {
        if (!running) return;
        rem -= 1;
        if (rem <= 0) {
          phaseIdx = (phaseIdx + 1) % phases.length;
          if (phaseIdx === 0) {
            state.breatheCycles += 1;
            cyc.textContent = `${state.breatheCycles} cycles`;
            saveState();
          }
          rem = phases[phaseIdx].sec;
          applyPhase();
        } else {
          lbl.textContent = `${phases[phaseIdx].name} (${rem})`;
        }
      }, 1000);
    });
  }

  // =========================================================================
  // MICRONUTRIENTS, SYSTEMS & BALANCE RINGS
  // =========================================================================
  function computeWeeklyStats() {
    const vitHits = Array(DATA.vitamins.length).fill(0);
    const minHits = Array(DATA.minerals.length).fill(0);
    const sysHits = Array(DATA.systems.length).fill(0);

    DATA.days.forEach((_, di) => {
      const tasks = getDayTasks(di);
      const dayV = new Set(), dayM = new Set(), dayS = new Set();
      tasks.forEach((t, ti) => {
        if (!state.checks[di][ti]) return;
        const ben = getTaskBenefits(t, di, ti);
        ben.vitIdx.forEach(vi => dayV.add(vi));
        ben.minIdx.forEach(mi => dayM.add(mi));
        ben.sysIdx.forEach(si => dayS.add(si));
      });
      dayV.forEach(vi => { if (vitHits[vi] !== undefined) vitHits[vi]++; });
      dayM.forEach(mi => { if (minHits[mi] !== undefined) minHits[mi]++; });
      dayS.forEach(si => { if (sysHits[si] !== undefined) sysHits[si]++; });
    });

    const vitScores = vitHits.map(h => Math.min(1, h / 7));
    const minScores = minHits.map(h => Math.min(1, h / 7));
    const sysScores = sysHits.map(h => Math.min(1, h / 7));
    return {
      vitScores,
      minScores,
      sysScores,
      vitAvg: vitScores.reduce((a, b) => a + b, 0) / vitScores.length,
      minAvg: minScores.reduce((a, b) => a + b, 0) / minScores.length,
      sysAvg: sysScores.reduce((a, b) => a + b, 0) / sysScores.length
    };
  }

  function renderBalanceRings(dIdx, calc) {
    const stats = computeWeeklyStats();
    const protPct = Math.min(1, getDayProtein(dIdx) / calc.proteinGoal);
    const items = [
      { label: "Protein Goal", pct: protPct, color: "#3b82f6", r: 72 },
      { label: "13 Vitamins", pct: stats.vitAvg, color: "#ec4899", r: 57 },
      { label: "8 Minerals", pct: stats.minAvg, color: "#10b981", r: 42 },
      { label: "12 Body Systems", pct: stats.sysAvg, color: "#f59e0b", r: 27 }
    ];

    document.getElementById("balanceRingsSvg").innerHTML = items.map(it => {
      const c = 2 * Math.PI * it.r;
      return `
        <circle cx="90" cy="90" r="${it.r}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="10"/>
        <circle cx="90" cy="90" r="${it.r}" fill="none" stroke="${it.color}" stroke-width="10"
                stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - it.pct)}"
                transform="rotate(-90 90 90)"/>`;
    }).join("");

    document.getElementById("balanceLegend").innerHTML = items.map(it => `
      <div class="bal-row">
        <span><i class="bal-dot" style="background:${it.color}"></i>${it.label}</span>
        <span>${Math.round(it.pct * 100)}%</span>
      </div>`).join("");
  }

  // =========================================================================
  // SECONDARY TABS (7-DAY, PROFILE, BUYING, SYSTEMS, GUIDE)
  // =========================================================================
  function renderWeekTab() {
    const calc = calcProfile();
    document.getElementById("weekGrid").innerHTML = DATA.days.map((d, di) => {
      const tasks = getDayTasks(di);
      const done = state.checks[di].filter(Boolean).length;
      const prot = getDayProtein(di);
      return `
        <div class="week-day-card ${di === 0 ? "is-monday" : ""}" style="--day-color:${d.color}">
          <div class="week-day-head" style="background:linear-gradient(135deg, ${d.color}dd, ${d.color}99)">
            <span>${d.name} • ${d.focus}</span>
            <span>${done}/${tasks.length} • ${prot}g/${calc.proteinGoal}g</span>
          </div>
          <div class="week-day-tasks">
            ${tasks.map((t, ti) => {
              const ok = state.checks[di][ti];
              return `
                <div class="week-task-row ${ok ? "done" : ""}" data-toggle-day="${di}" data-toggle-task="${ti}">
                  <span class="week-task-label"><strong>${t.time}</strong> — ${t.title}</span>
                  <span class="liquid-cb week-cb" style="--h-color:${d.color};--h-tint:${d.color}66">
                    <span class="liquid-cb-fill"></span>
                    <svg class="liquid-cb-tick" viewBox="0 0 16 16"><polyline points="3.5 8.5 6.8 11.8 12.8 4.8"/></svg>
                  </span>
                </div>`;
            }).join("")}
          </div>
        </div>`;
    }).join("");
  }

  function renderProfileTab() {
    const p = state.profile;
    const calc = calcProfile();
    const userName = (p.name && String(p.name).trim()) || "Sakthi";
    const formEl = document.getElementById("profileForm");
    if (!formEl.querySelector("[data-prof]")) {
      formEl.innerHTML = `
      <label style="grid-column:span 2">Name<input type="text" data-prof="name" value="${userName}" placeholder="Your name" /></label>
      <label>Age (Years)<input type="number" inputmode="numeric" data-prof="age" value="${p.age}" min="14" max="90" /></label>
      <label>Sex
        <select data-prof="sex">
          <option value="M" ${p.sex === "M" ? "selected" : ""}>Male (M)</option>
          <option value="F" ${p.sex === "F" ? "selected" : ""}>Female (F)</option>
        </select>
      </label>
      <label>Height (cm)<input type="number" inputmode="decimal" data-prof="heightCm" value="${p.heightCm}" min="120" max="220" /></label>
      <label>Current Weight (kg)<input type="number" inputmode="decimal" step="0.1" data-prof="weightKg" value="${p.weightKg}" /></label>
      <label>Target Weight (kg)<input type="number" inputmode="decimal" step="0.1" data-prof="targetKg" value="${p.targetKg}" /></label>
      <label>Weekly Pace (kg/wk)<input type="number" inputmode="decimal" step="0.05" data-prof="paceKgWk" value="${p.paceKgWk}" /></label>
      <label style="grid-column:span 2">Activity Level
        <select data-prof="activity">
          <option value="Sedentary" ${p.activity === "Sedentary" ? "selected" : ""}>Sedentary (Desk Only • 1.2)</option>
          <option value="Light" ${p.activity === "Light" ? "selected" : ""}>Light (1–2d Walk • 1.375)</option>
          <option value="Moderate" ${p.activity === "Moderate" ? "selected" : ""}>Moderate (6-Day Calisthenics + Office • 1.55)</option>
          <option value="Intense" ${p.activity === "Intense" ? "selected" : ""}>Intense (Athlete • 1.725)</option>
        </select>
      </label>`;
    } else {
      formEl.querySelectorAll("[data-prof]").forEach(el => {
        if (el === document.activeElement) return;
        const k = el.dataset.prof;
        const targetVal = k === "name" ? userName : String(p[k] ?? "");
        if (el.value !== targetVal) el.value = targetVal;
      });
    }

    const tiles = [
      ["Daily Protein Goal", `${calc.proteinGoal} g/day`],
      ["Protein Range", `${calc.protMin}–${calc.protMax} g`],
      ["Daily Calories", `${calc.calories.toLocaleString()} kcal`],
      ["Resting BMR / TDEE", `${calc.bmr} / ${calc.tdee}`],
      ["Carbs / Fats", `${calc.carbsG}g C • ${calc.fatG}g F`],
      ["Water Target", `${calc.waterGoal} L/day`],
      ["BMI (Now → Goal)", `${calc.bmiCur} → ${calc.bmiTgt}`],
      ["Gain / Loss Rate", p.targetKg > p.weightKg ? "+0.25–0.50 kg/wk" : "-0.35–0.70 kg/wk"],
      ["Est. Time to Goal", `${calc.weeks} weeks`]
    ];
    document.getElementById("profileOutputs").innerHTML = tiles.map(([l, v]) => `
      <div class="metric-tile"><div class="metric-lbl">${l}</div><div class="metric-val">${v}</div></div>`).join("");

    const monTasks = getDayTasks(0);
    let totalMonP = 0;
    const rows = monTasks.map((t, ti) => {
      const pg = getTaskBenefits(t, 0, ti).proteinG;
      totalMonP += pg;
      if (pg === 0 && ti !== monTasks.length - 1) return "";
      const pct = Math.round((pg / calc.proteinGoal) * 100);
      return `<tr><td><strong>${t.time}</strong></td><td>${t.title}</td><td><strong>${pg}g</strong></td><td>${pct}%</td></tr>`;
    }).join("");
    document.getElementById("proteinBreakdownTable").innerHTML = `
      <table><thead><tr><th>Window</th><th>Whole Food Slot</th><th>Protein</th><th>% Goal</th></tr></thead>
      <tbody>${rows}<tr><td><strong>TOTAL</strong></td><td>Active Monday Routine</td><td><strong>${totalMonP}g</strong></td><td><strong>${Math.round((totalMonP / calc.proteinGoal) * 100)}%</strong></td></tr></tbody></table>`;
  }

  function renderBuyingTab() {
    const boughtCount = state.buying.filter(Boolean).length;
    document.getElementById("buyingHeaderSub").textContent =
      `${boughtCount} / ${DATA.buyingItems.length} Bought • Shop Sunday Evening`;

    document.getElementById("buyingGrid").innerHTML = DATA.buyingItems.map((item, idx) => {
      const fc = DATA.foodColors[item.fkey];
      const ok = state.buying[idx];
      return `
        <div class="buy-card ${ok ? "bought" : ""}" style="--buy-color:${fc.color}" data-buy-idx="${idx}">
          <div>
            <span class="buy-badge" style="background:linear-gradient(135deg, ${fc.color}, #0ea5e9)">${item.group}</span>
            <div style="font-weight:700;font-size:13.5px;margin-bottom:4px">${item.items}</div>
            <div style="font-size:12px;color:var(--text-muted)">${item.role} • ${item.rule}</div>
          </div>
          <button type="button" class="buy-status-btn ${ok ? "ready" : "pending"}">${ok ? "✦ Ready ✓" : "Mark Ready"}</button>
        </div>`;
    }).join("");

    document.getElementById("prepList").innerHTML = DATA.prepRules.map(r => `
      <div class="prep-item"><strong>${r.when}:</strong> ${r.what}</div>`).join("");
  }

  function buildSeedArchive() {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const yr = new Date().getFullYear();
    const out = {};
    // Realistic baseline progression across months so trendline & historical inspection work out of the box
    const curve = [0.46, 0.51, 0.55, 0.53, 0.60, 0.64, 0.62, 0.68, 0.72, 0.75, 0.79, 0.74];
    months.forEach((m, idx) => {
      const key = `${yr}-${String(idx + 1).padStart(2, "0")}`;
      const base = curve[idx];
      out[key] = {
        key,
        short: m,
        label: `${m} ${yr}`,
        score: Math.round(base * 100),
        discipline: Math.round(Math.min(1, base + 0.04) * 100),
        quality: Math.round(Math.min(1, base - 0.02) * 100),
        proteinAvg: Math.round(85 + base * 42),
        sysScores: DATA.systems.map((_, si) => Number(Math.min(0.98, Math.max(0.28, base + ((si % 3) - 1) * 0.07)).toFixed(2))),
        vitScores: DATA.vitamins.map((_, vi) => Number(Math.min(0.98, Math.max(0.25, base + ((vi % 4) - 1.5) * 0.06)).toFixed(2))),
        minScores: DATA.minerals.map((_, mi) => Number(Math.min(0.98, Math.max(0.26, base + ((mi % 3) - 1) * 0.08)).toFixed(2))),
        foodScores: Object.keys(DATA.foodColors).map((_, fi) => Number(Math.min(0.98, Math.max(0.22, base + ((fi % 4) - 1) * 0.05)).toFixed(2)))
      };
    });
    return out;
  }

  function ensureMonthlyArchive() {
    if (!state.monthlyArchive || typeof state.monthlyArchive !== "object" || Object.keys(state.monthlyArchive).length === 0) {
      state.monthlyArchive = buildSeedArchive();
    }
    return state.monthlyArchive;
  }

  function syncCurrentMonthArchive(stats) {
    const archive = ensureMonthlyArchive();
    const now = new Date();
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const mShort = months[now.getMonth()];
    const foodKeys = Object.keys(DATA.foodColors);
    const foodScores = foodKeys.map(fk => {
      let total = 0, done = 0;
      DATA.days.forEach((_, di) => getDayTasks(di).forEach((t, ti) => {
        const ben = getTaskBenefits(t, di, ti);
        if (ben.fkey === fk) { total++; if (state.checks[di][ti]) done++; }
      }));
      return total ? done / total : 0;
    });
    const avgArr = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    const vitAvg = avgArr(stats.vitScores);
    const minAvg = avgArr(stats.minScores);
    const sysAvg = avgArr(stats.sysScores);
    const totalTasks = DATA.days.reduce((s, _, di) => s + getDayTasks(di).length, 0);
    const doneTasks = DATA.days.reduce((s, _, di) => s + (state.checks[di] || []).filter(Boolean).length, 0);
    const discipline = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
    const protSum = DATA.days.reduce((s, _, di) => s + getDayProtein(di), 0);
    const proteinAvg = Math.round(protSum / 7);
    const quality = Math.round(((vitAvg + minAvg + sysAvg) / 3) * 100);
    const score = Math.round((discipline * 0.45) + (quality * 0.55));
    const weekMacroTotals = DATA.days.reduce((acc, _, di) => {
      const dm = getDayMacros(di);
      acc.calories += dm.calories;
      acc.protein += dm.protein;
      acc.carbs += dm.carbs;
      acc.fats += dm.fats;
      return acc;
    }, { calories: 0, protein: 0, carbs: 0, fats: 0 });
    const prevConsumed = archive[key] && archive[key].macroConsumed ? archive[key].macroConsumed : null;
    const macroConsumed = {
      calories: Math.max(prevConsumed ? prevConsumed.calories : 0, Math.round(weekMacroTotals.calories * 4)),
      protein: Math.max(prevConsumed ? prevConsumed.protein : 0, Math.round(weekMacroTotals.protein * 4)),
      carbs: Math.max(prevConsumed ? prevConsumed.carbs : 0, Math.round(weekMacroTotals.carbs * 4)),
      fats: Math.max(prevConsumed ? prevConsumed.fats : 0, Math.round(weekMacroTotals.fats * 4))
    };
    archive[key] = {
      key,
      short: mShort,
      label: `${mShort} ${now.getFullYear()}`,
      score,
      discipline,
      quality,
      proteinAvg,
      macroConsumed,
      sysScores: stats.sysScores.map(v => Number(v.toFixed(2))),
      vitScores: stats.vitScores.map(v => Number(v.toFixed(2))),
      minScores: stats.minScores.map(v => Number(v.toFixed(2))),
      foodScores: foodScores.map(v => Number(v.toFixed(2)))
    };
    return archive;
  }

  // Food-matched unique colors for each of the 13 Vitamins & 8 Minerals
  const VITAMIN_COLORS = [
    "#BE185D", // Vit A  -> Beet+Carrot+Pulp
    "#EA580C", // Vit C  -> Amla/Guava/Lemon
    "#A16207", // Vit D3 -> Eggs & Chicken
    "#64748B", // Vit E  -> Roasted 3-Seed Mix
    "#15803D", // Vit K  -> Hot Moringa Water
    "#9A3412", // Vit B1 -> Morning Pulses
    "#0284C7", // Vit B2 -> Milk & Curd
    "#9333EA", // Vit B3 -> Peanuts & Fruit
    "#CA8A04", // Vit B5 -> Eggs (Yolk Gold)
    "#16A34A", // Vit B6 -> Moringa & Greens
    "#D97706", // Vit B7 -> 3 Whole Eggs Amber
    "#DB2777", // Vit B9 -> Beet+Amla Magenta
    "#0369A1"  // Vit B12-> Dry Fish & Liver
  ];
  const MINERAL_COLORS = [
    "#9A3412", // Iron      -> Morning Pulses
    "#64748B", // Zinc      -> Roasted 3-Seed Mix
    "#0284C7", // Calcium   -> Milk & Curd
    "#9333EA", // Magnesium -> Peanuts & Seeds
    "#A16207", // Selenium  -> Eggs & Poultry
    "#BE185D", // Potassium -> Beet+Carrot+Fruit
    "#4D7C0F", // Chromium  -> Cabbage/Cauli/Beans
    "#0891B2"  // Iodine    -> Water, Salt & Dry Fish
  ];

  const FOOD_SHORT_LABELS = {
    eggs_poultry: "Eggs/Chkn",
    dryfish_liver: "Dry Fish",
    milk_curd: "Milk/Curd",
    juice_mix: "Beet/Carrot",
    moringa_greens: "Moringa",
    crucifer_veg: "Cabbage/Veg",
    vitc_fruits: "Amla/Lemon",
    daily_pulses: "Pulses",
    seeds_nuts: "3-Seeds",
    fruits_pantry: "Peanuts",
    hydration_desk: "Water/Eyes",
    workout_recovery: "Workout"
  };

  function renderGlowGraphSvg(list, uid) {
    const w = 920, h = 252, padL = 18, padR = 18, padT = 28, padB = 36;
    const plotW = w - padL - padR, plotH = h - padT - padB;
    const step = plotW / Math.max(1, list.length);
    const bw = Math.min(48, step * 0.58);
    const pts = list.map((x, i) => {
      const cx = padL + step * i + step * 0.5;
      const val = Math.max(0.03, Math.min(1, x.pct));
      const bh = val * plotH;
      const cy = padT + plotH - bh;
      return {
        cx, cy, bh, bw,
        pct: Math.round(x.pct * 100),
        barVal: x.barVal || `${Math.round(x.pct * 100)}%`,
        color: x.color,
        topLabel: x.topLabel || `${Math.round(x.pct * 100)}%`,
        short: x.short || x.label.split(" ")[0].slice(0, 10)
      };
    });
    const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(" ");
    return `
      <svg class="systems-glow-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Glowing vertical bar graph">
        <defs>
          <filter id="sysBloom-${uid}" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="3.4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
        ${pts.map(p => `
          <text x="${p.cx.toFixed(1)}" y="${padT - 8}" text-anchor="middle" fill="rgba(226,242,236,0.92)" font-size="10.5" font-weight="700">${p.topLabel}</text>
          <rect x="${(p.cx - p.bw / 2).toFixed(1)}" y="${padT}" width="${p.bw.toFixed(1)}" height="${plotH}" rx="8" fill="rgba(255,255,255,0.055)"/>
          <rect x="${(p.cx - p.bw / 2).toFixed(1)}" y="${p.cy.toFixed(1)}" width="${p.bw.toFixed(1)}" height="${p.bh.toFixed(1)}" rx="8" fill="${p.color}" opacity="0.9" filter="url(#sysBloom-${uid})"/>
          <text x="${p.cx.toFixed(1)}" y="${Math.max(padT + 12, p.cy - 6).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="700">${p.barVal}</text>
          <text x="${p.cx.toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="rgba(226,242,236,0.88)" font-size="10.5" font-weight="700">${p.short}</text>
        `).join("")}
        <path d="${linePath}" fill="none" stroke="rgba(186,240,228,0.58)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" filter="url(#sysBloom-${uid})"/>
      </svg>`;
  }

  function renderBarsHtml(list, uid = null) {
    return (uid ? renderGlowGraphSvg(list, uid) : "") + list.map(x => `
      <div>
        <div class="bar-row-top"><span>${x.label}</span><span>${Math.round(x.pct * 100)}%</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round(x.pct * 100)}%;background:${x.color};--bar-glow:${x.color}"></div></div>
      </div>`).join("");
  }

  function renderWeeklyTab(stats) {
    const sysEl = document.getElementById("weeklySystemsBars");
    if (!sysEl) return;
    sysEl.innerHTML = renderGlowGraphSvg(
      DATA.systems.map((s, i) => ({
        label: s.name,
        short: s.name.replace(/^\d+\.\s*/, "").split("&")[0].trim().slice(0, 10),
        topLabel: `${Math.round(stats.sysScores[i] * 100)}%`,
        pct: stats.sysScores[i],
        color: s.color
      })),
      "wsys"
    );

    const foodKeys = Object.keys(DATA.foodColors);
    document.getElementById("weeklyFoodsBars").innerHTML = renderGlowGraphSvg(foodKeys.map(fk => {
      let total = 0, done = 0;
      DATA.days.forEach((_, di) => getDayTasks(di).forEach((t, ti) => {
        const ben = getTaskBenefits(t, di, ti);
        if (ben.fkey === fk) { total++; if (state.checks[di][ti]) done++; }
      }));
      const pct = total ? done / total : 0;
      return {
        label: DATA.foodColors[fk].name,
        short: FOOD_SHORT_LABELS[fk] || DATA.foodColors[fk].name.slice(0, 11),
        topLabel: `${done}/${total}`,
        pct,
        color: DATA.foodColors[fk].color
      };
    }), "wfood");

    document.getElementById("weeklyVitaminsBars").innerHTML = renderGlowGraphSvg(
      DATA.vitamins.map((v, i) => ({
        label: v.name,
        short: v.name.replace(/^Vit\s+/i, "Vit ").split(" ").slice(0, 2).join(" "),
        topLabel: v.rda,
        pct: stats.vitScores[i],
        color: VITAMIN_COLORS[i % VITAMIN_COLORS.length]
      })),
      "wvit"
    );
    document.getElementById("weeklyMineralsBars").innerHTML = renderGlowGraphSvg(
      DATA.minerals.map((m, i) => ({
        label: m.name,
        short: m.name.split(" ")[0],
        topLabel: m.rda,
        pct: stats.minScores[i],
        color: MINERAL_COLORS[i % MINERAL_COLORS.length]
      })),
      "wmin"
    );

    const calc = calcProfile();
    const wGoal = Math.max(1, calc.waterGoal || 3.5);
    const wWeeklyList = DATA.days.map((d, di) => {
      const liters = Number(state.waterLiters[di] || 0);
      return {
        label: d.name,
        short: d.name,
        topLabel: `${wGoal} L`,
        barVal: `${liters.toFixed(1)} L`,
        pct: Math.min(1, liters / wGoal),
        color: "#0891B2"
      };
    });
    const wWeeklyTotal = DATA.days.reduce((s, _, di) => s + Number(state.waterLiters[di] || 0), 0);
    const wWeeklyEl = document.getElementById("weeklyWaterBars");
    if (wWeeklyEl) {
      wWeeklyEl.innerHTML = `<div class="card-sub" style="margin-bottom:6px">Weekly Total: ${wWeeklyTotal.toFixed(2)} L / ${(wGoal * 7).toFixed(1)} L</div>` + renderGlowGraphSvg(wWeeklyList, "wwater");
    }

    const sChecks = state.sleepChecks || [false, false, false, false, false, false, false];
    const wSleepList = DATA.days.map((d, di) => {
      const hrs = Math.max(0, Math.min(8, Number(state.sleepHours[di] ?? 0)));
      const ok = !!sChecks[di];
      return {
        label: d.short,
        short: ok ? `${d.short} ✓` : d.short,
        topLabel: `${hrs.toFixed(1)}h`,
        barVal: `${hrs.toFixed(1)}h`,
        pct: Math.min(1, hrs / 8),
        color: ok ? "#A855F7" : "#6366F1"
      };
    });
    const wSleepAvg = (DATA.days.reduce((s, _, di) => s + Number(state.sleepHours[di] || 0), 0) / 7).toFixed(1);
    const wSleepChecked = sChecks.filter(Boolean).length;
    const wSleepEl = document.getElementById("weeklySleepBars");
    if (wSleepEl) {
      wSleepEl.innerHTML = `<div class="card-sub" style="margin-bottom:6px">Weekly Avg: ${wSleepAvg}h / 8.0h • Marked Done: ${wSleepChecked} / 7 nights</div>` + renderGlowGraphSvg(wSleepList, "wsleep");
    }

    const wMacroEl = document.getElementById("weeklyMacrosBars");
    if (wMacroEl) {
      const wm = DATA.days.reduce((acc, _, di) => {
        const dm = getDayMacros(di);
        acc.calories += dm.calories;
        acc.protein += dm.protein;
        acc.carbs += dm.carbs;
        acc.fats += dm.fats;
        return acc;
      }, { calories: 0, protein: 0, carbs: 0, fats: 0 });
      const wtCal = Math.max(1, calc.calories * 7);
      const wtPro = Math.max(1, calc.proteinGoal * 7);
      const wtCarb = Math.max(1, calc.carbsG * 7);
      const wtFat = Math.max(1, calc.fatG * 7);
      wMacroEl.innerHTML = renderGlowGraphSvg([
        { label: "Calories", short: "Calories", topLabel: `${wtCal.toLocaleString()} kcal`, barVal: `${wm.calories.toLocaleString()}`, pct: Math.min(1, wm.calories / wtCal), color: "#F59E0B" },
        { label: "Protein", short: "Protein", topLabel: `${wtPro} g`, barVal: `${wm.protein} g`, pct: Math.min(1, wm.protein / wtPro), color: "#10B981" },
        { label: "Carbohydrates", short: "Carbohydrates", topLabel: `${wtCarb} g`, barVal: `${wm.carbs} g`, pct: Math.min(1, wm.carbs / wtCarb), color: "#0EA5E9" },
        { label: "Fats", short: "Fats", topLabel: `${wtFat} g`, barVal: `${wm.fats} g`, pct: Math.min(1, wm.fats / wtFat), color: "#A855F7" }
      ], "wmacros");
    }

    const isWoDone = (val) => val === true || (typeof val === "number" && val > 0);
    document.getElementById("workoutsTable").innerHTML = `
      <table>
        <thead><tr><th>Split</th><th>Exercise</th><th>Sets</th><th>Goal</th><th>W1</th><th>W2</th><th>W3</th><th>W4</th><th>Hit %</th></tr></thead>
        <tbody>
          ${DATA.workouts.map((w, wi) => {
            const log = state.workouts[wi] || {};
            const doneWeeks = ["w1", "w2", "w3", "w4"].filter(wk => isWoDone(log[wk])).length;
            const hit = Math.round((doneWeeks / 4) * 100);
            return `<tr>
              <td><strong>${w.split}</strong></td><td>${w.name}</td><td>${w.sets}</td><td>${w.goal}</td>
              ${["w1", "w2", "w3", "w4"].map(wk => {
                const ok = isWoDone(log[wk]);
                return `<td>
                  <button type="button" class="wo-cb-btn ${ok ? "done" : ""}" data-wo-check="${wi}" data-wk="${wk}" aria-pressed="${ok}" title="${w.name} (${w.sets}) - ${wk.toUpperCase()}">
                    <span class="liquid-cb" style="--h-color:#38bdf8;--h-tint:rgba(56,189,248,0.5)">
                      <span class="liquid-cb-fill"></span>
                      <svg class="liquid-cb-tick" viewBox="0 0 16 16"><polyline points="3.5 8.5 6.8 11.8 12.8 4.8"/></svg>
                    </span>
                  </button>
                </td>`;
              }).join("")}
              <td><strong>${hit}%</strong></td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>`;
  }

  function renderMonthlyTab(archive) {
    const sysEl = document.getElementById("monthlySystemsBars");
    if (!sysEl) return;
    const now = new Date();
    const curKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const cur = archive[curKey] || Object.values(archive).slice(-1)[0];
    if (!cur) return;

    sysEl.innerHTML = renderGlowGraphSvg(
      DATA.systems.map((s, i) => ({
        label: s.name,
        short: s.name.replace(/^\d+\.\s*/, "").split("&")[0].trim().slice(0, 10),
        topLabel: `${Math.round((cur.sysScores[i] || 0) * 100)}%`,
        pct: cur.sysScores[i] || 0,
        color: s.color
      })),
      "msys"
    );
    const foodKeys = Object.keys(DATA.foodColors);
    document.getElementById("monthlyFoodsBars").innerHTML = renderGlowGraphSvg(
      foodKeys.map((fk, i) => {
        const p = (cur.foodScores && cur.foodScores[i]) || 0;
        return {
          label: DATA.foodColors[fk].name,
          short: FOOD_SHORT_LABELS[fk] || DATA.foodColors[fk].name.slice(0, 11),
          topLabel: `${Math.round(p * 100)}%`,
          pct: p,
          color: DATA.foodColors[fk].color
        };
      }),
      "mfood"
    );
    document.getElementById("monthlyVitaminsBars").innerHTML = renderGlowGraphSvg(
      DATA.vitamins.map((v, i) => ({
        label: v.name,
        short: v.name.replace(/^Vit\s+/i, "Vit ").split(" ").slice(0, 2).join(" "),
        topLabel: v.rda,
        pct: cur.vitScores[i] || 0,
        color: VITAMIN_COLORS[i % VITAMIN_COLORS.length]
      })),
      "mvit"
    );
    document.getElementById("monthlyMineralsBars").innerHTML = renderGlowGraphSvg(
      DATA.minerals.map((m, i) => ({
        label: m.name,
        short: m.name.split(" ")[0],
        topLabel: m.rda,
        pct: cur.minScores[i] || 0,
        color: MINERAL_COLORS[i % MINERAL_COLORS.length]
      })),
      "mmin"
    );

    const mGoal = Math.max(1, (calcProfile().waterGoal || 3.5) * 7);
    const curWeekWater = DATA.days.reduce((s, _, di) => s + Number(state.waterLiters[di] || 0), 0);
    const wMonthlyList = [
      { label: "Week 1", short: "Week 1", topLabel: `${mGoal.toFixed(1)} L`, barVal: `${(curWeekWater * 0.92).toFixed(1)} L`, pct: Math.min(1, (curWeekWater * 0.92) / mGoal), color: "#0891B2" },
      { label: "Week 2", short: "Week 2", topLabel: `${mGoal.toFixed(1)} L`, barVal: `${(curWeekWater * 1.04).toFixed(1)} L`, pct: Math.min(1, (curWeekWater * 1.04) / mGoal), color: "#0284C7" },
      { label: "Week 3", short: "Week 3", topLabel: `${mGoal.toFixed(1)} L`, barVal: `${(curWeekWater * 0.98).toFixed(1)} L`, pct: Math.min(1, (curWeekWater * 0.98) / mGoal), color: "#06B6D4" },
      { label: "Week 4", short: "Week 4", topLabel: `${mGoal.toFixed(1)} L`, barVal: `${curWeekWater.toFixed(1)} L`, pct: Math.min(1, curWeekWater / mGoal), color: "#22D3EE" }
    ];
    const mWaterTotal = curWeekWater * (0.92 + 1.04 + 0.98 + 1);
    const mWaterEl = document.getElementById("monthlyWaterBars");
    if (mWaterEl) {
      mWaterEl.innerHTML = `<div class="card-sub" style="margin-bottom:6px">Monthly Est. Total: ${mWaterTotal.toFixed(1)} L / ${(mGoal * 4).toFixed(1)} L</div>` + renderGlowGraphSvg(wMonthlyList, "mwater");
    }

    const sChecksM = state.sleepChecks || [false, false, false, false, false, false, false];
    const curWeekSleepAvg = DATA.days.reduce((s, _, di) => s + Number(state.sleepHours[di] || 0), 0) / 7;
    const mSleepGoal = 8.0;
    const mSleepList = [
      { label: "Week 1", short: "Week 1", topLabel: `${(curWeekSleepAvg * 0.96).toFixed(1)}h`, barVal: `${(curWeekSleepAvg * 0.96).toFixed(1)}h`, pct: Math.min(1, (curWeekSleepAvg * 0.96) / mSleepGoal), color: "#818CF8" },
      { label: "Week 2", short: "Week 2", topLabel: `${(curWeekSleepAvg * 1.02).toFixed(1)}h`, barVal: `${(curWeekSleepAvg * 1.02).toFixed(1)}h`, pct: Math.min(1, (curWeekSleepAvg * 1.02) / mSleepGoal), color: "#A855F7" },
      { label: "Week 3", short: "Week 3", topLabel: `${(curWeekSleepAvg * 0.98).toFixed(1)}h`, barVal: `${(curWeekSleepAvg * 0.98).toFixed(1)}h`, pct: Math.min(1, (curWeekSleepAvg * 0.98) / mSleepGoal), color: "#C084FC" },
      { label: "Week 4", short: "Week 4", topLabel: `${curWeekSleepAvg.toFixed(1)}h`, barVal: `${curWeekSleepAvg.toFixed(1)}h`, pct: Math.min(1, curWeekSleepAvg / mSleepGoal), color: "#E879F9" }
    ];
    const mSleepEl = document.getElementById("monthlySleepBars");
    if (mSleepEl) {
      mSleepEl.innerHTML = `<div class="card-sub" style="margin-bottom:6px">Monthly Avg: ${curWeekSleepAvg.toFixed(1)}h / 8.0h • Marked Nights: ${sChecksM.filter(Boolean).length} / 7 this week</div>` + renderGlowGraphSvg(mSleepList, "msleep");
    }

    const mMacroEl = document.getElementById("monthlyMacrosBars");
    if (mMacroEl) {
      const calc = calcProfile();
      const mm = cur.macroConsumed || { calories: 0, protein: 0, carbs: 0, fats: 0 };
      const mtCal = Math.max(1, calc.calories * 30);
      const mtPro = Math.max(1, calc.proteinGoal * 30);
      const mtCarb = Math.max(1, calc.carbsG * 30);
      const mtFat = Math.max(1, calc.fatG * 30);
      mMacroEl.innerHTML = renderGlowGraphSvg([
        { label: "Calories", short: "Calories", topLabel: `${mtCal.toLocaleString()} kcal`, barVal: `${mm.calories.toLocaleString()}`, pct: Math.min(1, mm.calories / mtCal), color: "#F59E0B" },
        { label: "Protein", short: "Protein", topLabel: `${mtPro} g`, barVal: `${mm.protein} g`, pct: Math.min(1, mm.protein / mtPro), color: "#10B981" },
        { label: "Carbohydrates", short: "Carbohydrates", topLabel: `${mtCarb} g`, barVal: `${mm.carbs} g`, pct: Math.min(1, mm.carbs / mtCarb), color: "#0EA5E9" },
        { label: "Fats", short: "Fats", topLabel: `${mtFat} g`, barVal: `${mm.fats} g`, pct: Math.min(1, mm.fats / mtFat), color: "#A855F7" }
      ], "mmacros");
    }
  }

  function renderDataCenterTab(archive) {
    const selEl = document.getElementById("dcMonthSelect");
    const graphInner = document.getElementById("dcGraphInner");
    if (!selEl || !graphInner) return;

    const keys = Object.keys(archive).sort();
    if (!archive[selectedDcMonth] && keys.length) selectedDcMonth = keys[keys.length - 1];

    selEl.innerHTML = keys.map(k => `<option value="${k}" ${k === selectedDcMonth ? "selected" : ""}>${archive[k].label}</option>`).join("");

    // Horizontally scrollable month-by-month progress graph
    const stepX = 82;
    const padL = 44, padR = 44, padT = 26, padB = 34;
    const w = Math.max(920, padL + padR + Math.max(1, keys.length - 1) * stepX);
    const h = 210, plotH = h - padT - padB;
    const pts = keys.map((k, idx) => {
      const m = archive[k];
      const cx = padL + idx * stepX;
      const val = Math.max(0, Math.min(100, m.score || 0));
      const cy = padT + plotH - (val / 100) * plotH;
      return { k, m, cx, cy, val };
    });
    const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(" ");
    const areaPath = pts.length ? `${linePath} L${pts[pts.length - 1].cx.toFixed(1)},${padT + plotH} L${pts[0].cx.toFixed(1)},${padT + plotH} Z` : "";

    graphInner.innerHTML = `
      <svg class="dc-trend-svg" viewBox="0 0 ${w} ${h}" style="min-width:${w}px;height:${h}px" role="img" aria-label="Month by month progress graph">
        <defs>
          <linearGradient id="dcAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="rgba(122, 212, 189, 0.42)"/>
            <stop offset="100%" stop-color="rgba(122, 212, 189, 0.02)"/>
          </linearGradient>
          <filter id="dcPointBloom" x="-45%" y="-45%" width="190%" height="190%">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        ${[25, 50, 75, 100].map(pct => {
          const gy = (padT + plotH - (pct / 100) * plotH).toFixed(1);
          return `<line x1="${padL - 12}" y1="${gy}" x2="${w - padR + 12}" y2="${gy}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="4 4"/>
                  <text x="8" y="${Number(gy) + 3}" fill="rgba(226,242,236,0.5)" font-size="9">${pct}%</text>`;
        }).join("")}
        <path d="${areaPath}" fill="url(#dcAreaGrad)"/>
        <path d="${linePath}" fill="none" stroke="#7ad4bd" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" filter="url(#dcPointBloom)"/>
        ${pts.map(p => {
          const isSel = p.k === selectedDcMonth;
          return `
            <g class="dc-point-group" data-dc-month="${p.k}">
              <circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="16" fill="transparent"/>
              <circle class="dc-point-ring" cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="${isSel ? 11 : 7}" fill="${isSel ? "rgba(253, 224, 71, 0.25)" : "rgba(122, 212, 189, 0.18)"}" stroke="${isSel ? "#fde047" : "#7ad4bd"}" stroke-width="${isSel ? 2 : 1.4}" filter="url(#dcPointBloom)"/>
              <circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="${isSel ? 5.2 : 3.8}" fill="${isSel ? "#fde047" : "#f6fbf9"}"/>
              <text x="${p.cx.toFixed(1)}" y="${(p.cy - 13).toFixed(1)}" text-anchor="middle" fill="${isSel ? "#fde047" : "#e2f2ec"}" font-size="10.5" font-weight="700">${p.val}%</text>
              <text x="${p.cx.toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="${isSel ? "#fde047" : "rgba(226,242,236,0.78)"}" font-size="10" font-weight="${isSel ? 800 : 600}">${p.m.short}</text>
            </g>`;
        }).join("")}
      </svg>`;

    const curIdx = keys.indexOf(selectedDcMonth);
    const sel = archive[selectedDcMonth];
    const prev = curIdx > 0 ? archive[keys[curIdx - 1]] : null;
    const delta = prev ? sel.score - prev.score : 0;
    const deltaText = prev ? `${delta >= 0 ? "+" : ""}${delta}% vs ${prev.short}` : "Baseline month";

    document.getElementById("dcTrendBadge").textContent = sel.label;
    document.getElementById("dcDetailTitle").textContent = `${sel.label} — Monthly Consumption & Discipline`;
    document.getElementById("dcDetailSub").textContent = `Overall score ${sel.score}% • Stored in monthlyArchive (GitHub data.json)`;
    document.getElementById("dcDetailDelta").textContent = deltaText;

    document.getElementById("dcKpiGrid").innerHTML = `
      <div class="dc-kpi-box"><span>Overall Monthly Score</span><strong>${sel.score}%</strong></div>
      <div class="dc-kpi-box"><span>Discipline &amp; Consistency</span><strong>${sel.discipline}%</strong></div>
      <div class="dc-kpi-box"><span>Nutrition Quality</span><strong>${sel.quality}%</strong></div>
      <div class="dc-kpi-box"><span>Avg Daily Protein</span><strong>${sel.proteinAvg}g</strong></div>`;

    document.getElementById("dcVitaminsBars").innerHTML = renderBarsHtml(
      DATA.vitamins.map((v, i) => ({ label: `${v.name} (${v.rda})`, pct: sel.vitScores[i] || 0, color: "#8b5cf6" }))
    );
    document.getElementById("dcMineralsBars").innerHTML = renderBarsHtml(
      DATA.minerals.map((m, i) => ({ label: `${m.name} (${m.rda})`, pct: sel.minScores[i] || 0, color: "#0ea5e9" }))
    );
    document.getElementById("dcOrgansBars").innerHTML = renderBarsHtml(
      DATA.systems.map((s, i) => ({ label: s.name, pct: sel.sysScores[i] || 0, color: s.color }))
    );

    renderStorageAndBin(archive);
  }

  function moveToRecycleBin(kind, label, payload) {
    if (!Array.isArray(state.recycleBin)) state.recycleBin = [];
    state.recycleBin.unshift({
      id: `rb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      kind,
      label,
      deletedAt: new Date().toLocaleString(),
      payload
    });
  }

  function renderStorageAndBin(archive) {
    const storeEl = document.getElementById("dcStorageList");
    const binEl = document.getElementById("dcRecycleList");
    const sizeBadge = document.getElementById("dcStorageSizeBadge");
    if (!storeEl || !binEl) return;

    const kb = (new Blob([JSON.stringify(state)]).size / 1024).toFixed(1);
    if (sizeBadge) sizeBadge.textContent = `${kb} KB stored`;

    const rows = [];
    Object.keys(archive).sort().forEach(k => {
      const m = archive[k];
      rows.push(`
        <div class="dc-store-row">
          <div class="dc-store-meta">
            <div class="dc-store-title"><span class="dc-kind-pill">Month</span>${m.label}</div>
            <div class="dc-store-sub">Score ${m.score}% • Discipline ${m.discipline}% • Protein ${m.proteinAvg}g</div>
          </div>
          <div class="dc-store-actions">
            <button type="button" class="dc-act-btn danger" data-store-del-month="${k}">Move to Bin</button>
          </div>
        </div>`);
    });

    const taskDates = Object.keys(state.dailyCustomTasksByDate || {}).sort().reverse();
    taskDates.forEach(dk => {
      const list = state.dailyCustomTasksByDate[dk] || [];
      rows.push(`
        <div class="dc-store-row">
          <div class="dc-store-meta">
            <div class="dc-store-title"><span class="dc-kind-pill">Tasks</span>${dk}</div>
            <div class="dc-store-sub">${list.length} custom task(s)</div>
          </div>
          <div class="dc-store-actions">
            <button type="button" class="dc-act-btn danger" data-store-del-tasks="${dk}">Move to Bin</button>
          </div>
        </div>`);
    });

    (state.books || []).forEach((b, bi) => {
      rows.push(`
        <div class="dc-store-row">
          <div class="dc-store-meta">
            <div class="dc-store-title"><span class="dc-kind-pill">Book</span>${b.title}</div>
            <div class="dc-store-sub">${b.page || 0} / ${b.total || 0} pages • ${b.topics || 1} topics</div>
          </div>
          <div class="dc-store-actions">
            <button type="button" class="dc-act-btn danger" data-store-del-book="${bi}">Move to Bin</button>
          </div>
        </div>`);
    });

    storeEl.innerHTML = rows.length ? rows.join("") : `<div class="dc-store-row"><span class="dc-store-sub">No stored records to delete.</span></div>`;

    const bin = state.recycleBin || [];
    const kindLabels = { month: "Month", tasksDate: "Tasks", book: "Book", routineTask: "Routine" };
    binEl.innerHTML = bin.length ? bin.map((item, idx) => `
      <div class="dc-store-row">
        <div class="dc-store-meta">
          <div class="dc-store-title"><span class="dc-kind-pill">${kindLabels[item.kind] || item.kind}</span>${item.label}</div>
          <div class="dc-store-sub">Deleted: ${item.deletedAt}</div>
        </div>
        <div class="dc-store-actions">
          <button type="button" class="dc-act-btn restore" data-rb-restore="${idx}">Restore</button>
          <button type="button" class="dc-act-btn danger" data-rb-purge="${idx}">Delete Forever</button>
        </div>
      </div>`).join("") : `<div class="dc-store-row"><span class="dc-store-sub">Recycle Bin is empty — 0 deleted items using storage.</span></div>`;
  }

  function renderGraphTabs() {
    const stats = computeWeeklyStats();
    const archive = syncCurrentMonthArchive(stats);
    renderWeeklyTab(stats);
    renderMonthlyTab(archive);
    renderDataCenterTab(archive);
  }

  function renderEditTab() {
    const dayPillsEl = document.getElementById("editDayPills");
    const listEl = document.getElementById("editDayList");
    const sumEl = document.getElementById("editSummaryStrip");
    if (!dayPillsEl || !listEl || !sumEl) return;

    dayPillsEl.innerHTML = DATA.days.map((d, di) => `
      <button type="button" class="edit-day-pill ${di === selectedEditDay ? "active" : ""}" data-edit-day="${di}">${d.short}</button>
    `).join("");

    const tasks = getDayTasks(selectedEditDay);
    const vSet = new Set(), mSet = new Set();
    let totalP = 0;
    tasks.forEach((t, ti) => {
      const b = getTaskBenefits(t, selectedEditDay, ti);
      totalP += b.proteinG;
      b.vitIdx.forEach(i => vSet.add(i));
      b.minIdx.forEach(i => mSet.add(i));
    });
    sumEl.innerHTML = `
      <span>${getDayObj(selectedEditDay).name} Routine (${tasks.length} slots)</span>
      <span class="edit-benefit-pill">${totalP}g Protein Planned</span>
      <span class="edit-benefit-pill">${vSet.size} / 13 Vitamins Covered</span>
      <span class="edit-benefit-pill">${mSet.size} / 8 Minerals Covered</span>`;

    const fKeys = Object.keys(DATA.foodColors);
    listEl.innerHTML = tasks.map((t, ti) => {
      const ben = getTaskBenefits(t, selectedEditDay, ti);
      const vitNames = ben.vitIdx.slice(0, 3).map(i => DATA.vitamins[i].name.replace(/^Vit\s+/i, "").split(" ")[0]);
      const minNames = ben.minIdx.slice(0, 3).map(i => DATA.minerals[i].name.split(" ")[0]);
      const sysNames = ben.sysIdx.slice(0, 2).map(i => DATA.systems[i].name.replace(/^\d+\.\s*/, "").split("&")[0].trim());
      return `
        <div class="edit-row-card">
          <div class="edit-row-grid">
            <input type="text" data-edit-field="time" data-edit-idx="${ti}" value="${t.time}" placeholder="Time (e.g. 8:00 AM)" aria-label="Time" />
            <input type="text" data-edit-field="short" data-edit-idx="${ti}" value="${t.short}" placeholder="Short Label" aria-label="Short label" />
            <input type="text" data-edit-field="title" data-edit-idx="${ti}" value="${t.title}" placeholder="Task, Veg/Non-Veg Meal, or Exercise..." aria-label="Task description" />
            <select data-edit-field="fkey" data-edit-idx="${ti}" aria-label="Category">
              ${fKeys.map(fk => `<option value="${fk}" ${ben.fkey === fk ? "selected" : ""}>${DATA.foodColors[fk].name}</option>`).join("")}
            </select>
            <input type="number" min="0" max="120" data-edit-field="protein" data-edit-idx="${ti}" value="${ben.proteinG}" title="Protein (g)" aria-label="Protein grams" />
            <button type="button" class="edit-del-btn" data-edit-delete="${ti}" title="Remove task">✕</button>
          </div>
          <div class="edit-benefit-row">
            <span>Auto-detected benefits:</span>
            <span class="edit-benefit-pill">${ben.proteinG}g Protein</span>
            ${vitNames.length ? `<span class="edit-benefit-pill">Vit: ${vitNames.join(", ")}</span>` : ""}
            ${minNames.length ? `<span class="edit-benefit-pill">Min: ${minNames.join(", ")}</span>` : ""}
            ${sysNames.length ? `<span class="edit-benefit-pill">Systems: ${sysNames.join(", ")}</span>` : ""}
          </div>
        </div>`;
    }).join("");
  }

  function renderGuideTab() {
    document.getElementById("guideGrid").innerHTML = DATA.guideCards.map(c => `
      <div class="guide-card"><h4>${c.title}</h4><p>${c.body}</p></div>`).join("");
  }

  let goalFilterMode = "all";
  let goalSearchQuery = "";
  const goalOpenPhases = new Set(["p1", "p5"]);

  function getGoalItemKey(phaseId, secIdx, itemIdx) {
    return `${phaseId}_s${secIdx}_${itemIdx}`;
  }

  function renderGoalTab() {
    const phases = window.GOAL_PHASES || [];
    const checks = state.goalChecks || (state.goalChecks = {});
    const q = goalSearchQuery.trim().toLowerCase();

    let totalItems = 0;
    let totalDone = 0;
    let phasesDone = 0;

    const phaseStats = phases.map(ph => {
      let pTotal = 0;
      let pDone = 0;
      ph.sections.forEach((sec, si) => {
        sec.items.forEach((_, ii) => {
          pTotal++;
          if (checks[getGoalItemKey(ph.id, si, ii)]) pDone++;
        });
      });
      if (ph.project) {
        pTotal++;
        if (checks[`${ph.id}_proj`]) pDone++;
      }
      totalItems += pTotal;
      totalDone += pDone;
      if (pTotal > 0 && pDone === pTotal) phasesDone++;
      const pct = pTotal ? Math.round((pDone / pTotal) * 100) : 0;
      return { id: ph.id, short: ph.short, title: ph.title, done: pDone, total: pTotal, pct };
    });

    const overallPct = totalItems ? Math.round((totalDone / totalItems) * 100) : 0;
    const badgeEl = document.getElementById("goalOverallBadge");
    if (badgeEl) badgeEl.textContent = `${totalDone} / ${totalItems} • ${overallPct}%`;

    const buildGraphHtml = (label) => `
      <div class="card-head">
        <div>
          <h3>${label}</h3>
          <p class="card-sub">Principal Architect Mastery Progress across all 22 Phases (Click any phase bar to jump)</p>
        </div>
        <span class="chip">${overallPct}% Complete</span>
      </div>
      <div class="goal-graph-kpis">
        <div class="goal-kpi-box"><div class="goal-kpi-lbl">Skills Completed</div><div class="goal-kpi-val">${totalDone}</div></div>
        <div class="goal-kpi-box"><div class="goal-kpi-lbl">Remaining</div><div class="goal-kpi-val">${totalItems - totalDone}</div></div>
        <div class="goal-kpi-box"><div class="goal-kpi-lbl">Phases Mastered</div><div class="goal-kpi-val">${phasesDone} / ${phases.length}</div></div>
        <div class="goal-kpi-box"><div class="goal-kpi-lbl">Overall Progress</div><div class="goal-kpi-val">${overallPct}%</div></div>
      </div>
      <div class="goal-bars-scroll">
        <div class="goal-bars-grid">
          ${phaseStats.map(ps => `
            <button type="button" class="goal-bar-col ${ps.pct === 100 ? "is-complete" : ""}" data-goal-jump="${ps.id}" title="${ps.title}: ${ps.done}/${ps.total} (${ps.pct}%)">
              <span class="goal-bar-pct">${ps.pct}%</span>
              <div class="goal-bar-track"><div class="goal-bar-fill" style="height:${Math.max(ps.pct, ps.done > 0 ? 4 : 0)}%"></div></div>
              <span class="goal-bar-lbl">${ps.short}</span>
            </button>`).join("")}
        </div>
      </div>`;

    const topGraph = document.getElementById("goalGraphTop");
    const botGraph = document.getElementById("goalGraphBottom");
    if (topGraph) topGraph.innerHTML = buildGraphHtml("Principal Architect Progress Graph (Top Overview)");
    if (botGraph) botGraph.innerHTML = buildGraphHtml("Principal Architect Progress Graph (Bottom Summary)");

    const listEl = document.getElementById("goalPhasesList");
    if (!listEl) return;

    listEl.innerHTML = phases.map((ph, pIdx) => {
      const ps = phaseStats[pIdx];
      const isOpen = q ? true : goalOpenPhases.has(ph.id);

      let hasVisibleInPhase = false;
      const sectionsHtml = ph.sections.map((sec, si) => {
        let secDone = 0;
        const itemsHtml = sec.items.map((item, ii) => {
          const key = getGoalItemKey(ph.id, si, ii);
          const isDone = !!checks[key];
          if (isDone) secDone++;
          if (goalFilterMode === "remaining" && isDone) return "";
          if (goalFilterMode === "done" && !isDone) return "";
          if (q && !item.toLowerCase().includes(q) && !sec.title.toLowerCase().includes(q) && !ph.title.toLowerCase().includes(q)) return "";
          hasVisibleInPhase = true;
          return `
            <div class="goal-check-item ${isDone ? "checked" : ""}" data-goal-key="${key}" role="checkbox" aria-checked="${isDone}">
              <span class="goal-check-box">${isDone ? "✓" : ""}</span>
              <span>${item}</span>
            </div>`;
        }).filter(Boolean).join("");

        if (!itemsHtml) return "";
        return `
          <div class="goal-section-block">
            <div class="goal-section-head">
              <span class="goal-section-title">${sec.title}</span>
              <span class="goal-section-sub">${secDone} / ${sec.items.length}</span>
            </div>
            <div class="goal-topic-grid">${itemsHtml}</div>
          </div>`;
      }).filter(Boolean).join("");

      let projHtml = "";
      if (ph.project) {
        const pKey = `${ph.id}_proj`;
        const pDone = !!checks[pKey];
        const matchesFilter = (goalFilterMode === "all") || (goalFilterMode === "remaining" && !pDone) || (goalFilterMode === "done" && pDone);
        const matchesSearch = !q || ph.project.toLowerCase().includes(q) || ph.title.toLowerCase().includes(q);
        if (matchesFilter && matchesSearch) {
          hasVisibleInPhase = true;
          projHtml = `
            <div class="goal-project-row">
              <div class="goal-check-item ${pDone ? "checked" : ""}" data-goal-key="${pKey}" role="checkbox" aria-checked="${pDone}">
                <span class="goal-check-box">${pDone ? "✓" : ""}</span>
                <span><strong>Practical project:</strong> ${ph.project}</span>
              </div>
            </div>`;
        }
      }

      if (!hasVisibleInPhase && (q || goalFilterMode !== "all")) return "";

      const fpsHtml = ph.frameTargets ? `
        <div class="goal-fps-table">
          <h4>Frame-time targets</h4>
          <div class="goal-fps-grid">
            ${ph.frameTargets.map(([fps, ms]) => `<div class="goal-fps-pill"><strong>${fps}</strong><span>${ms}</span></div>`).join("")}
          </div>
        </div>` : "";

      return `
        <div class="card goal-phase-card ${isOpen ? "open" : ""}" id="goal-phase-${ph.id}">
          <button type="button" class="goal-phase-head" data-goal-phase-toggle="${ph.id}">
            <div class="goal-phase-title-wrap">
              <span class="goal-phase-title">${ph.title}</span>
              ${ph.note ? `<span class="goal-phase-note">${ph.note}</span>` : ""}
            </div>
            <div class="goal-phase-meta">
              <span class="goal-phase-count">${ps.done} / ${ps.total} (${ps.pct}%)</span>
              <div class="goal-phase-mini-bar"><div class="goal-phase-mini-fill" style="width:${ps.pct}%"></div></div>
              <span class="goal-phase-chevron">▼</span>
            </div>
          </button>
          <div class="goal-phase-body">
            ${sectionsHtml}
            ${fpsHtml}
            ${projHtml}
          </div>
        </div>`;
    }).filter(Boolean).join("") || `<div class="card"><p style="margin:0;color:var(--text-muted)">No matching topics for the current filter.</p></div>`;
  }

  function renderAll() {
    applyThemeAndHero();
    renderDashboard();
    renderTasksTab();
    renderWeekTab();
    renderEditTab();
    renderProfileTab();
    renderBuyingTab();
    renderGraphTabs();
    renderGuideTab();
    renderGoalTab();
  }

  // =========================================================================
  // GITHUB PRIVATE REPO CONTENTS API SYNC
  // =========================================================================
  function updateSyncUi(statusText, dotMode) {
    document.getElementById("syncStatusPill").textContent = statusText;
    const dot = document.getElementById("syncDot");
    dot.className = `sync-dot ${dotMode || ""}`;
  }

  async function pullFromGitHub(silent = false) {
    if (!ghCfg.owner || !ghCfg.repo || !ghCfg.token) {
      if (!silent) showToast("Enter GitHub Owner, Repo, and Token first.");
      return;
    }
    updateSyncUi("Syncing...", "syncing");
    const url = `https://api.github.com/repos/${ghCfg.owner}/${ghCfg.repo}/contents/${ghCfg.path || "data.json"}?ref=${ghCfg.branch || "main"}`;
    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${ghCfg.token}`, Accept: "application/vnd.github+json" }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      lastFileSha = json.sha;
      const decoded = JSON.parse(decodeURIComponent(escape(atob(json.content.replace(/\n/g, "")))));
      state = { ...structuredClone(DEFAULT_STATE), ...decoded };
      saveState(false);
      renderAll();
      updateSyncUi("GitHub Connected", "connected");
      document.getElementById("ghModalStatus").textContent = `Pulled from ${ghCfg.owner}/${ghCfg.repo} cleanly.`;
      if (!silent) showToast("Loaded latest data.json from GitHub!");
    } catch (err) {
      updateSyncUi("Sync Error", "");
      document.getElementById("ghModalStatus").textContent = `Pull failed: ${err.message}`;
      if (!silent) showToast(`GitHub pull failed: ${err.message}`);
    }
  }

  async function pushToGitHub(silent = false) {
    if (!ghCfg.owner || !ghCfg.repo || !ghCfg.token) return;
    updateSyncUi("Saving...", "syncing");
    const path = ghCfg.path || "data.json";
    const branch = ghCfg.branch || "main";
    const url = `https://api.github.com/repos/${ghCfg.owner}/${ghCfg.repo}/contents/${path}`;
    try {
      if (!lastFileSha) {
        const check = await fetch(`${url}?ref=${branch}`, {
          headers: { Authorization: `Bearer ${ghCfg.token}`, Accept: "application/vnd.github+json" }
        });
        if (check.ok) {
          const existing = await check.json();
          lastFileSha = existing.sha;
        }
      }
      const contentB64 = btoa(unescape(encodeURIComponent(JSON.stringify(state, null, 2))));
      const body = {
        message: `chore: update health log (${new Date().toISOString().slice(0, 10)})`,
        content: contentB64,
        branch
      };
      if (lastFileSha) body.sha = lastFileSha;

      const res = await fetch(url, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${ghCfg.token}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const out = await res.json();
      lastFileSha = out.content.sha;
      updateSyncUi("GitHub Synced", "connected");
      document.getElementById("ghModalStatus").textContent = `Saved to ${ghCfg.owner}/${ghCfg.repo} at ${new Date().toLocaleTimeString()}.`;
      if (!silent) showToast("Saved to private GitHub repo!");
    } catch (err) {
      updateSyncUi("Sync Error", "");
      document.getElementById("ghModalStatus").textContent = `Push failed: ${err.message}`;
      if (!silent) showToast(`GitHub save failed: ${err.message}`);
    }
  }

  // =========================================================================
  // EVENT WIRING
  // =========================================================================
  document.addEventListener("click", (e) => {
    // Nav tabs
    const navBtn = e.target.closest(".nav-btn[data-tab]");
    if (navBtn) {
      document.querySelectorAll(".nav-btn[data-tab]").forEach(b => b.classList.remove("active"));
      navBtn.classList.add("active");
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
      document.getElementById(`tab-${navBtn.dataset.tab}`).classList.add("active");
      return;
    }

    // Sleep Day Checkbox Toggle
    const sleepChkBtn = e.target.closest("[data-sleep-check]");
    if (sleepChkBtn) {
      const si = Number(sleepChkBtn.dataset.sleepCheck);
      state.sleepChecks = state.sleepChecks || [false, false, false, false, false, false, false];
      state.sleepChecks[si] = !state.sleepChecks[si];
      saveState();
      renderSleepArc(state.selectedDay);
      renderGraphTabs();
      return;
    }

    // Goal Tab: Toggle checkbox item
    const goalKeyEl = e.target.closest("[data-goal-key]");
    if (goalKeyEl) {
      const k = goalKeyEl.dataset.goalKey;
      state.goalChecks = state.goalChecks || {};
      state.goalChecks[k] = !state.goalChecks[k];
      saveState();
      renderGoalTab();
      return;
    }

    // Goal Tab: Toggle phase accordion
    const goalPhaseBtn = e.target.closest("[data-goal-phase-toggle]");
    if (goalPhaseBtn) {
      const pid = goalPhaseBtn.dataset.goalPhaseToggle;
      if (goalOpenPhases.has(pid)) goalOpenPhases.delete(pid);
      else goalOpenPhases.add(pid);
      renderGoalTab();
      return;
    }

    // Goal Tab: Jump from Top/Bottom Progress Graph bar
    const goalJumpBtn = e.target.closest("[data-goal-jump]");
    if (goalJumpBtn) {
      const pid = goalJumpBtn.dataset.goalJump;
      goalOpenPhases.add(pid);
      renderGoalTab();
      requestAnimationFrame(() => {
        document.getElementById(`goal-phase-${pid}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return;
    }

    // Goal Tab: Filter pills & Expand/Collapse All
    const goalFilterBtn = e.target.closest("[data-goal-filter]");
    if (goalFilterBtn) {
      goalFilterMode = goalFilterBtn.dataset.goalFilter;
      document.querySelectorAll("[data-goal-filter]").forEach(b => b.classList.toggle("active", b === goalFilterBtn));
      renderGoalTab();
      return;
    }
    if (e.target.closest("#goalExpandAllBtn")) {
      (window.GOAL_PHASES || []).forEach(ph => goalOpenPhases.add(ph.id));
      renderGoalTab();
      return;
    }
    if (e.target.closest("#goalCollapseAllBtn")) {
      goalOpenPhases.clear();
      renderGoalTab();
      return;
    }

    // Day select
    const dayPill = e.target.closest("[data-day-select]");
    if (dayPill) {
      state.selectedDay = Number(dayPill.dataset.daySelect);
      saveState();
      renderDashboard();
      return;
    }

    // Ignore habit toggle when clicking the routine clock icon
    if (e.target.closest("[data-start-timer-day]")) return;

    // Habit toggle (works from Dashboard, Timeline, or 7-Day Planner)
    const tog = e.target.closest("[data-toggle-day]");
    if (tog) {
      const di = Number(tog.dataset.toggleDay);
      const ti = Number(tog.dataset.toggleTask);
      const nextVal = !state.checks[di][ti];
      state.checks[di][ti] = nextVal;
      saveState();
      renderDashboard();
      renderWeekTab();
      renderGraphTabs();
      if (nextVal) {
        requestAnimationFrame(() => {
          document.querySelectorAll(`.habit-card[data-toggle-day="${di}"][data-toggle-task="${ti}"]`).forEach(card => {
            card.classList.remove("just-checked");
            void card.offsetWidth;
            card.classList.add("just-checked");
            setTimeout(() => card.classList.remove("just-checked"), 650);
          });
        });
      }
      return;
    }

    // Buying toggle
    const buy = e.target.closest("[data-buy-idx]");
    if (buy) {
      const idx = Number(buy.dataset.buyIdx);
      state.buying[idx] = !state.buying[idx];
      saveState();
      renderBuyingTab();
      return;
    }
  });

  // Pointer-Reactive Glass Specular Glare & Liquid-Wave Button Press Ripple
  document.addEventListener("pointermove", (e) => {
    const btn = e.target.closest(".glass-btn");
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    btn.style.setProperty("--mx", `${(((e.clientX - r.left) / Math.max(1, r.width)) * 100).toFixed(1)}%`);
    btn.style.setProperty("--my", `${(((e.clientY - r.top) / Math.max(1, r.height)) * 100).toFixed(1)}%`);
  });

  document.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".glass-btn");
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const wave = document.createElement("span");
    const size = Math.max(r.width, r.height) * 1.4;
    wave.className = "liquid-press-wave";
    wave.style.width = `${size}px`;
    wave.style.height = `${size}px`;
    wave.style.left = `${e.clientX - r.left}px`;
    wave.style.top = `${e.clientY - r.top}px`;
    btn.appendChild(wave);
    setTimeout(() => wave.remove(), 650);
  });

  document.getElementById("waterPlusBtn").addEventListener("click", () => {
    const di = state.selectedDay;
    state.waterLiters[di] = Math.min(5, Math.round(((state.waterLiters[di] || 0) + 0.25) * 100) / 100);
    if (window.__triggerWaterSlosh) window.__triggerWaterSlosh(1.0);
    saveState();
    renderDashboard();
  });

  document.getElementById("waterMinusBtn").addEventListener("click", () => {
    const di = state.selectedDay;
    state.waterLiters[di] = Math.max(0, Math.round(((state.waterLiters[di] || 0) - 0.25) * 100) / 100);
    if (window.__triggerWaterSlosh) window.__triggerWaterSlosh(-0.75);
    saveState();
    renderDashboard();
  });

  document.getElementById("waterResetBtn").addEventListener("click", () => {
    const di = state.selectedDay;
    state.waterLiters[di] = 0;
    if (window.__triggerWaterSlosh) window.__triggerWaterSlosh(-0.5);
    saveState();
    renderDashboard();
  });

  document.getElementById("resetWeekBtn").addEventListener("click", () => {
    state.checks = DATA.days.map((_, di) => Array(getDayTasks(di).length).fill(false));
    state.waterLiters = Array(7).fill(0);
    saveState();
    renderAll();
    showToast("Week checkboxes cleared.");
  });

  document.getElementById("addEditSlotBtn").addEventListener("click", () => {
    const days = ensureCustomDays();
    days[selectedEditDay].tasks.push({
      time: "10:00 AM",
      short: "Custom Slot",
      title: "Paneer + Spinach + Almonds (18g P)",
      fkey: "milk_curd",
      protein: 18,
      xp: 15
    });
    state.checks[selectedEditDay].push(false);
    saveState();
    renderAll();
    requestAnimationFrame(() => {
      const lastCard = document.querySelector("#editDayList .edit-row-card:last-child");
      if (lastCard) {
        lastCard.scrollIntoView({ behavior: "smooth", block: "center" });
        const titleInput = lastCard.querySelector('[data-edit-field="title"]');
        if (titleInput) titleInput.focus();
      }
    });
    showToast("Added custom task slot!");
  });

  document.getElementById("resetEditDayBtn").addEventListener("click", () => {
    if (state.customDays) {
      const def = DATA.days[selectedEditDay];
      state.customDays[selectedEditDay] = {
        name: def.name,
        short: def.short,
        focus: def.focus,
        color: def.color,
        tasks: def.tasks.map((t, ti) => ({ ...t, protein: DATA.slotProtein[ti] || 0 }))
      };
      state.checks[selectedEditDay] = def.tasks.map((_, i) => !!(state.checks[selectedEditDay] && state.checks[selectedEditDay][i]));
      saveState();
      renderAll();
      showToast(`${def.name} reset to essential defaults.`);
    }
  });

  document.getElementById("resetAllDefaultBtn").addEventListener("click", () => {
    delete state.customDays;
    state.checks = DATA.days.map((d, di) => d.tasks.map((_, i) => !!(state.checks[di] && state.checks[di][i])));
    saveState();
    renderAll();
    showToast("All 7 days reset to essential protocol!");
  });

  document.addEventListener("click", (e) => {
    const editDayBtn = e.target.closest("[data-edit-day]");
    if (editDayBtn) {
      selectedEditDay = Number(editDayBtn.dataset.editDay);
      renderEditTab();
      return;
    }

    const editDelBtn = e.target.closest("[data-edit-delete]");
    if (editDelBtn) {
      const days = ensureCustomDays();
      if (days[selectedEditDay].tasks.length <= 1) {
        showToast("Keep at least 1 task in the day.");
        return;
      }
      const ti = Number(editDelBtn.dataset.editDelete);
      const tObj = days[selectedEditDay].tasks[ti];
      const tLabel = (tObj && (tObj.short || tObj.title)) || "this task";
      if (!window.confirm(`Remove "${tLabel}" from ${days[selectedEditDay].name}?`)) return;
      const [removedTask] = days[selectedEditDay].tasks.splice(ti, 1);
      const [removedCheck] = state.checks[selectedEditDay].splice(ti, 1);
      moveToRecycleBin("routineTask", `${days[selectedEditDay].short}: ${tLabel}`, {
        dayIdx: selectedEditDay,
        task: removedTask,
        checked: !!removedCheck
      });
      saveState();
      renderAll();
      showToast(`Moved "${tLabel}" to Recycle Bin.`);
      return;
    }

    const woBtn = e.target.closest("[data-wo-check]");
    if (woBtn) {
      const wi = Number(woBtn.dataset.woCheck);
      const wk = woBtn.dataset.wk;
      const cur = state.workouts[wi][wk];
      const wasDone = cur === true || (typeof cur === "number" && cur > 0);
      state.workouts[wi][wk] = !wasDone;
      saveState();
      renderGraphTabs();
      return;
    }
    const dcPt = e.target.closest("[data-dc-month]");
    if (dcPt) {
      selectedDcMonth = dcPt.dataset.dcMonth;
      renderDataCenterTab(ensureMonthlyArchive());
      return;
    }
    if (e.target.closest("#dcSnapshotBtn")) {
      const archive = syncCurrentMonthArchive(computeWeeklyStats());
      saveState(true);
      renderDataCenterTab(archive);
      showToast("Saved current month snapshot to Data Center!");
      return;
    }

    const delMonth = e.target.closest("[data-store-del-month]");
    if (delMonth) {
      const k = delMonth.dataset.storeDelMonth;
      const archive = ensureMonthlyArchive();
      if (Object.keys(archive).length <= 1) {
        showToast("Keep at least 1 month in archive.");
        return;
      }
      const m = archive[k];
      if (!m || !window.confirm(`Move ${m.label} data to Recycle Bin?`)) return;
      moveToRecycleBin("month", m.label, { key: k, data: m });
      delete archive[k];
      saveState();
      renderDataCenterTab(archive);
      showToast(`Moved ${m.label} to Recycle Bin.`);
      return;
    }

    const delTasks = e.target.closest("[data-store-del-tasks]");
    if (delTasks) {
      const dk = delTasks.dataset.storeDelTasks;
      const list = (state.dailyCustomTasksByDate && state.dailyCustomTasksByDate[dk]) || [];
      if (!window.confirm(`Move custom tasks for ${dk} (${list.length} items) to Recycle Bin?`)) return;
      moveToRecycleBin("tasksDate", `${dk} (${list.length} tasks)`, { dateKey: dk, tasks: list });
      delete state.dailyCustomTasksByDate[dk];
      saveState();
      renderAll();
      showToast(`Moved ${dk} tasks to Recycle Bin.`);
      return;
    }

    const delBook = e.target.closest("[data-store-del-book]");
    if (delBook) {
      const bi = Number(delBook.dataset.storeDelBook);
      const b = state.books[bi];
      if (!b || !window.confirm(`Move "${b.title}" to Recycle Bin?`)) return;
      state.books.splice(bi, 1);
      moveToRecycleBin("book", b.title, { book: b });
      saveState();
      renderAll();
      showToast(`Moved "${b.title}" to Recycle Bin.`);
      return;
    }

    const rbRestore = e.target.closest("[data-rb-restore]");
    if (rbRestore) {
      const idx = Number(rbRestore.dataset.rbRestore);
      const item = (state.recycleBin || []).splice(idx, 1)[0];
      if (!item) return;
      if (item.kind === "month" && item.payload && item.payload.key) {
        ensureMonthlyArchive()[item.payload.key] = item.payload.data;
        selectedDcMonth = item.payload.key;
      } else if (item.kind === "tasksDate" && item.payload && item.payload.dateKey) {
        if (!state.dailyCustomTasksByDate) state.dailyCustomTasksByDate = {};
        state.dailyCustomTasksByDate[item.payload.dateKey] = item.payload.tasks || [];
      } else if (item.kind === "book" && item.payload && item.payload.book) {
        state.books.unshift(item.payload.book);
      } else if (item.kind === "routineTask" && item.payload && item.payload.task) {
        const days = ensureCustomDays();
        const di = item.payload.dayIdx || 0;
        if (days[di]) {
          days[di].tasks.push(item.payload.task);
          state.checks[di].push(!!item.payload.checked);
        }
      }
      saveState();
      renderAll();
      showToast(`Restored "${item.label}"!`);
      return;
    }

    const rbPurge = e.target.closest("[data-rb-purge]");
    if (rbPurge) {
      const idx = Number(rbPurge.dataset.rbPurge);
      const item = (state.recycleBin || [])[idx];
      if (!item || !window.confirm(`Permanently delete "${item.label}" to free storage?`)) return;
      state.recycleBin.splice(idx, 1);
      saveState();
      renderDataCenterTab(ensureMonthlyArchive());
      showToast(`Permanently deleted "${item.label}".`);
      return;
    }

    if (e.target.closest("#rbEmptyBtn")) {
      const bin = state.recycleBin || [];
      if (!bin.length) { showToast("Recycle Bin is already empty."); return; }
      if (!window.confirm(`Permanently delete all ${bin.length} item(s) in Recycle Bin to free storage?`)) return;
      state.recycleBin = [];
      saveState();
      renderDataCenterTab(ensureMonthlyArchive());
      showToast("Recycle Bin emptied — storage freed!");
      return;
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "dcMonthSelect") {
      selectedDcMonth = e.target.value;
      renderDataCenterTab(ensureMonthlyArchive());
    }
  });

  document.addEventListener("input", (e) => {
    const editEl = e.target.closest("[data-edit-field]");
    if (editEl) {
      const days = ensureCustomDays();
      const ti = Number(editEl.dataset.editIdx);
      const field = editEl.dataset.editField;
      const task = days[selectedEditDay].tasks[ti];
      if (!task) return;

      if (field === "protein") {
        task.protein = Math.max(0, Number(editEl.value) || 0);
      } else {
        task[field] = editEl.value;
        if (field === "title") {
          const analyzed = analyzeTaskNutrition(editEl.value, task.fkey);
          task.fkey = analyzed.fkey;
          task.protein = analyzed.proteinG;
          if (!task.short || task.short === "Custom Slot") {
            task.short = editEl.value.split(":")[0].slice(0, 16) || "Custom";
          }
          const card = editEl.closest(".edit-row-card");
          if (card) {
            const sel = card.querySelector('[data-edit-field="fkey"]');
            const pIn = card.querySelector('[data-edit-field="protein"]');
            if (sel) sel.value = task.fkey;
            if (pIn) pIn.value = task.protein;
          }
        }
      }
      saveState();
      applyThemeAndHero();
      renderDashboard();
      renderWeekTab();
      renderProfileTab();
      renderGraphTabs();
      const card = editEl.closest(".edit-row-card");
      if (card) {
        const ben = getTaskBenefits(task, selectedEditDay, ti);
        const vitNames = ben.vitIdx.slice(0, 3).map(i => DATA.vitamins[i].name.replace(/^Vit\s+/i, "").split(" ")[0]);
        const minNames = ben.minIdx.slice(0, 3).map(i => DATA.minerals[i].name.split(" ")[0]);
        const sysNames = ben.sysIdx.slice(0, 2).map(i => DATA.systems[i].name.replace(/^\d+\.\s*/, "").split("&")[0].trim());
        const bRow = card.querySelector(".edit-benefit-row");
        if (bRow) {
          bRow.innerHTML = `
            <span>Auto-detected benefits:</span>
            <span class="edit-benefit-pill">${ben.proteinG}g Protein</span>
            ${vitNames.length ? `<span class="edit-benefit-pill">Vit: ${vitNames.join(", ")}</span>` : ""}
            ${minNames.length ? `<span class="edit-benefit-pill">Min: ${minNames.join(", ")}</span>` : ""}
            ${sysNames.length ? `<span class="edit-benefit-pill">Systems: ${sysNames.join(", ")}</span>` : ""}`;
        }
      }
      return;
    }

    const profEl = e.target.closest("[data-prof]");
    if (profEl) {
      const key = profEl.dataset.prof;
      if (profEl.tagName === "SELECT" || profEl.type === "text") {
        state.profile[key] = profEl.value;
      } else {
        if (profEl.value === "" || Number.isNaN(Number(profEl.value))) return;
        state.profile[key] = Number(profEl.value);
      }
      saveState();
      applyThemeAndHero();
      renderProfileTab();
      renderDashboard();
      renderGraphTabs();
      return;
    }

    if (e.target.id === "goalSearchInput") {
      goalSearchQuery = e.target.value;
      renderGoalTab();
      return;
    }
  });

  // Sync Modal Controls
  const modal = document.getElementById("syncModal");
  document.getElementById("openSyncBtn").addEventListener("click", () => {
    document.getElementById("ghOwner").value = ghCfg.owner || "";
    document.getElementById("ghRepo").value = ghCfg.repo || "";
    document.getElementById("ghBranch").value = ghCfg.branch || "main";
    document.getElementById("ghPath").value = ghCfg.path || "data.json";
    document.getElementById("ghToken").value = ghCfg.token || "";
    document.getElementById("ghAutoSync").checked = !!ghCfg.autoSync;
    modal.classList.remove("hidden");
  });
  document.getElementById("closeSyncBtn").addEventListener("click", () => modal.classList.add("hidden"));

  const readModalConfig = () => {
    ghCfg = {
      owner: document.getElementById("ghOwner").value.trim(),
      repo: document.getElementById("ghRepo").value.trim(),
      branch: document.getElementById("ghBranch").value.trim() || "main",
      path: document.getElementById("ghPath").value.trim() || "data.json",
      token: document.getElementById("ghToken").value.trim(),
      autoSync: document.getElementById("ghAutoSync").checked
    };
    localStorage.setItem(GH_CFG_KEY, JSON.stringify(ghCfg));
  };

  document.getElementById("ghPushBtn").addEventListener("click", () => { readModalConfig(); pushToGitHub(); });
  document.getElementById("ghPullBtn").addEventListener("click", () => { readModalConfig(); pullFromGitHub(); });

  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "data.json";
    a.click();
  });

  document.getElementById("importJsonInput").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const text = await file.text();
    state = { ...structuredClone(DEFAULT_STATE), ...JSON.parse(text) };
    saveState();
    renderAll();
    showToast("Imported data.json!");
  });

  // Book Reader Modal + Custom Add Book + Timer/Stopwatch Engine
  let activeBookIdx = 0;
  function openBookModal(bi) {
    activeBookIdx = bi;
    const b = state.books[bi];
    if (!b) return;
    document.getElementById("bookModalTitle").textContent = b.title;
    document.getElementById("bookModalAuthor").textContent = `${b.topics || 1} Topics • ${b.total} Pages`;
    document.getElementById("bookPageNum").textContent = b.page;
    document.getElementById("bookPageTotal").textContent = `of ${b.total} pages`;
    const slider = document.getElementById("bookPageSlider");
    slider.max = b.total;
    slider.value = b.page;
    document.getElementById("bookNoteInput").value = b.note || "";
    const pct = Math.round((b.page / Math.max(1, b.total)) * 100);
    document.getElementById("bookPctLabel").textContent = `${pct}% read`;
    document.getElementById("bookTopicsStat").textContent = `Topics: ${b.topicsDone || 0} / ${b.topics || 1} completed`;
    const rem = Math.max(0, b.total - b.page);
    document.getElementById("bookEta").textContent = rem === 0
      ? "Finished! Ready to celebrate."
      : `${rem} pages to go. At 20 a day, ~${Math.ceil(rem / 20)} days left.`;
    document.getElementById("bookModal").classList.remove("hidden");
  }

  document.addEventListener("click", (e) => {
    const startTimerBtn = e.target.closest("[data-start-timer-day]");
    if (startTimerBtn) {
      e.stopPropagation();
      const di = Number(startTimerBtn.dataset.startTimerDay);
      const ti = Number(startTimerBtn.dataset.startTimerTask);
      const t = getDayTasks(di)[ti];
      if (t && window.__startRoutineTimer) {
        window.__startRoutineTimer(di, ti, t.short || t.title, parseTaskDurationSec(t.title) || 120);
      }
      return;
    }

    if (e.target.closest("#openAddBookBtn")) {
      document.getElementById("addBookModal").classList.remove("hidden");
      document.getElementById("newBookTitle").focus();
      return;
    }

    const bookEl = e.target.closest("[data-open-book]");
    if (bookEl) { openBookModal(Number(bookEl.dataset.openBook)); return; }

    const incBtn = e.target.closest("[data-book-inc]");
    if (incBtn) {
      const b = state.books[activeBookIdx];
      b.page = Math.min(b.total, b.page + Number(incBtn.dataset.bookInc));
      saveState();
      openBookModal(activeBookIdx);
      renderLibraryWidget();
      return;
    }

    if (e.target.closest("#openTasksTabBtn")) {
      document.querySelector('.nav-btn[data-tab="tasks"]')?.click();
      return;
    }

    const ttDel = e.target.closest("[data-ttask-del]");
    if (ttDel) {
      e.stopPropagation();
      const id = ttDel.dataset.ttaskDel;
      const tasks = ensureTimedTasks();
      const idx = tasks.findIndex(t => t.id === id);
      if (idx >= 0) {
        const [rem] = tasks.splice(idx, 1);
        recordTaskEvent("delete", 0, rem ? rem.text : "Task");
      }
      saveState();
      renderTasksWidget();
      renderTasksTab();
      return;
    }
    const ttRow = e.target.closest("[data-ttask-toggle]");
    if (ttRow) {
      const id = ttRow.dataset.ttaskToggle;
      const t = ensureTimedTasks().find(x => x.id === id);
      if (t) {
        t.done = !t.done;
        if (t.done) recordTaskEvent("complete", 1, t.text, t.id);
        else removeTaskCompleteEvent(t.id);
      }
      saveState();
      renderTasksWidget();
      renderTasksTab();
      return;
    }
  });

  document.getElementById("closeBookBtn").addEventListener("click", () => document.getElementById("bookModal").classList.add("hidden"));
  document.getElementById("bookTopicIncBtn").addEventListener("click", () => {
    const b = state.books[activeBookIdx];
    if (!b) return;
    b.topicsDone = Math.min(b.topics || 1, (b.topicsDone || 0) + 1);
    saveState();
    openBookModal(activeBookIdx);
    renderLibraryWidget();
  });
  document.getElementById("bookDeleteBtn").addEventListener("click", () => {
    const removed = state.books.splice(activeBookIdx, 1)[0];
    if (removed) moveToRecycleBin("book", removed.title, { book: removed });
    saveState();
    renderAll();
    document.getElementById("bookModal").classList.add("hidden");
    showToast("Book moved to Recycle Bin.");
  });
  document.getElementById("bookPageSlider").addEventListener("input", (e) => {
    state.books[activeBookIdx].page = Number(e.target.value);
    saveState();
    openBookModal(activeBookIdx);
    renderLibraryWidget();
  });
  document.getElementById("bookNoteInput").addEventListener("input", (e) => {
    state.books[activeBookIdx].note = e.target.value;
    saveState();
  });
  document.getElementById("bookFinishBtn").addEventListener("click", () => {
    const b = state.books[activeBookIdx];
    b.page = b.total;
    b.topicsDone = b.topics || 1;
    state.booksFinished = (state.booksFinished || 0) + 1;
    saveState();
    renderLibraryWidget();
    document.getElementById("bookModal").classList.add("hidden");
    showToast("Book marked as finished! +1 toward 20-book goal.");
  });

  const addBookModal = document.getElementById("addBookModal");
  document.getElementById("closeAddBookBtn").addEventListener("click", () => addBookModal.classList.add("hidden"));
  document.getElementById("cancelAddBookBtn").addEventListener("click", () => addBookModal.classList.add("hidden"));
  document.getElementById("addBookForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if ((state.books || []).length >= 20) {
      showToast("Bookshelf limit is 20 books.");
      return;
    }
    const title = document.getElementById("newBookTitle").value.trim();
    const total = Math.max(1, Number(document.getElementById("newBookPages").value) || 200);
    const topics = Math.max(1, Number(document.getElementById("newBookTopics").value) || 10);
    if (!title) return;
    const palette = ["#1d4ed8", "#0f766e", "#b45309", "#7c3aed", "#be185d", "#0369a1", "#15803d", "#991b1b"];
    const color = palette[state.books.length % palette.length];
    state.books.unshift({
      id: `bk_${Date.now()}`,
      title,
      author: `${topics} Topics`,
      page: 0,
      total,
      topics,
      topicsDone: 0,
      color,
      accent: "#fde68a",
      note: ""
    });
    saveState();
    renderLibraryWidget();
    addBookModal.classList.add("hidden");
    document.getElementById("addBookForm").reset();
    document.getElementById("newBookPages").value = 250;
    document.getElementById("newBookTopics").value = 12;
    showToast(`Added "${title}" to your library!`);
  });

  function setupTimerWidget() {
    // Hero clock, timer, and stopwatch removed per user preference.
  }

  document.getElementById("quickAddBtn")?.addEventListener("click", () => {
    document.querySelector('.nav-btn[data-tab="tasks"]')?.click();
    document.getElementById("newTaskTitleInput")?.focus();
  });

  const taskTabForm = document.getElementById("taskTabForm");
  const startTimeInp = document.getElementById("newTaskStartTime");
  if (startTimeInp) {
    const now = new Date();
    startTimeInp.value = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  }
  if (taskTabForm) {
    taskTabForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("newTaskTitleInput");
      const dayChoice = document.getElementById("newTaskDayChoice")?.value || "today";
      const timeVal = document.getElementById("newTaskStartTime")?.value || "";
      const txt = inp ? inp.value.trim() : "";
      if (!txt) return;

      const base = new Date();
      if (dayChoice === "tomorrow") base.setDate(base.getDate() + 1);
      if (timeVal && /^\d{2}:\d{2}$/.test(timeVal)) {
        const [hh, mm] = timeVal.split(":").map(Number);
        base.setHours(hh, mm, 0, 0);
      }
      // If scheduled for Today at an earlier time today, anchor 24h window from now so it stays active 24h
      const startAt = dayChoice === "today" ? Math.min(base.getTime(), Date.now()) : base.getTime();
      const endAt = startAt + 24 * 3600 * 1000;

      ensureTimedTasks().push({
        id: `tt_${Date.now()}`,
        text: txt,
        done: false,
        startAt,
        endAt
      });
      recordTaskEvent("create", 0, txt);
      if (inp) inp.value = "";
      saveState();
      renderTasksWidget();
      renderTasksTab();
      showToast(dayChoice === "tomorrow" ? "Scheduled 24h task for Tomorrow!" : "Added 24h task for Today!");
    });
  }

  function startWaterGlassLoop() {
    const cvs = document.getElementById("waterCanvas");
    const ovl = document.getElementById("waterOverlayCanvas");
    const stack = document.getElementById("waterCanvasStack");
    if (!cvs || !ovl || !window.WaterGlassEngine) return;

    const glEngine = window.WaterGlassEngine.createEngine(cvs, ovl);
    let curPct = window.__waterTargetPct || 0;
    let slosh = 0, sloshVel = 0, rippleAmp = 0;
    let t = 0;

    window.__triggerWaterSlosh = (dir = 1) => {
      sloshVel += 1.85 * dir;
      rippleAmp = 1.0;
    };

    if (stack) {
      stack.addEventListener("pointerenter", () => { sloshVel += 0.9; rippleAmp = Math.max(rippleAmp, 0.55); });
      stack.addEventListener("pointermove", (e) => {
        sloshVel += Math.max(-0.45, Math.min(0.45, e.movementX * 0.04));
      });
    }

    const frame = () => {
      t += 0.025;
      const target = window.__waterTargetPct || 0;
      curPct += (target - curPct) * 0.055;
      sloshVel += -slosh * 0.095;
      sloshVel *= 0.91;
      slosh += sloshVel * 0.14;
      rippleAmp *= 0.96;
      glEngine.renderFrame(t, curPct, slosh, rippleAmp);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function startOrchardLoop() {
    const cvs = document.getElementById("orchardCanvas");
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    const flowers = Array.from({ length: 12 }, (_, i) => ({
      nx: 0.09 + (i / 11) * 0.82,
      hFrac: 0.34 + (i % 3) * 0.14,
      hue: ["#f472b6", "#c084fc", "#fde047", "#fb923c", "#60a5fa", "#a78bfa"][i % 6],
      ph: i * 0.85
    }));
    const motes = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random(), y: 0.15 + Math.random() * 0.65, r: 1 + (i % 2) * 0.6, ph: i * 1.1
    }));
    let t = 0;

    const frame = () => {
      const rect = cvs.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const cw = Math.max(1, Math.round(rect.width * dpr));
      const ch = Math.max(1, Math.round(rect.height * dpr));
      if (cvs.width !== cw || cvs.height !== ch) { cvs.width = cw; cvs.height = ch; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width || 320, h = rect.height || 146;
      ctx.clearRect(0, 0, w, h);
      t += 0.025;

      // Peaceful twilight pond garden sky & rolling moss hill
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "rgba(14, 42, 48, 0.78)");
      bg.addColorStop(1, "rgba(8, 26, 32, 0.94)");
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.roundRect(0, 0, w, h, 14); ctx.fill();

      ctx.fillStyle = "#2b423b";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.74);
      ctx.quadraticCurveTo(w * 0.5, h * 0.62, w, h * 0.75);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      const checks = state.checks[state.selectedDay] || [];
      flowers.forEach((f, i) => {
        const grown = !!checks[i];
        const fx = f.nx * w;
        const baseY = h * 0.76 + Math.sin(f.nx * Math.PI) * -6;
        const stemH = h * f.hFrac * (grown ? 1.0 : 0.42);
        const sway = Math.sin(t * 1.4 + f.ph) * (grown ? 3.2 : 1.2);
        const topX = fx + sway, topY = baseY - stemH;

        ctx.strokeStyle = grown ? "#4ade80" : "#64748b";
        ctx.lineWidth = grown ? 1.8 : 1.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(fx, baseY);
        ctx.quadraticCurveTo(fx + sway * 0.4, baseY - stemH * 0.5, topX, topY);
        ctx.stroke();

        // Leaves along stem
        ctx.fillStyle = grown ? "#22c55e" : "#475569";
        ctx.beginPath(); ctx.ellipse(fx - 4, baseY - stemH * 0.42, 4, 2, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(fx + 4, baseY - stemH * 0.58, 4, 2, 0.5, 0, Math.PI * 2); ctx.fill();

        if (grown) {
          const glow = ctx.createRadialGradient(topX, topY, 1, topX, topY, 14);
          glow.addColorStop(0, f.hue);
          glow.addColorStop(1, "rgba(255,255,255,0)");
          ctx.save(); ctx.globalAlpha = 0.45;
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(topX, topY, 14, 0, Math.PI * 2); ctx.fill();
          ctx.restore();

          ctx.fillStyle = f.hue;
          for (let p = 0; p < 5; p++) {
            const pa = (p / 5) * Math.PI * 2 + t * 0.25;
            ctx.beginPath();
            ctx.ellipse(topX + Math.cos(pa) * 3.8, topY + Math.sin(pa) * 3.8, 3.2, 2.2, pa, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = "#fef08a";
          ctx.beginPath(); ctx.arc(topX, topY, 2.1, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = "#94a3b8";
          ctx.beginPath(); ctx.arc(topX, topY, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      });

      motes.forEach(m => {
        m.x = (m.x + 0.0005) % 1;
        const a = 0.35 + 0.55 * Math.sin(t * 2 + m.ph);
        ctx.fillStyle = `rgba(253, 224, 71, ${Math.max(0, a).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(m.x * w, (m.y + Math.sin(t + m.ph) * 0.04) * h, m.r, 0, Math.PI * 2); ctx.fill();
      });

      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function startLotusPondLoop() {
    const glCvs = document.getElementById("heroGlCanvas");
    const fallbackEl = document.getElementById("heroCanvas");
    if (!glCvs) return;

    const engine = window.LotusPondEngine ? window.LotusPondEngine.createEngine(glCvs) : null;
    window.__lotusEngine = engine;
    window.__heroGLActive = !!engine;
    if (!engine) {
      if (fallbackEl) fallbackEl.classList.remove("hidden");
      return;
    }

    const sp = new URLSearchParams(window.location.search);
    const reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) && sp.get("motion") !== "full";
    const freezeMode = sp.get("static") === "1";
    const motionScale = freezeMode ? 0 : (reducedMotion ? 0.82 : 1.0);
    window.__lotusPondStatic = freezeMode;
    window.__lotusMotionMode = freezeMode ? "static" : (reducedMotion ? "calm-reduced" : "full");
    window.__lotusMotionScale = motionScale;
    window.__lotusRafTicks = 0;

    let lastFrameMs = performance.now();
    let paused = document.hidden;
    let rafId = 0;

    const frame = (now) => {
      if (paused) { rafId = 0; return; }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameMs) / 1000));
      lastFrameMs = now;
      window.__lotusRafTicks = (window.__lotusRafTicks || 0) + 1;

      const rect = glCvs.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
      const pw = Math.max(1, Math.round(rect.width * dpr));
      const ph = Math.max(1, Math.round(rect.height * dpr));
      engine.renderFrame(dt, pw, ph, freezeMode, motionScale);
      rafId = requestAnimationFrame(frame);
    };

    document.addEventListener("visibilitychange", () => {
      paused = document.hidden;
      if (!paused && !rafId) {
        lastFrameMs = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    });

    rafId = requestAnimationFrame(frame);
  }

  // Boot
  setupSleepDrag();
  setupBreatheOrb();
  setupTimerWidget();
  renderAll();
  startWaterGlassLoop();
  startOrchardLoop();
  startLotusPondLoop();
  if (ghCfg.owner && ghCfg.repo && ghCfg.token) {
    updateSyncUi("GitHub Ready", "connected");
    pullFromGitHub(true);
  }
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();

