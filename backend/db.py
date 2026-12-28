from contextlib import contextmanager
import sqlite3
from pathlib import Path


DATABASE = Path(__file__).with_name("progress_tracker.db")


@contextmanager
def get_db():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def init_db():
    with get_db() as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                email TEXT UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                description TEXT NOT NULL DEFAULT '',
                kind TEXT NOT NULL DEFAULT 'task'
                    CHECK (kind IN ('task', 'habit')),
                category TEXT NOT NULL DEFAULT 'personal',
                priority TEXT NOT NULL DEFAULT 'medium'
                    CHECK (priority IN ('low', 'medium', 'high')),
                horizon TEXT NOT NULL DEFAULT 'today'
                    CHECK (horizon IN ('today', 'week', 'month')),
                recurrence TEXT NOT NULL DEFAULT 'daily'
                    CHECK (recurrence IN ('daily', 'every_other', 'manual', 'once')),
                weekdays TEXT NOT NULL DEFAULT '[1,2,3,4,5,6,7]',
                time TEXT,
                reminder_minutes INTEGER NOT NULL DEFAULT 0
                    CHECK (reminder_minutes IN (0, 15, 20, 30, 60)),
                reminder_minutes_extra INTEGER
                    CHECK (reminder_minutes_extra IN (5, 120, 240)),
                schedule_anchor TEXT NOT NULL DEFAULT CURRENT_DATE,
                due_date TEXT,
                completed INTEGER NOT NULL DEFAULT 0
                    CHECK (completed IN (0, 1)),
                completed_date TEXT,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS habit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                task_id INTEGER NOT NULL,
                log_date TEXT NOT NULL,
                completed INTEGER NOT NULL DEFAULT 1
                    CHECK (completed IN (0, 1)),
                UNIQUE (task_id, log_date),
                FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS task_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                task_id INTEGER NOT NULL,
                log_date TEXT NOT NULL,
                completed INTEGER NOT NULL DEFAULT 1
                    CHECK (completed IN (0, 1)),
                UNIQUE (task_id, log_date),
                FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
            );
            """
        )

        task_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(tasks)")
        }
        if "category" not in task_columns:
            connection.execute(
                "ALTER TABLE tasks ADD COLUMN category TEXT NOT NULL DEFAULT 'personal'"
            )
        if "priority" not in task_columns:
            connection.execute(
                """
                ALTER TABLE tasks ADD COLUMN priority TEXT NOT NULL DEFAULT 'medium'
                    CHECK (priority IN ('low', 'medium', 'high'))
                """
            )
        if "horizon" not in task_columns:
            connection.execute(
                """
                ALTER TABLE tasks ADD COLUMN horizon TEXT NOT NULL DEFAULT 'today'
                    CHECK (horizon IN ('today', 'week', 'month'))
                """
            )
        if "recurrence" not in task_columns:
            connection.execute(
                """
                ALTER TABLE tasks ADD COLUMN recurrence TEXT NOT NULL DEFAULT 'once'
                    CHECK (recurrence IN ('daily', 'every_other', 'manual', 'once'))
                """
            )
        if "weekdays" not in task_columns:
            connection.execute(
                "ALTER TABLE tasks ADD COLUMN weekdays TEXT NOT NULL DEFAULT '[]'"
            )
        if "time" not in task_columns:
            connection.execute("ALTER TABLE tasks ADD COLUMN time TEXT")
        if "reminder_minutes" not in task_columns:
            connection.execute(
                """
                ALTER TABLE tasks ADD COLUMN reminder_minutes INTEGER NOT NULL DEFAULT 0
                    CHECK (reminder_minutes IN (0, 15, 20, 30, 60))
                """
            )
        if "reminder_minutes_extra" not in task_columns:
            connection.execute(
                """
                ALTER TABLE tasks ADD COLUMN reminder_minutes_extra INTEGER
                    CHECK (reminder_minutes_extra IN (5, 120, 240))
                """
            )
        if "schedule_anchor" not in task_columns:
            connection.execute(
                "ALTER TABLE tasks ADD COLUMN schedule_anchor TEXT"
            )
            connection.execute(
                """
                UPDATE tasks
                SET schedule_anchor = COALESCE(substr(created_at, 1, 10), date('now'))
                """
            )
        if "completed_date" not in task_columns:
            connection.execute("ALTER TABLE tasks ADD COLUMN completed_date TEXT")
        if "kind" in task_columns and "recurrence" not in task_columns:
            connection.execute(
                "UPDATE tasks SET recurrence = 'daily' WHERE kind = 'habit'"
            )
        if "kind" in task_columns:
            legacy_completion_date = (
                "COALESCE(completed_date, substr(created_at, 1, 10), date('now'))"
            )
            connection.execute(
                f"""
                INSERT OR IGNORE INTO task_logs (task_id, log_date, completed)
                SELECT t.id, {legacy_completion_date}, 1
                FROM tasks t
                WHERE t.kind = 'task' AND t.completed = 1
                    AND NOT EXISTS (
                        SELECT 1 FROM task_logs l WHERE l.task_id = t.id
                    )
                    AND NOT EXISTS (
                        SELECT 1 FROM habit_logs h WHERE h.task_id = t.id
                    )
                """
            )
            connection.execute(
                f"""
                INSERT OR IGNORE INTO habit_logs (task_id, log_date, completed)
                SELECT t.id, {legacy_completion_date}, 1
                FROM tasks t
                WHERE t.kind = 'habit' AND t.completed = 1
                    AND NOT EXISTS (
                        SELECT 1 FROM task_logs l WHERE l.task_id = t.id
                    )
                    AND NOT EXISTS (
                        SELECT 1 FROM habit_logs h WHERE h.task_id = t.id
                    )
                """
            )
            connection.execute(
                """
                UPDATE tasks
                SET completed = 1,
                    completed_date = COALESCE(
                        completed_date,
                        (
                            SELECT MAX(log_date)
                            FROM (
                                SELECT log_date FROM task_logs
                                WHERE task_id = tasks.id AND completed = 1
                                UNION ALL
                                SELECT log_date FROM habit_logs
                                WHERE task_id = tasks.id AND completed = 1
                            )
                        )
                    )
                WHERE recurrence = 'once' AND (
                    EXISTS (
                        SELECT 1 FROM task_logs
                        WHERE task_id = tasks.id AND completed = 1
                    )
                    OR EXISTS (
                        SELECT 1 FROM habit_logs
                        WHERE task_id = tasks.id AND completed = 1
                    )
                )
                """
            )
