// ===== M S Group website script =====

// ---------- Photos ----------
// Put your own photos in the images/ folder and update the names here.
const IMG = {
  fortuner: "images/fortuner.jpg",
  alto: "images/alto.jpg",
  civic: "images/civic.jpg",
  corolla: "images/corolla.jpg",
  hilux: "images/hilux.jpg",
  bedroom: "images/bedroom.jpg",
  plot: "images/plot.jpg",
  office: "images/office.jpg",
  tower: "images/tower.jpg",
  shop: "images/shop.jpg",
  villain: "images/villain.jpg",
  villa: "images/villa.jpg",
  aptin: "images/aptin.jpg",
  apt: "images/apt.jpg",
  teamhead: "images/teamhead.jpg",
  teamsales: "images/teamsales.jpg",
  teamassist: "images/teamassist.jpg",
};

// ---------- Data ----------
// Properties. Each row: [title, type, deal, price, details, image key]
const PR = saved("pr", [
  [
    "Sunrise Heights, 3-bed apartment",
    "Apartment",
    "For Sale",
    "Rs 2.4 Cr",
    "3 Beds · 3 Baths · 1,800 sq ft",
    "apt",
  ],
  [
    "Garden Villa, 400 sq yd",
    "House",
    "For Sale",
    "Rs 9.8 Cr",
    "5 Beds · 6 Baths · 3,600 sq ft",
    "villa",
  ],
  [
    "Corner Shop, Main Boulevard",
    "Shop",
    "For Rent",
    "Rs 150,000/mo",
    "1,200 sq ft · Corner location",
    "shop",
  ],
  [
    "Skyline Tower, 2-bed flat",
    "Apartment",
    "For Rent",
    "Rs 85,000/mo",
    "2 Beds · 2 Baths · 1,250 sq ft",
    "tower",
  ],
  [
    "Business Square, Office Floor",
    "Office",
    "For Rent",
    "Rs 420,000/mo",
    "4,500 sq ft · Open plan",
    "office",
  ],
  [
    "Plot 120 sq yd, Phase 2",
    "Plot",
    "For Sale",
    "Rs 1.6 Cr",
    "120 sq yd · Boundary wall",
    "plot",
  ],
  [
    "Green Residency, 1-bed flat",
    "Apartment",
    "For Rent",
    "Rs 45,000/mo",
    "1 Bed · 1 Bath · 650 sq ft",
    "bedroom",
  ],
]);

// Cars. Each row: [name, type, price per day (Rs), details, image key]
const CR = saved("cr", [
  [
    "Toyota Fortuner",
    "SUV",
    "25,000",
    "7 seats · Automatic · Diesel",
    "fortuner",
  ],
  ["Honda Civic", "Sedan", "12,000", "5 seats · Automatic · Petrol", "civic"],
  [
    "Toyota Corolla Altis Grande",
    "Sedan",
    "9,500",
    "5 seats · Automatic · Petrol",
    "corolla",
  ],
  [
    "Toyota Hilux Rocco",
    "Pickup",
    "18,000",
    "5 seats · Automatic · Diesel",
    "hilux",
  ],
  ["Suzuki Alto", "Hatchback", "5,000", "4 seats · Manual · Petrol", "alto"],
]);

// ---------- Helpers ----------

// Fill every <img data-i="key"> with its photo
document
  .querySelectorAll("[data-i]")
  .forEach((el) => (el.src = IMG[el.dataset.i]));

// Builds a row of filter buttons. "All" is always first and selected.
function makeTabs(container, types, onSelect) {
  container.innerHTML = ["All", ...types]
    .map((t, i) => `<button class="${i ? "" : "on"}">${t}</button>`)
    .join("");
  container.onclick = (e) => {
    if (e.target.tagName !== "BUTTON") return;
    container
      .querySelectorAll("button")
      .forEach((b) => b.classList.toggle("on", b === e.target));
    onSelect(e.target.textContent);
  };
}

// Shows a thank-you message and clears the form (no data is sent anywhere yet)
function done(form, message) {
  form.querySelector(".ok").textContent = message;
  form.reset();
  return false;
}

// ---------- Properties ----------
makeTabs(
  $("#ptabs"),
  ["Apartment", "House", "Shop", "Office", "Plot"],
  renderProperties,
);
renderProperties("All");

// ---------- Rent a Car ----------
makeTabs($("#ctabs"), ["SUV", "Sedan", "Pickup", "Hatchback"], renderCars);
renderCars("All");

// Fill the booking form's car list, and select a car when "Book Now" is clicked
$("#bcar").innerHTML = CR.map((c) => `<option>${c[0]}</option>`).join("");
function pickCar(name) {
  $("#bcar").value = name;
  $("#book").scrollIntoView();
}

// ---------- Gallery: one-line card deck with zoom ----------
const GAL = {
  villa: "Villa", villain: "Villa interior", apt: "Apartments", aptin: "Apartment interior",
  tower: "Tower", shop: "Shop", office: "Office", plot: "Plot", bedroom: "Bedroom",
};
deck(
  $("#gal"),
  Object.entries(GAL)
    .map(([k, name]) => `<article class="pc" tabindex="0" aria-expanded="false"><img src="${IMG[k]}" alt="${name}">
      <div class="cap"><h4>${name}</h4><div class="more"><div><div class="cta"><button class="btn" data-full="${IMG[k]}">View photo</button></div></div></div></div></article>`)
    .join(""),
);
$("#gal").addEventListener("click", (e) => {
  const b = e.target.closest("[data-full]");
  if (!b) return;
  $("#lb img").src = b.dataset.full;
  $("#lb").classList.add("on");
});

// ---------- Hero slideshow ----------
const slides = document.querySelectorAll(".sl");
const dots = $(".dots");
let current = 0;
dots.innerHTML = [...slides]
  .map((_, i) => `<i onclick="showSlide(${i})"></i>`)
  .join("");

function showSlide(i) {
  current = (i + slides.length) % slides.length;
  slides.forEach((s, j) => s.classList.toggle("on", j === current));
  dots
    .querySelectorAll("i")
    .forEach((d, j) => d.classList.toggle("on", j === current));
}
function slide(step) {
  showSlide(current + step);
}
showSlide(0);
setInterval(() => showSlide(current + 1), 5500);

// ---------- Page switching (Home <-> Rent a Car) ----------
// The URL hash decides what to show: #rent-a-car shows the cars page, anything else shows Home.
function route() {
  const hash = location.hash.slice(1) || "home";
  const carsPage = hash === "rent-a-car";
  $("#pg-home").hidden = carsPage;
  $("#pg-cars").hidden = !carsPage;
  $("#rl").classList.toggle("on", carsPage);
  $("#nav").classList.remove("open");
  if (carsPage) {
    scrollTo(0, 0);
  } else {
    const target = document.getElementById(hash);
    target ? target.scrollIntoView() : scrollTo(0, 0);
  }
}
addEventListener("hashchange", route);
route();

// ---------- Highlight the menu item of the section you are viewing ----------
const sectionIds = [
  "home",
  "about",
  "services",
  "gallery",
  "properties",
  "team",
  "contact",
];
addEventListener(
  "scroll",
  () => {
    if (!$("#pg-cars").hidden) return;
    let active = "home";
    sectionIds.forEach((id) => {
      if (document.getElementById(id).getBoundingClientRect().top < 140)
        active = id;
    });
    document.querySelectorAll("#nav a").forEach((a) => {
      if (a.id !== "rl")
        a.classList.toggle("on", a.getAttribute("href") === "#" + active);
    });
  },
  { passive: true },
);
