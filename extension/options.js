const tokenInput = document.getElementById('tokenInput');
const saveBtn = document.getElementById('saveBtn');
const statusDiv = document.getElementById('status');

// 页面加载时，尝试读取并显示已保存的Token
chrome.storage.sync.get('authToken', (data) => {
  if (data.authToken) {
    tokenInput.value = data.authToken;
  }
});

// 点击保存按钮时，将输入框中的值存入插件的存储区
saveBtn.addEventListener('click', () => {
  const token = tokenInput.value;
  chrome.storage.sync.set({ authToken: token }, () => {
    statusDiv.textContent = 'Token 已保存！';
    setTimeout(() => { statusDiv.textContent = ''; }, 2000);
  });
});