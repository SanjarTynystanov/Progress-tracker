from datetime import date, timedelta

from flask import Blueprint, jsonify
from flask_jwt_extended import get_jwt_identity, jwt_required

from db import get_db


stats_bp = Blueprint("stats", __name__)


@stats_bp.get("/stats")
@jwt_required()
def get_stats():
    user_id = int(get_jwt_identity())
    with get_db() as connection:
        task_counts = connection.execute(
            """
            SELECT COUNT(*) AS total_tasks,
                   COALESCE(SUM(completed), 0) AS completed_tasks
            FROM tasks
            WHERE user_id = ? AND kind = 'task'
            """,
            (user_id,),
        ).fetchone()
        habits = connection.execute(
            "SELECT id, title FROM tasks WHERE user_id = ? AND kind = 'habit'",
            (user_id,),
        ).fetchall()
        logs = connection.execute(
            """
            SELECT h.task_id, h.log_date
            FROM habit_logs h
            JOIN tasks t ON t.id = h.task_id
            WHERE t.user_id = ? AND h.completed = 1
            ORDER BY h.log_date DESC
            """,
            (user_id,),
        ).fetchall()

    logged_dates = {}
    for log in logs:
        logged_dates.setdefault(log["task_id"], set()).add(
            date.fromisoformat(log["log_date"])
        )

    habit_stats = []
    today = date.today()
    for habit in habits:
        dates = logged_dates.get(habit["id"], set())
        current_day = today if today in dates else today - timedelta(days=1)
        streak = 0
        while current_day in dates:
            streak += 1
            current_day -= timedelta(days=1)
        habit_stats.append(
            {"id": habit["id"], "title": habit["title"], "streak": streak}
        )

    return jsonify(
        {
            "total_tasks": task_counts["total_tasks"],
            "completed_tasks": task_counts["completed_tasks"],
            "habits": habit_stats,
        }
    )
