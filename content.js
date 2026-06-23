const api = globalThis.browser ?? globalThis.chrome;

let cachedConfig = null;
let cachedStats = null;

function getJobItems() {
  return Array.from(document.querySelectorAll("ul.resultlist li.item"));
}

function textFrom(root, selector) {
  const element = root.querySelector(selector);
  return (element?.textContent ?? "").trim();
}

function includesAnyKeyword(text, keywords) {
  const value = text.toLowerCase();
  return keywords.some((keyword) => value.includes(keyword.toLowerCase()));
}

async function loadConfig() {
  if (cachedConfig) {
    return cachedConfig;
  }

  const url = api.runtime.getURL("config.json");
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load config.json (${response.status})`);
  }

  const parsed = await response.json();
  cachedConfig = {
    jobtitle_exclude: Array.isArray(parsed.jobtitle_exclude) ? parsed.jobtitle_exclude : [],
    company_exclude: Array.isArray(parsed.company_exclude) ? parsed.company_exclude : []
  };
  return cachedConfig;
}

function hideItem(item) {
  if (item.dataset.jobagentHidden === "1") {
    return;
  }
  item.dataset.jobagentHidden = "1";
  item.dataset.jobagentPrevDisplay = item.style.display ?? "";
  item.style.display = "none";
}

function restoreItem(item) {
  if (item.dataset.jobagentHidden !== "1") {
    return;
  }
  item.style.display = item.dataset.jobagentPrevDisplay ?? "";
  delete item.dataset.jobagentPrevDisplay;
  delete item.dataset.jobagentHidden;
}

function computeLiveStats() {
  const items = getJobItems();
  const hidden = items.filter((item) => item.dataset.jobagentHidden === "1").length;
  return {
    originalTotal: items.length,
    currentTotal: items.length - hidden
  };
}

async function applyFilter() {
  const config = await loadConfig();
  const items = getJobItems();

  for (const item of items) {
    restoreItem(item);
  }

  for (const item of items) {
    const jobTitle = textFrom(item, ".jobtitle");
    const company = textFrom(item, ".company");
    const exclude =
      includesAnyKeyword(jobTitle, config.jobtitle_exclude) ||
      includesAnyKeyword(company, config.company_exclude);

    if (exclude) {
      hideItem(item);
    }
  }

  cachedStats = computeLiveStats();
  return cachedStats;
}

function undoFilter() {
  const items = getJobItems();
  for (const item of items) {
    restoreItem(item);
  }
  cachedStats = computeLiveStats();
  return cachedStats;
}

function getStats() {
  if (!cachedStats) {
    cachedStats = computeLiveStats();
  } else {
    const live = computeLiveStats();
    cachedStats = {
      originalTotal: live.originalTotal,
      currentTotal: live.currentTotal
    };
  }
  return cachedStats;
}

api.runtime.onMessage.addListener((message) => {
  if (!message?.type) {
    return undefined;
  }

  if (message.type === "APPLY_FILTER") {
    return applyFilter().catch((error) => ({
      error: error.message
    }));
  }

  if (message.type === "UNDO_FILTER") {
    return Promise.resolve(undoFilter());
  }

  if (message.type === "GET_STATS") {
    return Promise.resolve(getStats());
  }

  return undefined;
});
