// 首屏时钟、日期，以及副标题打字光标。
(function () {
  const dateEl = document.querySelector("[data-clock-date]");
  const timeEl = document.querySelector("[data-clock-time]");
  const week = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

  function pad(n) { return String(n).padStart(2, "0"); }

  function tick() {
    const now = new Date();
    if (dateEl) {
      dateEl.textContent = week[now.getDay()] + " · " + (now.getMonth() + 1) + "月" + now.getDate() + "日 " + now.getFullYear();
      dateEl.setAttribute("datetime", now.toISOString());
    }
    if (timeEl) {
      timeEl.textContent = pad(now.getHours()) + ":" + pad(now.getMinutes());
      timeEl.setAttribute("datetime", pad(now.getHours()) + ":" + pad(now.getMinutes()));
    }
  }

  if (dateEl || timeEl) {
    tick();
    setInterval(tick, 1000);
  }
})();
