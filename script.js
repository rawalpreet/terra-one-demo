const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.textContent = isOpen ? "Menu" : "Close";
    primaryNav.classList.toggle("is-open", !isOpen);
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "Menu";
      primaryNav.classList.remove("is-open");
    }
  });
}

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

const areaFilter = document.querySelector("#area-filter");
const typeFilter = document.querySelector("#type-filter");
const propertyCards = Array.from(document.querySelectorAll("#property-list .property-card"));
const propertyCount = document.querySelector("#property-count");
const emptyState = document.querySelector("#empty-state");

function filterProperties() {
  const selectedArea = areaFilter.value;
  const selectedType = typeFilter.value;
  let visibleCount = 0;

  propertyCards.forEach((card) => {
    const matchesArea = selectedArea === "all" || card.dataset.area === selectedArea;
    const matchesType = selectedType === "all" || card.dataset.type === selectedType;
    const isVisible = matchesArea && matchesType;
    card.hidden = !isVisible;
    if (isVisible) visibleCount += 1;
  });

  propertyCount.textContent = String(visibleCount);
  emptyState.hidden = visibleCount > 0;
}

if (areaFilter && typeFilter && propertyCount && emptyState) {
  const requestedArea = new URLSearchParams(window.location.search).get("area");
  if (requestedArea && Array.from(areaFilter.options).some((option) => option.value === requestedArea || option.text === requestedArea)) {
    areaFilter.value = requestedArea;
  }
  areaFilter.addEventListener("change", filterProperties);
  typeFilter.addEventListener("change", filterProperties);
  filterProperties();
}

const sampleListings = {
  "sample-1": { area: "Naigaon", type: "1 BHK", image: "property-photo-one" },
  "sample-2": { area: "Vasai", type: "2 BHK", image: "property-photo-two" },
  "sample-3": { area: "Nalasopara", type: "1 BHK", image: "property-photo-three" },
  "sample-4": { area: "Virar", type: "2 BHK", image: "property-photo-four" }
};
const detailPhoto = document.querySelector("#detail-photo");
if (detailPhoto) {
  const listingId = new URLSearchParams(window.location.search).get("id");
  const listing = sampleListings[listingId] || sampleListings["sample-1"];
  document.querySelector("#detail-area").textContent = listing.area;
  document.querySelector("#detail-type").textContent = listing.type;
  document.querySelector("#detail-summary").textContent = `${listing.type} sample home in ${listing.area}. Price on Request.`;
  detailPhoto.classList.remove("property-photo-one", "property-photo-two", "property-photo-three", "property-photo-four");
  detailPhoto.classList.add(listing.image);
  detailPhoto.setAttribute("aria-label", `Representative image of a sample property in ${listing.area}`);
}

document.querySelectorAll("form.demo-form, #enquiry-form").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const feedback = form.querySelector(".form-feedback");
    if (feedback) feedback.textContent = "Demo only. No information was sent or stored. Call +91 87379 73793 to contact Terra One Realty.";
  });
});

const formatRupees = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
}).format(value);

function readPositiveNumber(id) {
  const input = document.querySelector(`#${id}`);
  const value = Number(input.value);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function calculateCarpetArea() {
  const builtUp = readPositiveNumber("built-up-area");
  const loading = readPositiveNumber("loading-percent");
  const result = document.querySelector("#carpet-result");
  if (!result) return;
  result.textContent = builtUp !== null && builtUp > 0 && loading !== null
    ? `${(builtUp / (1 + loading / 100)).toLocaleString("en-IN", { maximumFractionDigits: 1 })} sq. ft.`
    : "Enter valid area and loading values.";
}

function calculateIllustrativeValue() {
  const area = readPositiveNumber("market-area-size");
  const rate = readPositiveNumber("market-rate");
  const result = document.querySelector("#market-result");
  if (!result) return;
  result.textContent = area !== null && area > 0 && rate !== null
    ? formatRupees(area * rate)
    : "Enter valid area and rate values.";
}

function monthlyPayment(principal, annualRate, months) {
  if (annualRate === 0) return principal / months;
  const monthlyRate = annualRate / 1200;
  const growth = (1 + monthlyRate) ** months;
  return principal * monthlyRate * growth / (growth - 1);
}

function loanPrincipalForPayment(payment, annualRate, months) {
  if (annualRate === 0) return payment * months;
  const monthlyRate = annualRate / 1200;
  return payment * (1 - (1 + monthlyRate) ** -months) / monthlyRate;
}

function calculateAffordability() {
  const income = readPositiveNumber("monthly-income");
  const existingEmi = readPositiveNumber("existing-emi");
  const share = readPositiveNumber("affordability-percent");
  const rate = readPositiveNumber("affordability-rate");
  const years = readPositiveNumber("affordability-tenure");
  const emiOutput = document.querySelector("#affordable-emi");
  const principalOutput = document.querySelector("#affordable-principal");
  if (!emiOutput || !principalOutput) return;
  if (income === null || existingEmi === null || share === null || share > 100 || rate === null || years === null || years === 0) {
    emiOutput.textContent = "Enter valid values.";
    principalOutput.textContent = "Enter valid values.";
    return;
  }
  const availableEmi = Math.max(0, income * share / 100 - existingEmi);
  emiOutput.textContent = `${formatRupees(availableEmi)} / month`;
  principalOutput.textContent = formatRupees(loanPrincipalForPayment(availableEmi, rate, years * 12));
}

function calculateEmi() {
  const principal = readPositiveNumber("loan-principal");
  const rate = readPositiveNumber("loan-rate");
  const years = readPositiveNumber("loan-tenure");
  const result = document.querySelector("#emi-result");
  if (!result) return;
  result.textContent = principal !== null && rate !== null && years !== null && years > 0
    ? `${formatRupees(monthlyPayment(principal, rate, years * 12))} / month`
    : "Enter valid loan values.";
}

const calculatorInputs = [
  ["built-up-area", "loading-percent", calculateCarpetArea],
  ["market-area", "market-area-size", "market-rate", calculateIllustrativeValue],
  ["monthly-income", "existing-emi", "affordability-percent", "affordability-rate", "affordability-tenure", calculateAffordability],
  ["loan-principal", "loan-rate", "loan-tenure", calculateEmi]
];

calculatorInputs.forEach((group) => {
  const update = group[group.length - 1];
  const inputs = group.slice(0, -1).map((id) => document.querySelector(`#${id}`));
  if (!inputs.every(Boolean)) return;
  inputs.forEach((input) => input.addEventListener("input", update));
  update();
});
