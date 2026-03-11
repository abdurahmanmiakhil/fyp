
import sqlite3

def check_tables():
    conn = sqlite3.connect("sql_app.db")
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = [row[0] for row in cursor.fetchall()]
    conn.close()
    
    expected = ["urologists", "announcements", "hospitals", "fl_global_state", "fl_round_history"]
    missing = [t for t in expected if t not in tables]
    
    if missing:
        print(f"MISSING TABLES: {missing}")
        exit(1)
    else:
        print("SUCCESS: All tables created.")
        print(f"Found: {tables}")

if __name__ == "__main__":
    check_tables()
