// ===== Admin panel (demo): login, dashboard with profit/loss, submissions, content, expenses =====
// Login: admin / admin. Demo only. A static site cannot hide a password from visitors.
const AD = $("#pg-admin");
const ss = {
  get() {
    try {
      return sessionStorage.getItem("nz-admin");
    } catch (e) {
      return null;
    }
  },
  set() {
    try {
      sessionStorage.setItem("nz-admin", "1");
    } catch (e) {}
  },
  del() {
    try {
      sessionStorage.removeItem("nz-admin");
    } catch (e) {}
  },
};
const Rs = (k) => "Rs " + Math.round(k * 1000).toLocaleString(); // sample numbers below are in thousands

// ---------- Sample business numbers (Rs thousands). Website activity is added on top. ----------
const MO = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const REV = [
  [1300, 1400, 1450, 1550, 1600],
  [1200, 1250, 1300, 1350, 1400],
]; // real estate, car rental (Jul-Nov)
const EX = {
  "Car running costs": [620, 650, 700, 730, 780],
  "Property upkeep": [430, 450, 480, 520, 550],
  Salaries: [620, 620, 640, 640, 660],
  Marketing: [120, 100, 150, 130, 160],
  "Office & utilities": [90, 90, 95, 95, 100],
};
const ASSETS = {
  // this month: [name, income, cost]
  "Car rental": [
    ["Toyota Fortuner", 420, 180],
    ["Honda Civic", 260, 140],
    ["Corolla Altis Grande", 310, 120],
    ["Toyota Hilux Rocco", 380, 260],
    ["Suzuki Alto", 90, 130],
  ],
  "Real estate": [
    ["Garden Villa (commission)", 980, 150],
    ["Business Square office", 420, 300],
    ["Corner shop", 150, 40],
    ["Skyline flat", 85, 30],
    ["Green Residency flat", 45, 60],
    ["Plot 120 sq yd (holding cost)", 0, 45],
  ],
};
const OVERHEAD = { Salaries: 660, Marketing: 140, "Office & utilities": 100 };
const sum = (a) => a.reduce((x, y) => x + y, 0);

function calc() {
  const subs = store.get("subs", []),
    ex = store.get("exp", []);
  const web =
    sum(subs.filter((s) => s.t === "Car booking").map((s) => s.amt)) / 1000;
  const X = (c) => sum(ex.filter((e) => e.cat === c).map((e) => e.amt)) / 1000;
  const car = {
    inc: sum(ASSETS["Car rental"].map((a) => a[1])) + web,
    cost: sum(ASSETS["Car rental"].map((a) => a[2])) + X("Car running costs"),
  };
  const re = {
    inc: sum(ASSETS["Real estate"].map((a) => a[1])),
    cost: sum(ASSETS["Real estate"].map((a) => a[2])) + X("Property upkeep"),
  };
  const ov =
    sum(Object.values(OVERHEAD)) +
    X("Salaries") +
    X("Marketing") +
    X("Office & utilities");
  const rev = car.inc + re.inc,
    exps = car.cost + re.cost + ov;
  const R = MO.map((_, i) => (i < 5 ? REV[0][i] + REV[1][i] : rev));
  const E = MO.map((_, i) =>
    i < 5 ? sum(Object.values(EX).map((c) => c[i])) : exps,
  );
  return { subs, web, car, re, ov, rev, exps, net: rev - exps, R, E };
}

// ---------- Routing: #admin shows the panel ----------
function adminRoute() {
  const on = location.hash === "#admin";
  document.body.classList.toggle("adm", on);
  AD.hidden = !on;
  if (on) {
    $("#pg-home").hidden = true;
    $("#pg-cars").hidden = true;
    ss.get() ? panel() : login();
  }
}
addEventListener("hashchange", adminRoute);

// ---------- Glass login ----------
function login() {
  AD.innerHTML = `<div class="lgn"><form class="glass" id="lf"><h2>Admin Login</h2><p>Sign in to manage M S Group</p>
    <input name="u" placeholder="Username" autocomplete="username" aria-label="Username"><input name="p" type="password" placeholder="Password" autocomplete="current-password" aria-label="Password">
    <button class="btn">Sign In</button><div class="er" role="alert"></div><a href="#home">← Back to website</a></form></div>`;
  $(".lgn").style.backgroundImage =
    `linear-gradient(rgba(0,0,0,.6),rgba(131,0,0,.6)),url(${IMG.tower})`;
  $("#lf").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.u.value === "admin" && f.p.value === "admin") {
      ss.set();
      panel();
      return;
    }
    f.querySelector(".er").textContent = "Wrong ID or password";
    f.classList.remove("shake");
    void f.offsetWidth;
    f.classList.add("shake");
  };
}

