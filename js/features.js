// ===== Shared helpers: storage, theme, WhatsApp, card hover details, validated forms =====
const $ = (sel) => document.querySelector(sel);
const WA = "923001234567"; // demo WhatsApp number (country code + number, no + or spaces). Replace with yours.
const wa = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
const esc = (s) =>
  String(s).replace(
    /['"<>&]/g,
    (c) =>
      ({ "'": "&#39;", '"': "&quot;", "<": "&lt;", ">": "&gt;", "&": "&amp;" })[
        c
      ],
  );
const num = (s) => +String(s).replace(/[^\d]/g, "");
const today = () => new Date().toISOString().slice(0, 10);

// Browser storage (private to this browser). Everything the admin sees comes from here.
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem("nz-" + k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem("nz-" + k, JSON.stringify(v));
    } catch (e) {}
  },
};
const saved = (k, d) => store.get(k, d);

// ---------- Theme toggle (Light / Dark) ----------
const root = document.documentElement;
if (store.get("theme", null)) root.dataset.theme = store.get("theme");
function toggleTheme() {
  const dark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
  store.set("theme", root.dataset.theme);
}

// ---------- Cards: details shown on hover (tap on phones) ----------
const PF = {
  Apartment: "Lift · Covered parking · 24/7 security",
  House: "Lawn · Garage · Servant quarter",
  Shop: "Main road · Shutters · Parking space",
  Office: "Open plan · Power backup · Parking",
  Plot: "Boundary wall · Registry ready · Street access",
};
const CF = {
  SUV: [50000, "Diesel, about 11 km/l"],
  Sedan: [30000, "Petrol, about 12 km/l"],
  Pickup: [50000, "Diesel, about 10 km/l"],
  Hatchback: [15000, "Petrol, about 18 km/l"],
};
const SV = [
  "Buying, selling and valuation support with full paperwork help.",
  "Flats, shops and offices on rent, agreements handled for you.",
  "Self drive or with a driver, daily and weekly rates.",
];
const TM = [
  "Leads the company and key client deals.",
  "Handles sales, viewings and client follow-ups.",
  "Supports daily operations and bookings.",
];
const waBtn = (msg) =>
  `<a class="btn wa" target="_blank" rel="noopener" href="${wa(msg)}">WhatsApp</a>`;

// Card deck: sideways cards with a timeline, arrows and click-to-open details
function card(name, img, tag, line, info, more, btns) {
  return `<article class="pc" tabindex="0" aria-expanded="false"><img src="${IMG[img]}" alt="${esc(name)}"><span class="tag">${esc(tag)}</span>
    <div class="cap"><h4>${esc(name)}</h4><b>${line}</b><p>${esc(info)}</p>
    <div class="more"><div><ul>${more.map((m) => `<li>${m}</li>`).join("")}</ul><div class="cta">${btns}</div></div></div></div></article>`;
}

function deck(el, html) {
  el.innerHTML = `<div class="rail">${html}</div><div class="line"></div><div class="ctl"><button aria-label="Previous">‹</button><span></span><button aria-label="Next">›</button></div>`;
  const rail = el.querySelector(".rail"),
    cards = [...rail.children],
    line = el.querySelector(".line"),
    [prev, next] = el.querySelectorAll(".ctl button");
  line.innerHTML = cards.map((c, i) => `<button aria-label="Card ${i + 1}"></button>`).join("");
  let at = Math.floor((cards.length - 1) / 2),
    timer;
  const mid = (c) => c.offsetLeft + c.offsetWidth / 2;
  const mark = (i) => {
    at = i;
    [...line.children].forEach((d, j) => d.classList.toggle("on", j === i));
    cards.forEach((c, j) => c.classList.toggle("cur", j === i));
    el.querySelector(".ctl span").textContent = cards.length ? `${i + 1} / ${cards.length}` : "Nothing listed yet";
    prev.disabled = i <= 0;
    next.disabled = i >= cards.length - 1;
  };
  const go = (i, how = "smooth") => {
    if (!cards[i]) return mark(0);
    rail.scrollTo({ left: mid(cards[i]) - rail.clientWidth / 2, behavior: how });
    mark(i);
  };
  prev.onclick = () => go(at - 1);
  next.onclick = () => go(at + 1);
  [...line.children].forEach((d, i) => (d.onclick = () => go(i)));
  const toggle = (c) => {
    const open = !c.classList.contains("open");
    cards.forEach((x) => {
      x.classList.toggle("open", x === c && open);
      x.setAttribute("aria-expanded", x === c && open);
    });
    go(cards.indexOf(c));
  };
  rail.onclick = (e) => {
    const c = e.target.closest(".pc");
    if (c && !e.target.closest("a, button")) toggle(c);
  };
  rail.onkeydown = (e) => {
    if (e.target.matches(".pc") && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      toggle(e.target);
    }
  };
  rail.onscroll = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const x = rail.scrollLeft + rail.clientWidth / 2;
      const d = cards.map((c) => Math.abs(mid(c) - x));
      if (d.length) mark(d.indexOf(Math.min(...d)));
    }, 120);
  };
  // also runs when a hidden page becomes visible
  el.ro?.disconnect();
  el.ro = new ResizeObserver(() => rail.clientWidth && go(at, "auto"));
  el.ro.observe(rail);
  mark(at);
}

