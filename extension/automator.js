// automator.js (通信稳定版 v7)

function setupUI() {
    if (document.getElementById('auto-scrape-btn')) return;

    const targetContainer = document.querySelector('div[style*="margin-bottom: 24px"]');
    if (!targetContainer) {
        setTimeout(setupUI, 1000);
        return;
    }

    // URL模板输入区域
    const urlTemplateContainer = document.createElement('div');
    urlTemplateContainer.style.cssText = `margin: 20px 0; padding: 15px; border: 1px solid #d9d9d9; border-radius: 8px; background-color: #fafafa;`;
    const urlLabel = document.createElement('label');
    urlLabel.htmlFor = 'url-template-input';
    urlLabel.textContent = 'TikTok 商品URL模板:';
    urlLabel.style.cssText = `font-weight: bold; margin-right: 10px;`;
    const urlInput = document.createElement('input');
    urlInput.id = 'url-template-input';
    urlInput.type = 'text';
    urlInput.placeholder = '例如: https://www.tiktok.com/shop/pdp/some-text/{pid}';
    urlInput.style.cssText = `width: 450px; padding: 8px; border: 1px solid #ccc; border-radius: 4px;`;
    urlTemplateContainer.appendChild(urlLabel);
    urlTemplateContainer.appendChild(urlInput);

    // 操作按钮容器
    const actionContainer = document.createElement('div');
    actionContainer.style.cssText = `display: flex; align-items: center; gap: 10px;`;
    
    const startButton = document.createElement('button');
    startButton.id = 'auto-scrape-btn';
    startButton.textContent = '开始全站自动化抓取';
    startButton.style.cssText = `padding: 10px 20px; border: 1px solid #28a745; border-radius: 6px; color: #28a745; font-weight: bold; cursor: pointer; background: white; font-size: 14px;`;
    
    const stopButton = document.createElement('button');
    stopButton.id = 'auto-stop-btn';
    stopButton.textContent = '停止';
    stopButton.style.cssText = `padding: 10px 20px; border: 1px solid #dc3545; border-radius: 6px; color: #dc3545; font-weight: bold; cursor: pointer; background: white; font-size: 14px; display: none;`;

    const statusDiv = document.createElement('div');
    statusDiv.id = 'auto-scrape-status';
    statusDiv.style.cssText = `margin-left: 16px; color: #002FA7; font-weight: bold;`;
    
    actionContainer.appendChild(startButton);
    actionContainer.appendChild(stopButton);
    actionContainer.appendChild(statusDiv);

    targetContainer.parentNode.insertBefore(urlTemplateContainer, targetContainer.nextSibling);
    targetContainer.parentNode.insertBefore(actionContainer, urlTemplateContainer.nextSibling);

    startButton.addEventListener('click', startAutomationProcess);
    stopButton.addEventListener('click', stopAutomationProcess);
}

// 检查通信是否正常的函数
function checkConnection(callback) {
    // 使用一个简单的 ping-pong 机制来检查连接
    chrome.runtime.sendMessage({ action: 'ping' }, (response) => {
        if (chrome.runtime.lastError) {
            console.error("通信检查失败:", chrome.runtime.lastError.message);
            alert("通信失败！\n\n这通常是因为插件刚刚被更新或重启了。\n\n请点击“确定”并刷新此页面，然后重试。");
            return;
        }
        // 如果连接正常，执行回调函数
        if (response && response.status === 'pong') {
            callback();
        }
    });
}

function startAutomationProcess() {
    checkConnection(() => {
        const statusDiv = document.getElementById('auto-scrape-status');
        const urlTemplate = document.getElementById('url-template-input').value;

        if (!urlTemplate || !urlTemplate.includes('{pid}')) {
            statusDiv.textContent = '错误：请填写正确的URL模板，且必须包含 {pid} 作为占位符！';
            return;
        }

        statusDiv.textContent = '正在收集第一页的PID...';
        const pids = collectPids();
        if (pids.length === 0) {
            statusDiv.textContent = '错误：在此页面上找不到任何PID。';
            return;
        }
        
        chrome.runtime.sendMessage({
            action: 'startAutomation',
            pids: pids,
            urlTemplate: urlTemplate
        }, (response) => {
            if (chrome.runtime.lastError) return; // 错误已在 checkConnection 中处理
            if (response && response.status === 'started') {
                toggleButtons(true);
                statusDiv.textContent = '任务已启动，请勿关闭此页面。';
            }
        });
    });
}

function stopAutomationProcess() {
    checkConnection(() => {
        chrome.runtime.sendMessage({ action: 'stopAutomation' });
    });
}

function collectPids() {
    const pidElements = document.querySelectorAll('table tbody tr td:first-child');
    return Array.from(pidElements).map(td => td.textContent.trim());
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    const statusDiv = document.getElementById('auto-scrape-status');
    if (request.action === 'updateStatus') {
        if (statusDiv) statusDiv.textContent = request.message;
        if (request.message.includes('完成') || request.message.includes('停止') || request.message.includes('错误')) {
            toggleButtons(false);
        }
    } else if (request.action === 'requestNextPage') {
        handlePagination();
    }
});

function toggleButtons(isProcessing) {
    const startBtn = document.getElementById('auto-scrape-btn');
    const stopBtn = document.getElementById('auto-stop-btn');
    startBtn.style.display = isProcessing ? 'none' : 'inline-block';
    stopBtn.style.display = isProcessing ? 'inline-block' : 'none';
}

function handlePagination() {
    const nextPageButton = Array.from(document.querySelectorAll('button')).find(btn => btn.textContent === '下一页');
    if (!nextPageButton || nextPageButton.disabled) {
        chrome.runtime.sendMessage({ action: 'automationComplete' });
        return;
    }
    const tableBody = document.querySelector('table tbody');
    const observer = new MutationObserver(() => {
        observer.disconnect();
        const newPids = collectPids();
        chrome.runtime.sendMessage({ action: 'processNewPage', pids: newPids });
    });
    observer.observe(tableBody, { childList: true, subtree: true });
    nextPageButton.click();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupUI);
} else {
    setupUI();
}
