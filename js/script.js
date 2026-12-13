/* ==========================================================
   RuralRide Rwanda - JavaScript
   Features:
   1. Mobile menu toggle
   2. Route search + filter (routes.html)
   3. Fare calculator (routes.html)
   4. FAQ accordion (contact.html)
   5. Contact / report form validation + success message
   6. Animated statistics counters (index.html)
   7. Back-to-top button
   ========================================================== */

/* ---------- Sample route data (demonstration purposes) ---------- */
const routes = [
  { from: "Huye", to: "Gisagara", district: "Gisagara", type: "bus", km: 25, fare: 800, time: "40 min", freq: "Every 30 min" },
  { from: "Huye", to: "Kibeho", district: "Nyaruguru", type: "bus", km: 45, fare: 1500, time: "1 h 15 min", freq: "Every hour" },
  { from: "Huye", to: "Nyanza", district: "Nyanza", type: "bus", km: 30, fare: 1000, time: "45 min", freq: "Every 20 min" },
  { from: "Huye", to: "Nyamagabe", district: "Nyamagabe", type: "van", km: 50, fare: 1800, time: "1 h 20 min", freq: "Every 45 min" },
  { from: "Gisagara", to: "Ndora Sector", district: "Gisagara", type: "moto", km: 12, fare: 1500, time: "25 min", freq: "On demand" },
  { from: "Nyaruguru", to: "Munini Sector", district: "Nyaruguru", type: "moto", km: 15, fare: 2000, time: "35 min", freq: "On demand" },
  { from: "Nyanza", to: "Busasamana", district: "Nyanza", type: "bike", km: 8, fare: 600, time: "30 min", freq: "On demand" },
  { from: "Muhanga", to: "Kabgayi Village", district: "Muhanga", type: "bus", km: 10, fare: 400, time: "20 min", freq: "Every 15 min" },
  { from: "Nyamagabe", to: "Gasaka", district: "Nyamagabe", type: "van", km: 28, fare: 1200, time: "50 min", freq: "Every hour" },
  { from: "Musanze", to: "Burera Villages", district: "Burera", type: "van", km: 35, fare: 1400, time: "1 h", freq: "Every 40 min" },
  { from: "Rusizi", to: "Nyakabuye", district: "Rusizi", type: "moto", km: 18, fare: 2200, time: "35 min", freq: "On demand" },
  { from: "Rwamagana", to: "Gishari", district: "Rwamagana", type: "bike", km: 9, fare: 700, time: "35 min", freq: "On demand" }
];

const typeLabel = { bus: "Minibus", moto: "Moto-taxi", van: "Shared van", bike: "Bicycle taxi" };
// Price per km used by the fare calculator (RWF)
const ratePerKm = { bus: 32, moto: 120, van: 36, bike: 75 };

/* ---------- 1. Mobile menu ---------- */
const menuBtn = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
if (menuBtn && navLinks) {
  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", navLinks.classList.contains("open"));
  });
}

/* ---------- 2. Route search & filter ---------- */
const routeBody = document.getElementById("routeBody");
if (routeBody) {
  const searchInput = document.getElementById("searchInput");
  const districtSel = document.getElementById("districtFilter");
  const typeSel = document.getElementById("typeFilter");
  const resetBtn = document.getElementById("resetFilters");
  const countEl = document.getElementById("resultCount");

  // Fill district dropdown dynamically from the data
  [...new Set(routes.map(r => r.district))].sort().forEach(d => {
    const opt = document.createElement("option");
    opt.value = d; opt.textContent = d;
    districtSel.appendChild(opt);
  });

  function renderRoutes() {
    const q = searchInput.value.trim().toLowerCase();
    const filtered = routes.filter(r =>
      (`${r.from} ${r.to}`.toLowerCase().includes(q)) &&
      (districtSel.value === "all" || r.district === districtSel.value) &&
      (typeSel.value === "all" || r.type === typeSel.value)
    );

    routeBody.innerHTML = filtered.length
      ? filtered.map(r => `
        <tr>
          <td><strong>${r.from}</strong> → ${r.to}</td>
          <td>${r.district}</td>
          <td><span class="badge ${r.type}">${typeLabel[r.type]}</span></td>
          <td>${r.km} km</td>
          <td>${r.time}</td>
          <td>${r.freq}</td>
          <td><strong>${r.fare.toLocaleString()} RWF</strong></td>
        </tr>`).join("")
      : `<tr><td colspan="7" class="empty">No routes found. Try another search.</td></tr>`;

    countEl.textContent = `Showing ${filtered.length} of ${routes.length} routes`;
  }

  [searchInput, districtSel, typeSel].forEach(el => el.addEventListener("input", renderRoutes));
  resetBtn.addEventListener("click", () => {
    searchInput.value = ""; districtSel.value = "all"; typeSel.value = "all"; renderRoutes();
  });
  renderRoutes();
}

