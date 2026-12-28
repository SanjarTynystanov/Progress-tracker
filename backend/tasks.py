import json
import re
from datetime import date

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from db import get_db


tasks_bp = Blueprint("tasks", __name__)
HORIZONS = {"today", "week", "month"}
RECURRENCES = {"daily", "every_other", "manual", "once"}
REMINDER_OPTIONS = {0, 5, 15, 20, 30, 60, 120, 240}
LEGACY_REMINDER_OPTIONS = {0, 15, 20, 30, 60}


def _serialize_task(row, completed=None, completed_dates=None):
    result = dict(row)
    result["completed"] = bool(result["completed"] if completed is None else completed)
    result["completedDates"] = sorted(set(completed_dates or []))
    try:
        result["weekdays"] = json.loads(result.get("weekdays") or "[]")
    except (TypeError, json.JSONDecodeError):
        result["weekdays"] = []
    result["horizon"] = result.get("horizon") or "today"
    result["recurrence"] = result.get("recurrence") or "once"
    result["schedule_anchor"] = result.get("schedule_anchor") or result.get(
        "created_at", ""
    )[:10]
    extra_reminder = result.pop("reminder_minutes_extra", None)
    result["reminder_minutes"] = (
        extra_reminder
        if extra_reminder is not None
        else result.get("reminder_minutes") or 0
    )
    return result


def _reminder_columns(minutes):
    if minutes in LEGACY_REMINDER_OPTIONS:
        return minutes, None
    return 0, minutes


def _completion_dates(connection, task_id):
    rows = connection.execute(
        """
        SELECT log_date FROM task_logs
        WHERE task_id = ? AND completed = 1
        UNION
        SELECT log_date FROM habit_logs
        WHERE task_id = ? AND completed = 1
        ORDER BY log_date
        """,
        (task_id, task_id),
    ).fetchall()
    return [row["log_date"] for row in rows]


def _parse_date(value):
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        raise ValueError("Date must use YYYY-MM-DD format")
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        raise ValueError("Date must use YYYY-MM-DD format") from None


def _schedule_values(data, existing=None):
    previous = existing or {}
    horizon = data.get("horizon", previous.get("horizon", "today"))
    recurrence = data.get("recurrence", previous.get("recurrence", "daily"))
    weekdays = data.get("weekdays", previous.get("weekdays", [1, 2, 3, 4, 5, 6, 7]))
    task_time = data.get("time", previous.get("time"))
    schedule_anchor = data.get(
        "schedule_anchor", previous.get("schedule_anchor", date.today().isoformat())
    )
    reminder = data.get(
        "reminder_minutes", previous.get("reminder_minutes", 0)
    )

    if not isinstance(horizon, str) or horizon not in HORIZONS:
        raise ValueError("Horizon must be 'today', 'week' or 'month'")
    if not isinstance(recurrence, str) or recurrence not in RECURRENCES:
        raise ValueError("Recurrence must be 'daily', 'every_other' or 'manual'")
    if (
        not isinstance(weekdays, list)
        or any(type(day) is not int or day < 1 or day > 7 for day in weekdays)
        or len(set(weekdays)) != len(weekdays)
    ):
        raise ValueError("Weekdays must be unique integers from 1 to 7")
    if recurrence == "manual" and not weekdays:
        raise ValueError("Select at least one weekday for manual recurrence")
    if task_time == "":
        task_time = None
    if task_time is not None and (
        not isinstance(task_time, str) or not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", task_time)
    ):
        raise ValueError("Time must use HH:MM format")
    try:
        schedule_anchor = _parse_date(schedule_anchor).isoformat()
    except (TypeError, ValueError):
        raise ValueError("Schedule anchor must use YYYY-MM-DD format") from None
    if type(reminder) is not int or reminder not in REMINDER_OPTIONS:
        raise ValueError(
            "Reminder must be one of 0, 5, 15, 20, 30, 60, 120 or 240 minutes"
        )

    return {
        "horizon": horizon,
        "recurrence": recurrence,
        "weekdays": sorted(weekdays),
        "time": task_time,
        "schedule_anchor": schedule_anchor,
        "reminder_minutes": reminder,
    }


def _owned_task(connection, task_id, user_id):
    return connection.execute(
        "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
        (task_id, user_id),
    ).fetchone()


