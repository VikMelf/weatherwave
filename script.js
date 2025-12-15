// script.js — unified, safe version for WeatherWave
// includes language switching that updates all elements with data-i18n / data-i18n-placeholder
// and unit switch (°C / °F). Preserves existing behavior (cards, search, open-meteo).

// ---------------- Translations ----------------
const translations = {
  en: {
    title: "WeatherWave",
    siteDescription: "WeatherWave — a simple elegant service for quick current weather lookups in major cities and your chosen location. Click the site title to hide this description.",
    hide: "Hide",
    searchPlaceholder: "Search city...",
    humidity: "Humidity",
    wind: "Wind",
    forecast: "5-day forecast",
    aboutDeveloper: "About the Developer",
    devText: "Hi! I'm the developer of this WeatherWave demo. I like clean interfaces and clear logic. Contact info will go here."
  },
  uk: {
    title: "WeatherWave",
    siteDescription: "WeatherWave — простий і елегантний сервіс для швидкого перегляду поточної погоди в великих містах та в обраному вами місці. Натисніть назву сайту, щоб закрити цей опис.",
    hide: "Сховати",
    searchPlaceholder: "Пошук міста...",
    humidity: "Вологість",
    wind: "Вітер",
    forecast: "Прогноз на 5 днів",
    aboutDeveloper: "Про розробника",
    devText: "Привіт! Я — розробник цього демо-проєкту WeatherWave. Люблю чисті інтерфейси й зрозумілу логіку. Тут буде контактна інформація."
  },
  pl: {
    title: "WeatherWave",
    siteDescription: "WeatherWave — prosty i elegancki serwis do szybkiego przeglądu aktualnej pogody w dużych miastach oraz w wybranym przez Ciebie miejscu. Kliknij tytuł, aby ukryć opis.",
    hide: "Ukryj",
    searchPlaceholder: "Szukaj miasta...",
    humidity: "Wilgotność",
    wind: "Wiatr",
    forecast: "Prognoza na 5 dni",
    aboutDeveloper: "O deweloperze",
    devText: "Cześć! Jestem twórcą tego demo WeatherWave. Lubię czyste interfejsy i przejrzystą logikę. Tutaj będą dane kontaktowe."
  },
  de: {
    title: "WeatherWave",
    siteDescription: "WeatherWave — ein einfacher, eleganter Dienst zur schnellen Anzeige der aktuellen Wetterlage in Großstädten und an Ihrem gewählten Ort. Klicken Sie auf den Seitentitel, um diese Beschreibung zu verbergen.",
    hide: "Ausblenden",
    searchPlaceholder: "Stadt suchen...",
    humidity: "Luftfeuchtigkeit",
    wind: "Wind",
    forecast: "5-Tage-Prognose",
    aboutDeveloper: "Über den Entwickler",
    devText: "Hallo! Ich bin der Entwickler dieses WeatherWave-Demos. Ich mag saubere Oberflächen und klare Logik. Kontaktdaten folgen hier."
  }
};

let currentLang = localStorage.getItem("lang") || "en";
// unit state: 'c' or 'f'
let currentUnit = localStorage.getItem("unit") || "c";

// helper: Celsius -> Fahrenheit
function cToF(c){ return Math.round((c * 9) / 5 + 32); }
function formatTempC(tempC){
  if (isNaN(tempC)) return '—';
  if (currentUnit === "f") return `${cToF(tempC)}°F`;
  return `${Math.round(tempC)}°C`;
}

