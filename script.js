// George Fernando portfolio: menu, theme, client list, lead sheet, workflow list, screenshot viewer.
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Phone menu
  var menu = $(".menu"), nav = $(".drawer");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open);
    menu.textContent = open ? "Close" : "Menu";
  }
  menu.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });

  // Mark the section being read in the sidebar
  var links = $$(".side nav a");
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) {
        if (a.getAttribute("href") === "#" + e.target.id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-30% 0px -65% 0px" });
  $$("main > section").forEach(function (s) { seen.observe(s); });

  // Dark or light, remembered on this device
  $(".theme").addEventListener("click", function () {
    var root = document.documentElement, light = root.dataset.theme !== "light";
    if (light) root.dataset.theme = "light"; else delete root.dataset.theme;
    try { localStorage.theme = light ? "light" : "dark"; } catch (e) {}
  });

  // Moving client list
  var pause = $(".pause"), belt = $(".belt");
  pause.addEventListener("click", function () {
    var off = belt.classList.toggle("off");
    pause.setAttribute("aria-label", off ? "Move the list" : "Pause the moving list");
    $("use", pause).setAttribute("href", off ? "#play" : "#pause");
  });

  // Lead sheet: the four steps of the method
  var book = $(".book"), explain = $(".explain"), steps = $$(".steps button");
  var counts = ["6 raw rows", "4 good, 2 removed", "4 rows, details added", "4 rows, ready for your CRM"];
  function setStep(n) {
    book.setAttribute("data-step", n);
    steps.forEach(function (b, i) { b.setAttribute("aria-pressed", i + 1 === n); });
    explain.textContent = steps[n - 1].getAttribute("data-text");
    $(".count").textContent = counts[n - 1];
  }
  var touched = false;
  steps.forEach(function (b, i) {
    b.addEventListener("click", function () { touched = true; setStep(i + 1); });
  });
  if (!reduce) {
    setStep(1); // show the raw list first, then check it once
    setTimeout(function () { if (!touched) setStep(2); }, 1800);
  }

  // Workflows: one open at a time
  var flowBtns = $$(".flows > button");
  var wide = matchMedia("(min-width: 821px)");
  function openFlow(btn, toggle) {
    var close = toggle && !wide.matches && btn.getAttribute("aria-expanded") === "true";
    flowBtns.forEach(function (b) {
      var on = b === btn && !close;
      b.setAttribute("aria-expanded", on);
      document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
    });
  }
  flowBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      openFlow(b, true);
      if (!wide.matches && b.getBoundingClientRect().top < 70) b.scrollIntoView();
    });
  });
  openFlow(flowBtns[0]);
  // Links such as #wf-lead-intake open the right workflow
  function fromHash() {
    var b = /^#wf-/.test(location.hash) && document.getElementById(location.hash.slice(1));
    if (b) { openFlow(b); b.scrollIntoView(); }
  }
  addEventListener("hashchange", fromHash);
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#wf-"]');
    if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); fromHash(); }
  });
  fromHash();

  // Screenshot viewer. data-shots="file.webp|Caption||file2.webp|Caption 2"
  var dlg = $("dialog"), big = $("#big"), cap = $(".bar p"), prev = $("#prev"), next = $("#next");
  var shots = [], at = 0;
  function show(i) {
    at = (i + shots.length) % shots.length;
    big.src = "assets/web/" + shots[at][0];
    big.alt = shots[at][1];
    cap.textContent = shots[at][1] + (shots.length > 1 ? " (" + (at + 1) + " of " + shots.length + ")" : "");
    prev.hidden = next.hidden = shots.length < 2;
  }
  $$(".shot").forEach(function (b) {
    b.addEventListener("click", function () {
      shots = b.getAttribute("data-shots").split("||").map(function (s) { return s.split("|"); });
      show(0);
      dlg.showModal();
    });
  });
  prev.addEventListener("click", function () { show(at - 1); });
  next.addEventListener("click", function () { show(at + 1); });
  $("#close").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", function (e) {
    if (shots.length < 2) return;
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });

  // Copy email
  var copy = $(".copy");
  if (navigator.clipboard) copy.addEventListener("click", function () {
    navigator.clipboard.writeText("jezfernando1233@gmail.com").then(function () { copy.textContent = "Copied"; });
  }); else copy.hidden = true;
})();
