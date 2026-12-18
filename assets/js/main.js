document.documentElement.classList.add("js");

/* ---------- nav ---------- */
(function () {
  var nav = document.querySelector(".nav");
  if (!nav) return;
  var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 20); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  var btn = nav.querySelector(".menu-btn");
  if (btn) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      btn.textContent = open ? "Close" : "Menu";
    });
    nav.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); btn.textContent = "Menu"; btn.setAttribute("aria-expanded", false); });
    });
  }
})();

/* ---------- videos ---------- */
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

function videoCard(v, big) {
  return '<article class="video' + (big ? " big" : "") + '" data-id="' + esc(v.id) + '" tabindex="0" role="button" aria-label="Play ' + esc(v.title) + '">' +
    '<div class="frame"><img loading="lazy" src="https://i.ytimg.com/vi/' + esc(v.id) + '/hqdefault.jpg" alt="' + esc(v.title) + ' — ' + esc(v.client) + '"><div class="play"></div></div>' +
    '<div class="meta"><b>' + esc(v.title) + '</b><span>' + esc(v.client) + '</span></div></article>';
}

function upgradeThumb(img, id) {
  // use the sharper thumbnail when YouTube has one
  var hi = new Image();
  hi.onload = function () { if (hi.naturalWidth > 200) img.src = hi.src; };
  hi.src = "https://i.ytimg.com/vi/" + id + "/maxresdefault.jpg";
}

function renderCategories() {
  if (!window.VIDEOS) return;
  document.querySelectorAll("[data-cat]").forEach(function (box) {
    var list = window.VIDEOS[box.dataset.cat] || [];
    var cols = box.dataset.cols || "3";
    var visible = parseInt(box.dataset.show || "99", 10);
    var html = "";
    var rest = list;
    if (box.dataset.spotlight) {
      var feats = list.filter(function (v) { return v.feature; }).slice(0, 3);
      rest = list.filter(function (v) { return feats.indexOf(v) < 0; });
      if (feats.length) {
        html += '<div class="spotlight">' + videoCard(feats[0], true) +
          '<div class="spotlight-side">' + feats.slice(1).map(function (v) { return videoCard(v); }).join("") + "</div></div>";
      }
    }
    html += '<div class="grid grid-' + cols + '">' + rest.map(function (v, i) {
      var card = videoCard(v);
      return i >= visible ? card.replace('class="video', 'class="hidden-more video') : card;
    }).join("") + "</div>";
    if (rest.length > visible) {
      html += '<button class="btn btn-ghost show-more" type="button">Show all ' + list.length + ' <span class="arrow">↓</span></button>';
    }
    box.innerHTML = html;
    var count = box.parentElement.querySelector(".count");
    if (count) count.textContent = list.length + " projects";
    var more = box.querySelector(".show-more");
    if (more) more.addEventListener("click", function () {
      box.querySelectorAll(".hidden-more").forEach(function (el) { el.classList.remove("hidden-more"); });
      more.remove();
    });
  });

  document.querySelectorAll(".video").forEach(function (card) {
    upgradeThumb(card.querySelector("img"), card.dataset.id);
    var play = function () {
      if (card.classList.contains("playing")) return;
      card.classList.add("playing");
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + card.dataset.id + "?autoplay=1&rel=0&modestbranding=1";
      f.title = card.getAttribute("aria-label");
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.allowFullscreen = true;
      card.querySelector(".frame").appendChild(f);
    };
    card.addEventListener("click", play);
    card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); } });
  });
}
renderCategories();

/* ---------- reveal on scroll ---------- */
(function () {
  var els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  els.forEach(function (e) { io.observe(e); });
})();

/* ---------- lightbox (case study images) ---------- */
(function () {
  var imgs = document.querySelectorAll("[data-zoom]");
  if (!imgs.length) return;
  var box = document.createElement("div");
  box.className = "lightbox";
  box.innerHTML = '<img alt="">';
  document.body.appendChild(box);
  var big = box.querySelector("img");
  imgs.forEach(function (el) {
    el.addEventListener("click", function () {
      var img = el.tagName === "IMG" ? el : el.querySelector("img");
      big.src = el.dataset.zoom || img.src;
      big.alt = img.alt;
      box.classList.add("on");
    });
  });
  var close = function () { box.classList.remove("on"); };
  box.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
})();

/* ---------- year ---------- */
document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