// ---------- Admin profile ----------
const me = () =>
  store.get("profile", { name: "Maaz Ahmed", role: "Founder & CEO", email: "info@yourcompany.com", phone: "0300-0000000", photo: "teamhead" });
function viewProfile(el) {
  const p = me();
  const input = (n, l, type = "text") => `<label><span>${l}</span><input name="${n}" type="${type}" required value="${esc(p[n])}"></label>`;
  el.onclick = null;
  el.innerHTML = `<h2>My profile</h2><div class="kc prof"><img src="${IMG[p.photo]}" alt="${esc(p.name)}"><div><b>${esc(p.name)}</b><span>${esc(p.role)}</span><span>${esc(p.email)}</span><span>${esc(p.phone)}</span></div></div>
    <h2>Edit profile</h2><form class="fm" id="pf">${input("name", "Name")}${input("role", "Role")}${input("email", "Email", "email")}${input("phone", "Phone")}
    <label class="f"><span>Photo</span><select name="photo">${["teamhead", "teamsales", "teamassist"].map((k) => `<option ${k === p.photo ? "selected" : ""}>${k}</option>`).join("")}</select></label>
    <div class="f"><button class="btn">Save profile</button></div></form>`;
  $("#pf").onsubmit = (e) => {
    e.preventDefault();
    store.set("profile", Object.fromEntries(new FormData(e.target)));
    panel();
  };
}

// ---------- Panel shell ----------
let tab = "dash",
  editing = null,
  subFilter = "All";
const TABS = [
  ["dash", "Dashboard"],
  ["profile", "Profile"],
  ["subs", "Submissions"],
  ["props", "Properties"],
  ["cars", "Cars"],
  ["exp", "Expenses"],
];
function panel() {
  AD.innerHTML = `<div class="adm-top"><b>M S Group Admin</b><nav>${TABS.map((t) => `<button data-t="${t[0]}" class="${t[0] === tab ? "on" : ""}">${t[1]}</button>`).join("")}</nav><span class="fl"></span><button class="who" id="who"><img src="${IMG[me().photo]}" alt=""><span>${esc(me().name)}<small>${esc(me().role)}</small></span></button>
    <button class="th" onclick="toggleTheme()" aria-label="Toggle theme">◐</button><button class="bt2" id="lo">Logout</button></div><div class="w adm-body" id="ab"></div>`;
  AD.querySelector("nav").onclick = (e) => {
    if (e.target.dataset.t) {
      tab = e.target.dataset.t;
      editing = null;
      panel();
    }
  };
  $("#who").onclick = () => {
    tab = "profile";
    panel();
  };
  $("#lo").onclick = () => {
    ss.del();
    login();
  };
  ({
    dash: viewDash,
    profile: viewProfile,
    subs: viewSubs,
    props: viewProps,
    cars: viewCars,
    exp: viewExp,
  })[tab]($("#ab"));
}

// ---------- Dashboard: profit and loss ----------
function chart(R, E) {
  let s = '<svg viewBox="0 0 600 225" class="chs">';
  const mx = Math.max(...R, ...E) * 1.12;
  R.forEach((r, i) => {
    const x = 40 + i * 92,
      h = (r / mx) * 170,
      g = (E[i] / mx) * 170,
      n = r - E[i];
    s += `<rect x="${x}" y="${190 - h}" width="26" height="${h}" fill="var(--ac)"/><rect x="${x + 30}" y="${190 - g}" width="26" height="${g}" fill="#8a8a8a"/>
      <text x="${x + 28}" y="212" text-anchor="middle" class="ax">${MO[i]}</text><text x="${x + 28}" y="${184 - Math.max(h, g)}" text-anchor="middle" class="ax" style="fill:${n >= 0 ? "#0f9d73" : "#d9473f"}">${n >= 0 ? "+" : ""}${Math.round(n)}k</text>`;
  });
  return s + "</svg>";
}
const pl = (v) =>
  `<b class="${v >= 0 ? "pos" : "neg"}">${v >= 0 ? "Profit" : "Loss"} ${Rs(Math.abs(v))}</b>`;