/* ---------- 3. Fare calculator ---------- */
const calcForm = document.getElementById("calcForm");
if (calcForm) {
  calcForm.addEventListener("submit", e => {
    e.preventDefault();
    const km = parseFloat(document.getElementById("distance").value);
    const people = parseInt(document.getElementById("passengers").value, 10);
    const type = document.getElementById("vehicle").value;
    const out = document.getElementById("calcResult");

    if (isNaN(km) || km <= 0 || isNaN(people) || people < 1) {
      out.className = "calc-result show";
      out.innerHTML = "⚠️ Please enter a valid distance and number of passengers.";
      return;
    }
    // Moto and bicycle taxis carry one passenger per vehicle
    const perPerson = Math.max(300, Math.round((km * ratePerKm[type]) / 50) * 50);
    const total = perPerson * people;
    out.className = "calc-result show";
    out.innerHTML = `
      <p>${typeLabel[type]} • ${km} km • ${people} passenger(s)</p>
      <div class="total">${total.toLocaleString()} RWF</div>
      <p style="margin:6px 0 0">≈ ${perPerson.toLocaleString()} RWF per person. Estimate only — real fares may vary.</p>`;
  });
}

/* ---------- 4. FAQ accordion ---------- */
document.querySelectorAll(".faq-q").forEach(btn => {
  btn.addEventListener("click", () => {
    const item = btn.parentElement;
    const wasOpen = item.classList.contains("open");
    document.querySelectorAll(".faq-item").forEach(i => i.classList.remove("open")); // one open at a time
    if (!wasOpen) item.classList.add("open");
  });
});

/* ---------- 5. Form validation ---------- */
const contactForm = document.getElementById("contactForm");
if (contactForm) {
  const rules = {
    fullName: v => v.trim().length >= 3,
    phone: v => /^(\+?250|0)?7[2389]\d{7}$/.test(v.replace(/\s+/g, "")),
    email: v => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), // optional
    topic: v => v !== "",
    message: v => v.trim().length >= 15
  };

  const validateField = id => {
    const field = document.getElementById(id);
    const ok = rules[id](field.value);
    field.parentElement.classList.toggle("invalid", !ok);
    return ok;
  };

  Object.keys(rules).forEach(id =>
    document.getElementById(id).addEventListener("blur", () => validateField(id))
  );

  contactForm.addEventListener("submit", e => {
    e.preventDefault();
    const allValid = Object.keys(rules).map(validateField).every(Boolean);
    const box = document.getElementById("formSuccess");
    if (allValid) {
      const name = document.getElementById("fullName").value.trim().split(" ")[0];
      box.textContent = `✅ Thank you, ${name}! Your message has been received. We will contact you soon.`;
      box.classList.add("show");
      contactForm.reset();
    } else {
      box.classList.remove("show");
    }
  });
}

/* ---------- 6. Animated counters ---------- */
document.querySelectorAll("[data-count]").forEach(el => {
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    let current = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.round(current) + suffix;
    }, 20);
  });
  observer.observe(el);
});

/* ---------- 7. Back-to-top ---------- */
const topBtn = document.getElementById("toTop");
if (topBtn) {
  window.addEventListener("scroll", () => topBtn.classList.toggle("show", window.scrollY > 400));
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}