@tasks_bp.get("/tasks")
@jwt_required()
def list_tasks():
    user_id = int(get_jwt_identity())
    try:
        today = _parse_date(request.args.get("date", date.today().isoformat()))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    today_text = today.isoformat()
    with get_db() as connection:
        rows = connection.execute(
            """
            SELECT t.*,
                   CASE WHEN EXISTS (
                       SELECT 1 FROM task_logs l
                       WHERE l.task_id = t.id AND l.log_date = ?
                           AND l.completed = 1
                   ) OR (t.kind = 'habit' AND EXISTS (
                       SELECT 1 FROM habit_logs h
                       WHERE h.task_id = t.id AND h.log_date = ?
                           AND h.completed = 1
                   )) OR (
                       t.kind = 'task' AND t.completed = 1
                       AND (t.completed_date = ? OR t.completed_date IS NULL)
                   ) OR (
                       t.recurrence = 'once' AND (
                           t.completed = 1
                           OR EXISTS (
                               SELECT 1 FROM task_logs l
                               WHERE l.task_id = t.id AND l.completed = 1
                           )
                           OR EXISTS (
                               SELECT 1 FROM habit_logs h
                               WHERE h.task_id = t.id AND h.completed = 1
                           )
                       )
                   ) THEN 1 ELSE 0 END AS is_completed
            FROM tasks t
            WHERE t.user_id = ?
            ORDER BY t.created_at DESC, t.id DESC
            """,
            (today_text, today_text, today_text, user_id),
        ).fetchall()
        logs = connection.execute(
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
            ORDER BY log_date
            """,
            (user_id, user_id),
        ).fetchall()

    dates_by_task = {}
    for log in logs:
        dates_by_task.setdefault(log["task_id"], []).append(log["log_date"])
    return jsonify(
        [
            _serialize_task(
                row, row["is_completed"], dates_by_task.get(row["id"], [])
            )
            for row in rows
        ]
    )


@tasks_bp.post("/tasks")
@jwt_required()
def create_task():
    data = request.get_json(silent=True)
    if data is None:
        data = {}
    if not isinstance(data, dict):
        return jsonify({"error": "Request body must be a JSON object"}), 400
    title = data.get("title", "")
    if not isinstance(title, str):
        return jsonify({"error": "Title is required"}), 400
    title = title.strip()
    description = data.get("description", "")
    if not isinstance(description, str):
        return jsonify({"error": "Description must be a string"}), 400
    kind = data.get("kind", "task")
    category = data.get("category", "personal")
    priority = data.get("priority", "medium")
    try:
        schedule = _schedule_values(data)
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    due_date = data.get("due_date")

    if not title:
        return jsonify({"error": "Title is required"}), 400
    if kind not in ("task", "habit"):
        return jsonify({"error": "Kind must be 'task' or 'habit'"}), 400
    if not isinstance(category, str) or not category.strip():
        return jsonify({"error": "Category is required"}), 400
    if priority not in ("low", "medium", "high"):
        return jsonify({"error": "Priority must be 'low', 'medium' or 'high'"}), 400

    user_id = int(get_jwt_identity())
    reminder_minutes, reminder_minutes_extra = _reminder_columns(
        schedule["reminder_minutes"]
    )
    with get_db() as connection:
        cursor = connection.execute(
            """
            INSERT INTO tasks (
                user_id, title, description, kind, category, priority, horizon,
                recurrence, weekdays, time, reminder_minutes, reminder_minutes_extra,
                schedule_anchor, due_date
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id, title, description, kind, category.strip(), priority,
                schedule["horizon"], schedule["recurrence"],
                json.dumps(schedule["weekdays"]), schedule["time"],
                reminder_minutes, reminder_minutes_extra,
                schedule["schedule_anchor"], due_date,
            ),
        )
        row = connection.execute(
            "SELECT * FROM tasks WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()

    return jsonify(_serialize_task(row)), 201


@tasks_bp.put("/tasks/<int:task_id>")
@jwt_required()
def update_task(task_id):
    data = request.get_json(silent=True)
    if data is None:
        data = {}
    if not isinstance(data, dict):
        return jsonify({"error": "Request body must be a JSON object"}), 400
    user_id = int(get_jwt_identity())
    with get_db() as connection:
        task = _owned_task(connection, task_id, user_id)
        if task is None:
            return jsonify({"error": "Task not found"}), 404

        title = data.get("title", task["title"])
        description = data.get("description", task["description"])
        if not isinstance(description, str):
            return jsonify({"error": "Description must be a string"}), 400
        kind = data.get("kind", task["kind"])
        category = data.get("category", task["category"])
        priority = data.get("priority", task["priority"])
        due_date = data.get("due_date", task["due_date"])
        try:
            schedule = _schedule_values(data, _serialize_task(task))
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        if not isinstance(title, str) or not title.strip():
            return jsonify({"error": "Title is required"}), 400
        if kind not in ("task", "habit"):
            return jsonify({"error": "Kind must be 'task' or 'habit'"}), 400
        if not isinstance(category, str) or not category.strip():
            return jsonify({"error": "Category is required"}), 400
        if priority not in ("low", "medium", "high"):
            return jsonify({"error": "Priority must be 'low', 'medium' or 'high'"}), 400

        reminder_minutes, reminder_minutes_extra = _reminder_columns(
            schedule["reminder_minutes"]
        )
        connection.execute(
            """
            UPDATE tasks
            SET title = ?, description = ?, kind = ?, category = ?, priority = ?,
                horizon = ?, recurrence = ?, weekdays = ?, time = ?,
                reminder_minutes = ?, reminder_minutes_extra = ?,
                schedule_anchor = ?, due_date = ?
            WHERE id = ? AND user_id = ?
            """,
            (
                title.strip(), description, kind, category.strip(), priority,
                schedule["horizon"], schedule["recurrence"],
                json.dumps(schedule["weekdays"]), schedule["time"],
                reminder_minutes, reminder_minutes_extra,
                schedule["schedule_anchor"], due_date, task_id, user_id,
            ),
        )
        updated = _owned_task(connection, task_id, user_id)

        completed_dates = _completion_dates(connection, task_id)

    return jsonify(_serialize_task(updated, completed_dates=completed_dates))


@tasks_bp.delete("/tasks/<int:task_id>")
@jwt_required()
def delete_task(task_id):
    user_id = int(get_jwt_identity())
    with get_db() as connection:
        cursor = connection.execute(
            "DELETE FROM tasks WHERE id = ? AND user_id = ?",
            (task_id, user_id),
        )
    if cursor.rowcount == 0:
        return jsonify({"error": "Task not found"}), 404
    return jsonify({"message": "Task deleted"})


@tasks_bp.post("/tasks/<int:task_id>/toggle")
@jwt_required()
def toggle_task(task_id):
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True)
    if data is None:
        data = {}
    if not isinstance(data, dict):
        return jsonify({"error": "Request body must be a JSON object"}), 400
    try:
        today = _parse_date(data.get("date", date.today().isoformat()))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    today_text = today.isoformat()
    with get_db() as connection:
        task = _owned_task(connection, task_id, user_id)
        if task is None:
            return jsonify({"error": "Task not found"}), 404

        is_one_time = (task["recurrence"] or "once") == "once"
        if is_one_time:
            existing_completion_dates = _completion_dates(connection, task_id)
            completed = not bool(task["completed"] or existing_completion_dates)
        else:
            logged = connection.execute(
                """
                SELECT 1 FROM task_logs
                WHERE task_id = ? AND log_date = ? AND completed = 1
                """,
                (task_id, today_text),
            ).fetchone()
            legacy_habit_log = None
            if task["kind"] == "habit":
                legacy_habit_log = connection.execute(
                    """
                    SELECT 1 FROM habit_logs
                    WHERE task_id = ? AND log_date = ? AND completed = 1
                    """,
                    (task_id, today_text),
                ).fetchone()
            completed = not bool(
                logged
                or legacy_habit_log
                or (
                    task["kind"] == "task"
                    and task["completed"]
                    and task["completed_date"] in (today_text, None)
                )
            )
        if completed:
            connection.execute(
                """
                INSERT OR IGNORE INTO task_logs (task_id, log_date, completed)
                VALUES (?, ?, 1)
                """,
                (task_id, today_text),
            )
            if task["kind"] == "habit":
                connection.execute(
                    """
                    INSERT OR IGNORE INTO habit_logs (task_id, log_date, completed)
                    VALUES (?, ?, 1)
                    """,
                    (task_id, today_text),
                )
            else:
                connection.execute(
                    """
                    UPDATE tasks SET completed = 1, completed_date = ?
                    WHERE id = ?
                    """,
                    (today_text, task_id),
                )
        else:
            if is_one_time:
                connection.execute(
                    "DELETE FROM task_logs WHERE task_id = ?", (task_id,)
                )
                connection.execute(
                    "DELETE FROM habit_logs WHERE task_id = ?", (task_id,)
                )
            else:
                connection.execute(
                    "DELETE FROM task_logs WHERE task_id = ? AND log_date = ?",
                    (task_id, today_text),
                )
                if task["kind"] == "habit":
                    connection.execute(
                        "DELETE FROM habit_logs WHERE task_id = ? AND log_date = ?",
                        (task_id, today_text),
                    )
            if is_one_time or task["kind"] != "habit":
                connection.execute(
                    """
                    UPDATE tasks SET completed = 0, completed_date = NULL
                    WHERE id = ?
                    """,
                    (task_id,),
                )

        completed_dates = _completion_dates(connection, task_id)

    return jsonify(
        {
            "id": task_id,
            "completed": completed,
            "completedDates": completed_dates,
        }
    )
