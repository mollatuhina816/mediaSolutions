import os
from pathlib import Path
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

DEFAULT_SQLITE_PATH = (BASE_DIR / "aspiring_media.db").as_posix()
POSTGRES_URL = os.getenv("DATABASE_URL", "")
SQLITE_URL = os.getenv("FALLBACK_SQLITE_URL", f"sqlite:///{DEFAULT_SQLITE_PATH}")


def create_resilient_engine():
    """
    Attempts to connect to PostgreSQL first (if DATABASE_URL is configured).
    If PostgreSQL is not reachable yet (e.g., local service not started or credentials pending),
    gracefully falls back to local SQLite anchored inside backend/aspiring_media.db so the
    database location never shifts with the working directory.
    """
    if POSTGRES_URL and POSTGRES_URL.startswith("postgresql"):
        try:
            pg_engine = create_engine(POSTGRES_URL, pool_pre_ping=True, connect_args={"connect_timeout": 3})
            with pg_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            print(f"[Database] Connected to PostgreSQL: {POSTGRES_URL.split('@')[-1]}")
            return pg_engine, "PostgreSQL"
        except Exception as exc:
            print(f"[Database] PostgreSQL connection failed ({exc}). Falling back to local SQLite ({SQLITE_URL}).")

    sqlite_engine = create_engine(
        SQLITE_URL,
        connect_args={"check_same_thread": False},
    )
    print(f"[Database] Connected to local SQLite database: {SQLITE_URL}")
    return sqlite_engine, "SQLite (PostgreSQL-ready)"


engine, ACTIVE_DB_ENGINE = create_resilient_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
