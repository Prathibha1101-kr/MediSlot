import os
from contextlib import contextmanager
import pymysql
from pymysql.cursors import DictCursor


def get_db_connection():
    """Create and return a new MariaDB connection using environment variables."""
    return pymysql.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "medislot"),
        cursorclass=DictCursor,
        autocommit=False,
    )


@contextmanager
def db_transaction():
    """Provide a transactional cursor that commits on success or rolls back on error."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            yield cursor
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