function renderProperties(filter) {
  deck($("#plist"), PR.filter((p) => filter === "All" || p[1] === filter)
    .map((p) => card(p[0], p[5], p[2], esc(p[3]), p[4], [PF[p[1]] || "", "Viewing available 7 days a week"],
      `<button class="btn" data-act="visit" data-n="${esc(p[0])}">Book Visit</button>${waBtn("Hi, I am interested in: " + p[0])}`))
    .join(""));
}

function renderCars(filter) {
  deck($("#clist"), CR.filter((c) => filter === "All" || c[1] === filter)
    .map((c) => {
      const f = CF[c[1]] || [30000, ""];
      return card(c[0], c[4], c[1], `Rs ${esc(c[2])} / day`, c[3],
        [f[1], `Refundable deposit: Rs ${f[0].toLocaleString()}`, "With driver: +Rs 3,000 per day", "200 km/day, extra Rs 25/km"],
        `<button class="btn" data-act="book" data-n="${esc(c[0])}">Book Now</button>${waBtn("Hi, I want to rent: " + c[0])}`);
    })
    .join(""));
}

document
  .querySelectorAll(".sv")
  .forEach((s, i) =>
    s.insertAdjacentHTML("beforeend", `<div class="ov"><p>${SV[i]}</p></div>`),
  );
document
  .querySelectorAll(".tm .fr")
  .forEach((s, i) =>
    s.insertAdjacentHTML("beforeend", `<div class="ov"><p>${TM[i]}</p></div>`),
  );

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (b) {
    b.dataset.act === "visit" ? visit(b.dataset.n) : pickCar(b.dataset.n);
    return;
  }
  const c = e.target.closest(".sv, .fr");
  if (c && matchMedia("(hover: none)").matches && !e.target.closest("a"))
    c.classList.toggle("open");
});

// ---------- Floating WhatsApp button ----------
document.body.insertAdjacentHTML(
  "beforeend",
  `<a class="waf" target="_blank" rel="noopener" href="${wa("Hello M S Group, I need some information.")}">💬 WhatsApp</a>`,
);

// ---------- Saved form entries (admin reads these) ----------
const PRE = {
  "Car booking": "BK",
  "Property viewing": "PV",
  "Contact message": "CM",
  Subscriber: "SB",
};
function addSub(type, name, contact, info, amt = 0, dep = 0) {
  const subs = store.get("subs", []);
  const id = PRE[type] + "-" + (1001 + subs.length);
  subs.unshift({
    id,
    t: type,
    at: new Date().toISOString(),
    name,
    contact,
    info,
    amt,
    dep,
  });
  store.set("subs", subs);
  return id;
}

