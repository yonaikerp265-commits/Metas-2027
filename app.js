const STORAGE_KEY = "panel_metas_2027_v1";

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

const defaultState = {
  theme: "dark",
  lastHabitReset: getTodayStr(),
  goals: [
    { id: 1, title: "Aprobar 2do año de Informática", period: "Anual", area: "Estudios", done: false },
    { id: 2, title: "Fortalecer relación con Dios (rutina diaria)", period: "Anual", area: "Espiritual", done: false },
    { id: 3, title: "Mejorar estado físico con calistenia en casa", period: "Anual", area: "Salud", done: false },
    { id: 4, title: "Lanzar negocio de mantenimiento PC, SO y web", period: "T1", area: "Negocio", done: false },
    { id: 5, title: "Crear fondo de ahorro intocable para laptop", period: "T1", area: "Finanzas", done: false },
    { id: 6, title: "Comprar laptop para programar y estudiar", period: "T2", area: "Finanzas", done: false },
    { id: 7, title: "Aprender fundamentos de redes y cámaras IP", period: "T2", area: "Negocio", done: false },
    { id: 8, title: "Realizar primera instalación práctica de cámaras", period: "T3", area: "Negocio", done: false },
    { id: 9, title: "Planificar y ahorrar para el viaje anual", period: "T3", area: "Personal", done: false },
    { id: 10, title: "Realizar viaje y cerrar el 2do año sin arrastres", period: "T4", area: "Personal", done: false }
  ],
  habits: [
    { id: 1, title: "Tiempo con Dios (lectura y oración 15 min)", doneToday: false, streak: 0 },
    { id: 2, title: "Entrenamiento físico en casa (45 min)", doneToday: false, streak: 0 },
    { id: 3, title: "Estudiar o avanzar tareas del 2do año", doneToday: false, streak: 0 },
    { id: 4, title: "Bloque de ingresos (negocio PC / web)", doneToday: false, streak: 0 },
    { id: 5, title: "Planificar 3 prioridades del día siguiente", doneToday: false, streak: 0 }
  ],
  weekly: [
    { id: 1, title: "Publicar ofertas de servicios en estados/redes", done: false },
    { id: 2, title: "Contactar al menos 2 posibles clientes", done: false },
    { id: 3, title: "Registrar ingresos/gastos y apartar ahorro", done: false },
    { id: 4, title: "Día de descanso y revisión semanal (domingo)", done: false }
  ],
  tasks: [
    { id: 1, title: "Preparar USB booteable con Ventoy e instaladores", done: false },
    { id: 2, title: "Definir precios de mantenimiento, SO y web básica", done: false }
  ],
  savings: {
    name: "Fondo Laptop 2027",
    target: 450,
    transactions: []
  }
};

let state = loadState();
let currentGoalFilter = "ALL";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    const today = getTodayStr();
    if (parsed.lastHabitReset !== today) {
      parsed.habits = (parsed.habits || []).map(h => ({ ...h, doneToday: false }));
      parsed.lastHabitReset = today;
    }
    return parsed;
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatMoney(n) {
  return `$${Number(n || 0).toFixed(2)}`;
}

function calcBalance() {
  return state.savings.transactions.reduce(
    (acc, t) => (t.type === "in" ? acc + t.amount : acc - t.amount),
    0
  );
}

// Navegación
document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const view = btn.dataset.view;
    document.querySelectorAll(".nav-btn").forEach(b =>
      b.classList.toggle("active", b.dataset.view === view)
    );
    document.querySelectorAll(".view").forEach(v =>
      v.classList.toggle("active", v.id === `view-${view}`)
    );
  });
});

// Tema oscuro / claro
function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  const icon = state.theme === "dark" ? "☀️ Cambiar tema" : "🌙 Cambiar tema";
  document.getElementById("themeToggle").textContent = icon;
  document.getElementById("themeToggleMobile").textContent = state.theme === "dark" ? "☀️" : "🌙";
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState();
  applyTheme();
}

document.getElementById("themeToggle").addEventListener("click", toggleTheme);
document.getElementById("themeToggleMobile").addEventListener("click", toggleTheme);

// Filtros de metas
document.getElementById("goalFilters").addEventListener("click", e => {
  if (!e.target.classList.contains("pill")) return;
  currentGoalFilter = e.target.dataset.filter;
  document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
  e.target.classList.add("active");
  renderGoals();
});

// Formularios
document.getElementById("goalForm").addEventListener("submit", e => {
  e.preventDefault();
  const title = document.getElementById("goalTitle").value.trim();
  if (!title) return;
  state.goals.push({
    id: Date.now(),
    title,
    period: document.getElementById("goalPeriod").value,
    area: document.getElementById("goalArea").value,
    done: false
  });
  e.target.reset();
  saveState();
  renderAll();
});

document.getElementById("habitForm").addEventListener("submit", e => {
  e.preventDefault();
  const title = document.getElementById("habitTitle").value.trim();
  if (!title) return;
  state.habits.push({ id: Date.now(), title, doneToday: false, streak: 0 });
  e.target.reset();
  saveState();
  renderAll();
});

