const select = document.getElementById("speed");

async function activeTabId() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab && tab.id;
}

async function init() {
  const tabId = await activeTabId();
  if (tabId == null) return;
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId },
    func: () => localStorage.getItem("timerSpeed") || "1"
  });
  const speed = parseFloat(result);
  select.value = String(isFinite(speed) && speed > 0 ? speed : 1);
}

select.addEventListener("change", async () => {
  const speed = parseFloat(select.value);
  const tabId = await activeTabId();
  if (tabId == null) return;
  await chrome.scripting.executeScript({
    target: { tabId },
    func: (value) => {
      localStorage.setItem("timerSpeed", String(value));
      if (document.documentElement) {
        document.documentElement.dataset.timerSpeed = String(value);
      }
    },
    args: [speed]
  });
});

init();
