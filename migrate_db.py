import sqlite3
import os

# Define the database file path
DB_FILE = "vidhya_prarambh.db"

def migrate_db():
    print(f"Checking database: {DB_FILE}")
    
    if not os.path.exists(DB_FILE):
        print(f"Error: Database file '{DB_FILE}' not found.")
        return

    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    try:
        # Check existing columns in students table
        cursor.execute("PRAGMA table_info(students)")
        columns = [info[1] for info in cursor.fetchall()]
        print(f"Current columns in 'students': {columns}")

        # Add roll_number if not exists
        if "roll_number" not in columns:
            print("Adding 'roll_number' column...")
            cursor.execute("ALTER TABLE students ADD COLUMN roll_number TEXT")
            print("'roll_number' column added.")
        else:
            print("'roll_number' column already exists.")

        # Add parent_mobile if not exists
        if "parent_mobile" not in columns:
            print("Adding 'parent_mobile' column...")
            cursor.execute("ALTER TABLE students ADD COLUMN parent_mobile TEXT")
            print("'parent_mobile' column added.")
        else:
            print("'parent_mobile' column already exists.")

        conn.commit()
        print("Migration completed successfully.")

    except sqlite3.Error as e:
        print(f"An error occurred: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    migrate_db()