document.getElementById("weeklyForm").addEventListener("submit", e => {
  e.preventDefault();
  const title = document.getElementById("weeklyTitle").value.trim();
  if (!title) return;
  state.weekly.push({ id: Date.now(), title, done: false });
  e.target.reset();
  saveState();
  renderAll();
});

document.getElementById("taskForm").addEventListener("submit", e => {
  e.preventDefault();
  const title = document.getElementById("taskTitle").value.trim();
  if (!title) return;
  state.tasks.push({ id: Date.now(), title, done: false });
  e.target.reset();
  saveState();
  renderAll();
});

document.getElementById("savingsGoalForm").addEventListener("submit", e => {
  e.preventDefault();
  state.savings.name = document.getElementById("savingsNameInput").value.trim();
  state.savings.target = Number(document.getElementById("savingsTargetInput").value) || 1;
  saveState();
  renderAll();
});

document.getElementById("savingsMoveForm").addEventListener("submit", e => {
  e.preventDefault();
  const concept = document.getElementById("moveConcept").value.trim();
  const amount = Number(document.getElementById("moveAmount").value);
  const type = document.getElementById("moveType").value;
  if (!concept || amount <= 0) return;
  state.savings.transactions.unshift({
    id: Date.now(),
    concept,
    amount,
    type,
    date: getTodayStr()
  });
  e.target.reset();
  saveState();
  renderAll();
});

// Exportar / Importar JSON
document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `respaldo-metas-2027-${getTodayStr()}.json`;
  a.click();
});

document.getElementById("importInput").addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      state = JSON.parse(ev.target.result);
      saveState();
      applyTheme();
      renderAll();
    } catch {
      alert("El archivo JSON no es válido.");
    }
  };
  reader.readAsText(file);
});

// Renders
function renderDashboard() {
  const totalGoals = state.goals.length;
  const doneGoals = state.goals.filter(g => g.done).length;
  document.getElementById("kpiGoals").textContent = `${doneGoals} / ${totalGoals}`;
  document.getElementById("barGoals").style.width = totalGoals ? `${(doneGoals / totalGoals) * 100}%` : "0%";

  const totalHabits = state.habits.length;
  const doneHabits = state.habits.filter(h => h.doneToday).length;
  document.getElementById("kpiHabits").textContent = `${doneHabits} / ${totalHabits}`;
  document.getElementById("barHabits").style.width = totalHabits ? `${(doneHabits / totalHabits) * 100}%` : "0%";

  const pendingTasks = state.tasks.filter(t => !t.done).length;
  const doneWeekly = state.weekly.filter(w => w.done).length;
  document.getElementById("kpiTasks").textContent = pendingTasks;
  document.getElementById("kpiWeeklyLabel").textContent = `${doneWeekly}/${state.weekly.length} semanales listas`;

  const bal = calcBalance();
  const pct = state.savings.target > 0 ? Math.min(100, (bal / state.savings.target) * 100) : 0;
  document.getElementById("kpiSavings").textContent = formatMoney(bal);
  document.getElementById("kpiSavingsSub").textContent = `Meta: ${formatMoney(state.savings.target)} (${pct.toFixed(0)}%)`;
  document.getElementById("barSavings").style.width = `${pct}%`;

  const quarters = ["Anual", "T1", "T2", "T3", "T4"];
  const qContainer = document.getElementById("quarterSummaryList");
  qContainer.innerHTML = quarters.map(q => {
    const list = state.goals.filter(g => g.period === q);
    const d = list.filter(g => g.done).length;
    const p = list.length ? Math.round((d / list.length) * 100) : 0;
    return `
      <div>
        <div class="row-between">
          <span>${q === "Anual" ? "Metas Anuales / Base" : `Trimestre ${q.slice(1)}`}</span>
          <small class="muted">${d}/${list.length} (${p}%)</small>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${p}%"></div></div>
      </div>`;
  }).join("");

  const todayHabits = document.getElementById("dashboardTodayHabits");
  todayHabits.innerHTML = state.habits.length
    ? state.habits.map(h => `<li>${h.doneToday ? "✅" : "⬜"} ${h.title}</li>`).join("")
    : `<li class="muted">No hay hábitos agregados.</li>`;
}

function renderGoals() {
  const list = state.goals.filter(g => currentGoalFilter === "ALL" || g.period === currentGoalFilter);
  const el = document.getElementById("goalsList");
  if (!list.length) {
    el.innerHTML = `<div class="card muted">No hay metas en esta categoría.</div>`;
    return;
  }
  el.innerHTML = list.map(g => `
    <div class="item-row">
      <div class="item-left">
        <input type="checkbox" ${g.done ? "checked" : ""} onchange="toggleGoal(${g.id})" />
        <div>
          <div class="item-title ${g.done ? "done" : ""}">${g.title}</div>
          <div class="badges">
            <span class="badge">${g.period}</span>
            <span class="badge">${g.area}</span>
          </div>
        </div>
      </div>
      <button class="btn-delete" onclick="deleteGoal(${g.id})" title="Eliminar">✕</button>
    </div>`).join("");
}