function viewDash(el) {
  const c = calc(),
    bk = c.subs.filter((s) => s.t === "Car booking"),
    enq = c.subs.filter((s) => s.t !== "Subscriber").length;
  const kp = [
    ["Revenue (this month)", Rs(c.rev), ""],
    ["Expenses (this month)", Rs(c.exps), ""],
    [
      c.net >= 0 ? "Net profit" : "Net loss",
      Rs(Math.abs(c.net)),
      c.net >= 0 ? "pos" : "neg",
    ],
    ["Website bookings", bk.length + " · " + Rs(c.web), ""],
    ["Enquiries and messages", enq, ""],
  ];
  const row = (n, i, co) =>
    `<tr><td>${n}</td><td>${Rs(i)}</td><td>${Rs(co)}</td><td>${pl(i - co)}</td></tr>`;
  const assets = Object.entries(ASSETS)
    .map(([d, l]) =>
      l
        .map(
          (a) =>
            `<tr class="${a[1] - a[2] < 0 ? "lossrow" : ""}"><td>${a[0]}</td><td>${d}</td><td>${Rs(a[1])}</td><td>${Rs(a[2])}</td><td>${pl(a[1] - a[2])}</td></tr>`,
        )
        .join(""),
    )
    .join("");
  el.innerHTML = `<h2>Business overview</h2><div class="kp">${kp.map((k) => `<div class="kc"><span>${k[0]}</span><b class="${k[2]}">${k[1]}</b></div>`).join("")}</div>
    <h2>Last 6 months <small class="mu">red = revenue, grey = expenses</small></h2><div class="kc">${chart(c.R, c.E)}</div>
    <h2>Profit and loss by division</h2><div class="tw"><table><tr><th>Division</th><th>Income</th><th>Direct costs</th><th>Result</th></tr>
      ${row("Car rental", c.car.inc, c.car.cost)}${row("Real estate", c.re.inc, c.re.cost)}<tr><td>Company overheads (salaries, marketing, office)</td><td>-</td><td>${Rs(c.ov)}</td><td><b class="neg">Cost</b></td></tr>
      <tr class="tot"><td>Net result</td><td>${Rs(c.rev)}</td><td>${Rs(c.exps)}</td><td>${pl(c.net)}</td></tr></table></div>
    <h2>Where we gain and where we lose</h2><div class="tw"><table><tr><th>Asset</th><th>Division</th><th>Income</th><th>Cost</th><th>Result</th></tr>${assets}</table></div>`;
}

// ---------- Everything visitors submitted ----------
function viewSubs(el) {
  const all = store.get("subs", []),
    types = ["All", ...Object.keys(PRE)],
    l = all.filter((s) => subFilter === "All" || s.t === subFilter);
  el.innerHTML = `<h2>Website submissions <small class="mu">${all.length} total</small></h2>
    <div class="tabs">${types.map((t) => `<button class="${t === subFilter ? "on" : ""}" data-f="${t}">${t}${t === "All" ? "" : " (" + all.filter((s) => s.t === t).length + ")"}</button>`).join("")}</div>
    <div class="tw">${
      l.length
        ? `<table><tr><th>ID</th><th>Date</th><th>Type</th><th>Name</th><th>Contact</th><th>Details</th><th>Amount</th><th></th></tr>${l.map((s) => `<tr><td>${s.id}</td><td>${s.at.slice(0, 10)}</td><td>${s.t}</td><td>${esc(s.name)}</td><td>${esc(s.contact)}</td><td>${esc(s.info)}</td><td>${s.amt ? "Rs " + s.amt.toLocaleString() : "-"}</td><td><button class="bt2" data-del="${s.id}">Delete</button></td></tr>`).join("")}</table>`
        : '<p class="mu">Nothing here yet. Fill a form on the public website (booking, viewing, contact or subscribe) and it will appear here.</p>'
    }</div>`;
  el.onclick = (e) => {
    if (e.target.dataset.f) {
      subFilter = e.target.dataset.f;
      viewSubs(el);
    }
    if (e.target.dataset.del) {
      store.set(
        "subs",
        all.filter((s) => s.id !== e.target.dataset.del),
      );
      viewSubs(el);
    }
  };
}

