import json
import re
from datetime import date, timedelta

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from db import get_db


stats_bp = Blueprint("stats", __name__)
HORIZONS = {"today", "week", "month"}


def _parse_date(value):
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        raise ValueError("Date must use YYYY-MM-DD format")
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        raise ValueError("Date must use YYYY-MM-DD format") from None


def _period_dates(period, today):
    if period == "today":
        return [today]
    if period == "week":
        start = today - timedelta(days=today.weekday())
        end = start + timedelta(days=6)
    else:
        start = today.replace(day=1)
        next_month = (
            start.replace(year=start.year + 1, month=1)
            if start.month == 12
            else start.replace(month=start.month + 1)
        )
        end = next_month - timedelta(days=1)
    return [start + timedelta(days=offset) for offset in range((end - start).days + 1)]


def _is_scheduled(task, scheduled_date):
    recurrence = task["recurrence"] or "once"
    anchor = _parse_date(task["schedule_anchor"] or task["created_at"][:10])
    if scheduled_date < anchor:
        return False
    if recurrence == "once":
        return scheduled_date == anchor
    if recurrence == "daily":
        return True
    if recurrence == "every_other":
        return scheduled_date >= anchor and (scheduled_date - anchor).days % 2 == 0
    if recurrence == "manual":
        try:
            weekdays = json.loads(task["weekdays"] or "[]")
        except json.JSONDecodeError:
            weekdays = []
        return scheduled_date.isoweekday() in weekdays
    return False


def _current_streak(tasks, completed_dates, today):
    recurring_tasks = [task for task in tasks if task["recurrence"] != "once"]
    if not recurring_tasks:
        return 0
    tasks_scheduled_today = {
        task["id"]
        for task in recurring_tasks
        if _is_scheduled(task, today)
    }
    current_date = today
    if tasks_scheduled_today and not all(
        today in completed_dates.get(task_id, set())
        for task_id in tasks_scheduled_today
    ):
        current_date -= timedelta(days=1)

    streak = 0
    first_anchor = min(
        _parse_date(task["schedule_anchor"] or task["created_at"][:10])
        for task in recurring_tasks
    )
    for offset in range(max(0, (current_date - first_anchor).days) + 1):
        scheduled_date = current_date - timedelta(days=offset)
        task_ids = {
            task["id"]
            for task in recurring_tasks
            if _is_scheduled(task, scheduled_date)
        }
        if task_ids and not all(
            scheduled_date in completed_dates.get(task_id, set())
            for task_id in task_ids
        ):
            break
        if task_ids:
            streak += 1
    return streak


def _best_streak(task, completed_dates, today):
    anchor = _parse_date(task["schedule_anchor"] or task["created_at"][:10])
    completed = sorted(
        day
        for day in completed_dates.get(task["id"], set())
        if anchor <= day <= today and _is_scheduled(task, day)
    )
    if not completed:
        return 0

    streak = 0
    best = 0
    previous = None
    for completed_date in completed:
        missed_scheduled_day = previous is not None and any(
            _is_scheduled(task, previous + timedelta(days=offset))
            for offset in range(1, (completed_date - previous).days)
        )
        if missed_scheduled_day:
            streak = 0
        streak += 1
        best = max(best, streak)
        previous = completed_date
    return best


def _period_progress(tasks, completed_dates, period, today):
    period_dates = [
        scheduled_date
        for scheduled_date in _period_dates(period, today)
        if scheduled_date <= today
    ]
    planned = {
        scheduled_date: {
            task["id"] for task in tasks if _is_scheduled(task, scheduled_date)
        }
        for scheduled_date in period_dates
    }
    planned = {day: task_ids for day, task_ids in planned.items() if task_ids}
    completed_days = sum(
        all(day in completed_dates.get(task_id, set()) for task_id in task_ids)
        for day, task_ids in planned.items()
    )

    planned_days = len(planned)
    return {
        "period": period,
        "completed_days": completed_days,
        "planned_days": planned_days,
        "percent": round(completed_days * 100 / planned_days) if planned_days else 0,
        "streak": _current_streak(tasks, completed_dates, today),
    }


