# backend/add_column.py
import sqlite3
import sys

# 数据库文件的路径
DB_PATH = 'products.db'
# 要操作的表名
TABLE_NAME = 'products'
# 要添加的列名
COLUMN_NAME = 'local_image_path'
# 要添加的列的类型
COLUMN_TYPE = 'VARCHAR'

def add_column_if_not_exists():
    """
    检查并向表中添加新列，如果该列不存在的话。
    """
    try:
        # 1. 连接到 SQLite 数据库
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()

        # 2. 检查列是否已经存在
        cursor.execute(f"PRAGMA table_info({TABLE_NAME})")
        columns = [info[1] for info in cursor.fetchall()]
        
        if COLUMN_NAME in columns:
            print(f"✅ 列 '{COLUMN_NAME}' 已经存在于表 '{TABLE_NAME}' 中，无需任何操作。")
        else:
            # 3. 如果列不存在，就执行 ALTER TABLE 命令来添加它
            print(f"正在向表 '{TABLE_NAME}' 中添加新列 '{COLUMN_NAME}'...")
            cursor.execute(f"ALTER TABLE {TABLE_NAME} ADD COLUMN {COLUMN_NAME} {COLUMN_TYPE}")
            conn.commit()
            print(f"✅ 成功向表 '{TABLE_NAME}' 添加了列 '{COLUMN_NAME}'！")

    except sqlite3.Error as e:
        print(f"❌ 数据库操作失败: {e}", file=sys.stderr)
    finally:
        # 4. 确保关闭数据库连接
        if conn:
            conn.close()

if __name__ == "__main__":
    add_column_if_not_exists()