import { I18N, CONDITIONS } from "./data.js";

function getLang() {
  return localStorage.getItem("nh_lang") || "en";
}

function setLang(lang) {
  localStorage.setItem("nh_lang", lang);
}

function t(lang, key) {
  return (I18N[lang] && I18N[lang][key]) || (I18N.en && I18N.en[key]) || key;
}

function applyI18n() {
  const lang = getLang();

  document.documentElement.lang = lang === "rw" ? "rw" : "en";

  const nodes = document.querySelectorAll("[data-i18n]");
  nodes.forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(lang, key);
  });

  const placeholders = document.querySelectorAll("[data-i18n-placeholder]");
  placeholders.forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.setAttribute("placeholder", t(lang, key));
  });

  const langBtn = document.querySelector("[data-lang-toggle]");
  if (langBtn) {
    langBtn.textContent = t(lang, "lang_toggle");
  }

  renderConditionList();
  renderConditionDetails();
}

function toggleLang() {
  const current = getLang();
  setLang(current === "en" ? "rw" : "en");
  applyI18n();
}

function renderConditionList() {
  const container = document.querySelector("[data-condition-list]");
  if (!container) return;

  const lang = getLang();
  const ids = Object.keys(CONDITIONS);

  container.innerHTML = "";

  ids.forEach((id) => {
    const c = CONDITIONS[id];

    const card = document.createElement("article");
    card.className = "card";

    const h3 = document.createElement("h3");
    h3.textContent = c.title[lang] || c.title.en;

    const p = document.createElement("p");
    p.textContent = c.intro[lang] || c.intro.en;

    const a = document.createElement("a");
    a.className = "btn btn-secondary";
    a.href = `condition.html?id=${encodeURIComponent(id)}`;
    a.textContent = t(lang, "btn_view");

    card.appendChild(h3);
    card.appendChild(p);
    card.appendChild(a);

    container.appendChild(card);
  });
}

function liItems(list) {
  return list.map((x) => `<li>${escapeHtml(x)}</li>`).join("");
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getQueryParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

function renderConditionDetails() {
  const root = document.querySelector("[data-condition-details]");
  if (!root) return;

  const id = getQueryParam("id");
  const lang = getLang();

  const c = id ? CONDITIONS[id] : null;
  if (!c) {
    root.innerHTML = "";
    return;
  }

  root.innerHTML = `
    <header class="page-header">
      <h1>${escapeHtml(c.title[lang] || c.title.en)}</h1>
      <p class="lead">${escapeHtml(c.intro[lang] || c.intro.en)}</p>
    </header>

    <div class="grid-2">
      <section class="card">
        <h2>${lang === "rw" ? "Ibyiza kurushaho" : "Eat more"}</h2>
        <ul>${liItems(c.eatMore[lang] || c.eatMore.en)}</ul>
      </section>

      <section class="card">
        <h2>${lang === "rw" ? "Ibyo kugabanya" : "Reduce"}</h2>
        <ul>${liItems(c.reduce[lang] || c.reduce.en)}</ul>
      </section>

      <section class="card">
        <h2>${lang === "rw" ? "Ingero z'amafunguro" : "Meal ideas"}</h2>
        <ul>${liItems(c.meals[lang] || c.meals.en)}</ul>
      </section>

      <section class="card">
        <h2>${lang === "rw" ? "Inama z'imibereho" : "Lifestyle"}</h2>
        <ul>${liItems(c.lifestyle[lang] || c.lifestyle.en)}</ul>
      </section>
    </div>
  `;
}

function computeBmi(weightKg, heightCm) {
  const h = heightCm / 100;
  if (!h) return null;
  const bmi = weightKg / (h * h);
  if (!Number.isFinite(bmi)) return null;
  return Math.round(bmi * 10) / 10;
}

function bmiCategory(bmi) {
  if (bmi == null) return null;
  if (bmi < 18.5) return "under";
  if (bmi < 25) return "normal";
  if (bmi < 30) return "over";
  return "obese";
}

function showFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  
  field.classList.add('field-error');
  
  let errorEl = field.parentElement.querySelector('.error-message');
  if (!errorEl) {
    errorEl = document.createElement('span');
    errorEl.className = 'error-message';
    field.parentElement.appendChild(errorEl);
  }
  errorEl.textContent = message;
  errorEl.classList.add('visible');
}

function clearFieldErrors() {
  document.querySelectorAll('.field-error').forEach(el => {
    el.classList.remove('field-error');
  });
  document.querySelectorAll('.error-message').forEach(el => {
    el.classList.remove('visible');
  });
}

function validateAssessmentForm(form) {
  const lang = getLang();
  let isValid = true;
  
  clearFieldErrors();
  
  // Age validation
  const age = Number(form.age.value);
  if (!age || age < 10 || age > 120) {
    showFieldError('age', lang === 'rw' ? 'Injiza imyaka ibihuza 10 na 120' : 'Enter age between 10 and 120');
    isValid = false;
  }
  
  // Weight validation
  const weight = Number(form.weight.value);
  if (!weight || weight < 25 || weight > 250) {
    showFieldError('weight', lang === 'rw' ? 'Injiza ibiro biri hagati ya 25 na 250 kg' : 'Enter weight between 25 and 250 kg');
    isValid = false;
  }
  
  // Height validation
  const height = Number(form.height.value);
  if (!height || height < 120 || height > 220) {
    showFieldError('height', lang === 'rw' ? 'Injiza uburebure buri hagati ya 120 na 220 cm' : 'Enter height between 120 and 220 cm');
    isValid = false;
  }
  
  return isValid;
}

