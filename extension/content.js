// tiktok_extension/content.js

// 这是一个“智能搜索”函数，用于在复杂的JSON对象中寻找特定的键
function findObjectWithKey(obj, keyToFind) {
  if (obj === null || typeof obj !== 'object') {
    return null;
  }
  if (keyToFind in obj) {
    return obj[keyToFind];
  }
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const result = findObjectWithKey(obj[key], keyToFind);
      if (result !== null) {
        return result;
      }
    }
  }
  return null;
}

// 这是主要的抓取函数
function scrapeProductInfo(url) {
  try {
    const pidMatch = url.match(/pdp\/(\d+)/);
    if (!pidMatch || !pidMatch[1]) {
      return { error: "无法从当前页面链接中提取到有效的 PID。" };
    }
    const productId = pidMatch[1];

    const scriptTag = document.getElementById('__MODERN_ROUTER_DATA__');
    if (!scriptTag) {
      return { error: "在页面中找不到数据脚本 (__MODERN_ROUTER_DATA__)" };
    }

    const routerData = JSON.parse(scriptTag.textContent);
    const productBase = findObjectWithKey(routerData, 'product_base');
    if (!productBase) {
      return { error: "智能搜索失败：在页面数据中找不到 'product_base' 对象。" };
    }
    
    const title = productBase.title;
    const images = productBase.images;
    const priceInfo = productBase.price;

    if (!title || !images || !priceInfo) {
        return { error: "解析失败：在 product_base 中找不到标题、图片或价格信息。" };
    }

    const mainImage = images[0]?.url_list?.[0];
    
    // --- vvv 这是本次最关键的修改：更强大的价格提取逻辑 vvv ---
    let price = "0"; // 默认价格为 "0"
    if (priceInfo.real_price && priceInfo.real_price.price_str) {
        price = priceInfo.real_price.price_str;
    } else if (priceInfo.min_sku_price) {
        const currencySymbol = priceInfo.currency_symbol || '$';
        price = `${currencySymbol}${priceInfo.min_sku_price}`;
    } else if (priceInfo.original_price) {
        price = priceInfo.original_price;
    }
    // --- ^^^ ---

    return {
      success: true,
      data: {
        pid: productId,
        name: title,
        image: mainImage || '',
        price: parseFloat(price.replace('$', '')) || 0,
      }
    };
  } catch (e) {
    return { error: `解析数据时发生未知错误: ${e.message}` };
  }
}

// 监听来自 popup.js 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "scrapeProduct") {
    const result = scrapeProductInfo(request.url);
    sendResponse(result);
  }
  return true; 
});