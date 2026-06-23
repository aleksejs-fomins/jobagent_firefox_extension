const api = globalThis.browser ?? globalThis.chrome;

const statusText = document.getElementById("statusText");
const statsText = document.getElementById("statsText");
const filterBtn = document.getElementById("filterBtn");
const undoBtn = document.getElementById("undoBtn");

function setStatus(text) {
  statusText.textContent = text;
}

function setStats(stats) {
  statsText.textContent = `Original: ${stats.originalTotal} | After filter: ${stats.currentTotal}`;
}

async function getActiveTabId() {
  const tabs = await api.tabs.query({ active: true, currentWindow: true });
  return tabs?.[0]?.id ?? null;
}

async function sendToActiveTab(message) {
  const tabId = await getActiveTabId();
  if (!tabId) {
    throw new Error("No active tab available.");
  }
  return api.tabs.sendMessage(tabId, message);
}

async function refreshStats() {
  try {
    const response = await sendToActiveTab({ type: "GET_STATS" });
    if (response?.error) {
      setStatus(`Error: ${response.error}`);
      return;
    }
    if (!response) {
      setStatus("Open a jobagent.ch page first.");
      return;
    }
    setStats(response);
    setStatus("Ready.");
  } catch (_error) {
    setStatus("Open a jobagent.ch page first.");
  }
}

filterBtn.addEventListener("click", async () => {
  setStatus("Filtering...");
  try {
    const response = await sendToActiveTab({ type: "APPLY_FILTER" });
    if (response?.error) {
      setStatus(`Error: ${response.error}`);
      return;
    }
    setStats(response);
    setStatus("Filter applied.");
  } catch (_error) {
    setStatus("Open a jobagent.ch page first.");
  }
});

undoBtn.addEventListener("click", async () => {
  setStatus("Restoring...");
  try {
    const response = await sendToActiveTab({ type: "UNDO_FILTER" });
    if (response?.error) {
      setStatus(`Error: ${response.error}`);
      return;
    }
    setStats(response);
    setStatus("Original view restored.");
  } catch (_error) {
    setStatus("Open a jobagent.ch page first.");
  }
});

void refreshStats();