// ---------------- Language / i18n ----------------
function setLanguage(lang) {
  if (!translations[lang]) return;
  currentLang = lang;
  const t = translations[lang];

  // elements with data-i18n -> set textContent
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (key && t[key] !== undefined) {
      el.textContent = t[key];
    }
  });

  // placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key && t[key] !== undefined) {
      el.placeholder = t[key];
    }
  });

  // update any dynamically created card-more content labels if present
  document.querySelectorAll('.card .card-more').forEach(more => {
    const html = more.innerHTML;
    const replaced = html
      .replace(/Humidity|Вологість|Wilgotność|Luftfeuchtigkeit/g, t.humidity)
      .replace(/Wind|Вітер|Wiatr/g, t.wind)
      .replace(/5-day forecast|Прогноз на 5 днів|Prognoza na 5 dni|5-Tage-Prognose/g, t.forecast);
    more.innerHTML = replaced;
  });

  // update aria-pressed on lang buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.lang === lang ? 'true' : 'false');
  });

  localStorage.setItem("lang", lang);
}

// Apply language at startup
document.addEventListener('DOMContentLoaded', () => {
  setLanguage(currentLang);
});

// ---------------- Card expand/collapse (single handler) ----------------
document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".card");

  cards.forEach(card => {
    const more = card.querySelector(".card-more");
    if (more) more.classList.add("hidden");

    card.addEventListener("click", (ev) => {
      // don't toggle when clicking inside search suggestions etc.
      ev.stopPropagation();

      const isOpen = card.classList.contains("expanded");

      // close all
      document.querySelectorAll(".card.expanded").forEach(openCard => {
        openCard.classList.remove("expanded");
        const m = openCard.querySelector(".card-more");
        if (m) m.classList.add("hidden");
      });

      if (!isOpen) {
        card.classList.add("expanded");
        if (more) more.classList.remove("hidden");
      }
    });
  });

  // clicking outside closes all
  document.addEventListener('click', () => {
    document.querySelectorAll('.card.expanded').forEach(openCard => {
      openCard.classList.remove('expanded');
      const m = openCard.querySelector('.card-more');
      if (m) m.classList.add('hidden');
    });
  });

  // wire language buttons (safe)
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.lang;
      setLanguage(lang);
      // also refresh textual parts that might be created later
      // re-render stored places/cards in current language
      if (window.__WW && window.__WW.currentPlaces) {
        window.__WW.currentPlaces.forEach((p, idx) => {
          if (p) window.__WW.fillSlot(idx + 1, p);
        });
      }
      if (window.__WW?.lastSearch) {
        const s = window.__WW.lastSearch;
        fillSearchCard(s.lat, s.lon, s.name);
      }
    });
  });

  // wire unit buttons
  // wire temperature buttons
document.querySelectorAll('.temp-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.unit;
      if (!selected) return;
      currentUnit = selected;
      localStorage.setItem('unit', currentUnit);

      document.querySelectorAll('.temp-btn').forEach(b => {
        const active = b.dataset.unit === currentUnit;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      // re-render stored places/cards using stored places
      if (window.__WW && window.__WW.currentPlaces) {
        window.__WW.currentPlaces.forEach((place, idx) => {
          if (place) window.__WW.fillSlot(idx + 1, place);
        });
      }
      // refresh search card if present
      if (window.__WW?.lastSearch) {
        const s = window.__WW.lastSearch;
        fillSearchCard(s.lat, s.lon, s.name);
      }
    });
  });

  // small site title toggle for description
  const siteTitle = document.getElementById('siteTitle');
  const siteDesc = document.getElementById('siteDesc');
  const closeDesc = document.getElementById('closeDesc');
  if (siteTitle && siteDesc) {
    siteTitle.addEventListener('click', () => siteDesc.classList.toggle('hidden'));
  }
  if (closeDesc && siteDesc) {
    closeDesc.addEventListener('click', () => siteDesc.classList.add('hidden'));
  }
});