def _occurrence_summary(tasks, completed_dates, period, today, kind):
    days = [day for day in _period_dates(period, today) if day <= today]
    planned = 0
    completed = 0
    for scheduled_date in days:
        for task in tasks:
            if task["kind"] != kind or not _is_scheduled(task, scheduled_date):
                continue
            planned += 1
            completed += scheduled_date in completed_dates.get(task["id"], set())
    return {
        "planned": planned,
        "completed": completed,
        "percent": round(completed * 100 / planned) if planned else 0,
    }


@stats_bp.get("/stats")
@jwt_required()
def get_stats():
    user_id = int(get_jwt_identity())
    period = request.args.get("period", "today")
    if period not in HORIZONS:
        return jsonify({"error": "Period must be 'today', 'week' or 'month'"}), 400
    try:
        today = _parse_date(request.args.get("date", date.today().isoformat()))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    with get_db() as connection:
        task_counts = connection.execute(
            """
            SELECT COUNT(*) AS total_tasks,
                   COALESCE(SUM(
                       CASE WHEN completed = 1 AND (
                           completed_date = ? OR completed_date IS NULL
                       ) THEN 1 ELSE 0 END
                   ), 0) AS completed_tasks
            FROM tasks
            WHERE user_id = ? AND kind = 'task'
            """,
            (today.isoformat(), user_id),
        ).fetchone()
        habits = connection.execute(
            """
            SELECT id, title, recurrence, weekdays, schedule_anchor, created_at
            FROM tasks
            WHERE user_id = ? AND kind = 'habit'
            """,
            (user_id,),
        ).fetchall()
        period_tasks = connection.execute(
            """
            SELECT id, title, kind, horizon, recurrence, weekdays, schedule_anchor,
                   created_at, completed, completed_date
            FROM tasks
            WHERE user_id = ? AND horizon = ?
            """,
            (user_id, period),
        ).fetchall()
        task_logs = connection.execute(
            """
            SELECT l.task_id, l.log_date
            FROM task_logs l
            JOIN tasks t ON t.id = l.task_id
            WHERE t.user_id = ? AND l.completed = 1
            UNION
            SELECT h.task_id, h.log_date
            FROM habit_logs h
            JOIN tasks t ON t.id = h.task_id
            WHERE t.user_id = ? AND h.completed = 1
            """,
            (user_id, user_id),
        ).fetchall()

    completed_dates = {}
    for log in task_logs:
        completed_dates.setdefault(log["task_id"], set()).add(
            date.fromisoformat(log["log_date"])
        )
    for task in period_tasks:
        if task["kind"] == "task" and task["completed"]:
            completed_date = task["completed_date"]
            if completed_date:
                completed_dates.setdefault(task["id"], set()).add(
                    date.fromisoformat(completed_date)
                )
            else:
                completed_dates.setdefault(task["id"], set()).add(today)

    habit_stats = []
    for habit in habits:
        dates = completed_dates
        habit_stats.append(
            {
                "id": habit["id"],
                "title": habit["title"],
                "streak": _current_streak([habit], dates, today),
                "best_streak": _best_streak(habit, dates, today),
            }
        )

    period_habits = [
        task for task in period_tasks if task["kind"] == "habit"
    ]
    task_summary = _occurrence_summary(
        period_tasks, completed_dates, period, today, "task"
    )
    habit_summary = _occurrence_summary(
        period_habits, completed_dates, period, today, "habit"
    )
    selected_habit_stats = [
        {
            "id": habit["id"],
            "title": habit["title"],
            "streak": _current_streak([habit], completed_dates, today),
            "best_streak": _best_streak(habit, completed_dates, today),
        }
        for habit in period_habits
    ]
    habit_summary["best_streak"] = max(
        (habit["best_streak"] for habit in selected_habit_stats), default=0
    )
    habit_summary["habits"] = selected_habit_stats

    return jsonify(
        {
            "total_tasks": task_counts["total_tasks"],
            "completed_tasks": task_counts["completed_tasks"],
            "habits": habit_stats,
            "task_summary": task_summary,
            "habit_summary": habit_summary,
            "period_progress": _period_progress(
                period_tasks, completed_dates, period, today
            ),
        }
    )