function renderHabits() {
  const el = document.getElementById("habitsList");
  if (!state.habits.length) {
    el.innerHTML = `<div class="card muted">Añade tu primer hábito diario.</div>`;
    return;
  }
  el.innerHTML = state.habits.map(h => `
    <div class="item-row">
      <div class="item-left">
        <input type="checkbox" ${h.doneToday ? "checked" : ""} onchange="toggleHabit(${h.id})" />
        <div>
          <div class="item-title ${h.doneToday ? "done" : ""}">${h.title}</div>
          <div class="badges">
            <span class="badge streak">🔥 Racha: ${h.streak} día${h.streak === 1 ? "" : "s"}</span>
          </div>
        </div>
      </div>
      <button class="btn-delete" onclick="deleteHabit(${h.id})" title="Eliminar">✕</button>
    </div>`).join("");
}

function renderTasks() {
  document.getElementById("weeklyList").innerHTML = state.weekly.map(w => `
    <div class="item-row">
      <div class="item-left">
        <input type="checkbox" ${w.done ? "checked" : ""} onchange="toggleWeekly(${w.id})" />
        <span class="item-title ${w.done ? "done" : ""}">${w.title}</span>
      </div>
      <button class="btn-delete" onclick="deleteWeekly(${w.id})">✕</button>
    </div>`).join("");

  document.getElementById("tasksList").innerHTML = state.tasks.map(t => `
    <div class="item-row">
      <div class="item-left">
        <input type="checkbox" ${t.done ? "checked" : ""} onchange="toggleTask(${t.id})" />
        <span class="item-title ${t.done ? "done" : ""}">${t.title}</span>
      </div>
      <button class="btn-delete" onclick="deleteTask(${t.id})">✕</button>
    </div>`).join("");
}

function renderSavings() {
  const bal = calcBalance();
  const pct = state.savings.target > 0 ? Math.min(100, (bal / state.savings.target) * 100) : 0;

  document.getElementById("savingsNameInput").value = state.savings.name;
  document.getElementById("savingsTargetInput").value = state.savings.target;
  document.getElementById("savingsTitleDisplay").textContent = state.savings.name;
  document.getElementById("savingsBalanceDisplay").textContent = formatMoney(bal);
  document.getElementById("savingsProgressText").textContent =
    `${formatMoney(bal)} de ${formatMoney(state.savings.target)} (${pct.toFixed(1)}%)`;
  document.getElementById("barSavingsDetail").style.width = `${pct}%`;

  const history = document.getElementById("savingsHistoryList");
  if (!state.savings.transactions.length) {
    history.innerHTML = `<div class="muted">Aún no hay movimientos registrados.</div>`;
    return;
  }
  history.innerHTML = state.savings.transactions.map(t => `
    <div class="item-row">
      <div>
        <div class="item-title">${t.concept}</div>
        <small class="muted">${t.date}</small>
      </div>
      <div class="item-left">
        <span class="${t.type === "in" ? "amount-in" : "amount-out"}">
          ${t.type === "in" ? "+" : "-"}${formatMoney(t.amount)}
        </span>
        <button class="btn-delete" onclick="deleteMove(${t.id})">✕</button>
      </div>
    </div>`).join("");
}

// Acciones globales
window.toggleGoal = id => {
  const item = state.goals.find(g => g.id === id);
  if (item) item.done = !item.done;
  saveState(); renderAll();
};
window.deleteGoal = id => {
  state.goals = state.goals.filter(g => g.id !== id);
  saveState(); renderAll();
};
window.toggleHabit = id => {
  const item = state.habits.find(h => h.id === id);
  if (item) {
    item.doneToday = !item.doneToday;
    item.streak = item.doneToday ? item.streak + 1 : Math.max(0, item.streak - 1);
  }
  saveState(); renderAll();
};
window.deleteHabit = id => {
  state.habits = state.habits.filter(h => h.id !== id);
  saveState(); renderAll();
};
window.toggleWeekly = id => {
  const item = state.weekly.find(w => w.id === id);
  if (item) item.done = !item.done;
  saveState(); renderAll();
};
window.deleteWeekly = id => {
  state.weekly = state.weekly.filter(w => w.id !== id);
  saveState(); renderAll();
};
window.toggleTask = id => {
  const item = state.tasks.find(t => t.id === id);
  if (item) item.done = !item.done;
  saveState(); renderAll();
};
window.deleteTask = id => {
  state.tasks = state.tasks.filter(t => t.id !== id);
  saveState(); renderAll();
};
window.deleteMove = id => {
  state.savings.transactions = state.savings.transactions.filter(t => t.id !== id);
  saveState(); renderAll();
};

function renderAll() {
  document.getElementById("currentDateLabel").textContent = new Date().toLocaleDateString("es-VE", {
    weekday: "short", day: "numeric", month: "short", year: "numeric"
  });
  renderDashboard();
  renderGoals();
  renderHabits();
  renderTasks();
  renderSavings();
}

applyTheme();
renderAll();
