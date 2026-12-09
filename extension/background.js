// background.js (最终修正版 v11)

let pidQueue = [];
let workerTabId = null;
let urlTemplate = '';
let isAutomationRunning = false;
const ALARM_NAME = 'tiktok_scrape_alarm';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // vvv 核心修正：添加对 'ping' 的响应 vvv
  if (request.action === 'ping') {
    console.log('Received ping, sending pong.');
    sendResponse({ status: 'pong' });
    return true; // 保持通道开放以发送响应
  }
  // ^^^ --------------------------------- ^^^

  if (!isAutomationRunning && request.action !== 'startAutomation') {
    return true;
  }

  switch (request.action) {
    case 'startAutomation':
      isAutomationRunning = true;
      pidQueue = request.pids;
      urlTemplate = request.urlTemplate;
      console.log(`自动化启动，首批 ${pidQueue.length} 个 PID。`);
      findWorkerTabAndStart();
      sendResponse({ status: 'started' }); // 确保回复，让UI可以更新
      break;
    
    case 'stopAutomation':
      console.log('收到停止指令。');
      stopAutomation('任务已手动停止。');
      break;

    case 'processNewPage':
      console.log(`收到新一页的 ${request.pids.length} 个 PID。`);
      pidQueue.push(...request.pids);
      processNextPid();
      break;

    case 'automationComplete':
      console.log('所有页面处理完毕。');
      stopAutomation('✅ 所有页面处理完成！');
      break;
  }
  return true; // 对异步操作保持通道开放
});

async function findWorkerTabAndStart() {
  const tabs = await chrome.tabs.query({ url: "https://www.tiktok.com/*" });
  if (tabs.length > 0) {
    workerTabId = tabs[0].id;
    console.log(`找到工作标签页: ${workerTabId}`);
    updateBackendStatus(`已锁定工作页面，开始处理...`);
    processNextPid();
  } else {
    stopAutomation('错误：请先手动打开一个TikTok页面！');
  }
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    processNextPid();
  }
});

function stopAutomation(finalMessage) {
  if (!isAutomationRunning) return;
  isAutomationRunning = false;
  pidQueue = [];
  workerTabId = null;
  chrome.alarms.clear(ALARM_NAME);
  console.log(`自动化已停止。原因: ${finalMessage}`);
  updateBackendStatus(finalMessage);
}

function scheduleNextRun() {
    if (isAutomationRunning) {
        chrome.alarms.create(ALARM_NAME, { delayInMinutes: 5 / 60 });
    }
}

function processNextPid() {
  if (!isAutomationRunning) return;

  if (pidQueue.length === 0) {
    console.log('当前页处理完毕，请求翻页。');
    updateBackendStatus('当前页处理完毕，正在翻页...');
    chrome.alarms.clear(ALARM_NAME);
    chrome.tabs.query({ url: 'http://127.0.0.1:5173/*' }, (tabs) => {
      if (tabs.length > 0) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'requestNextPage' });
      }
    });
    return;
  }

  const pid = pidQueue.shift();
  chrome.tabs.get(workerTabId, (tab) => {
    if (chrome.runtime.lastError || !tab) {
      stopAutomation('错误：TikTok工作页面已关闭，任务中止！');
      return;
    }
    
    const targetUrl = urlTemplate.replace('{pid}', pid);
    updateBackendStatus(`(队列 ${pidQueue.length}) 加载: ${pid}`);

    const processTimeout = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(listener);
      updateBackendStatus(`超时: PID ${pid} 加载失败，已跳过。`);
      scheduleNextRun();
    }, 25000);

    const listener = (tabId, changeInfo, updatedTab) => {
      if (tabId === workerTabId && changeInfo.status === 'complete' && updatedTab.url.includes(pid)) {
        clearTimeout(processTimeout);
        chrome.tabs.onUpdated.removeListener(listener);
        setTimeout(() => triggerScrape(tabId, updatedTab.url), 2000);
      }
    };
    chrome.tabs.onUpdated.addListener(listener);
    chrome.tabs.update(workerTabId, { url: targetUrl, active: false });
  });
}

function triggerScrape(tabId, url) {
  chrome.tabs.sendMessage(tabId, { action: 'scrapeProduct', url: url }, (response) => {
    const pidMatch = url.match(/(\d{18,})/);
    const currentPid = pidMatch ? pidMatch[0] : '未知PID';

    if (chrome.runtime.lastError || !response) {
      updateBackendStatus(`处理 ${currentPid} 失败: ${chrome.runtime.lastError.message}`);
    } else if (response.success) {
      updateOrInsertBackend(response.data);
    } else {
      updateBackendStatus(`处理 ${currentPid} 失败: ${response.error}`);
    }
    scheduleNextRun();
  });
}

async function updateOrInsertBackend(scrapedData) {
    const backendUrl = 'http://127.0.0.1:8000/api/products';
    const tokenData = await chrome.storage.sync.get('authToken');
    const token = tokenData.authToken;
    if (!token) {
        stopAutomation('错误: 未设置Token! 任务中止。');
        return;
    }
    const payload = {
        pid: scrapedData.pid, name: scrapedData.name, image: scrapedData.image,
        price: scrapedData.price, shop_name: 'TikTok Scraped', sales: 0,
        commission_rate: '0%', free_sample: false,
        description: 'Scraped from TikTok page via automation.'
    };
    const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
    try {
        const createResponse = await fetch(backendUrl, { method: 'POST', headers, body: JSON.stringify(payload) });
        if (createResponse.ok) {
             console.log(`同步 ${scrapedData.pid} 成功 (新增)`);
        } else if (createResponse.status === 400) {
            const updateResponse = await fetch(`${backendUrl}/pid/${scrapedData.pid}`, {
                method: 'PUT', headers,
                body: JSON.stringify({ name: scrapedData.name, image: scrapedData.image, price: scrapedData.price })
            });
            if (!updateResponse.ok) throw new Error('更新失败');
             console.log(`同步 ${scrapedData.pid} 成功 (更新)`);
        } else { throw new Error('同步失败'); }
    } catch (err) {
        updateBackendStatus(`同步 ${scrapedData.pid} 失败: ${err.message}`);
    }
}

function updateBackendStatus(message) {
  chrome.tabs.query({ url: 'http://127.0.0.1:5173/*' }, (tabs) => {
    if (tabs.length > 0) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'updateStatus', message: message });
    }
  });
}
