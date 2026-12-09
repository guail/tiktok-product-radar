// tiktok_extension/popup.js
document.addEventListener('DOMContentLoaded', () => {
  const scrapeButton = document.getElementById('scrapeBtn');
  const statusDiv   = document.getElementById('status');

  scrapeButton.addEventListener('click', () => {
    statusDiv.textContent = '正在抓取页面信息...';
    scrapeButton.disabled = true;

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const currentTab = tabs[0];
      chrome.tabs.sendMessage(currentTab.id, {
        action: 'scrapeProduct',
        url: currentTab.url
      }, (response) => {
        if (chrome.runtime.lastError || !response) {
          statusDiv.textContent = '错误: 无法在此页面上抓取。';
          scrapeButton.disabled = false;
          return;
        }

        if (response.success) {
          statusDiv.textContent = '抓取成功！正在同步到后台...';
          updateOrInsertBackend(response.data);
        } else {
          statusDiv.textContent = `抓取失败: ${response.error}`;
          scrapeButton.disabled = false;
        }
      });
    });
  });

  /* ---------- 同步到后台 ---------- */
  async function updateOrInsertBackend(scrapedData) {
    const backendUrl = 'http://127.0.0.1:8000/api/products';

    // 1. 先取 token
    chrome.storage.sync.get('authToken', async (result) => {
      const token = result.authToken;
      if (!token) {
        statusDiv.textContent = '❌ 请先前往插件“设置”页填写 Token！';
        scrapeButton.disabled = false;
        return;
      }

      // 2. 构造请求体
      const payload = {
        pid: scrapedData.pid,
        name: scrapedData.name,
        image: scrapedData.image,
        price: scrapedData.price,
        shop_name: 'TikTok Scraped',
        sales: 0,
        commission_rate: '0%',
        free_sample: false,
        description: 'Scraped from TikTok page.'
      };

      // 3. 公共请求头
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      try {
        // 3.1 先尝试 POST 新增
        const createResponse = await fetch(backendUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        });

        if (createResponse.ok) {
          statusDiv.textContent = '✅ 成功新增商品到后台！';
          return;
        }

        if (createResponse.status === 400) {
          statusDiv.textContent = 'PID 已存在，正在尝试更新...';

          // 3.2 已存在则 PUT 更新
          const updateResponse = await fetch(`${backendUrl}/pid/${scrapedData.pid}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({
              name: scrapedData.name,
              image: scrapedData.image,
              price: scrapedData.price
            })
          });

          if (updateResponse.ok) {
            statusDiv.textContent = '✅ 成功更新了已有商品的信息！';
          } else {
            const updateError = await updateResponse.json();
            throw new Error(`更新失败: ${JSON.stringify(updateError.detail || updateError)}`);
          }
        } else {
          const errorResult = await createResponse.json();
          throw new Error(`发生未知网络错误: ${JSON.stringify(errorResult.detail || errorResult)}`);
        }
      } catch (err) {
        statusDiv.textContent = `❌ 操作失败: ${err.message || err}`;
      } finally {
        scrapeButton.disabled = false;
      }
    });
  }
});