// ---------- Add, edit and delete properties and cars ----------
function refreshPublic() {
  renderProperties("All");
  renderCars("All");
  document
    .querySelectorAll(".tabs")
    .forEach((t) =>
      t
        .querySelectorAll("button")
        .forEach((b, i) => b.classList.toggle("on", i === 0)),
    );
  $("#bcar").innerHTML = CR.map((c) => `<option>${esc(c[0])}</option>`).join(
    "",
  );
}
function crud(el, title, arr, key, fields) {
  const cur = editing !== null ? arr[editing] : null,
    imgs = Object.keys(IMG);
  el.innerHTML = `<h2>${title}</h2><div class="tw"><table><tr>${fields.map((f) => `<th>${f.l}</th>`).join("")}<th></th></tr>
    ${arr.map((r, i) => `<tr>${fields.map((f) => `<td>${esc(r[f.i])}</td>`).join("")}<td><button class="bt2" data-ed="${i}">Edit</button> <button class="bt2" data-rm="${i}">Delete</button></td></tr>`).join("")}</table></div>
    <h2>${cur ? "Edit item" : "Add new item"}</h2><form class="fm" id="cf">${fields.map((f) => `<label><span>${f.l}</span>${f.o || f.img ? `<select name="${f.n}">${(f.o || imgs).map((o) => `<option ${cur && cur[f.i] === o ? "selected" : ""}>${o}</option>`).join("")}</select>` : `<input name="${f.n}" required value="${cur ? esc(cur[f.i]) : ""}">`}</label>`).join("")}
    <div class="f"><button class="btn">${cur ? "Save changes" : "Add item"}</button> ${cur ? '<button type="button" class="bt2" data-cancel="1">Cancel</button>' : ""}</div></form>`;
  el.onclick = (e) => {
    const d = e.target.dataset;
    if (d.ed !== undefined) {
      editing = +d.ed;
      crud(el, title, arr, key, fields);
    }
    if (d.rm !== undefined) {
      arr.splice(+d.rm, 1);
      store.set(key, arr);
      editing = null;
      refreshPublic();
      crud(el, title, arr, key, fields);
    }
    if (d.cancel) {
      editing = null;
      crud(el, title, arr, key, fields);
    }
  };
  $("#cf").onsubmit = (e) => {
    e.preventDefault();
    const row = [];
    fields.forEach((f) => {
      const v = e.target[f.n].value.trim();
      row[f.i] = f.fmt ? num(v).toLocaleString() : v;
    });
    cur ? (arr[editing] = row) : arr.push(row);
    store.set(key, arr);
    editing = null;
    refreshPublic();
    crud(el, title, arr, key, fields);
  };
}
const viewProps = (el) =>
  crud(el, "Properties (shown on the website)", PR, "pr", [
    { n: "t", l: "Title", i: 0 },
    {
      n: "ty",
      l: "Type",
      i: 1,
      o: ["Apartment", "House", "Shop", "Office", "Plot"],
    },
    { n: "d", l: "Deal", i: 2, o: ["For Sale", "For Rent"] },
    { n: "p", l: "Price", i: 3 },
    { n: "dt", l: "Details", i: 4 },
    { n: "im", l: "Photo", i: 5, img: 1 },
  ]);
const viewCars = (el) =>
  crud(el, "Cars (shown on the website)", CR, "cr", [
    { n: "n", l: "Name", i: 0 },
    { n: "ty", l: "Type", i: 1, o: ["SUV", "Sedan", "Pickup", "Hatchback"] },
    { n: "p", l: "Rate per day (Rs)", i: 2, fmt: 1 },
    { n: "dt", l: "Details", i: 3 },
    { n: "im", l: "Photo", i: 4, img: 1 },
  ]);

// ---------- Expenses: they change the profit and loss numbers ----------
function viewExp(el) {
  const ex = store.get("exp", []);
  el.innerHTML = `<h2>Add an expense</h2><form class="fm" id="ef"><label><span>Category</span><select name="cat">${Object.keys(
    EX,
  )
    .map((c) => `<option>${c}</option>`)
    .join("")}</select></label>
    <label><span>Amount (Rs)</span><input name="amt" type="number" min="1" required></label><label class="f"><span>Note</span><input name="note" required></label><div class="f"><button class="btn">Add expense</button></div></form>
    <h2>Expenses you added <small class="mu">total ${"Rs " + sum(ex.map((e) => e.amt)).toLocaleString()}</small></h2><div class="tw">${ex.length ? `<table><tr><th>Date</th><th>Category</th><th>Note</th><th>Amount</th><th></th></tr>${ex.map((e) => `<tr><td>${e.at.slice(0, 10)}</td><td>${e.cat}</td><td>${esc(e.note)}</td><td>Rs ${e.amt.toLocaleString()}</td><td><button class="bt2" data-x="${e.id}">Delete</button></td></tr>`).join("")}</table>` : '<p class="mu">No extra expenses yet. Add one and watch the dashboard profit change.</p>'}</div>`;
  $("#ef").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    ex.unshift({
      id: Date.now(),
      at: new Date().toISOString(),
      cat: f.cat.value,
      amt: +f.amt.value,
      note: f.note.value.trim(),
    });
    store.set("exp", ex);
    viewExp(el);
  };
  el.onclick = (e) => {
    if (e.target.dataset.x) {
      store.set(
        "exp",
        ex.filter((x) => String(x.id) !== e.target.dataset.x),
      );
      viewExp(el);
    }
  };
}

adminRoute();
