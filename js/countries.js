/* global window */
(function () {
  const COUNTRIES = {
    usa: {
      key: 'usa',
      name: 'EUA',
      nameI18n: { en: 'USA', es: 'EE. UU.', pt: 'EUA' },
      population: 331,
      money: 2500,
      education: 55,
      technology: 80,
      trade: 70,
      industry: 60,
      resources: 45,
      happiness: 65,
      taxRate: 25,
      stability: 80,
    },
    brazil: {
      key: 'brazil',
      name: 'Brasil',
      nameI18n: { en: 'Brazil', es: 'Brasil', pt: 'Brasil' },
      population: 215,
      money: 900,
      education: 45,
      technology: 40,
      trade: 40,
      industry: 35,
      resources: 80,
      happiness: 60,
      taxRate: 22,
      stability: 65,
    },
    argentina: {
      key: 'argentina',
      name: 'Argentina',
      nameI18n: { en: 'Argentina', es: 'Argentina', pt: 'Argentina' },
      population: 46,
      money: 420,
      education: 50,
      technology: 42,
      trade: 38,
      industry: 40,
      resources: 55,
      happiness: 58,
      taxRate: 24,
      stability: 55,
    },
    mexico: {
      key: 'mexico',
      name: 'México',
      nameI18n: { en: 'Mexico', es: 'México', pt: 'México' },
      population: 129,
      money: 650,
      education: 44,
      technology: 45,
      trade: 55,
      industry: 42,
      resources: 50,
      happiness: 57,
      taxRate: 23,
      stability: 60,
    },
    canada: {
      key: 'canada',
      name: 'Canadá',
      nameI18n: { en: 'Canada', es: 'Canadá', pt: 'Canadá' },
      population: 40,
      money: 800,
      education: 60,
      technology: 62,
      trade: 55,
      industry: 45,
      resources: 70,
      happiness: 70,
      taxRate: 24,
      stability: 85,
    },
    portugal: {
      key: 'portugal',
      name: 'Portugal',
      nameI18n: { en: 'Portugal', es: 'Portugal', pt: 'Portugal' },
      population: 10,
      money: 260,
      education: 55,
      technology: 55,
      trade: 52,
      industry: 40,
      resources: 30,
      happiness: 66,
      taxRate: 23,
      stability: 80,
    },
    spain: {
      key: 'spain',
      name: 'Espanha',
      nameI18n: { en: 'Spain', es: 'España', pt: 'Espanha' },
      population: 48,
      money: 520,
      education: 55,
      technology: 55,
      trade: 56,
      industry: 44,
      resources: 35,
      happiness: 64,
      taxRate: 24,
      stability: 78,
    },
    italy: {
      key: 'italy',
      name: 'Itália',
      nameI18n: { en: 'Italy', es: 'Italia', pt: 'Itália' },
      population: 59,
      money: 560,
      education: 55,
      technology: 56,
      trade: 52,
      industry: 50,
      resources: 30,
      happiness: 63,
      taxRate: 25,
      stability: 72,
    },
    france: {
      key: 'france',
      name: 'França',
      nameI18n: { en: 'France', es: 'Francia', pt: 'França' },
      population: 65,
      money: 650,
      education: 60,
      technology: 60,
      trade: 58,
      industry: 48,
      resources: 35,
      happiness: 65,
      taxRate: 26,
      stability: 80,
    },
    germany: {
      key: 'germany',
      name: 'Alemanha',
      nameI18n: { en: 'Germany', es: 'Alemania', pt: 'Alemanha' },
      population: 83,
      money: 780,
      education: 65,
      technology: 62,
      trade: 62,
      industry: 60,
      resources: 32,
      happiness: 66,
      taxRate: 25,
      stability: 85,
    },
    russia: {
      key: 'russia',
      name: 'Rússia',
      nameI18n: { en: 'Russia', es: 'Rusia', pt: 'Rússia' },
      population: 144,
      money: 700,
      education: 50,
      technology: 48,
      trade: 40,
      industry: 50,
      resources: 85,
      happiness: 52,
      taxRate: 24,
      stability: 58,
    },
    china: {
      key: 'china',
      name: 'China',
      nameI18n: { en: 'China', es: 'China', pt: 'China' },
      population: 1410,
      money: 1100,
      education: 48,
      technology: 55,
      trade: 65,
      industry: 85,
      resources: 60,
      happiness: 50,
      taxRate: 22,
      stability: 72,
    },
    india: {
      key: 'india',
      name: 'Índia',
      nameI18n: { en: 'India', es: 'India', pt: 'Índia' },
      population: 1430,
      money: 850,
      education: 40,
      technology: 45,
      trade: 55,
      industry: 55,
      resources: 55,
      happiness: 56,
      taxRate: 20,
      stability: 62,
    },
    australia: {
      key: 'australia',
      name: 'Austrália',
      nameI18n: { en: 'Australia', es: 'Australia', pt: 'Austrália' },
      population: 26,
      money: 620,
      education: 62,
      technology: 58,
      trade: 55,
      industry: 40,
      resources: 70,
      happiness: 70,
      taxRate: 24,
      stability: 85,
    },
    japan: {
      key: 'japan',
      name: 'Japão',
      nameI18n: { en: 'Japan', es: 'Japón', pt: 'Japão' },
      population: 123,
      money: 900,
      education: 62,
      technology: 85,
      trade: 62,
      industry: 55,
      resources: 20,
      happiness: 62,
      taxRate: 23,
      stability: 82,
    },
    chile: {
      key: 'chile',
      name: 'Chile',
      nameI18n: { en: 'Chile', es: 'Chile', pt: 'Chile' },
      population: 20,
      money: 330,
      education: 52,
      technology: 48,
      trade: 50,
      industry: 38,
      resources: 55,
      happiness: 62,
      taxRate: 22,
      stability: 75,
    },
  };

  // Minimal 1-bit SVG silhouettes (approximate positions)
  // NOTE: These are simplified polygons for jam scope.
  const WORLD_SVG = `
  <svg class="world" viewBox="0 0 1000 460" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mapa mundial simplificado">
    <rect x="0" y="0" width="1000" height="460" fill="transparent" />

    <g id="north-america">
      <path class="country" data-key="canada" d="M120 85 L220 60 L340 70 L380 120 L320 145 L230 140 L150 125 Z" />
      <path class="country" data-key="usa" d="M160 145 L325 150 L360 205 L300 240 L190 235 L145 190 Z" />
      <path class="country" data-key="mexico" d="M230 240 L310 245 L330 280 L275 305 L225 280 Z" />
    </g>

    <g id="south-america">
      <path class="country" data-key="brazil" d="M320 275 L405 255 L460 285 L455 360 L400 405 L330 380 L300 325 Z" />
      <path class="country" data-key="argentina" d="M330 385 L395 410 L380 450 L345 450 L325 420 Z" />
      <path class="country" data-key="chile" d="M305 330 L325 420 L312 450 L295 420 L290 340 Z" />
    </g>

    <g id="europe">
      <path class="country" data-key="portugal" d="M500 200 L510 200 L515 225 L503 225 Z" />
      <path class="country" data-key="spain" d="M510 205 L545 205 L550 235 L515 238 Z" />
      <path class="country" data-key="france" d="M550 190 L590 190 L600 230 L560 240 Z" />
      <path class="country" data-key="germany" d="M595 185 L630 190 L632 225 L600 230 Z" />
      <path class="country" data-key="italy" d="M590 235 L620 235 L640 265 L620 280 L600 255 Z" />
    </g>

    <g id="asia">
      <path class="country" data-key="russia" d="M640 115 L900 110 L940 160 L860 190 L700 185 L635 150 Z" />
      <path class="country" data-key="china" d="M740 200 L820 195 L880 235 L860 290 L780 295 L725 255 Z" />
      <path class="country" data-key="india" d="M700 260 L760 260 L770 310 L725 340 L690 310 Z" />
      <path class="country" data-key="japan" d="M900 230 L930 245 L920 290 L895 275 Z" />
    </g>

    <g id="oceania">
      <path class="country" data-key="australia" d="M820 335 L900 330 L940 370 L910 415 L835 410 L800 370 Z" />
    </g>
  </svg>`;

  window.CAPITAL_DOMINION = window.CAPITAL_DOMINION || {};
  window.CAPITAL_DOMINION.COUNTRIES = COUNTRIES;
  window.CAPITAL_DOMINION.WORLD_SVG = WORLD_SVG;
})();
