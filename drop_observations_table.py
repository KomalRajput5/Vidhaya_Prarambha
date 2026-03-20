import sqlite3
import os

DB_FILE = "vidhya_prarambh.db"

def drop_observations_table():
    if not os.path.exists(DB_FILE):
        return

    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    try:
        cursor.execute("DROP TABLE IF EXISTS observations")
        conn.commit()
    except sqlite3.Error as e:
        print(f"An error occurred: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    drop_observations_table()
    print("Dropped observations table to be recreated by SQLAlchemy.")