// ---------------- Populate 4 random city cards with real weather (Open-Meteo) ----------
(() => {
  const BIG_CITIES = [
    { name: "New York, USA", lat: 40.7128, lon: -74.0060 },
    { name: "London, UK", lat: 51.5072, lon: -0.1276 },
    { name: "Tokyo, JP", lat: 35.6762, lon: 139.6503 },
    { name: "Paris, FR", lat: 48.8566, lon: 2.3522 },
    { name: "Berlin, DE", lat: 52.52, lon: 13.4050 },
    { name: "Kyiv, UA", lat: 50.4501, lon: 30.5234 },
    { name: "Warsaw, PL", lat: 52.2297, lon: 21.0122 },
    { name: "Madrid, ES", lat: 40.4168, lon: -3.7038 }
  ];

  function pickRandom(arr, n) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, n);
  }

  function codeToLabel(code) {
    if(code === 0) return 'Clear';
    if(code === 1 || code === 2) return 'Mainly clear';
    if(code === 3) return 'Overcast';
    if(code >= 45 && code <= 48) return 'Fog';
    if(code >= 51 && code <= 67) return 'Rain / Drizzle';
    if(code >= 71 && code <= 77) return 'Snow / Ice';
    if(code >= 80 && code <= 86) return 'Showers';
    if(code >= 95) return 'Thunderstorm';
    return 'Unknown';
  }

  // buildForecastList returns formatted strings in current unit
  function buildForecastList(daily) {
    const out = [];
    if(!daily) return out;
    const days = daily.time || [];
    const maxs = daily.temperature_2m_max || [];
    const mins = daily.temperature_2m_min || [];
    for(let i = 0; i < Math.min(5, days.length); i++) {
      const max = formatTempC(Math.round(maxs[i] ?? NaN));
      const min = formatTempC(Math.round(mins[i] ?? NaN));
      out.push(`${days[i]}: ${max} / ${min}`);
    }
    return out;
  }

  async function fillSlot(slotIndex, place) {
    // store place for re-rendering when unit/lang changes
    window.__WW = window.__WW || {};
    window.__WW.currentPlaces = window.__WW.currentPlaces || [];
    window.__WW.currentPlaces[slotIndex - 1] = place;

    const cardId = `cityCard${slotIndex}`;
    const card = document.getElementById(cardId);
    if(!card) return;

    // ensure card has expected sub-elements — if not, create them to be safe
    if (!card.querySelector('.card-main')) {
      card.innerHTML = `
        <div class="card-main">
          <div class="city-name">—</div>
          <div class="temp">—</div>
          <div class="cond">—</div>
        </div>
        <div class="card-more hidden"></div>
      `;
    }

    const cityEl = card.querySelector('.city-name');
    const tempEl = card.querySelector('.temp');
    const condEl = card.querySelector('.cond');
    const moreEl = card.querySelector('.card-more');

    cityEl.textContent = place.name;
    tempEl.textContent = '—';
    condEl.textContent = 'Loading...';
    if(moreEl) moreEl.innerHTML = `<p>${translations[currentLang].searchPlaceholder}</p>`;

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(place.lat)}&longitude=${encodeURIComponent(place.lon)}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&hourly=relativehumidity_2m&timezone=auto`;
      const resp = await fetch(url);
      if(!resp.ok) throw new Error('API error ' + resp.status);

      const payload = await resp.json();
      const cw = payload.current_weather;
      if(!cw) {
        condEl.textContent = 'No data';
        if(moreEl) moreEl.innerHTML = '<p>No details available</p>';
        return;
      }

      const tempC = Math.round(cw.temperature);
      const wind = Math.round(cw.windspeed);
      const code = cw.weathercode;
      const time = cw.time;

      let humidity = null;
      if(payload.hourly && Array.isArray(payload.hourly.time) && Array.isArray(payload.hourly.relativehumidity_2m)) {
        const idx = payload.hourly.time.indexOf(time);
        if(idx >= 0) humidity = payload.hourly.relativehumidity_2m[idx];
      }

      const forecast = buildForecastList(payload.daily);

      tempEl.textContent = formatTempC(tempC);
      condEl.textContent = codeToLabel(code);

      if(moreEl) {
        const fh = humidity !== null ? `${humidity}%` : '—';
        // use translations for labels
        const H = translations[currentLang].humidity;
        const W = translations[currentLang].wind;
        const F = translations[currentLang].forecast;
        moreEl.innerHTML = `
          <p><strong>${H}:</strong> ${fh}</p>
          <p><strong>${W}:</strong> ${wind} km/h</p>
          <p><strong>${F}:</strong></p>
          <ul class="forecast-list">
            ${forecast.map(f => `<li>${f}</li>`).join('')}
          </ul>
        `;
      }

    } catch (err) {
      console.error('Weather error for', place, err);
      condEl.textContent = 'Error';
      if(moreEl) moreEl.innerHTML = '<p>Error loading details</p>';
    }
  }

  function populateRandomCityCards() {
    const chosen = pickRandom(BIG_CITIES, 4);
    chosen.forEach((place, idx) => {
      fillSlot(idx + 1, place);
    });
  }

  // run on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    populateRandomCityCards();
    // apply any stored unit button UI state
    document.querySelectorAll('.temp-btn').forEach(b => {
      const active = b.dataset.unit === currentUnit;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  });

  // expose utility for reuse
  window.__WW = window.__WW || {};
  window.__WW.codeToLabel = codeToLabel;
  window.__WW.fillSlot = fillSlot;
  window.__WW.fillSearchCard = null; // will be set later
})();


// =========================
//  CITY SEARCH (live API)
// =========================

const searchInput = document.getElementById("searchInput");
const suggestions = document.getElementById("suggestions");

let searchTimeout = null;

if (searchInput) {
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim();
    if (query.length < 2) {
      suggestions.style.display = "none";
      suggestions.innerHTML = "";
      return;
    }
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => searchCity(query), 300);
  });
}

async function searchCity(query) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=${currentLang}`;
  try {
    const resp = await fetch(url);
    if(!resp.ok) throw new Error('Geo API ' + resp.status);
    const data = await resp.json();
    if (!data.results) {
      suggestions.style.display = "none";
      suggestions.innerHTML = "";
      return;
    }
    suggestions.innerHTML = data.results
      .map(city => `
        <li class="suggestion-item"
            data-name="${city.name}, ${city.country}"
            data-lat="${city.latitude}"
            data-lon="${city.longitude}">
            ${city.name}, ${city.country}
        </li>
      `)
      .join("");
    suggestions.style.display = "block";
  } catch (err) {
    console.error("Search error:", err);
    suggestions.style.display = "none";
    suggestions.innerHTML = "";
  }
}

