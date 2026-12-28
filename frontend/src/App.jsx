import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Clock3,
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  Flame,
  Bell,
  BellRing,
  History,
  Languages,
  Leaf,
  Loader2,
  LogOut,
  Moon,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Trash2,
  TrendingUp,
  X,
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
const PERIODS = ["today", "week", "month"];
const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7];
const REMINDERS_SENT_KEY = "progress_tracker_reminders_sent";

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
    habitLabel: "Habit",
    markDone: "Mark complete",
    markUndone: "Mark incomplete",
    delete: "Delete",
    emptyTitle: "A clear space to begin",
    emptyCopy: "Add a task or habit above. Your next small step is enough.",
    emptyFilter: "Nothing here just yet.",
    today: "Today",
    horizon: "Horizon",
    week: "Week",
    month: "Month",
    periodTodayTitle: "Make today count.",
    periodWeekTitle: "Make this week count.",
    periodMonthTitle: "Make this month count.",
    eachDay: "Every day",
    everyOtherDay: "Every other day",
    manual: "Choose days",
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    weekdaysLabel: "On",
    time: "Time",
    repeat: "Repeat",
    reminder: "Reminder",
    noReminder: "No reminder",
    noReminderShort: "Off",
    reminder5: "5 min before",
    reminder15: "15 min before",
    reminder20: "20 min before",
    reminder30: "30 min before",
    reminder60: "1 hour before",
    reminder120: "2 hours before",
    reminder240: "4 hours before",
    once: "One time",
    enableNotifications: "Enable notifications",
    notificationsEnabled: "Notifications enabled",
    notificationsDenied: "Notifications are blocked in browser settings.",
    notificationsUnavailable: "Browser notifications are not supported.",
    reminderDataError: "Could not read saved reminder history.",
    sessionExpired: "Your session expired. Please sign in again.",
    noTimeForReminder: "Set a time to enable reminders.",
    reminderPrefix: "Upcoming",
    reminderEventAt: "Today at",
    startsIn: "in",
    minutes: "min",
    markToday: "Mark today",
    close: "Close",
    dayCompleted: "Completed",
    dayMissed: "Missed",
    dayUpcoming: "Scheduled",
    dayToday: "Today",
    dayNotScheduled: "Not scheduled",
    notScheduledToday: "Not scheduled for today",
    miniDayScale: "Completion by day",
    periodProgress: "Period progress",
    completedDays: "days complete",
    completedToday: "completed today",
    plannedDays: "planned days",
    periodStreak: "day streak",
    chooseAtLeastOneDay: "Choose at least one day.",
    dateLabel: "Start date",
    editItem: "Edit item",
    edit: "Edit",
    save: "Save changes",
    cancel: "Cancel",
    timeFormatError: "Time must use HH:MM format.",
    reminderValueError: "Choose one of the available reminder times.",
    progress: "Progress",
    doneOf: "completed",
    overview: "Your overview",
    overviewCopy: "A snapshot of the work and habits you've been building.",
    completedTasks: "Completed tasks",
    allTimeCompleted: "Completed all time",
    allTimeHint: "task and habit completions",
    totalTasks: "Total tasks",
    completionRate: "Completion rate",
    taskCompletion: "Task completion",
    habitDays: "Habit days completed",
    scheduledOccurrences: "scheduled occurrences",
    bestStreak: "Best streak",
    statsPeriod: "Statistics period",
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
    taskUpdated: "Changes saved.",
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
    footer: "Steady progress.",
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
    habitLabel: "Привычка",
    markDone: "Отметить выполненной",
    markUndone: "Отметить невыполненной",
    delete: "Удалить",
    emptyTitle: "Здесь начинается ваш план",
    emptyCopy: "Добавьте задачу или привычку. Достаточно одного шага.",
    emptyFilter: "Пока здесь ничего нет.",
    today: "Сегодня",
    horizon: "Период",
    week: "Неделя",
    month: "Месяц",
    periodTodayTitle: "Пусть день будет продуктивным.",
    periodWeekTitle: "Пусть неделя будет продуктивной.",
    periodMonthTitle: "Пусть месяц будет продуктивным.",
    eachDay: "Каждый день",
    everyOtherDay: "Через день",
    manual: "Выбрать дни",
    weekdays: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
    weekdaysLabel: "Дни",
    time: "Время",
    repeat: "Повтор",
    reminder: "Напоминание",
    noReminder: "Без напоминания",
    noReminderShort: "Выкл.",
    reminder5: "За 5 мин",
    reminder15: "За 15 мин",
    reminder20: "За 20 мин",
    reminder30: "За 30 мин",
    reminder60: "За 1 час",
    reminder120: "За 2 часа",
    reminder240: "За 4 часа",
    once: "Один раз",
    enableNotifications: "Включить уведомления",
    notificationsEnabled: "Уведомления включены",
    notificationsDenied: "Уведомления заблокированы в настройках браузера.",
    notificationsUnavailable: "Браузер не поддерживает уведомления.",
    reminderDataError: "Не удалось прочитать историю напоминаний.",
    sessionExpired: "Сессия истекла. Войдите в аккаунт снова.",
    noTimeForReminder: "Укажите время, чтобы включить напоминания.",
    reminderPrefix: "Скоро",
    reminderEventAt: "Сегодня в",
    startsIn: "через",
    minutes: "мин",
    markToday: "Отметить сегодня",
    close: "Закрыть",
    dayCompleted: "Выполнено",
    dayMissed: "Пропущено",
    dayUpcoming: "По плану",
    dayToday: "Сегодня",
    dayNotScheduled: "Не запланировано",
    notScheduledToday: "Сегодня не по расписанию",
    miniDayScale: "Выполнение по дням",
    periodProgress: "Прогресс за период",
    completedDays: "дней выполнено",
    completedToday: "выполнено сегодня",
    plannedDays: "дней по плану",
    periodStreak: "дн. подряд",
    chooseAtLeastOneDay: "Выберите хотя бы один день.",
    dateLabel: "Дата начала",
    editItem: "Редактирование",
    edit: "Изменить",
    save: "Сохранить",
    cancel: "Отмена",
    timeFormatError: "Укажите время в формате ЧЧ:ММ.",
    reminderValueError: "Выберите доступное время напоминания.",
    progress: "Прогресс",
    doneOf: "выполнено",
    overview: "Ваши результаты",
    overviewCopy: "Краткий обзор задач и привычек, над которыми вы работаете.",
    completedTasks: "Выполнено задач",
    allTimeCompleted: "Всего выполнено",
    allTimeHint: "отметок задач и привычек",
    totalTasks: "Всего задач",
    completionRate: "Общий прогресс",
    taskCompletion: "Выполнение задач",
    habitDays: "Выполнено дней привычек",
    scheduledOccurrences: "запланированных отметок",
    bestStreak: "Лучшая серия",
    statsPeriod: "Период статистики",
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
    taskUpdated: "Изменения сохранены.",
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
    footer: "Шаг за шагом.",
  },
};

function readSavedUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
}

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateFromLocalString(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function reminderShortLabel(minutes, copy) {
  if (!minutes) return copy.noReminderShort;
  if (minutes % 60 === 0) return `${minutes / 60}h`;
  return `${minutes}m`;
}

function taskPeriodSummary(task, period, today = new Date()) {
  const todayKey = localDateString(today);
  const dates = getPeriodDates(period, today).filter(
    (day) => localDateString(day) <= todayKey && isTaskScheduledOn(task, day),
  );
  const completedDays = dates.filter((day) =>
    task.completedDates?.includes(localDateString(day)),
  ).length;
  const anchor = task.schedule_anchor || task.created_at?.slice(0, 10) || todayKey;
  let startDate = dateFromLocalString(todayKey);
  if (
    isTaskScheduledOn(task, startDate) &&
    !task.completedDates?.includes(todayKey)
  ) {
    startDate.setDate(startDate.getDate() - 1);
  }

  let streak = 0;
  for (
    let offset = 0;
    offset <= Math.max(0, dayOrdinal(localDateString(startDate)) - dayOrdinal(anchor));
    offset += 1
  ) {
    const day = new Date(startDate);
    day.setDate(startDate.getDate() - offset);
    if (!isTaskScheduledOn(task, day)) continue;
    if (!task.completedDates?.includes(localDateString(day))) break;
    streak += 1;
  }
  return { completedDays, plannedDays: dates.length, streak };
}

function sortTasks(tasks) {
  const priority = { high: 0, medium: 1, low: 2 };
  return [...tasks].sort((left, right) => {
    const byPriority = (priority[left.priority] ?? 1) - (priority[right.priority] ?? 1);
    if (byPriority) return byPriority;
    const leftTime = left.time || "99:99";
    const rightTime = right.time || "99:99";
    if (leftTime !== rightTime) return leftTime.localeCompare(rightTime);
    return (right.created_at || "").localeCompare(left.created_at || "");
  });
}

function ReminderPicker({ value, onChange, copy }) {
  const [open, setOpen] = useState(false);
  const pickerRef = useRef(null);
  const options = [0, 5, 15, 30, 60, 120, 240];

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!pickerRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div className="reminder-picker-wrap" ref={pickerRef}>
      <button
        className={`reminder-trigger ${value ? "has-reminder" : ""}`}
        type="button"
        aria-label={`${copy.reminder}: ${value ? copy[`reminder${value}`] : copy.noReminder}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <Bell size={14} />
        <span>{reminderShortLabel(value, copy)}</span>
      </button>
      {open && (
        <div className="reminder-popover" role="dialog" aria-label={copy.reminder}>
          <strong>{copy.reminder}</strong>
          <div className="reminder-options">
            {options.map((minutes) => (
              <button
                className={`reminder-option ${value === minutes ? "selected" : ""}`}
                type="button"
                key={minutes}
                aria-pressed={value === minutes}
                onClick={() => {
                  onChange(minutes);
                  setOpen(false);
                }}
              >
                <span>{minutes === 0 ? copy.noReminder : copy[`reminder${minutes}`]}</span>
                {value === minutes && <Check size={14} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function dayOrdinal(value) {
  const [year, month, day] = value.split("-").map(Number);
  return Date.UTC(year, month - 1, day) / 86400000;
}

function getPeriodDates(period, today = new Date()) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  if (period === "today") return [start];
  if (period === "week") {
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      return day;
    });
  }
  const daysInMonth = new Date(
    start.getFullYear(),
    start.getMonth() + 1,
    0,
  ).getDate();
  return Array.from({ length: daysInMonth }, (_, index) =>
    new Date(start.getFullYear(), start.getMonth(), index + 1, 12),
  );
}

function taskWeekdays(task) {
  let weekdays = [];
  if (Array.isArray(task.weekdays)) {
    weekdays = task.weekdays;
  }
  if (typeof task.weekdays === "string") {
    try {
      const parsed = JSON.parse(task.weekdays);
      weekdays = Array.isArray(parsed) ? parsed : [];
    } catch {
      weekdays = [];
    }
  }
  return [...new Set(weekdays.filter(
    (day) => Number.isInteger(day) && day >= 1 && day <= 7,
  ))];
}

function normalizeTask(task) {
  const today = localDateString();
  const hasCompletionHistory =
    Array.isArray(task.completedDates) ||
    Array.isArray(task.completionDates) ||
    Array.isArray(task.completion_dates);
  const storedDates = Array.isArray(task.completedDates)
    ? task.completedDates
    : Array.isArray(task.completionDates)
      ? task.completionDates
      : Array.isArray(task.completion_dates)
        ? task.completion_dates
        : [];
  const completionDates = [...new Set(
    storedDates.filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)),
  )];
  const legacyCompletionDate = task.completed_date || task.completedDate || today;
  if (
    task.completed &&
    /^\d{4}-\d{2}-\d{2}$/.test(legacyCompletionDate) &&
    !completionDates.includes(legacyCompletionDate)
  ) {
    completionDates.push(legacyCompletionDate);
  }
  const recurrence =
    task.recurrence || (task.kind === "habit" ? "daily" : "once");
  const completed = recurrence === "once"
    ? Boolean(task.completed || completionDates.length)
    : hasCompletionHistory
      ? completionDates.includes(today)
      : Boolean(task.completed);
  return {
    ...task,
    horizon: PERIODS.includes(task.horizon) ? task.horizon : "today",
    recurrence,
    weekdays: taskWeekdays(task),
    time: task.time || "",
    reminder_minutes: Number(task.reminder_minutes) || 0,
    schedule_anchor: task.schedule_anchor || task.created_at?.slice(0, 10) || today,
    completedDates: completionDates,
    completed,
  };
}

function isTaskScheduledOn(task, scheduledDate) {
  const dayKey = localDateString(scheduledDate);
  const anchorKey = task.schedule_anchor || task.created_at?.slice(0, 10) || dayKey;
  if (dayOrdinal(dayKey) < dayOrdinal(anchorKey)) return false;
  if (task.recurrence === "once") {
    return dayKey === anchorKey;
  }
  if (task.recurrence === "daily") return true;
  if (task.recurrence === "every_other") {
    const daysSinceAnchor = dayOrdinal(dayKey) - dayOrdinal(anchorKey);
    return daysSinceAnchor >= 0 && daysSinceAnchor % 2 === 0;
  }
  return task.weekdays.includes(
    scheduledDate.getDay() === 0 ? 7 : scheduledDate.getDay(),
  );
}

function miniDayStatus(task, day, todayKey) {
  const key = localDateString(day);
  if (!isTaskScheduledOn(task, day)) return "off";
  if (task.completedDates?.includes(key)) return "completed";
  if (key < todayKey) return "missed";
  return key === todayKey ? "today" : "upcoming";
}

function calculatePeriodProgress(tasks, period, today = new Date()) {
  const periodTasks = tasks.filter(
    (task) => (task.horizon || "today") === period,
  );
  const todayKey = localDateString(today);
  const plannedDays = getPeriodDates(period, today).filter(
    (day) => localDateString(day) <= todayKey,
  );
  const dueByDate = new Map();
  for (const day of plannedDays) {
    const key = localDateString(day);
    const dueTasks = periodTasks.filter((task) => isTaskScheduledOn(task, day));
    if (dueTasks.length) dueByDate.set(key, dueTasks);
  }

  const completedDays = [...dueByDate].filter(([day, dueTasks]) =>
    dueTasks.every((task) => task.completedDates?.includes(day)),
  ).length;
  const streakTasks = periodTasks.filter((task) => task.recurrence !== "once");
  let currentDay = dateFromLocalString(todayKey);
  const dueToday = streakTasks.filter((task) => isTaskScheduledOn(task, currentDay));
  if (dueToday.length && !dueToday.every((task) => task.completedDates?.includes(todayKey))) {
    currentDay.setDate(currentDay.getDate() - 1);
  }
  const firstAnchor = streakTasks.reduce((earliest, task) => {
    const anchor = task.schedule_anchor || task.created_at?.slice(0, 10) || todayKey;
    return dayOrdinal(anchor) < dayOrdinal(earliest) ? anchor : earliest;
  }, todayKey);
  const streakDays = Math.max(0, dayOrdinal(todayKey) - dayOrdinal(firstAnchor)) + 1;
  let streak = 0;
  for (let offset = 0; offset < streakDays; offset += 1) {
    const day = new Date(currentDay);
    day.setDate(currentDay.getDate() - offset);
    const key = localDateString(day);
    const dueTasks = streakTasks.filter((task) => isTaskScheduledOn(task, day));
    if (dueTasks.length && !dueTasks.every((task) => task.completedDates?.includes(key))) {
      break;
    }
    if (dueTasks.length) streak += 1;
  }

  const scheduledDayCount = dueByDate.size;
  return {
    period,
    completed_days: completedDays,
    planned_days: scheduledDayCount,
    percent: scheduledDayCount
      ? Math.round((completedDays / scheduledDayCount) * 100)
      : 0,
    streak,
  };
}

function calculateTodayProgress(tasks, period, today = new Date()) {
  const todayKey = localDateString(today);
  const scheduledTasks = tasks.filter(
    (task) =>
      (task.horizon || "today") === period &&
      isTaskScheduledOn(task, today),
  );
  const completedTasks = scheduledTasks.filter((task) =>
    task.completedDates?.includes(todayKey),
  ).length;
  return {
    completed_tasks: completedTasks,
    planned_tasks: scheduledTasks.length,
    percent: scheduledTasks.length
      ? Math.round((completedTasks / scheduledTasks.length) * 100)
      : 0,
  };
}

function readGuestTasks() {
  const stored = localStorage.getItem(GUEST_TASKS_KEY);
  if (!stored) return [];
  const tasks = JSON.parse(stored);
  if (!Array.isArray(tasks)) throw new Error("Invalid guest task data");
  return tasks.map(normalizeTask);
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
    const error = new Error(payload.error || `request-${response.status}`);
    error.status = response.status;
    throw error;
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
    case "Select at least one weekday for manual recurrence":
      return copy.chooseAtLeastOneDay;
    case "Time must use HH:MM format":
      return copy.timeFormatError;
    case "Schedule anchor must use YYYY-MM-DD format":
      return copy.requestFailed;
    case "Reminder must be one of 0, 5, 15, 20, 30, 60, 120 or 240 minutes":
      return copy.reminderValueError;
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
  const [selectedHorizon, setSelectedHorizon] = useState("today");
  const [newTitle, setNewTitle] = useState("");
  const [newKind, setNewKind] = useState("task");
  const [newCategory, setNewCategory] = useState("personal");
  const [newPriority, setNewPriority] = useState("medium");
  const [newRecurrence, setNewRecurrence] = useState("once");
  const [newWeekdays, setNewWeekdays] = useState([new Date().getDay() || 7]);
  const [newTime, setNewTime] = useState("");
  const [newReminder, setNewReminder] = useState(0);
  const [editingTask, setEditingTask] = useState(null);
  const [editDraft, setEditDraft] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [reminderNotice, setReminderNotice] = useState(null);
  const [error, setError] = useState("");
  const [statsVersion, setStatsVersion] = useState(0);
  const [clockNow, setClockNow] = useState(() => new Date());
  const [notificationPermission, setNotificationPermission] = useState(
    () => (typeof Notification === "undefined" ? "unsupported" : Notification.permission),
  );
  const copy = messages[language] || messages.en;
  const todayKey = localDateString(clockNow);
  const reminderDueAt = reminderNotice
    ? new Date(`${todayKey}T${reminderNotice.time}:00`)
    : null;
  const reminderMinutesLeft = reminderDueAt
    ? Math.max(0, Math.ceil((reminderDueAt.getTime() - clockNow.getTime()) / 60_000))
    : 0;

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
    if (!reminderNotice) return undefined;
    const timer = window.setTimeout(() => setReminderNotice(null), 30_000);
    return () => window.clearTimeout(timer);
  }, [reminderNotice]);

  useEffect(() => {
    if (!editingTask) return undefined;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setEditingTask(null);
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [editingTask]);

  useEffect(() => {
    const timer = window.setInterval(() => setClockNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setNewRecurrence(newKind === "habit" ? "daily" : "once");
    setNewWeekdays(
      newKind === "habit" ? WEEKDAYS : [new Date().getDay() || 7],
    );
  }, [newKind]);

  useEffect(() => {
    let cancelled = false;
    if (guestMode) {
      try {
        const guestTasks = readGuestTasks();
        localStorage.setItem(GUEST_TASKS_KEY, JSON.stringify(guestTasks));
        setTasks(guestTasks);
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
    apiRequest(`/tasks?date=${todayKey}`, { token })
      .then((items) => {
        if (!cancelled) {
          setTasks(items.map(normalizeTask));
          setError("");
        }
      })
      .catch((loadError) => {
        if (!cancelled && !handleUnauthorized(loadError)) {
          setError(copy.loadingTasksFailed);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, guestMode, copy.loadingTasksFailed, todayKey]);

  useEffect(() => {
    if (activeTab !== "stats" || !token) return undefined;
    let cancelled = false;
    setStats(null);
    setError("");
    apiRequest(`/stats?period=${selectedHorizon}&date=${todayKey}`, { token })
      .then((result) => {
        if (!cancelled) setStats(result);
      })
      .catch((statsError) => {
        if (!cancelled && !handleUnauthorized(statsError)) {
          setError(copy.loadingStatsFailed);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, token, statsVersion, selectedHorizon, copy.loadingStatsFailed, todayKey]);

  useEffect(() => {
    if (!guestMode && !token) return undefined;
    const checkReminders = () => {
      const now = new Date();
      const today = localDateString(now);
      const reminderStorageKey = `${REMINDERS_SENT_KEY}:${
        guestMode ? "guest" : `user:${user?.id || "account"}`
      }`;
      let sent;
      try {
        const saved = JSON.parse(
          localStorage.getItem(reminderStorageKey) || "null",
        );
        sent = new Set(saved?.date === today && Array.isArray(saved.taskIds)
          ? saved.taskIds
          : []);
      } catch {
        setNotice({ text: copy.reminderDataError, type: "error" });
        return;
      }

      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      for (const task of tasks) {
        const lead = Number(task.reminder_minutes) || 0;
        if (
          !lead ||
          !task.time ||
          task.completed ||
          !isTaskScheduledOn(task, now)
        ) {
          continue;
        }
        const [hours, minutes] = task.time.split(":").map(Number);
        const dueMinutes = hours * 60 + minutes;
        const reminderAt = dueMinutes - lead;
        const reminderKey = String(task.id);
        if (
          currentMinutes < reminderAt ||
          currentMinutes >= dueMinutes ||
          sent.has(reminderKey)
        ) {
          continue;
        }

        const title = `${copy.reminderPrefix}: ${task.title}`;
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          try {
            new Notification(title, { body: task.time });
          } catch (notificationError) {
            if (!(notificationError instanceof DOMException)) throw notificationError;
            setNotificationPermission("denied");
          }
        }
        sent.add(reminderKey);
        localStorage.setItem(
          reminderStorageKey,
          JSON.stringify({ date: today, taskIds: [...sent] }),
        );
        setReminderNotice({ taskId: task.id, title: task.title, time: task.time });
      }
    };

    checkReminders();
    const timer = window.setInterval(checkReminders, 30_000);
    return () => window.clearInterval(timer);
  }, [tasks, guestMode, token, user?.id, notificationPermission, copy.reminderPrefix, copy.reminderDataError]);

  const visibleTasks = useMemo(
    () =>
      sortTasks(tasks)
        .filter((task) => (task.horizon || "today") === selectedHorizon)
        .filter((task) => {
        if (filter === "habits") return task.kind === "habit";
        if (filter === "completed") return task.completed;
        return !(task.recurrence === "once" && task.completed);
        }),
    [tasks, filter, selectedHorizon],
  );
  const periodTasks = useMemo(
    () => tasks.filter((task) => (task.horizon || "today") === selectedHorizon),
    [tasks, selectedHorizon],
  );
  const localPeriodSummary = useMemo(
    () => calculatePeriodProgress(periodTasks, selectedHorizon, dateFromLocalString(todayKey)),
    [periodTasks, selectedHorizon, todayKey],
  );
  const visiblePeriodSummary = localPeriodSummary;
  const todayProgress = useMemo(
    () => calculateTodayProgress(tasks, selectedHorizon, dateFromLocalString(todayKey)),
    [tasks, selectedHorizon, todayKey],
  );
  const progressPercent = todayProgress.percent;

  function showNotice(text, type = "success") {
    setNotice({ text, type });
  }

  function handleUnauthorized(apiError) {
    if (apiError.status !== 401) return false;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem("progress_tracker_guest");
    setToken(null);
    setUser(null);
    setGuestMode(false);
    setTasks([]);
    setStats(null);
    setEditingTask(null);
    setEditDraft(null);
    setLoading(false);
    setSaving(false);
    setActiveTab("tasks");
    setAuthMode("login");
    setError("");
    setNotice({ text: copy.sessionExpired, type: "error" });
    return true;
  }

  function beginEditing(task) {
    const normalized = normalizeTask(task);
    setEditingTask(normalized);
    setEditDraft({
      title: normalized.title || "",
      kind: normalized.kind || "task",
      horizon: normalized.horizon,
      priority: normalized.priority || "medium",
      category: normalized.category || "personal",
      recurrence: normalized.recurrence,
      weekdays: normalized.weekdays,
      schedule_anchor: normalized.schedule_anchor,
      time: normalized.time,
      reminder_minutes: normalized.reminder_minutes,
    });
  }

  async function saveTaskEdits(event) {
    event.preventDefault();
    if (!editingTask || !editDraft) return;
    if (!editDraft.title.trim()) {
      showNotice(copy.titleRequired, "error");
      return;
    }
    if (editDraft.recurrence === "manual" && editDraft.weekdays.length === 0) {
      showNotice(copy.chooseAtLeastOneDay, "error");
      return;
    }
    if (editDraft.reminder_minutes > 0 && !editDraft.time) {
      showNotice(copy.noTimeForReminder, "error");
      return;
    }

    setSaving(true);
    const update = {
      ...editDraft,
      title: editDraft.title.trim(),
      time: editDraft.time || null,
      weekdays: editDraft.weekdays,
    };
    try {
      let nextTasks;
      if (guestMode) {
        nextTasks = tasks.map((task) =>
          task.id === editingTask.id
            ? normalizeTask({ ...task, ...update })
            : task,
        );
        localStorage.setItem(GUEST_TASKS_KEY, JSON.stringify(nextTasks));
      } else {
        const result = await apiRequest(`/tasks/${editingTask.id}`, {
          token,
          method: "PUT",
          body: JSON.stringify(update),
        });
        nextTasks = tasks.map((task) =>
          task.id === editingTask.id
            ? normalizeTask({
                ...task,
                ...result,
                completedDates: result.completedDates ?? task.completedDates,
              })
            : task,
        );
      }
      setTasks(nextTasks);
      setEditingTask(null);
      setEditDraft(null);
      setStatsVersion((version) => version + 1);
      showNotice(copy.taskUpdated);
    } catch (editError) {
      if (!handleUnauthorized(editError)) {
        showNotice(getUserError(editError, copy), "error");
      }
    } finally {
      setSaving(false);
    }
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
    if (newRecurrence === "manual" && newWeekdays.length === 0) {
      showNotice(copy.chooseAtLeastOneDay, "error");
      return;
    }
    if (newReminder > 0 && !newTime) {
      showNotice(copy.noTimeForReminder, "error");
      return;
    }
    setSaving(true);
    const today = localDateString();
    const taskData = {
      title: newTitle.trim(),
      kind: newKind,
      category: newCategory,
      priority: newPriority,
      description: "",
      horizon: selectedHorizon,
      recurrence: newRecurrence,
      weekdays: newWeekdays,
      time: newTime || null,
      reminder_minutes: newReminder,
      schedule_anchor: today,
    };
    try {
      if (guestMode) {
        const nextTasks = [
          {
            ...taskData,
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
            completed: false,
            completedDates: [],
            schedule_anchor: today,
          },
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
        setTasks((current) => [normalizeTask(created), ...current]);
      }
      setNewTitle("");
      setNewTime("");
      setNewReminder(0);
      setStatsVersion((version) => version + 1);
      showNotice(copy.taskAdded);
    } catch (taskError) {
      if (!handleUnauthorized(taskError)) {
        showNotice(getUserError(taskError, copy), "error");
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task) {
    try {
      let nextTasks;
      const today = localDateString();
      if (guestMode) {
        nextTasks = tasks.map((item) => {
          if (item.id !== task.id) return item;
          if (item.recurrence === "once") {
            const completed = !item.completed;
            return {
              ...item,
              completed,
              completedDates: completed
                ? [...new Set([...item.completedDates, today])]
                : [],
            };
          }
          const completedDates = item.completedDates.includes(today)
            ? item.completedDates.filter((day) => day !== today)
            : [...item.completedDates, today];
          return {
            ...item,
            completedDates,
            completed: completedDates.includes(today),
          };
        });
        localStorage.setItem(GUEST_TASKS_KEY, JSON.stringify(nextTasks));
      } else {
        const result = await apiRequest(`/tasks/${task.id}/toggle`, {
          token,
          method: "POST",
          body: JSON.stringify({ date: today }),
        });
        nextTasks = tasks.map((item) =>
          item.id === task.id
            ? normalizeTask({ ...item, ...result })
            : item,
        );
      }
      setTasks(nextTasks);
      setStatsVersion((version) => version + 1);
      showNotice(task.completed ? copy.taskReopened : copy.taskCompleted);
    } catch (taskError) {
      if (!handleUnauthorized(taskError)) {
        showNotice(getUserError(taskError, copy), "error");
      }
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
      if (!handleUnauthorized(taskError)) {
        showNotice(getUserError(taskError, copy), "error");
      }
    }
  }

  function openSignIn() {
    setGuestMode(false);
    localStorage.removeItem("progress_tracker_guest");
    setActiveTab("tasks");
    setAuthMode("login");
  }

  async function enableNotifications() {
    if (typeof Notification === "undefined") {
      setNotificationPermission("unsupported");
      showNotice(copy.notificationsUnavailable, "error");
      return;
    }
    let permission;
    try {
      permission = await Notification.requestPermission();
    } catch {
      setNotificationPermission("denied");
      showNotice(copy.notificationsDenied, "error");
      return;
    }
    setNotificationPermission(permission);
    showNotice(
      permission === "granted"
        ? copy.notificationsEnabled
        : copy.notificationsDenied,
      permission === "granted" ? "success" : "error",
    );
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
                    <div className="eyebrow"><Sparkles size={14} /> {copy[selectedHorizon]}</div>
                    <h1>{copy[`period${selectedHorizon[0].toUpperCase()}${selectedHorizon.slice(1)}Title`]}</h1>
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
                      <strong>
                        {todayProgress.completed_tasks}
                        <span>/{todayProgress.planned_tasks}</span>
                      </strong>
                      <small>{copy.completedToday}</small>
                    </div>
                  </div>
                </section>

                <section className="period-strip card" aria-label={copy.periodProgress}>
                  <div className="period-picker" role="group" aria-label={copy.periodProgress}>
                    {PERIODS.map((period) => (
                      <button
                        className={`period-option ${selectedHorizon === period ? "selected" : ""}`}
                        type="button"
                        key={period}
                        aria-pressed={selectedHorizon === period}
                        onClick={() => setSelectedHorizon(period)}
                      >
                        {copy[period]}
                      </button>
                    ))}
                  </div>
                  <div className="period-streak">
                    <Flame size={15} />
                    <strong>{visiblePeriodSummary.streak}</strong>
                    <span>{copy.periodStreak}</span>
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
                        <label className="sr-only" htmlFor="task-horizon">{copy.horizon}</label>
                        <select
                          id="task-horizon"
                          value={selectedHorizon}
                          onChange={(event) => setSelectedHorizon(event.target.value)}
                        >
                          {PERIODS.map((period) => (
                            <option key={period} value={period}>{copy[period]}</option>
                          ))}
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
                    <div className="schedule-options">
                      <div className="repeat-row">
                        <span className="option-label">{copy.repeat}</span>
                        <div className="repeat-options" role="group" aria-label={copy.repeat}>
                          {[
                            ...(newKind === "task" ? [["once", copy.once]] : []),
                            ["daily", copy.eachDay],
                            ["every_other", copy.everyOtherDay],
                            ["manual", copy.manual],
                          ].map(([value, label]) => (
                            <button
                              className={`repeat-option ${newRecurrence === value ? "selected" : ""}`}
                              type="button"
                              key={value}
                              aria-pressed={newRecurrence === value}
                              onClick={() => setNewRecurrence(value)}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                      {newRecurrence === "manual" && (
                        <div className="weekday-row">
                          <span className="option-label">{copy.weekdaysLabel}</span>
                          <div className="weekday-options" role="group" aria-label={copy.weekdaysLabel}>
                            {WEEKDAYS.map((weekday, index) => (
                              <button
                                className={`weekday-option ${newWeekdays.includes(weekday) ? "selected" : ""}`}
                                type="button"
                                key={weekday}
                                aria-pressed={newWeekdays.includes(weekday)}
                                onClick={() => {
                                  setNewWeekdays((current) =>
                                    current.includes(weekday)
                                      ? current.filter((day) => day !== weekday)
                                      : [...current, weekday].sort((a, b) => a - b),
                                  );
                                }}
                              >
                                {copy.weekdays[index]}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="time-row">
                        <label className="time-control" htmlFor="task-time">
                          <Clock3 size={14} />
                          <span>{copy.time}</span>
                          <input
                            id="task-time"
                            type="time"
                            value={newTime}
                            onChange={(event) => setNewTime(event.target.value)}
                          />
                        </label>
                        <ReminderPicker value={newReminder} onChange={setNewReminder} copy={copy} />
                        {newReminder > 0 && notificationPermission === "default" && (
                          <button
                            className="notification-toggle"
                            type="button"
                            onClick={enableNotifications}
                          >
                            <BellRing size={13} /> {copy.enableNotifications}
                          </button>
                        )}
                        {newReminder > 0 && notificationPermission === "granted" && (
                          <span className="notification-status">
                            <BellRing size={13} /> {copy.notificationsEnabled}
                          </span>
                        )}
                        {newReminder > 0 && notificationPermission === "denied" && (
                          <span className="notification-status denied">
                            {copy.notificationsDenied}
                          </span>
                        )}
                        {newReminder > 0 && notificationPermission === "unsupported" && (
                          <span className="notification-status denied">
                            {copy.notificationsUnavailable}
                          </span>
                        )}
                      </div>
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
                          {value === "all" && (
                            <span className="filter-count">
                              {tasks.filter(
                                (task) =>
                                  (task.horizon || "today") === selectedHorizon &&
                                  !(task.recurrence === "once" && task.completed),
                              ).length}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    <span className="list-meta"><span className="live-dot" /> {copy[selectedHorizon]}</span>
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
                      {visibleTasks.map((task) => {
                        const scheduledToday =
                          task.recurrence === "once" || isTaskScheduledOn(task, clockNow);
                        return (
                        <article className={`task-card card ${task.completed ? "is-complete" : ""}`} key={task.id}>
                          <button
                            className="complete-button"
                            type="button"
                            onClick={() => toggleTask(task)}
                            disabled={!scheduledToday}
                            aria-label={!scheduledToday
                              ? copy.notScheduledToday
                              : task.completed ? copy.markUndone : copy.markDone}
                            title={!scheduledToday
                              ? copy.notScheduledToday
                              : task.completed ? copy.markUndone : copy.markDone}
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
                              <span className="schedule-tag">
                                {task.recurrence === "daily"
                                  ? copy.eachDay
                                  : task.recurrence === "every_other"
                                    ? copy.everyOtherDay
                                    : task.recurrence === "manual"
                                      ? `${copy.manual} · ${task.weekdays.map((day) => copy.weekdays[day - 1]).join(", ")}`
                                      : copy.once}
                              </span>
                              {task.time && (
                                <span className="time-tag"><Clock3 size={11} /> {task.time}</span>
                              )}
                              {task.reminder_minutes > 0 && (
                                <span className="reminder-tag">
                                  <Bell size={11} /> {copy[`reminder${task.reminder_minutes}`]}
                                </span>
                              )}
                            </div>
                            {task.recurrence !== "once" && (
                              <div className={`mini-days mini-days-${selectedHorizon}`} aria-label={copy.miniDayScale}>
                                {selectedHorizon === "month" && (() => {
                                  const summary = taskPeriodSummary(task, selectedHorizon, clockNow);
                                  return (
                                    <span className="mini-days-summary" aria-label={`${copy.periodProgress}: ${summary.completedDays}/${summary.plannedDays}; ${copy.streak}: ${summary.streak}`}>
                                      <strong>{summary.completedDays}/{summary.plannedDays}</strong>
                                      <Flame size={12} />
                                      <span>{summary.streak}</span>
                                    </span>
                                  );
                                })()}
                                {getPeriodDates(selectedHorizon, clockNow).map((day) => {
                                  const status = miniDayStatus(task, day, todayKey);
                                  const dayLabel = selectedHorizon === "week"
                                    ? copy.weekdays[(day.getDay() + 6) % 7]
                                    : day.getDate();
                                  const statusLabel = {
                                    completed: copy.dayCompleted,
                                    missed: copy.dayMissed,
                                    upcoming: copy.dayUpcoming,
                                    today: copy.dayToday,
                                    off: copy.dayNotScheduled,
                                  }[status];
                                  return (
                                    <span
                                      className={`mini-day mini-day-${status} ${localDateString(day) === todayKey ? "mini-day-current" : ""}`}
                                      key={localDateString(day)}
                                      title={`${localDateString(day)} · ${statusLabel}`}
                                      aria-label={`${localDateString(day)}: ${statusLabel}`}
                                    >
                                      <i />
                                      <small>{dayLabel}</small>
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                          <div className="task-actions">
                            <button
                              className="edit-button"
                              type="button"
                              onClick={() => beginEditing(task)}
                              aria-label={`${copy.edit}: ${task.title}`}
                              title={copy.edit}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              className="delete-button"
                              type="button"
                              onClick={() => deleteTask(task)}
                              aria-label={`${copy.delete}: ${task.title}`}
                              title={copy.delete}
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </article>
                        );
                      })}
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
              <StatsView
                stats={stats}
                error={error}
                copy={copy}
                language={language}
                period={selectedHorizon}
                periodProgress={visiblePeriodSummary}
                allTimeCompletions={tasks.reduce(
                  (total, task) => total + (task.completedDates?.length || 0),
                  0,
                )}
                onPeriodChange={setSelectedHorizon}
              />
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

      {editingTask && editDraft && (
        <div
          className="edit-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditingTask(null);
              setEditDraft(null);
            }
          }}
        >
          <section className="edit-modal card" role="dialog" aria-modal="true" aria-labelledby="edit-modal-title">
            <div className="edit-modal-heading">
              <div>
                <span className="eyebrow"><Pencil size={13} /> {copy.editItem}</span>
                <h2 id="edit-modal-title">{copy.editItem}</h2>
              </div>
              <button
                className="edit-modal-close"
                type="button"
                aria-label={copy.close}
                onClick={() => {
                  setEditingTask(null);
                  setEditDraft(null);
                }}
              >
                <X size={18} />
              </button>
            </div>
            <form className="edit-form" onSubmit={saveTaskEdits}>
              <label className="edit-title-field">
                <span>{copy.addPlaceholder}</span>
                <input
                  autoFocus
                  value={editDraft.title}
                  maxLength={160}
                  onChange={(event) => setEditDraft({ ...editDraft, title: event.target.value })}
                  required
                />
              </label>
              <div className="edit-field-grid">
                <label>
                  <span>{copy.habit}</span>
                  <select
                    value={editDraft.kind}
                    onChange={(event) => {
                      const kind = event.target.value;
                      setEditDraft((current) => ({
                        ...current,
                        kind,
                        recurrence: kind === "habit" && current.recurrence === "once"
                          ? "daily"
                          : current.recurrence,
                        weekdays: current.weekdays.length ? current.weekdays : WEEKDAYS,
                      }));
                    }}
                  >
                    <option value="task">{copy.oneTime}</option>
                    <option value="habit">{copy.habit}</option>
                  </select>
                </label>
                <label>
                  <span>{copy.horizon}</span>
                  <select
                    value={editDraft.horizon}
                    onChange={(event) => setEditDraft({ ...editDraft, horizon: event.target.value })}
                  >
                    {PERIODS.map((period) => (
                      <option key={period} value={period}>{copy[period]}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>{copy.priority}</span>
                  <select
                    value={editDraft.priority}
                    onChange={(event) => setEditDraft({ ...editDraft, priority: event.target.value })}
                  >
                    {["high", "medium", "low"].map((priority) => (
                      <option key={priority} value={priority}>{copy[priority]}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>{copy.category}</span>
                  <select
                    value={editDraft.category}
                    onChange={(event) => setEditDraft({ ...editDraft, category: event.target.value })}
                  >
                    {["personal", "work", "health", "learning"].map((category) => (
                      <option key={category} value={category}>{copy[category]}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>{copy.dateLabel}</span>
                  <input
                    type="date"
                    value={editDraft.schedule_anchor}
                    onChange={(event) => setEditDraft({ ...editDraft, schedule_anchor: event.target.value })}
                    required
                  />
                </label>
                <label>
                  <span>{copy.repeat}</span>
                  <select
                    value={editDraft.recurrence}
                    onChange={(event) => setEditDraft({ ...editDraft, recurrence: event.target.value })}
                  >
                    {editDraft.kind === "task" && <option value="once">{copy.once}</option>}
                    <option value="daily">{copy.eachDay}</option>
                    <option value="every_other">{copy.everyOtherDay}</option>
                    <option value="manual">{copy.manual}</option>
                  </select>
                </label>
              </div>
              {editDraft.recurrence === "manual" && (
                <div className="edit-weekdays">
                  <span>{copy.weekdaysLabel}</span>
                  <div className="weekday-options" role="group" aria-label={copy.weekdaysLabel}>
                    {WEEKDAYS.map((weekday, index) => (
                      <button
                        className={`weekday-option ${editDraft.weekdays.includes(weekday) ? "selected" : ""}`}
                        type="button"
                        key={weekday}
                        aria-pressed={editDraft.weekdays.includes(weekday)}
                        onClick={() => setEditDraft((current) => ({
                          ...current,
                          weekdays: current.weekdays.includes(weekday)
                            ? current.weekdays.filter((day) => day !== weekday)
                            : [...current.weekdays, weekday].sort((left, right) => left - right),
                        }))}
                      >
                        {copy.weekdays[index]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="edit-time-row">
                <label>
                  <span>{copy.time}</span>
                  <input
                    type="time"
                    value={editDraft.time}
                    onChange={(event) => setEditDraft({ ...editDraft, time: event.target.value })}
                  />
                </label>
                <div>
                  <span>{copy.reminder}</span>
                  <ReminderPicker
                    value={editDraft.reminder_minutes}
                    onChange={(reminder_minutes) => setEditDraft({ ...editDraft, reminder_minutes })}
                    copy={copy}
                  />
                </div>
              </div>
              <div className="edit-modal-actions">
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => {
                    setEditingTask(null);
                    setEditDraft(null);
                  }}
                >
                  {copy.cancel}
                </button>
                <button className="primary-button" type="submit" disabled={saving}>
                  {saving ? <Loader2 className="spin" size={16} /> : <Check size={16} />}
                  {copy.save}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} {copy.appName} · {copy.footer}</span>
      </footer>

      {reminderNotice && (
        <aside className="reminder-banner" role="status" aria-live="polite">
          <span className="reminder-accent" />
          <span className="reminder-icon"><BellRing size={19} /></span>
          <div className="reminder-content">
            <strong>{copy.reminderPrefix}</strong>
            <p>{reminderNotice.title}</p>
            <small>
              {copy.reminderEventAt} {reminderNotice.time} · {copy.startsIn}{" "}
              {reminderMinutesLeft} {copy.minutes}
            </small>
          </div>
          <div className="reminder-actions">
            <button
              className="reminder-mark-button"
              type="button"
              disabled={!tasks.some((task) => task.id === reminderNotice.taskId && !task.completed)}
              onClick={() => {
                const task = tasks.find((item) => item.id === reminderNotice.taskId);
                if (task && !task.completed) toggleTask(task);
                setReminderNotice(null);
              }}
            >
              <Check size={14} /> {copy.markToday}
            </button>
            <button
              className="reminder-close-button"
              type="button"
              aria-label={copy.close}
              onClick={() => setReminderNotice(null)}
            >
              <X size={16} />
            </button>
          </div>
        </aside>
      )}
      {notice && (
        <div className={`toast ${notice.type === "error" ? "toast-error" : ""} ${reminderNotice ? "toast-above-reminder" : ""}`} role="status">
          {notice.type === "error" ? <ShieldCheck size={17} /> : notice.type === "reminder" ? <BellRing size={17} /> : <CheckCircle2 size={17} />}
          {notice.text}
        </div>
      )}
    </div>
  );
}

function StatsView({
  stats,
  error,
  copy,
  language,
  period,
  periodProgress,
  allTimeCompletions,
  onPeriodChange,
}) {
  if (error) return <div className="inline-error stats-error" role="alert">{error}</div>;
  if (!stats) {
    return <div className="loading-state"><Loader2 className="spin" size={21} /> {copy.loading}</div>;
  }

  const taskSummary = stats.task_summary || {};
  const habitSummary = stats.habit_summary || {};
  const taskTotal = taskSummary.planned ?? stats.total_tasks ?? 0;
  const taskCompleted = taskSummary.completed ?? stats.completed_tasks ?? 0;
  const allTimeCompletionCount =
    stats.all_time_completions ?? allTimeCompletions;
  const completionRate = taskSummary.percent
    ?? (taskTotal ? Math.round((taskCompleted / taskTotal) * 100) : 0);
  const overallProgress = periodProgress || stats.period_progress || {
    percent: completionRate,
    completed_days: taskCompleted,
    planned_days: taskTotal,
  };
  const chartData = [
    { name: copy.chartCompleted, value: taskCompleted, color: "#719a79" },
    { name: copy.chartRemaining, value: Math.max(taskTotal - taskCompleted, 0), color: "#e9ede6" },
  ];
  const habitData = [...new Map(
    (habitSummary.habits || stats.habits || []).map((habit) => [habit.id, habit]),
  ).values()];
  const habitPlanned = habitSummary.planned ?? habitData.length;
  const habitCompleted = habitSummary.completed ?? 0;
  const habitRate = habitSummary.percent
    ?? (habitPlanned ? Math.round((habitCompleted / habitPlanned) * 100) : 0);
  const bestStreak = habitSummary.best_streak
    ?? Math.max(0, ...habitData.map((habit) => habit.best_streak ?? habit.streak ?? 0));
  const numberFormat = new Intl.NumberFormat(language === "ru" ? "ru-RU" : "en-US");

  return (
    <>
      <section className="page-heading stats-heading">
        <div>
          <div className="eyebrow"><TrendingUp size={14} /> {copy.overview}</div>
          <h1>{copy.statistics}</h1>
          <p>{copy.overviewCopy}</p>
        </div>
        <div className="stats-period">
          <span>{copy.statsPeriod}</span>
          <div className="period-picker" role="group" aria-label={copy.statsPeriod}>
            {PERIODS.map((option) => (
              <button
                className={`period-option ${period === option ? "selected" : ""}`}
                type="button"
                key={option}
                aria-pressed={period === option}
                onClick={() => onPeriodChange(option)}
              >
                {copy[option]}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="stat-cards">
        <article className="stat-card card">
          <span className="stat-icon green-icon"><CheckCircle2 size={18} /></span>
          <span className="stat-label">{copy.periodProgress}</span>
          <strong>{numberFormat.format(overallProgress.percent || 0)}<small>%</small></strong>
          <span className="stat-footnote">
            {numberFormat.format(overallProgress.completed_days || 0)} /{" "}
            {numberFormat.format(overallProgress.planned_days || 0)} {copy.completedDays}
          </span>
        </article>
        <article className="stat-card card">
          <span className="stat-icon blue-icon"><ClipboardList size={18} /></span>
          <span className="stat-label">{copy.completedTasks}</span>
          <strong>{numberFormat.format(taskCompleted)}<small> / {numberFormat.format(taskTotal)}</small></strong>
          <span className="stat-footnote">{copy.taskCompletion}: {completionRate}%</span>
        </article>
        <article className="stat-card card">
          <span className="stat-icon amber-icon"><Flame size={18} /></span>
          <span className="stat-label">{copy.habitDays}</span>
          <strong>{numberFormat.format(habitCompleted)}<small> / {numberFormat.format(habitPlanned)}</small></strong>
          <span className="stat-footnote">{habitRate}% · {copy.scheduledOccurrences}</span>
        </article>
        <article className="stat-card card">
          <span className="stat-icon amber-icon"><Flame size={18} /></span>
          <span className="stat-label">{copy.bestStreak}</span>
          <strong>{numberFormat.format(bestStreak)}<small> {copy.days}</small></strong>
          <span className="stat-footnote">{numberFormat.format(habitData.length)} {copy.habitUnit}</span>
        </article>
        <article className="stat-card card stat-card-total">
          <span className="stat-icon green-icon"><History size={18} /></span>
          <span className="stat-label">{copy.allTimeCompleted}</span>
          <strong>{numberFormat.format(allTimeCompletionCount)}</strong>
          <span className="stat-footnote">{copy.allTimeHint}</span>
        </article>
      </section>

      <section className="charts-grid">
        <article className="chart-card card">
          <div className="chart-heading">
            <div><h2>{copy.taskProgress}</h2><p>{copy[period]}</p></div>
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
            <div><h2>{copy.streakChart}</h2><p>{copy[period]}</p></div>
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
    </>
  );
}

export default App;
