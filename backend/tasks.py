from datetime import date

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from db import get_db


tasks_bp = Blueprint("tasks", __name__)


def _serialize_task(row, completed=None):
    result = dict(row)
    result["completed"] = bool(result["completed"] if completed is None else completed)
    return result


def _owned_task(connection, task_id, user_id):
    return connection.execute(
        "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
        (task_id, user_id),
    ).fetchone()


@tasks_bp.get("/tasks")
@jwt_required()
def list_tasks():
    user_id = int(get_jwt_identity())
    today = date.today().isoformat()
    with get_db() as connection:
        rows = connection.execute(
            """
            SELECT t.*,
                   CASE WHEN t.kind = 'habit' THEN EXISTS (
                       SELECT 1 FROM habit_logs h
                       WHERE h.task_id = t.id AND h.log_date = ?
                           AND h.completed = 1
                   ) ELSE t.completed END AS is_completed
            FROM tasks t
            WHERE t.user_id = ?
            ORDER BY t.created_at DESC, t.id DESC
            """,
            (today, user_id),
        ).fetchall()

    return jsonify([_serialize_task(row, row["is_completed"]) for row in rows])


@tasks_bp.post("/tasks")
@jwt_required()
def create_task():
    data = request.get_json(silent=True) or {}
    title = data.get("title", "").strip()
    description = data.get("description", "")
    kind = data.get("kind", "task")
    category = data.get("category", "personal")
    priority = data.get("priority", "medium")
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
    with get_db() as connection:
        cursor = connection.execute(
            """
            INSERT INTO tasks (
                user_id, title, description, kind, category, priority, due_date
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (user_id, title, description, kind, category.strip(), priority, due_date),
        )
        row = connection.execute(
            "SELECT * FROM tasks WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()

    return jsonify(_serialize_task(row)), 201


@tasks_bp.put("/tasks/<int:task_id>")
@jwt_required()
def update_task(task_id):
    data = request.get_json(silent=True) or {}
    user_id = int(get_jwt_identity())
    with get_db() as connection:
        task = _owned_task(connection, task_id, user_id)
        if task is None:
            return jsonify({"error": "Task not found"}), 404

        title = data.get("title", task["title"])
        description = data.get("description", task["description"])
        kind = data.get("kind", task["kind"])
        category = data.get("category", task["category"])
        priority = data.get("priority", task["priority"])
        due_date = data.get("due_date", task["due_date"])
        if not isinstance(title, str) or not title.strip():
            return jsonify({"error": "Title is required"}), 400
        if kind not in ("task", "habit"):
            return jsonify({"error": "Kind must be 'task' or 'habit'"}), 400
        if not isinstance(category, str) or not category.strip():
            return jsonify({"error": "Category is required"}), 400
        if priority not in ("low", "medium", "high"):
            return jsonify({"error": "Priority must be 'low', 'medium' or 'high'"}), 400

        connection.execute(
            """
            UPDATE tasks
            SET title = ?, description = ?, kind = ?, category = ?, priority = ?,
                due_date = ?
            WHERE id = ? AND user_id = ?
            """,
            (
                title.strip(), description, kind, category.strip(), priority,
                due_date, task_id, user_id,
            ),
        )
        updated = _owned_task(connection, task_id, user_id)

    return jsonify(_serialize_task(updated))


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
    today = date.today().isoformat()
    with get_db() as connection:
        task = _owned_task(connection, task_id, user_id)
        if task is None:
            return jsonify({"error": "Task not found"}), 404

        if task["kind"] == "habit":
            existing = connection.execute(
                """
                SELECT id FROM habit_logs
                WHERE task_id = ? AND log_date = ? AND completed = 1
                """,
                (task_id, today),
            ).fetchone()
            if existing:
                connection.execute("DELETE FROM habit_logs WHERE id = ?", (existing["id"],))
                completed = False
            else:
                connection.execute(
                    "INSERT INTO habit_logs (task_id, log_date) VALUES (?, ?)",
                    (task_id, today),
                )
                completed = True
        else:
            completed = not bool(task["completed"])
            connection.execute(
                "UPDATE tasks SET completed = ? WHERE id = ?",
                (int(completed), task_id),
            )

    return jsonify({"id": task_id, "completed": completed})
