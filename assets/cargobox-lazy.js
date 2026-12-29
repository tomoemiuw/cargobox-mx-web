/* Load below-the-fold images only when they approach the viewport. */
(function () {
  "use strict";
  function hydrate(img) {
    var srcset = img.getAttribute("data-srcset");
    var src = img.getAttribute("data-src");
    if (srcset) {
      img.setAttribute("srcset", srcset);
      img.removeAttribute("data-srcset");
    }
    if (src) {
      img.setAttribute("src", src);
      img.removeAttribute("data-src");
    }
  }
  function boot() {
    var imgs = Array.prototype.slice.call(document.querySelectorAll("img[data-src], img[data-srcset]"));
    if (!imgs.length) return;
    if (!("IntersectionObserver" in window)) {
      imgs.forEach(hydrate);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        hydrate(entry.target);
        io.unobserve(entry.target);
      });
    }, { rootMargin: "160px 0px" });
    imgs.forEach(function (img) { io.observe(img); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
