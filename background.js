// Create context menu items when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  console.log("LLM Extension Installed!");

  chrome.contextMenus.create({
    id: "rephrase",
    title: "Rephrase with LLM",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: "translate",
    title: "Translate with LLM",
    contexts: ["selection"]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.selectionText) return;

  const action = info.menuItemId; // "translate" or "rephrase"
  const text = info.selectionText;

  try {
    // Call backend API
    const url = `http://127.0.0.1:5000/${action}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
    const data = await response.json();
    const result = data.result;

    // Copy result to clipboard
    await navigator.clipboard.writeText(result);

    // Show a small alert in the page
    if (tab && tab.id) {
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (msg) => alert(msg),
        args: [`${action.charAt(0).toUpperCase() + action.slice(1)} result copied to clipboard:\n${result}`]
      });
    }

  } catch (err) {
    console.error(err);
    if (tab && tab.id) {
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => alert("Error calling backend for context menu")
      });
    }
  }
});
