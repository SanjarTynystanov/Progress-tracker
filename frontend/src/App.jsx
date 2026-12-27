import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  Flame,
  Languages,
  Leaf,
  Loader2,
  LogOut,
  Moon,
  Plus,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api"
).replace(/\/+$/, "");
const GUEST_TASKS_KEY = "progress_tracker_guest_tasks";
const TOKEN_KEY = "access_token";
const LANGUAGE_KEY = "progress_tracker_language";
const THEME_KEY = "progress_tracker_theme";
const USER_KEY = "progress_tracker_user";

const messages = {
  en: {
    appName: "Progress Tracker",
    tagline: "A little progress, every day.",
    language: "Language",
    theme: "Toggle color theme",
    signIn: "Sign in",
    register: "Create account",
    username: "Username",
    password: "Password",
    passwordHint: "At least 8 characters",
    welcomeBack: "Welcome back",
    welcomeCopy: "Pick up where you left off. Your next step is waiting.",
    createAccount: "Make room for progress",
    createCopy: "Create an account to keep your plans in sync.",
    signingIn: "Signing in…",
    creatingAccount: "Creating account…",
    noAccount: "New here?",
    haveAccount: "Already have an account?",
    switchRegister: "Create an account",
    switchLogin: "Sign in instead",
    continueGuest: "Continue as guest",
    guestNote: "No account needed. Your tasks stay in this browser.",
    guestMode: "Guest mode",
    guestStored: "Saved only on this device",
    localNoticeTitle: "Your progress, your browser",
    localNotice: "Guest tasks are saved locally and aren't sent to the server.",
    tasks: "My tasks",
    statistics: "Statistics",
    signOut: "Sign out",
    goodMorning: "A fresh start",
    dashboardTitle: "Make today count.",
    dashboardCopy: "Small steps add up. Choose one thing and get started.",
    all: "All",
    habits: "Habits",
    completed: "Completed",
    addPlaceholder: "What would you like to make progress on?",
    addTask: "Add item",
    adding: "Adding…",
    oneTime: "One-time task",
    habit: "Habit",
    category: "Category",
    priority: "Priority",
    personal: "Personal",
    work: "Work",
    health: "Health",
    learning: "Learning",
    low: "Low",
    medium: "Medium",
    high: "High",
    priorityLabel: "Priority",
    taskLabel: "Task",
    habitLabel: "Daily habit",
    markDone: "Mark complete",
    markUndone: "Mark incomplete",
    delete: "Delete",
    emptyTitle: "A clear space to begin",
    emptyCopy: "Add a task or habit above. Your next small step is enough.",
    emptyFilter: "Nothing here just yet.",
    today: "Today",
    progress: "Progress",
    doneOf: "completed",
    overview: "Your overview",
    overviewCopy: "A snapshot of the work and habits you've been building.",
    completedTasks: "Completed tasks",
    totalTasks: "Total tasks",
    completionRate: "Completion rate",
    habitStreaks: "Habit streaks",
    streak: "day streak",
    days: "days",
    taskProgress: "Task progress",
    streakChart: "Current streak by habit",
    noTasksForChart: "Add and complete tasks to see your progress chart.",
    noHabitsForChart: "Add a habit to start building a streak.",
    loading: "Loading…",
    statsLockedTitle: "Your progress is waiting",
    statsLockedCopy:
      "Create an account or sign in to see your task history, completion rate, and habit streaks.",
    signInToTrack: "Sign in to track progress",
    guestBlocked: "Statistics are available with an account.",
    accountCreated: "Account created. You're all set!",
    signedIn: "Welcome back!",
    taskAdded: "Added to your list.",
    taskCompleted: "Nice work — marked complete.",
    taskReopened: "Back on your list.",
    taskDeleted: "Removed from your list.",
    invalidCredentials: "That username and password don't match.",
    usernameTaken: "That username or email is already in use.",
    credentialsRequired: "Enter a username and password.",
    passwordTooShort: "Your password must be at least 8 characters.",
    titleRequired: "Add a title before saving.",
    categoryRequired: "Choose a category.",
    requestFailed: "Something went wrong. Please try again.",
    connectionFailed: "Couldn't connect to the server. Check your connection.",
    loadingTasksFailed: "Couldn't load your tasks. Please try again.",
    loadingStatsFailed: "Couldn't load statistics. Please try again.",
    taskProgressLabel: "Tasks",
    remaining: "To do",
    habitUnit: "habits",
    chartCompleted: "Completed",
    chartRemaining: "To do",
    workspace: "Your workspace",
    footer: "Made for steady progress.",
  },
  ru: {
    appName: "Progress Tracker",
    tagline: "Понемногу — каждый день.",
    language: "Язык",
    theme: "Сменить тему",
    signIn: "Войти",
    register: "Создать аккаунт",
    username: "Логин",
    password: "Пароль",
    passwordHint: "Не менее 8 символов",
    welcomeBack: "С возвращением",
    welcomeCopy: "Продолжайте с того места, где остановились.",
    createAccount: "Начните двигаться вперёд",
    createCopy: "Создайте аккаунт, чтобы сохранить свой план.",
    signingIn: "Входим…",
    creatingAccount: "Создаём аккаунт…",
    noAccount: "Впервые здесь?",
    haveAccount: "Уже есть аккаунт?",
    switchRegister: "Создать аккаунт",
    switchLogin: "Войти",
    continueGuest: "Продолжить как гость",
    guestNote: "Аккаунт не нужен. Задачи останутся в этом браузере.",
    guestMode: "Гостевой режим",
    guestStored: "Сохранено только на этом устройстве",
    localNoticeTitle: "Ваш прогресс — в вашем браузере",
    localNotice: "Гостевые задачи сохраняются локально и не отправляются на сервер.",
    tasks: "Мои задачи",
    statistics: "Статистика",
    signOut: "Выйти",
    goodMorning: "Новый день",
    dashboardTitle: "Пусть день будет продуктивным.",
    dashboardCopy: "Маленькие шаги складываются в большой результат.",
    all: "Все",
    habits: "Привычки",
    completed: "Выполненные",
    addPlaceholder: "К чему хотите сделать первый шаг?",
    addTask: "Добавить",
    adding: "Добавляем…",
    oneTime: "Разовая задача",
    habit: "Привычка",
    category: "Категория",
    priority: "Приоритет",
    personal: "Личное",
    work: "Работа",
    health: "Здоровье",
    learning: "Обучение",
    low: "Низкий",
    medium: "Средний",
    high: "Высокий",
    priorityLabel: "Приоритет",
    taskLabel: "Задача",
    habitLabel: "Ежедневная привычка",
    markDone: "Отметить выполненной",
    markUndone: "Отметить невыполненной",
    delete: "Удалить",
    emptyTitle: "Здесь начинается ваш план",
    emptyCopy: "Добавьте задачу или привычку. Достаточно одного шага.",
    emptyFilter: "Пока здесь ничего нет.",
    today: "Сегодня",
    progress: "Прогресс",
    doneOf: "выполнено",
    overview: "Ваши результаты",
    overviewCopy: "Краткий обзор задач и привычек, над которыми вы работаете.",
    completedTasks: "Выполнено задач",
    totalTasks: "Всего задач",
    completionRate: "Общий прогресс",
    habitStreaks: "Серии привычек",
    streak: "дн. подряд",
    days: "дн.",
    taskProgress: "Прогресс по задачам",
    streakChart: "Серия дней по привычкам",
    noTasksForChart: "Добавьте задачи, чтобы увидеть график прогресса.",
    noHabitsForChart: "Добавьте привычку, чтобы начать серию.",
    loading: "Загрузка…",
    statsLockedTitle: "Ваш прогресс ждёт вас",
    statsLockedCopy:
      "Создайте аккаунт или войдите, чтобы видеть историю задач, общий прогресс и серии привычек.",
    signInToTrack: "Войти и отслеживать прогресс",
    guestBlocked: "Статистика доступна только в аккаунте.",
    accountCreated: "Аккаунт создан. Всё готово!",
    signedIn: "С возвращением!",
    taskAdded: "Добавлено в список.",
    taskCompleted: "Отлично! Задача выполнена.",
    taskReopened: "Задача снова в списке.",
    taskDeleted: "Удалено из списка.",
    invalidCredentials: "Неверный логин или пароль.",
    usernameTaken: "Этот логин или адрес почты уже используется.",
    credentialsRequired: "Введите логин и пароль.",
    passwordTooShort: "Пароль должен содержать не менее 8 символов.",
    titleRequired: "Введите название задачи.",
    categoryRequired: "Выберите категорию.",
    requestFailed: "Не удалось выполнить запрос. Попробуйте ещё раз.",
    connectionFailed: "Не удалось подключиться к серверу. Проверьте соединение.",
    loadingTasksFailed: "Не удалось загрузить задачи. Попробуйте ещё раз.",
    loadingStatsFailed: "Не удалось загрузить статистику. Попробуйте ещё раз.",
    taskProgressLabel: "Задачи",
    remaining: "Осталось",
    habitUnit: "привычек",
    chartCompleted: "Выполнено",
    chartRemaining: "Осталось",
    workspace: "Ваше пространство",
    footer: "Для уверенного движения вперёд.",
  },
};

function readSavedUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
}

function readGuestTasks() {
  const stored = localStorage.getItem(GUEST_TASKS_KEY);
  if (!stored) return [];
  const tasks = JSON.parse(stored);
  if (!Array.isArray(tasks)) throw new Error("Invalid guest task data");
  return tasks;
}

async function apiRequest(path, { token, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("network");
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || `request-${response.status}`);
  }
  return payload;
}

function getUserError(error, copy) {
  switch (error.message) {
    case "network":
      return copy.connectionFailed;
    case "Invalid username or password":
      return copy.invalidCredentials;
    case "Username or email already exists":
      return copy.usernameTaken;
    case "Username and password are required":
      return copy.credentialsRequired;
    case "Password must be at least 8 characters":
      return copy.passwordTooShort;
    case "Title is required":
      return copy.titleRequired;
    case "Category is required":
      return copy.categoryRequired;
    default:
      return copy.requestFailed;
  }
}

function App() {
  const [language, setLanguage] = useState(
    () => localStorage.getItem(LANGUAGE_KEY) || "ru",
  );
  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || "light",
  );
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readSavedUser);
  const [guestMode, setGuestMode] = useState(
    () => !localStorage.getItem(TOKEN_KEY) && localStorage.getItem("progress_tracker_guest") === "true",
  );
  const [authMode, setAuthMode] = useState("login");
  const [activeTab, setActiveTab] = useState("tasks");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [newTitle, setNewTitle] = useState("");
  const [newKind, setNewKind] = useState("task");
  const [newCategory, setNewCategory] = useState("personal");
  const [newPriority, setNewPriority] = useState("medium");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState("");
  const [statsVersion, setStatsVersion] = useState(0);
  const copy = messages[language] || messages.en;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem(LANGUAGE_KEY, language);
  }, [language]);

  useEffect(() => {
    if (notice?.type !== "error") {
      const timer = window.setTimeout(() => setNotice(null), 3000);
      return () => window.clearTimeout(timer);
    }
  }, [notice]);

  useEffect(() => {
    let cancelled = false;
    if (guestMode) {
      try {
        setTasks(readGuestTasks());
        setError("");
      } catch {
        setError(copy.loadingTasksFailed);
      }
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }
    if (!token) {
      setTasks([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    apiRequest("/tasks", { token })
      .then((items) => {
        if (!cancelled) {
          setTasks(items);
          setError("");
        }
      })
      .catch(() => {
        if (!cancelled) setError(copy.loadingTasksFailed);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, guestMode, copy.loadingTasksFailed]);

  useEffect(() => {
    if (activeTab !== "stats" || !token) return undefined;
    let cancelled = false;
    setStats(null);
    setError("");
    apiRequest("/stats", { token })
      .then((result) => {
        if (!cancelled) setStats(result);
      })
      .catch(() => {
        if (!cancelled) setError(copy.loadingStatsFailed);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, token, statsVersion, copy.loadingStatsFailed]);

  const visibleTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (filter === "habits") return task.kind === "habit";
        if (filter === "completed") return task.completed;
        return true;
      }),
    [tasks, filter],
  );
  const completedCount = tasks.filter((task) => task.completed).length;
  const progressPercent = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  function showNotice(text, type = "success") {
    setNotice({ text, type });
  }

  async function handleAuth(event) {
    event.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError(copy.credentialsRequired);
      return;
    }
    if (password.length < 8) {
      setError(copy.passwordTooShort);
      return;
    }
    setSaving(true);
    try {
      const result = await apiRequest(
        authMode === "register" ? "/register" : "/login",
        {
          method: "POST",
          body: JSON.stringify({ username: username.trim(), password }),
        },
      );
      localStorage.setItem(TOKEN_KEY, result.access_token);
      localStorage.removeItem("progress_tracker_guest");
      if (result.user) localStorage.setItem(USER_KEY, JSON.stringify(result.user));
      setUser(result.user || null);
      setToken(result.access_token);
      setGuestMode(false);
      setPassword("");
      setActiveTab("tasks");
      showNotice(authMode === "register" ? copy.accountCreated : copy.signedIn);
    } catch (authError) {
      setError(getUserError(authError, copy));
    } finally {
      setSaving(false);
    }
  }

  function continueAsGuest() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.setItem("progress_tracker_guest", "true");
    setToken(null);
    setUser(null);
    setGuestMode(true);
    setActiveTab("tasks");
    setError("");
  }

  function signOut() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem("progress_tracker_guest");
    setToken(null);
    setUser(null);
    setGuestMode(false);
    setTasks([]);
    setStats(null);
    setActiveTab("tasks");
    setError("");
  }

  async function addTask(event) {
    event.preventDefault();
    if (!newTitle.trim()) {
      showNotice(copy.titleRequired, "error");
      return;
    }
    setSaving(true);
    const taskData = {
      title: newTitle.trim(),
      kind: newKind,
      category: newCategory,
      priority: newPriority,
      description: "",
    };
    try {
      if (guestMode) {
        const nextTasks = [
          { ...taskData, id: crypto.randomUUID(), completed: false },
          ...tasks,
        ];
        localStorage.setItem(GUEST_TASKS_KEY, JSON.stringify(nextTasks));
        setTasks(nextTasks);
      } else {
        const created = await apiRequest("/tasks", {
          token,
          method: "POST",
          body: JSON.stringify(taskData),
        });
        setTasks((current) => [created, ...current]);
      }
      setNewTitle("");
      setStatsVersion((version) => version + 1);
      showNotice(copy.taskAdded);
    } catch (taskError) {
      showNotice(getUserError(taskError, copy), "error");
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task) {
    try {
      let nextTasks;
      if (guestMode) {
        nextTasks = tasks.map((item) =>
          item.id === task.id ? { ...item, completed: !item.completed } : item,
        );
        localStorage.setItem(GUEST_TASKS_KEY, JSON.stringify(nextTasks));
      } else {
        const result = await apiRequest(`/tasks/${task.id}/toggle`, {
          token,
          method: "POST",
        });
        nextTasks = tasks.map((item) =>
          item.id === task.id ? { ...item, completed: result.completed } : item,
        );
      }
      setTasks(nextTasks);
      setStatsVersion((version) => version + 1);
      showNotice(task.completed ? copy.taskReopened : copy.taskCompleted);
    } catch (taskError) {
      showNotice(getUserError(taskError, copy), "error");
    }
  }

  async function deleteTask(task) {
    try {
      let nextTasks;
      if (guestMode) {
        nextTasks = tasks.filter((item) => item.id !== task.id);
        localStorage.setItem(GUEST_TASKS_KEY, JSON.stringify(nextTasks));
      } else {
        await apiRequest(`/tasks/${task.id}`, { token, method: "DELETE" });
        nextTasks = tasks.filter((item) => item.id !== task.id);
      }
      setTasks(nextTasks);
      setStatsVersion((version) => version + 1);
      showNotice(copy.taskDeleted);
    } catch (taskError) {
      showNotice(getUserError(taskError, copy), "error");
    }
  }

  function openSignIn() {
    setGuestMode(false);
    localStorage.removeItem("progress_tracker_guest");
    setActiveTab("tasks");
    setAuthMode("login");
  }

  const isAuthenticated = Boolean(token) && !guestMode;

  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="brand"
          href="#"
          onClick={(event) => {
            event.preventDefault();
            setActiveTab("tasks");
          }}
          aria-label={copy.appName}
        >
          <span className="brand-mark"><span /></span>
          <span className="brand-copy">
            <strong>progress<span>.</span></strong>
            <small>{copy.tagline}</small>
          </span>
        </a>

        <div className="topbar-actions">
          <button
            className="icon-button language-button"
            type="button"
            onClick={() => setLanguage(language === "en" ? "ru" : "en")}
            aria-label={`${copy.language}: ${language === "en" ? "Русский" : "English"}`}
            title={copy.language}
          >
            <Languages size={17} />
            <span>{language.toUpperCase()}</span>
          </button>
          <button
            className="icon-button"
            type="button"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            aria-label={copy.theme}
            title={copy.theme}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          {isAuthenticated && (
            <button className="icon-button signout-button" type="button" onClick={signOut} title={copy.signOut}>
              <LogOut size={17} />
              <span>{copy.signOut}</span>
            </button>
          )}
        </div>
      </header>

      {isAuthenticated || guestMode ? (
        <>
          <nav className="main-nav" aria-label={copy.workspace}>
            <div className="nav-tabs">
              <button
                className={`nav-tab ${activeTab === "tasks" ? "active" : ""}`}
                type="button"
                onClick={() => setActiveTab("tasks")}
              >
                <ClipboardList size={17} /> {copy.tasks}
              </button>
              <button
                className={`nav-tab ${activeTab === "stats" ? "active" : ""}`}
                type="button"
                onClick={() => setActiveTab("stats")}
              >
                <BarChart3 size={17} /> {copy.statistics}
                {!isAuthenticated && <span className="nav-lock"><ShieldCheck size={12} /></span>}
              </button>
            </div>
            <div className={`mode-pill ${guestMode ? "guest-pill" : ""}`}>
              <span className="mode-dot" />
              <span>{guestMode ? copy.guestMode : user?.username || copy.workspace}</span>
            </div>
          </nav>

          <main className="page-content">
            {activeTab === "tasks" ? (
              <>
                <section className="page-heading">
                  <div>
                    <div className="eyebrow"><Sparkles size={14} /> {copy.today}</div>
                    <h1>{copy.dashboardTitle}</h1>
                    <p>{copy.dashboardCopy}</p>
                  </div>
                  <div className="progress-summary">
                    <div className="progress-ring" style={{ "--progress": `${progressPercent}%` }}>
                      <div className="progress-ring-inner">
                        <strong>{progressPercent}%</strong>
                        <span>{copy.progress}</span>
                      </div>
                    </div>
                    <div className="progress-caption">
                      <strong>{completedCount} <span>/ {tasks.length}</span></strong>
                      <small>{copy.doneOf}</small>
                    </div>
                  </div>
                </section>

                {guestMode && (
                  <aside className="guest-notice">
                    <span className="notice-icon"><ShieldCheck size={17} /></span>
                    <div><strong>{copy.localNoticeTitle}</strong><p>{copy.localNotice}</p></div>
                    <span className="local-tag">{copy.guestStored}</span>
                  </aside>
                )}

                <section className="task-composer card">
                  <form onSubmit={addTask}>
                    <label className="sr-only" htmlFor="task-title">{copy.addPlaceholder}</label>
                    <div className="composer-title">
                      <span className="composer-plus"><Plus size={18} /></span>
                      <input
                        id="task-title"
                        value={newTitle}
                        onChange={(event) => setNewTitle(event.target.value)}
                        placeholder={copy.addPlaceholder}
                        maxLength={160}
                      />
                    </div>
                    <div className="composer-controls">
                      <div className="select-group">
                        <label className="sr-only" htmlFor="task-kind">{copy.habit}</label>
                        <select id="task-kind" value={newKind} onChange={(event) => setNewKind(event.target.value)}>
                          <option value="task">{copy.oneTime}</option>
                          <option value="habit">{copy.habit}</option>
                        </select>
                        <label className="sr-only" htmlFor="task-category">{copy.category}</label>
                        <select id="task-category" value={newCategory} onChange={(event) => setNewCategory(event.target.value)}>
                          {["personal", "work", "health", "learning"].map((category) => (
                            <option key={category} value={category}>{copy[category]}</option>
                          ))}
                        </select>
                        <label className="sr-only" htmlFor="task-priority">{copy.priority}</label>
                        <select id="task-priority" value={newPriority} onChange={(event) => setNewPriority(event.target.value)}>
                          {["low", "medium", "high"].map((priority) => (
                            <option key={priority} value={priority}>{copy[priority]}</option>
                          ))}
                        </select>
                      </div>
                      <button className="primary-button add-button" type="submit" disabled={saving}>
                        {saving ? <Loader2 className="spin" size={16} /> : <Plus size={16} />}
                        <span>{saving ? copy.adding : copy.addTask}</span>
                      </button>
                    </div>
                  </form>
                </section>

                <section className="list-section">
                  <div className="list-toolbar">
                    <div className="filter-tabs" role="group" aria-label={copy.tasks}>
                      {[
                        ["all", copy.all],
                        ["habits", copy.habits],
                        ["completed", copy.completed],
                      ].map(([value, label]) => (
                        <button
                          className={`filter-tab ${filter === value ? "selected" : ""}`}
                          type="button"
                          key={value}
                          onClick={() => setFilter(value)}
                        >
                          {label}
                          {value === "all" && <span className="filter-count">{tasks.length}</span>}
                        </button>
                      ))}
                    </div>
                    <span className="list-meta"><span className="live-dot" /> {copy.today}</span>
                  </div>

                  {error && <div className="inline-error" role="alert">{error}</div>}

                  {loading ? (
                    <div className="loading-state"><Loader2 className="spin" size={21} /> {copy.loading}</div>
                  ) : visibleTasks.length === 0 ? (
                    <div className="empty-state card">
                      <div className="empty-illustration"><Target size={23} /></div>
                      <h2>{tasks.length ? copy.emptyFilter : copy.emptyTitle}</h2>
                      <p>{tasks.length ? copy.emptyFilter : copy.emptyCopy}</p>
                    </div>
                  ) : (
                    <div className="task-list">
                      {visibleTasks.map((task) => (
                        <article className={`task-card card ${task.completed ? "is-complete" : ""}`} key={task.id}>
                          <button
                            className="complete-button"
                            type="button"
                            onClick={() => toggleTask(task)}
                            aria-label={task.completed ? copy.markUndone : copy.markDone}
                            title={task.completed ? copy.markUndone : copy.markDone}
                          >
                            {task.completed ? <CheckCircle2 size={21} /> : <Circle size={21} />}
                          </button>
                          <div className="task-main">
                            <h3>{task.title}</h3>
                            <div className="task-tags">
                              <span className={`kind-tag ${task.kind === "habit" ? "habit-tag" : ""}`}>
                                {task.kind === "habit" ? <Leaf size={12} /> : <ClipboardList size={12} />}
                                {task.kind === "habit" ? copy.habitLabel : copy.taskLabel}
                              </span>
                              <span className="category-tag">{copy[task.category] || task.category}</span>
                              <span className={`priority-tag priority-${task.priority || "medium"}`}>
                                <span /> {copy[task.priority] || copy.medium}
                              </span>
                            </div>
                          </div>
                          <button
                            className="delete-button"
                            type="button"
                            onClick={() => deleteTask(task)}
                            aria-label={`${copy.delete}: ${task.title}`}
                            title={copy.delete}
                          >
                            <Trash2 size={17} />
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            ) : guestMode ? (
              <section className="locked-panel card">
                <div className="locked-art">
                  <div className="locked-orbit orbit-one" />
                  <div className="locked-orbit orbit-two" />
                  <span><BarChart3 size={28} /></span>
                  <i className="orbit-dot dot-one" />
                  <i className="orbit-dot dot-two" />
                </div>
                <div className="eyebrow"><ShieldCheck size={14} /> {copy.statistics}</div>
                <h1>{copy.statsLockedTitle}</h1>
                <p>{copy.statsLockedCopy}</p>
                <button className="primary-button" type="button" onClick={openSignIn}>
                  {copy.signInToTrack} <ArrowRight size={17} />
                </button>
              </section>
            ) : (
              <StatsView stats={stats} error={error} copy={copy} language={language} />
            )}
          </main>
        </>
      ) : (
        <main className="auth-layout">
          <section className="auth-intro">
            <div className="eyebrow"><Sparkles size={14} /> {copy.workspace}</div>
            <h1>{authMode === "login" ? copy.welcomeBack : copy.createAccount}</h1>
            <p>{authMode === "login" ? copy.welcomeCopy : copy.createCopy}</p>
            <div className="auth-art" aria-hidden="true">
              <div className="art-sun" />
              <div className="art-hill hill-back" />
              <div className="art-hill hill-front" />
              <div className="art-path" />
              <div className="art-card">
                <span className="art-check"><Check size={15} /></span>
                <span className="art-lines"><i /><i /></span>
                <span className="art-spark"><Sparkles size={17} /></span>
              </div>
              <span className="art-leaf leaf-one"><Leaf size={21} /></span>
              <span className="art-leaf leaf-two"><Leaf size={16} /></span>
            </div>
            <div className="auth-value"><span><Check size={14} /></span><p>{copy.dashboardCopy}</p></div>
          </section>

          <section className="auth-card card">
            <div className="auth-card-heading">
              <span className="auth-card-icon">{authMode === "login" ? <Target size={21} /> : <Sparkles size={21} />}</span>
              <div>
                <h2>{authMode === "login" ? copy.signIn : copy.register}</h2>
                <p>{authMode === "login" ? copy.welcomeCopy : copy.createCopy}</p>
              </div>
            </div>
            <form className="auth-form" onSubmit={handleAuth}>
              <label htmlFor="username">{copy.username}</label>
              <input
                id="username"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder={language === "ru" ? "Ваш логин" : "Your username"}
                required
              />
              <div className="password-label">
                <label htmlFor="password">{copy.password}</label>
                <span>{copy.passwordHint}</span>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={authMode === "login" ? "current-password" : "new-password"}
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                required
              />
              {error && <div className="inline-error auth-error" role="alert">{error}</div>}
              <button className="primary-button auth-submit" type="submit" disabled={saving}>
                {saving ? <Loader2 className="spin" size={17} /> : null}
                {saving
                  ? authMode === "login" ? copy.signingIn : copy.creatingAccount
                  : authMode === "login" ? copy.signIn : copy.register}
                {!saving && <ArrowRight size={17} />}
              </button>
            </form>
            <div className="auth-switch">
              <span>{authMode === "login" ? copy.noAccount : copy.haveAccount}</span>
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === "login" ? "register" : "login");
                  setError("");
                }}
              >
                {authMode === "login" ? copy.switchRegister : copy.switchLogin}
              </button>
            </div>
            <div className="auth-divider"><span>{language === "ru" ? "или" : "or"}</span></div>
            <button className="guest-button" type="button" onClick={continueAsGuest}>
              <span className="guest-icon"><Leaf size={16} /></span>
              <span><strong>{copy.continueGuest}</strong><small>{copy.guestNote}</small></span>
              <ArrowRight size={16} />
            </button>
          </section>
        </main>
      )}

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} progress.</span>
        <span><span className="footer-dot" /> {copy.footer}</span>
      </footer>

      {notice && (
        <div className={`toast ${notice.type === "error" ? "toast-error" : ""}`} role="status">
          {notice.type === "error" ? <ShieldCheck size={17} /> : <CheckCircle2 size={17} />}
          {notice.text}
        </div>
      )}
    </div>
  );
}

function StatsView({ stats, error, copy, language }) {
  if (error) return <div className="inline-error stats-error" role="alert">{error}</div>;
  if (!stats) {
    return <div className="loading-state"><Loader2 className="spin" size={21} /> {copy.loading}</div>;
  }

  const taskTotal = stats.total_tasks || 0;
  const taskCompleted = stats.completed_tasks || 0;
  const completionRate = taskTotal ? Math.round((taskCompleted / taskTotal) * 100) : 0;
  const chartData = [
    { name: copy.chartCompleted, value: taskCompleted, color: "#719a79" },
    { name: copy.chartRemaining, value: Math.max(taskTotal - taskCompleted, 0), color: "#e9ede6" },
  ];
  const habitData = stats.habits || [];
  const numberFormat = new Intl.NumberFormat(language === "ru" ? "ru-RU" : "en-US");

  return (
    <>
      <section className="page-heading stats-heading">
        <div>
          <div className="eyebrow"><TrendingUp size={14} /> {copy.overview}</div>
          <h1>{copy.statistics}</h1>
          <p>{copy.overviewCopy}</p>
        </div>
        <div className="stats-date"><Flame size={16} /> {copy.habitStreaks}</div>
      </section>

      <section className="stat-cards">
        <article className="stat-card card">
          <span className="stat-icon green-icon"><CheckCircle2 size={18} /></span>
          <span className="stat-label">{copy.completedTasks}</span>
          <strong>{numberFormat.format(taskCompleted)}<small> / {numberFormat.format(taskTotal)}</small></strong>
          <span className="stat-footnote">{copy.totalTasks}</span>
        </article>
        <article className="stat-card card">
          <span className="stat-icon blue-icon"><Target size={18} /></span>
          <span className="stat-label">{copy.completionRate}</span>
          <strong>{completionRate}<small>%</small></strong>
          <div className="mini-progress"><span style={{ width: `${completionRate}%` }} /></div>
        </article>
        <article className="stat-card card">
          <span className="stat-icon amber-icon"><Flame size={18} /></span>
          <span className="stat-label">{copy.habits}</span>
          <strong>{numberFormat.format(habitData.length)}</strong>
          <span className="stat-footnote">{copy.habitUnit}</span>
        </article>
      </section>

      <section className="charts-grid">
        <article className="chart-card card">
          <div className="chart-heading">
            <div><h2>{copy.taskProgress}</h2><p>{copy.completedTasks}</p></div>
            <span className="chart-badge"><BarChart3 size={16} /></span>
          </div>
          {taskTotal === 0 ? (
            <div className="chart-empty"><Target size={22} /><span>{copy.noTasksForChart}</span></div>
          ) : (
            <div className="progress-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="91%" paddingAngle={3} stroke="none">
                    {chartData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(value) => numberFormat.format(value)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="chart-center"><strong>{completionRate}%</strong><span>{copy.progress}</span></div>
              <div className="chart-legend">
                {chartData.map((entry) => (
                  <span key={entry.name}><i style={{ background: entry.color }} />{entry.name}<strong>{numberFormat.format(entry.value)}</strong></span>
                ))}
              </div>
            </div>
          )}
        </article>

        <article className="chart-card card">
          <div className="chart-heading">
            <div><h2>{copy.streakChart}</h2><p>{copy.habitStreaks}</p></div>
            <span className="chart-badge streak-badge"><Flame size={16} /></span>
          </div>
          {habitData.length === 0 ? (
            <div className="chart-empty"><Leaf size={22} /><span>{copy.noHabitsForChart}</span></div>
          ) : (
            <div className="streak-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={habitData} layout="vertical" margin={{ top: 4, right: 18, bottom: 4, left: 8 }}>
                  <CartesianGrid strokeDasharray="3 5" horizontal={false} stroke="var(--line)" />
                  <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} />
                  <YAxis dataKey="title" type="category" width={96} axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} />
                  <Tooltip formatter={(value) => `${numberFormat.format(value)} ${copy.days}`} />
                  <Bar dataKey="streak" fill="#dc9b5a" radius={[0, 5, 5, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>
      </section>
      <p className="stats-footnote"><Flame size={14} /> {copy.streak} · {numberFormat.format(habitData.length)} {copy.habitUnit}</p>
    </>
  );
}

export default App;