// ---------- centralized fillSearchCard function ----------
async function fillSearchCard(lat, lon, displayName){
  // preserve last search for unit/lang changes
  window.__WW = window.__WW || {};
  window.__WW.lastSearch = { lat, lon, name: displayName };

  // use codeToLabel from window.__WW if available
  const codeToLabel = (window.__WW && window.__WW.codeToLabel) ? window.__WW.codeToLabel : (c=>String(c));

  const searchCard = document.getElementById('searchCard');
  if(!searchCard) return;

  let resultWrap = searchCard.querySelector('.search-result');
  if(!resultWrap){
    resultWrap = document.createElement('div');
    resultWrap.className = 'search-result';
    resultWrap.innerHTML = `
      <div class="card-main search-card-main">
        <div class="city-name">—</div>
        <div class="temp">—°C</div>
        <div class="cond">—</div>
      </div>
      <div class="card-more search-card-more hidden">
        <p><strong>${translations[currentLang].humidity}:</strong> —%</p>
        <p><strong>${translations[currentLang].wind}:</strong> — km/h</p>
        <p><strong>${translations[currentLang].forecast}:</strong></p>
        <ul class="forecast-list">
          <li>Day 1: —°C</li>
          <li>Day 2: —°C</li>
          <li>Day 3: —°C</li>
          <li>Day 4: —°C</li>
          <li>Day 5: —°C</li>
        </ul>
      </div>
    `;
    searchCard.appendChild(resultWrap);
  }

  const cityEl = resultWrap.querySelector('.city-name');
  const tempEl = resultWrap.querySelector('.temp');
  const condEl = resultWrap.querySelector('.cond');
  const moreEl = resultWrap.querySelector('.card-more');

  cityEl.textContent = displayName || '—';
  tempEl.textContent = '—';
  condEl.textContent = 'Loading...';
  if(moreEl) moreEl.innerHTML = `<p>${translations[currentLang].searchPlaceholder}</p>`;

  // close other expanded
  document.querySelectorAll('.card.expanded').forEach(c => {
    if(c !== searchCard) c.classList.remove('expanded');
  });
  document.querySelectorAll('.card .card-more').forEach(m => {
    if(!m.closest('#searchCard')) m.classList.add('hidden');
  });

  searchCard.classList.add('expanded');
  if(moreEl) moreEl.classList.remove('hidden');

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&hourly=relativehumidity_2m&timezone=auto`;
    const resp = await fetch(url);
    if(!resp.ok) throw new Error('API ' + resp.status);
    const payload = await resp.json();
    const cw = payload.current_weather;
    if(!cw){
      condEl.textContent = 'No data';
      if(moreEl) moreEl.innerHTML = '<p>No details available</p>';
      return;
    }

    const tempC = Math.round(cw.temperature);
    const wind = Math.round(cw.windspeed);
    const code = cw.weathercode;
    const time = cw.time;

    let humidity = null;
    if(payload.hourly && Array.isArray(payload.hourly.time) && Array.isArray(payload.hourly.relativehumidity_2m)){
      const idx = payload.hourly.time.indexOf(time);
      if(idx >= 0) humidity = payload.hourly.relativehumidity_2m[idx];
    }

    const days = (payload.daily && payload.daily.time) || [];
    const maxs = (payload.daily && payload.daily.temperature_2m_max) || [];
    const mins = (payload.daily && payload.daily.temperature_2m_min) || [];
    const forecastItems = [];
    for(let i=0;i<Math.min(5, days.length); i++){
      const max = formatTempC(Math.round(maxs[i] ?? NaN));
      const min = formatTempC(Math.round(mins[i] ?? NaN));
      forecastItems.push(`${days[i]}: ${max} / ${min}`);
    }

    tempEl.textContent = formatTempC(tempC);
    condEl.textContent = codeToLabel(code);
    if(moreEl){
      const fh = humidity !== null ? `${humidity}%` : '—';
      const H = translations[currentLang].humidity;
      const W = translations[currentLang].wind;
      const F = translations[currentLang].forecast;
      moreEl.innerHTML = `
        <p><strong>${H}:</strong> ${fh}</p>
        <p><strong>${W}:</strong> ${wind} km/h</p>
        <p><strong>${F}:</strong></p>
        <ul class="forecast-list">
          ${forecastItems.map(f => `<li>${f}</li>`).join('')}
        </ul>
      `;
    }
  } catch(err){
    console.error('fillSearchCard error', err);
    condEl.textContent = 'Error';
    if(moreEl) moreEl.innerHTML = '<p>Error loading details</p>';
  }
}

// expose for potential debugging
window.__WW = window.__WW || {};
window.__WW.fillSearchCard = fillSearchCard;


// ---------- suggestions click handler (uses fillSearchCard) ----------
if (suggestions) {
  suggestions.addEventListener("click", (e) => {
    const item = e.target.closest(".suggestion-item");
    if (!item) return;

    const name = item.dataset.name;
    const lat = parseFloat(item.dataset.lat);
    const lon = parseFloat(item.dataset.lon);

    searchInput.value = name;
    suggestions.style.display = "none";
    suggestions.innerHTML = "";

    // call centralized function
    fillSearchCard(lat, lon, name);
  });
}
