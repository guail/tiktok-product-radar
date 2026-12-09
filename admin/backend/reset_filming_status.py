# backend/reset_filming_status.py
import sqlite3
import sys

DB_PATH = 'products.db'
TABLE_NAME = 'products'
COLUMN_NAME = 'free_sample'

def reset_status():
    """
    将所有产品的 'free_sample' 状态重置为 False (0)。
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()

        print(f"正在将表 '{TABLE_NAME}' 中的所有 '{COLUMN_NAME}' 字段重置为 '未拍摄' (False)...")

        # 使用 0 代表 False
        cursor.execute(f"UPDATE {TABLE_NAME} SET {COLUMN_NAME} = 0")

        # 获取受影响的行数
        updated_rows = cursor.rowcount

        conn.commit()

        print(f"✅ 操作成功！共更新了 {updated_rows} 条记录。")

    except sqlite3.Error as e:
        print(f"❌ 数据库操作失败: {e}", file=sys.stderr)
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    reset_status()