function onAssessmentSubmit(e) {
  e.preventDefault();

  const form = e.currentTarget;
  const lang = getLang();
  
  // Validate form
  if (!validateAssessmentForm(form)) {
    return;
  }
  
  // Show loading state
  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;
  }

  const age = Number(form.age.value);
  const weight = Number(form.weight.value);
  const height = Number(form.height.value);
  const condition = form.condition.value;
  const veggies = Number(form.veggies.value);
  const water = Number(form.water.value);
  const sugary = Number(form.sugary.value);
  const activity = Number(form.activity.value);

  const bmi = computeBmi(weight, height);
  const cat = bmiCategory(bmi);

  const summary = [];

  if (veggies < 4) summary.push(lang === "rw" ? "Ongera imboga." : "Increase vegetables.");
  if (water < 6) summary.push(lang === "rw" ? "Ongera kunywa amazi." : "Drink more water.");
  if (sugary > 2) summary.push(lang === "rw" ? "Gabanya ibinyobwa birimo isukari." : "Reduce sugary drinks.");
  if (activity < 3) summary.push(lang === "rw" ? "Ongera imyitozo." : "Increase physical activity.");

  if (bmi != null && condition !== "weight") {
    if (cat === "over" || cat === "obese") {
      summary.push(lang === "rw" ? "Witondere ingano y'ifunguro." : "Pay attention to portion sizes.");
    }
  }

  const next = [];
  if (condition && condition !== "none") {
    next.push(
      lang === "rw"
        ? `Reba inama zerekeye: ${CONDITIONS[condition].title[lang] || CONDITIONS[condition].title.en}.`
        : `View guidance for: ${CONDITIONS[condition].title[lang] || CONDITIONS[condition].title.en}.`
    );
  } else {
    next.push(lang === "rw" ? "Hitamo intego/indwara ku rupapuro rw'indwara." : "Pick a condition on the Conditions page.");
  }
  next.push(lang === "rw" ? "Gerageza gahunda y'ifunguro yoroshye mu byumweru 2." : "Try a simple meal plan for 2 weeks.");

  const result = {
    lang,
    bmi,
    summary,
    next,
    condition,
  };

  sessionStorage.setItem("nh_assessment_result", JSON.stringify(result));
  
  // Simulate brief processing delay for UX
  setTimeout(() => {
    window.location.href = "assessment-result.html";
  }, 300);
}

function renderAssessmentResult() {
  const box = document.querySelector("[data-assessment-result]");
  if (!box) return;

  const lang = getLang();
  const raw = sessionStorage.getItem("nh_assessment_result");
  const data = raw ? JSON.parse(raw) : null;

  if (!data) {
    box.innerHTML = `<p>${escapeHtml(lang === "rw" ? "Nta bisubizo bibonetse. Subira ku isuzuma." : "No results found. Go back to the assessment.")}</p>`;
    return;
  }

  const bmiText =
    data.bmi == null
      ? (lang === "rw" ? "Ntabwo bibaze" : "Not calculated")
      : String(data.bmi);

  const conditionLink =
    data.condition && data.condition !== "none"
      ? `<a class="btn btn-secondary" href="condition.html?id=${encodeURIComponent(data.condition)}">${escapeHtml(
          lang === "rw" ? "Reba inama" : "View guidance"
        )}</a>`
      : `<a class="btn btn-secondary" href="conditions.html">${escapeHtml(
          lang === "rw" ? "Reba indwara" : "Browse conditions"
        )}</a>`;

  box.innerHTML = `
    <section class="card">
      <h2>${escapeHtml(t(lang, "results_bmi"))}</h2>
      <p class="big">${escapeHtml(bmiText)}</p>
    </section>

    <section class="card">
      <h2>${escapeHtml(t(lang, "results_summary"))}</h2>
      <ul>${liItems(data.summary.length ? data.summary : [lang === "rw" ? "Komeza ibyo ukora." : "Keep going."])}</ul>
    </section>

    <section class="card">
      <h2>${escapeHtml(t(lang, "results_next"))}</h2>
      <ul>${liItems(data.next)}</ul>
      <div class="actions">${conditionLink}
      <a class="btn" href="assessment.html">${escapeHtml(lang === "rw" ? "Subira" : "Back")}</a></div>
    </section>
  `;
}

function init() {
  const toggle = document.querySelector("[data-lang-toggle]");
  if (toggle) toggle.addEventListener("click", toggleLang);

  const form = document.querySelector("form[data-assessment-form]");
  if (form) form.addEventListener("submit", onAssessmentSubmit);

  applyI18n();
  renderAssessmentResult();
}

document.addEventListener("DOMContentLoaded", init);
