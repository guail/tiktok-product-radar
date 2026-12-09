import sqlite3

db_path = "products.db"

with sqlite3.connect(db_path) as conn:
    cur = conn.cursor()
    cur.execute(
        """
        UPDATE products
        SET local_image_path = '/static/' || local_image_path
        WHERE local_image_path IS NOT NULL
          AND local_image_path NOT LIKE '/static/%'
        """
    )
    conn.commit()
    updated = cur.execute("SELECT changes()").fetchone()[0]
    print(f"已更新 {updated} 条记录")