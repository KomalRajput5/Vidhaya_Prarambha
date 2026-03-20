
import sqlite3
import os

db_path = "vidhya_prarambh.db"

try:
    if not os.path.exists(db_path):
        print(f"Database file not found at {db_path}")
    else:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, email, role FROM users")
        users = cursor.fetchall()
        print(f"Total Users: {len(users)}")
        for user in users:
            print(user)
        conn.close()
except Exception as e:
    print(f"Error reading database: {e}")
