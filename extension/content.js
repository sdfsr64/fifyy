const HOOK_ID = "timer-speed-lab-hook";

const PAGE_HOOK = `
(function () {
  if (window.__timerSpeedLabHooked) return;
  window.__timerSpeedLabHooked = true;
  var nativeSetInterval = window.setInterval.bind(window);
  var nativeSetTimeout = window.setTimeout.bind(window);
  function currentSpeed() {
    var raw = document.documentElement.dataset.timerSpeed;
    var speed = parseFloat(raw);
    return isFinite(speed) && speed > 0 ? speed : 1;
  }
  function scale(delay) {
    var d = Number(delay) || 0;
    return Math.max(1, Math.round(d / currentSpeed()));
  }
  window.setInterval = function (fn, delay) {
    var args = Array.prototype.slice.call(arguments, 2);
    return nativeSetInterval.apply(null, [fn, scale(delay)].concat(args));
  };
  window.setTimeout = function (fn, delay) {
    var args = Array.prototype.slice.call(arguments, 2);
    return nativeSetTimeout.apply(null, [fn, scale(delay)].concat(args));
  };
})();
`;

function readSpeed() {
  try {
    const raw = parseFloat(localStorage.getItem("timerSpeed"));
    return isFinite(raw) && raw > 0 ? raw : 1;
  } catch (e) {
    return 1;
  }
}

function injectPageHook(speed) {
  if (!document.documentElement || document.getElementById(HOOK_ID)) return;
  document.documentElement.dataset.timerSpeed = String(speed);
  const s = document.createElement("script");
  s.id = HOOK_ID;
  s.textContent = PAGE_HOOK;
  document.documentElement.appendChild(s);
  s.remove();
}

injectPageHook(readSpeed());
