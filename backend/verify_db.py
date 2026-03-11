
import sqlite3
import os

def check_tables():
    db_path = "prostate_cancer.db"
    if not os.path.exists(db_path):
        print(f"ERROR: {db_path} not found.")
        exit(1)
        
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = [row[0] for row in cursor.fetchall()]
    conn.close()
    
    expected = ["urologists", "announcements", "hospitals", "fl_global_state", "fl_round_history", "patient_metadata"]
    missing = [t for t in expected if t not in tables]
    
    if missing:
        print(f"MISSING TABLES: {missing}")
        print(f"Found: {tables}")
        exit(1)
    else:
        print("SUCCESS: All tables created.")
        print(f"Found: {tables}")

if __name__ == "__main__":
    check_tables()
