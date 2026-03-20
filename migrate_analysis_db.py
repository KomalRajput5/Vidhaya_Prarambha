import sqlite3
import os

DB_FILE = "vidhya_prarambh.db"

def migrate_db():
    print(f"Checking database: {DB_FILE}")
    
    if not os.path.exists(DB_FILE):
        print(f"Error: Database file '{DB_FILE}' not found.")
        return

    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    try:
        # Check existing columns in analyses table
        cursor.execute("PRAGMA table_info(analyses)")
        columns = [info[1] for info in cursor.fetchall()]
        print(f"Current columns in 'analyses': {columns}")

        # Add risk_level if not exists
        if "risk_level" not in columns:
            print("Adding 'risk_level' column...")
            cursor.execute("ALTER TABLE analyses ADD COLUMN risk_level TEXT")
            print("'risk_level' column added.")
        else:
            print("'risk_level' column already exists.")

        # Add challenges if not exists
        if "challenges" not in columns:
            print("Adding 'challenges' column...")
            cursor.execute("ALTER TABLE analyses ADD COLUMN challenges TEXT")
            print("'challenges' column added.")
        else:
            print("'challenges' column already exists.")

        conn.commit()
        print("Migration completed successfully.")

    except sqlite3.Error as e:
        print(f"An error occurred: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    migrate_db()