// ---------- Form generator with validation ----------
const RX = {
  name: /^[A-Za-z][A-Za-z .'-]{2,}$/,
  tel: /^(03\d{2}-?\d{7}|\+?923\d{9})$/,
  cnic: /^\d{5}-?\d{7}-?\d$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};

function fieldHtml(f) {
  const a = `name="${f.n}" ${f.id ? `id="${f.id}"` : ""} ${f.ph ? `placeholder="${f.ph}"` : ""} ${f.min ? `min="${f.min}"` : ""}`;
  if (f.t === "checkbox")
    return `<label class="f ck"><input type="checkbox" name="${f.n}"><span>${f.l}</span></label><small class="f" data-e="${f.n}"></small>`;
  const ctl =
    f.t === "select"
      ? `<select ${a}>${f.o.map((o) => `<option>${o}</option>`).join("")}</select>`
      : f.t === "textarea"
        ? `<textarea ${a}></textarea>`
        : `<input type="${f.t || "text"}" ${a}>`;
  return `<label class="${f.w ? "f" : ""}"><span>${f.l}</span>${ctl}<small data-e="${f.n}"></small></label>`;
}

function checkField(f, v, form) {
  if (f.t === "checkbox") return v ? "" : "Please tick this box to continue";
  if (!v) return f.opt ? "" : "This field is required";
  if (f.rx && !RX[f.rx].test(v)) return f.msg;
  if (f.min && v < f.min) return "Date cannot be in the past";
  if (f.after && v <= form.elements[f.after].value)
    return "Return date must be after the pick-up date";
  if (f.len && v.length < f.len)
    return `Please write at least ${f.len} characters`;
  return "";
}

function makeForm(el, cfg) {
  el.innerHTML = `${cfg.intro || ""}<form novalidate class="fm">${cfg.fields.map(fieldHtml).join("")}<div class="f"><button class="btn">${cfg.submit}</button></div><div class="ok f" role="status"></div></form>`;
  const form = el.querySelector("form");
  form.onsubmit = (e) => {
    e.preventDefault();
    const data = {};
    let ok = true;
    cfg.fields.forEach((f) => {
      const inp = form.elements[f.n];
      const v = f.t === "checkbox" ? inp.checked : inp.value.trim();
      const err = checkField(f, v, form);
      form.querySelector(`[data-e="${f.n}"]`).textContent = err;
      inp.classList.toggle("bad", !!err);
      if (err) ok = false;
      data[f.n] = v;
    });
    if (!ok) {
      form.querySelector(".bad").focus();
      return;
    }
    form.querySelector(".ok").textContent = cfg.onOk(data);
    form.reset();
  };
}

const TERMS = `<div class="terms"><b>Before you book, please read:</b><ul>
<li>Driver must be 21+ with a valid driving licence. Bring your original CNIC and licence at pick-up.</li>
<li>A refundable security deposit is taken at pick-up and returned within 3 working days after inspection.</li>
<li>Damage policy: you pay the repair cost for damage beyond normal wear. Report any accident or theft immediately.</li>
<li>Return with the same fuel level. Late return fee is Rs 500 per hour. Limit 200 km/day, extra Rs 25/km.</li>
<li>Cancellation is free up to 24 hours before pick-up, after that a 20% fee applies. No smoking in cars.</li></ul></div>`;

makeForm($("#f-book"), {
  intro: TERMS,
  submit: "Request Booking",
  fields: [
    {
      n: "name",
      l: "Full name",
      rx: "name",
      msg: "Enter your full name (letters only)",
    },
    {
      n: "phone",
      l: "Mobile number",
      rx: "tel",
      ph: "0300-1234567",
      msg: "Enter a valid mobile number, like 0300-1234567",
    },
    {
      n: "cnic",
      l: "CNIC number",
      rx: "cnic",
      ph: "42101-1234567-1",
      msg: "CNIC must be 13 digits",
    },
    { n: "car", l: "Choose a car", t: "select", o: [], id: "bcar" },
    { n: "pick", l: "Pick-up date", t: "date", min: today() },
    { n: "ret", l: "Return date", t: "date", min: today(), after: "pick" },
    {
      n: "driver",
      l: "Driver option",
      t: "select",
      o: ["Self drive", "With driver (+Rs 3,000/day)"],
      w: 1,
    },
    {
      n: "lic",
      l: "I hold a valid driving licence and will show it at pick-up",
      t: "checkbox",
    },
    {
      n: "terms",
      l: "I agree to the rental terms and damage policy",
      t: "checkbox",
    },
  ],
  onOk(d) {
    const c = CR.find((x) => x[0] === d.car);
    const days = Math.max(
      1,
      Math.round((new Date(d.ret) - new Date(d.pick)) / 864e5),
    );
    const amt = days * (num(c[2]) + (d.driver.startsWith("With") ? 3000 : 0));
    const dep = (CF[c[1]] || [30000])[0];
    const id = addSub(
      "Car booking",
      d.name,
      d.phone,
      `${d.car}, ${d.pick} to ${d.ret} (${days} day${days > 1 ? "s" : ""}), ${d.driver}, CNIC ${d.cnic}`,
      amt,
      dep,
    );
    return `Request ${id} received. Estimate: Rs ${amt.toLocaleString()} for ${days} day(s) plus refundable deposit Rs ${dep.toLocaleString()}. We will call you to confirm.`;
  },
});

makeForm($("#f-contact"), {
  submit: "Send Message",
  fields: [
    {
      n: "name",
      l: "Your name",
      rx: "name",
      msg: "Enter your full name (letters only)",
    },
    {
      n: "email",
      l: "Your email",
      rx: "email",
      msg: "Enter a valid email address",
    },
    {
      n: "phone",
      l: "Your number (optional)",
      rx: "tel",
      opt: 1,
      w: 1,
      msg: "Enter a valid mobile number, like 0300-1234567",
    },
    { n: "msg", l: "Your message", t: "textarea", w: 1, len: 10 },
  ],
  onOk: (d) =>
    "Thank you! Message " +
    addSub(
      "Contact message",
      d.name,
      d.email + (d.phone ? " / " + d.phone : ""),
      d.msg,
    ) +
    " received. We will get back to you shortly.",
});

makeForm($("#f-sub"), {
  submit: "Subscribe",
  fields: [
    {
      n: "email",
      l: "Email address",
      rx: "email",
      ph: "Email address",
      msg: "Enter a valid email address",
    },
  ],
  onOk: (d) => (
    addSub("Subscriber", "", d.email, "Newsletter signup"),
    "You are subscribed. Thank you!"
  ),
});

// Property viewing form lives in a popup, opened from property cards
document.body.insertAdjacentHTML(
  "beforeend",
  '<div class="md" id="vm"><div class="box"><button class="x" aria-label="Close">×</button><h3>Book a property viewing</h3><p class="mu">Pick a day and time. We will confirm by phone or WhatsApp.</p><div id="f-visit"></div></div></div>',
);
makeForm($("#f-visit"), {
  submit: "Request Viewing",
  fields: [
    {
      n: "name",
      l: "Full name",
      rx: "name",
      msg: "Enter your full name (letters only)",
    },
    {
      n: "phone",
      l: "Mobile number",
      rx: "tel",
      ph: "0300-1234567",
      msg: "Enter a valid mobile number, like 0300-1234567",
    },
    { n: "property", l: "Property", w: 1 },
    { n: "date", l: "Preferred date", t: "date", min: today() },
    {
      n: "time",
      l: "Preferred time",
      t: "select",
      o: ["Morning (10-12)", "Afternoon (12-4)", "Evening (4-7)"],
    },
    {
      n: "purpose",
      l: "Purpose",
      t: "select",
      o: ["I want to buy", "I want to rent"],
      w: 1,
    },
    {
      n: "ok",
      l: "I agree to be contacted about this property",
      t: "checkbox",
    },
  ],
  onOk(d) {
    const id = addSub(
      "Property viewing",
      d.name,
      d.phone,
      `${d.property}, ${d.date} ${d.time}, ${d.purpose}`,
    );
    setTimeout(() => $("#vm").classList.remove("on"), 2500);
    return `Viewing request ${id} received. We will confirm shortly.`;
  },
});
function visit(name) {
  $("#f-visit form").elements.property.value = name;
  $("#vm").classList.add("on");
}
$("#vm").onclick = (e) => {
  if (e.target.id === "vm" || e.target.className === "x")
    $("#vm").classList.remove("on");
};
addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("#vm").classList.remove("on");
});

// ---------- Winter snowfall (light on purpose: few, small, soft flakes) ----------
(function snow() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = document.createElement("canvas");
  cv.className = "snow";
  cv.setAttribute("aria-hidden", "true");
  document.body.append(cv);
  const g = cv.getContext("2d");
  const fit = () => {
    cv.width = innerWidth;
    cv.height = innerHeight;
  };
  fit();
  addEventListener("resize", fit);
  const flakes = Array.from({ length: innerWidth < 600 ? 30 : 70 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() ** 3 * 2.8, // mostly tiny, a few larger
    p: Math.random() * 6.28,
  }));
  let last = 0;
  function draw(t) {
    const dt = Math.min(t - last, 50) / 1000;
    last = t;
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = root.dataset.theme === "light" ? "#8fa9c4" : "#fff";
    for (const f of flakes) {
      f.y = (f.y + (dt * (14 + f.r * 12)) / cv.height) % 1;
      g.globalAlpha = 0.25 + f.r / 6;
      g.beginPath();
      g.arc(f.x * cv.width + Math.sin(t / 1600 + f.p) * 18, f.y * cv.height, f.r, 0, 6.29);
      g.fill();
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
