// Plays each section's entrance once, the first time it scrolls into view.
(function () {
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("seen"); });
    return;
  }
  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      // Also show anything already scrolled past, so a jump never leaves a gap.
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
      entry.target.classList.add("seen");
      watcher.unobserve(entry.target);
    });
  }, { threshold: 0.05, rootMargin: "0px 0px -6% 0px" });
  items.forEach(function (el) { watcher.observe(el); });
})();
