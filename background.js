// Background script

chrome.runtime.onInstalled.addListener(() => {
  console.log('Text Captcha Auto-Fill eklentisi kuruldu');
});

// Mesaj dinleyici
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scanCaptcha') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'detectCaptcha' });
    });
  }
});