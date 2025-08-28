const input = document.getElementById("inputText");
const toast = document.getElementById("toast");

let undoStack = [];
let redoStack = [];

// Utility: show toast message
function showToast(msg) {
  toast.textContent = msg;
  toast.className = "show";
  setTimeout(() => { toast.className = toast.className.replace("show", ""); }, 3000);
}

// Push current state to undo stack
function pushUndo() {
  undoStack.push(input.value);
  if (undoStack.length > 50) undoStack.shift();
}

// Call LLM API (replace with your endpoint & API key)
async function callLLMAPI(action, text) {
  try {
    const response = await fetch("YOUR_LLM_API_ENDPOINT", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer YOUR_API_KEY"
      },
      body: JSON.stringify({ action, text })
    });

    const data = await response.json();
    return data.result; // adjust based on your API response
  } catch (err) {
    console.error(err);
    showToast("Error calling LLM API");
    return null;
  }
}

// Button Handlers
document.getElementById("translateBtn").addEventListener("click", async () => {
  const text = input.value.trim();
  if (!text) return showToast("Enter some text!");
  pushUndo();
  const result = await callLLMAPI("translate", text);
  if (result) input.value = result;
  showToast("Translation done");
});

document.getElementById("rephraseBtn").addEventListener("click", async () => {
  const text = input.value.trim();
  if (!text) return showToast("Enter some text!");
  pushUndo();
  const result = await callLLMAPI("rephrase", text);
  if (result) input.value = result;
  showToast("Rephrasing done");
});

document.getElementById("undoBtn").addEventListener("click", () => {
  if (undoStack.length) {
    redoStack.push(input.value);
    input.value = undoStack.pop();
    showToast("Undo done");
  }
});

document.getElementById("redoBtn").addEventListener("click", () => {
  if (redoStack.length) {
    undoStack.push(input.value);
    input.value = redoStack.pop();
    showToast("Redo done");
  }
});
