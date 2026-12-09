# backend/utils.py
import logging
import httpx
from pathlib import Path
import aiofiles

# 将 download_image 函数移到这里
async def download_image(url: str, pid: str) -> str | None:
    proxies = {"http://": "http://127.0.0.1:7890", "https://": "http://127.0.0.1:7890"}
    IMG_DIR = Path("static/product_images")
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"{pid}.jpeg"
    file_path = IMG_DIR / filename
    try:
        async with httpx.AsyncClient(timeout=15.0, proxies=proxies) as client:
            resp = await client.get(url)
            resp.raise_for_status()
            async with aiofiles.open(file_path, "wb") as f:
                await f.write(resp.content)
            logging.info(f"✅ 图片下载成功 {url} → {file_path}")
            return f"/static/product_images/{filename}"
    except Exception as e:
        logging.warning(f"❌ 图片下载失败 {url} 原因 {type(e).__name__}: {e}")
    return None