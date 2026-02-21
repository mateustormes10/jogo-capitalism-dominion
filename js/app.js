/* global CAPITAL_DOMINION */
(function () {
  const PROGRESS_KEY = 'capital_capitalism_progress_v1';
  const SETTINGS_KEY = 'capital_capitalism_settings_v1';
  const SETTINGS_COOKIE_KEY = 'capital_capitalism_settings_v1';
  const PROGRESS_COOKIE_KEY = 'capital_capitalism_progress_v1';

  const I18N = (CAPITAL_DOMINION && CAPITAL_DOMINION.I18N) ? CAPITAL_DOMINION.I18N : null;
  const t0 = (lang, key, params) => (I18N ? I18N.t(lang, key, params) : key);

  const appEl = document.getElementById('app');

  const SCREENS = {
    menu: document.getElementById('tpl-menu'),
    credits: document.getElementById('tpl-credits'),
    select: document.getElementById('tpl-select'),
    game: document.getElementById('tpl-game'),
  };

  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

  function formatNumber(n) {
    if (!Number.isFinite(n)) return '-';
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    const fmt = (value, suffix) => `${sign}${value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2)}${suffix}`;

    if (abs >= 1e12) return fmt(abs / 1e12, 'T');
    if (abs >= 1e9) return fmt(abs / 1e9, 'B');
    if (abs >= 1e6) return fmt(abs / 1e6, 'M');
    if (abs >= 1e3) return fmt(abs / 1e3, 'K');
    return `${sign}${abs.toFixed(abs >= 100 ? 0 : abs >= 10 ? 1 : 2)}`;
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function nowMs() {
    return Date.now();
  }

  function getBaseCountry(key) {
    const base = CAPITAL_DOMINION.COUNTRIES[key];
    if (!base) throw new Error(`Unknown country key: ${key}`);
    return deepClone(base);
  }

  function defaultState() {
    return {
      route: 'menu',
      lang: 'en',
      musicEnabled: false,
      musicVolume: 0.6,
      playerCountryName: '',
      selectedCountryKey: null,
      owned: [],
      money: 0,
      upgrades: {
        population: 0,
        education: 0,
        technology: 0,
        trade: 0,
        industry: 0,
        happiness: 0,
        reform: 0,
        raiseTax: 0,
        lowerTax: 0,
      },
      country: null,
      lastUpdateMs: nowMs(),
      selectedTargetKey: null,
      message: '',
      savedAtMs: null,
    };
  }

  let state = defaultState();
  let tickTimer = null;

  function snapshotSettingsFromState(s) {
    return {
      lang: s.lang || 'en',
      musicEnabled: !!s.musicEnabled,
      musicVolume: clamp(s.musicVolume ?? 0.6, 0, 1),
    };
  }

  function applySettingsToState(s, settings) {
    if (!settings) return s;
    s.lang = settings.lang || s.lang || 'en';
    s.musicEnabled = !!settings.musicEnabled;
    s.musicVolume = clamp(settings.musicVolume ?? s.musicVolume ?? 0.6, 0, 1);
    return s;
  }

  // Global music (menu + game)
  const MUSIC_SRC = 'sounds/music-town.mp3';
  const music = { el: null };

  function ensureMusic() {
    if (music.el) return music.el;
    const a = new Audio(MUSIC_SRC);
    a.loop = true;
    a.preload = 'auto';
    a.volume = clamp(state.musicVolume ?? 0.6, 0, 1);
    music.el = a;
    return a;
  }

  async function syncMusicPlayback() {
    const a = ensureMusic();
    a.volume = clamp(state.musicVolume ?? 0.6, 0, 1);
    if (!state.musicEnabled) {
      try { a.pause(); } catch { /* ignore */ }
      return;
    }
    try { await a.play(); } catch { /* autoplay can be blocked */ }
  }

  function setRoute(route) {
    state.route = route;
    render();
  }

  function setMessage(msg) {
    state.message = msg;
    const msgEl = document.getElementById('uiMessage');
    if (msgEl) msgEl.textContent = msg;
  }

  function t(key, params) {
    return t0(state.lang || 'en', key, params);
  }

  function applyI18nToCurrentScreen() {
    if (!I18N) return;
    I18N.applyI18n(document, state.lang || 'en');
  }

  function locale() {
    return I18N ? I18N.localeForLang(state.lang || 'en') : undefined;
  }

  function getCountryDisplayName(key) {
    const data = CAPITAL_DOMINION.COUNTRIES[key];
    if (!data) return key;
    const lang = state.lang || 'en';
    return (data.nameI18n && data.nameI18n[lang]) ? data.nameI18n[lang] : data.name;
  }

  function computeMoneyPerSecond(country) {
    // Spec base formula
    const productivityBase = 0.06;
    const base =
      (country.population * productivityBase) +
      (country.technology * 2) +
      (country.trade * 1.5) +
      (country.industry * 2) +
      (country.resources * 1.3);

    const mood = (country.happiness / 100);
    const stability = (country.stability / 100);

    // Tax collection: multiplier, with diminishing and clamped to keep game playable.
    const taxMult = clamp(0.5 + (country.taxRate / 100), 0.55, 1.15);

    return base * mood * stability * taxMult;
  }

  function ensureTaxBase(country) {
    if (!country) return;
    if (typeof country.taxBase === 'number') return;
    country.taxBase = country.taxRate;
  }

  function recomputeTaxRateFromPoints() {
    if (!state.country) return;
    ensureTaxBase(state.country);
    const up = state.upgrades.raiseTax || 0;
    const down = state.upgrades.lowerTax || 0;
    const net = up - down;
    state.country.taxRate = clamp(state.country.taxBase + (net * 2), 5, 70);
  }

  function applyTaxSideEffects(country, dtSeconds) {
    // High tax hurts happiness and population growth; low/balanced is stable.
    const ideal = 25;
    const diff = country.taxRate - ideal;

    // happiness drift
    const happinessChange = (-Math.abs(diff) * 0.004 + (diff === 0 ? 0.01 : 0)) * dtSeconds;
    country.happiness = clamp(country.happiness + happinessChange, 10, 95);

    // stability drift
    const stabilityChange = (-Math.abs(diff) * 0.002 + (diff === 0 ? 0.005 : 0)) * dtSeconds;
    country.stability = clamp(country.stability + stabilityChange, 10, 95);

    // population growth: slowed by high tax and low happiness
    const happinessMult = country.happiness / 100;
    const taxPenalty = 1 - clamp((country.taxRate - 20) / 120, 0, 0.4);

    const growthPerSecond = (country.population * 0.00008) * happinessMult * taxPenalty;
    country.population = Math.max(1, country.population + growthPerSecond * dtSeconds);
  }

  function mergeCountryStats(into, add) {
    // For conquest: sum attributes, then clamp ratios.
    into.population += add.population;
    into.education += add.education * 0.15;
    into.technology += add.technology * 0.15;
    into.trade += add.trade * 0.15;
    into.industry += add.industry * 0.15;
    into.resources += add.resources * 0.2;

    // Happiness/stability: weighted average, slight penalty for annexations.
    const totalPop = into.population;
    const wInto = (totalPop - add.population) / totalPop;
    const wAdd = add.population / totalPop;
    into.happiness = clamp((into.happiness * wInto) + (add.happiness * wAdd) - 1, 10, 95);
    into.stability = clamp((into.stability * wInto) + (add.stability * wAdd) - 1, 10, 95);

    // Tax rate: keep player's policy
    into.taxRate = clamp(into.taxRate, 5, 70);
  }

  function countryValueForPurchase(country) {
    // ValorPais = (RiquezaTotal * 10) + (População * 5) + (Tecnologia * 20)
    // Here "RiquezaTotal" approximated by current money stored in base data.
    const wealth = country.money;
    return (wealth * 10) + (country.population * 5) + (country.technology * 20);
  }

  function startGameWithCountry(key) {
    const base = getBaseCountry(key);

    state.selectedCountryKey = key;
    state.owned = [key];
    state.country = {
      name: base.name,
      population: base.population,
      education: base.education,
      technology: base.technology,
      trade: base.trade,
      industry: base.industry,
      resources: base.resources,
      happiness: base.happiness,
      taxRate: base.taxRate,
      taxBase: base.taxRate,
      stability: base.stability,
    };
    state.money = base.money;
    state.selectedTargetKey = null;
    state.lastUpdateMs = nowMs();
    state.savedAtMs = nowMs();

    setRoute('game');
    startTicking();
    saveProgress();
    saveSettings();
    syncMusicPlayback();
  }

  function stopTicking() {
    if (tickTimer) window.clearInterval(tickTimer);
    tickTimer = null;
  }

  function startTicking() {
    stopTicking();
    tickTimer = window.setInterval(() => {
      tick();
    }, 1000);
  }

  function tick() {
    if (state.route !== 'game' || !state.country) return;

    const t = nowMs();
    const dt = Math.max(0, (t - state.lastUpdateMs) / 1000);
    state.lastUpdateMs = t;

    applyTaxSideEffects(state.country, dt);

    const mps = computeMoneyPerSecond(state.country);
    state.money += mps * dt;

    renderGameHUD();
    // light autosave
    if (Math.random() < 0.2) saveProgress();
  }

  function offlineProgress(loadedState) {
    if (!loadedState || loadedState.route !== 'game' || !loadedState.country) return loadedState;

    const t = nowMs();
    const last = loadedState.lastUpdateMs || t;
    const dt = clamp((t - last) / 1000, 0, 60 * 60 * 8); // cap 8h

    if (dt <= 1) return loadedState;

    const country = loadedState.country;
    applyTaxSideEffects(country, dt);
    const mps = computeMoneyPerSecond(country);
    loadedState.money += mps * dt;
    loadedState.lastUpdateMs = t;
    const lang = loadedState.lang || 'en';
    loadedState.message = t0(lang, 'msg.offlineGain', { gain: formatNumber(mps * dt), seconds: Math.floor(dt) });
    return loadedState;
  }

  function setCookie(name, value, maxAgeSeconds) {
    const encoded = encodeURIComponent(value);
    document.cookie = `${name}=${encoded}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax`;
  }

  function getCookie(name) {
    const parts = document.cookie.split(';').map(s => s.trim());
    for (const p of parts) {
      if (!p) continue;
      const eq = p.indexOf('=');
      const k = eq >= 0 ? p.slice(0, eq) : p;
      if (k === name) return eq >= 0 ? decodeURIComponent(p.slice(eq + 1)) : '';
    }
    return null;
  }

  function deleteCookie(name) {
    document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
  }

  function saveSettings() {
    try {
      const payload = {
        v: 1,
        lang: state.lang || 'en',
        musicEnabled: !!state.musicEnabled,
        musicVolume: clamp(state.musicVolume ?? 0.6, 0, 1),
      };
      const raw = JSON.stringify(payload);
      window.localStorage.setItem(SETTINGS_KEY, raw);
      setCookie(SETTINGS_COOKIE_KEY, raw, 60 * 60 * 24 * 30);
      return true;
    } catch {
      return false;
    }
  }

  function loadSettings() {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY) || getCookie(SETTINGS_COOKIE_KEY);
      if (!raw) return null;
      const loaded = JSON.parse(raw);
      if (!loaded || loaded.v !== 1) return null;
      return loaded;
    } catch {
      return null;
    }
  }

  function saveProgress() {
    try {
      if (!state.country) return false;
      state.savedAtMs = nowMs();
      const payload = {
        v: 1,
        route: 'game',
        lang: state.lang || 'en',
        playerCountryName: state.playerCountryName || '',
        selectedCountryKey: state.selectedCountryKey,
        owned: state.owned || [],
        money: state.money || 0,
        upgrades: state.upgrades || {},
        country: state.country,
        lastUpdateMs: state.lastUpdateMs || nowMs(),
        selectedTargetKey: null,
        message: '',
        savedAtMs: state.savedAtMs,
      };
      const raw = JSON.stringify(payload);
      window.localStorage.setItem(PROGRESS_KEY, raw);
      // Best-effort cookie
      setCookie(PROGRESS_COOKIE_KEY, raw, 60 * 60 * 24 * 30);
      return true;
    } catch {
      return false;
    }
  }

  function loadProgress() {
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY) || getCookie(PROGRESS_COOKIE_KEY);
      if (!raw) {
        // Import legacy combined saves (v2 then v1)
        const rawV2 = window.localStorage.getItem('capital_dominion_save_v2');
        if (rawV2) {
          const legacy2 = JSON.parse(rawV2);
          if (legacy2 && legacy2.country) {
            legacy2.route = 'game';
            return offlineProgress(legacy2);
          }
        }
        const rawV1 = window.localStorage.getItem('capital_dominion_save_v1');
        if (!rawV1) return null;
        const legacy1 = JSON.parse(rawV1);
        if (!legacy1 || !legacy1.country) return null;
        legacy1.route = 'game';
        legacy1.savedAtMs = legacy1.savedAtMs || legacy1.lastUpdateMs || nowMs();
        if (legacy1.country) legacy1.country.taxBase = legacy1.country.taxRate;
        return offlineProgress(legacy1);
      }

      const loaded = JSON.parse(raw);
      if (!loaded || loaded.v !== 1) return null;

      loaded.route = 'game';
      loaded.savedAtMs = loaded.savedAtMs || loaded.lastUpdateMs || nowMs();
      if (loaded.country) ensureTaxBase(loaded.country);
      loaded.upgrades = loaded.upgrades || {};
      loaded.upgrades.raiseTax = loaded.upgrades.raiseTax || 0;
      loaded.upgrades.lowerTax = loaded.upgrades.lowerTax || 0;
      if (loaded.country) {
        const up = loaded.upgrades.raiseTax || 0;
        const down = loaded.upgrades.lowerTax || 0;
        const net = up - down;
        loaded.country.taxRate = clamp(loaded.country.taxBase + (net * 2), 5, 70);
      }

      return offlineProgress(loaded);
    } catch {
      return null;
    }
  }

  function resetSave() {
    window.localStorage.removeItem(PROGRESS_KEY);
    window.localStorage.removeItem('capital_dominion_save_v1');
    window.localStorage.removeItem('capital_dominion_save_v2');
    deleteCookie(PROGRESS_COOKIE_KEY);
    deleteCookie('capital_dominion_save_v1');
    deleteCookie('capital_dominion_save_v2');
    deleteCookie('capital_dominion_cookie_v1');
  }

  function mountTemplate(tpl) {
    appEl.innerHTML = '';
    appEl.appendChild(tpl.content.cloneNode(true));
  }

  function render() {
    stopTicking();

    if (state.route === 'menu') {
      mountTemplate(SCREENS.menu);
      applyI18nToCurrentScreen();
      const input = document.getElementById('playerCountryName');
      const btnPlay = document.getElementById('btnPlay');
      const btnCredits = document.getElementById('btnCredits');
      const btnReset = document.getElementById('btnReset');
      const saveSlot = document.getElementById('saveSlot');
      const saveSlotText = document.getElementById('saveSlotText');
      const btnContinue = document.getElementById('btnContinue');
      const languageSelect = document.getElementById('languageSelect');
      const btnMusicToggle = document.getElementById('btnMusicToggle');
      const musicVolume = document.getElementById('musicVolume');

      languageSelect.value = state.lang || 'en';
      languageSelect.addEventListener('change', () => {
        state.lang = languageSelect.value;
        saveSettings();
        render();
      });

      btnMusicToggle.textContent = state.musicEnabled ? t('menu.musicOn') : t('menu.musicOff');
      btnMusicToggle.addEventListener('click', async () => {
        state.musicEnabled = !state.musicEnabled;
        btnMusicToggle.textContent = state.musicEnabled ? t('menu.musicOn') : t('menu.musicOff');
        saveSettings();
        await syncMusicPlayback();
      });
      musicVolume.value = String(Math.round(clamp(state.musicVolume ?? 0.6, 0, 1) * 100));
      musicVolume.addEventListener('input', async () => {
        state.musicVolume = clamp(Number(musicVolume.value) / 100, 0, 1);
        saveSettings();
        await syncMusicPlayback();
      });

      input.value = state.playerCountryName || '';
      input.addEventListener('input', () => {
        state.playerCountryName = input.value;
      });

      btnPlay.addEventListener('click', () => {
        state.playerCountryName = (input.value || '').trim();
        saveSettings();
        syncMusicPlayback();
        setRoute('select');
      });

      btnCredits.addEventListener('click', () => {
        setRoute('credits');
      });

      btnReset.addEventListener('click', () => {
        const settingsSnapshot = snapshotSettingsFromState(state);
        resetSave();
        state = applySettingsToState(defaultState(), settingsSnapshot);
        render();
      });

      // Show last save prompt (do not auto-continue)
      const loaded = loadProgress();
      if (loaded && loaded.route === 'game' && loaded.country) {
        // Keep current language from menu, but allow saved language if user didn't choose yet
        const currentLang = state.lang || 'en';
        const savedAt = loaded.savedAtMs ? new Date(loaded.savedAtMs) : null;
        const when = savedAt ? savedAt.toLocaleString(I18N ? I18N.localeForLang(currentLang) : undefined) : '—';
        const conquered = `${(loaded.owned || []).length}/${Object.keys(CAPITAL_DOMINION.COUNTRIES).length}`;
        saveSlot.hidden = false;
        const countryName = (loaded.selectedCountryKey && CAPITAL_DOMINION.COUNTRIES[loaded.selectedCountryKey])
          ? ((CAPITAL_DOMINION.COUNTRIES[loaded.selectedCountryKey].nameI18n && CAPITAL_DOMINION.COUNTRIES[loaded.selectedCountryKey].nameI18n[currentLang]) || CAPITAL_DOMINION.COUNTRIES[loaded.selectedCountryKey].name)
          : (loaded.country.name || '-');
        saveSlotText.textContent = `${loaded.playerCountryName ? loaded.playerCountryName + ' ' : ''}(${countryName}) | ${t0(currentLang, 'hud.capital')}: ${formatNumber(loaded.money)} | ${t0(currentLang, 'stat.conquered')}: ${conquered} | ${when}`;

        btnContinue.addEventListener('click', () => {
          const settingsSnapshot = snapshotSettingsFromState(state);
          loaded.lang = currentLang;
          state = loaded;
          applySettingsToState(state, settingsSnapshot);
          // Ensure tax derived from points
          recomputeTaxRateFromPoints();
          syncMusicPlayback();
          setRoute('game');
          startTicking();
        });
      }

      return;
    }

    if (state.route === 'credits') {
      mountTemplate(SCREENS.credits);
      applyI18nToCurrentScreen();
      document.getElementById('btnBackFromCredits').addEventListener('click', () => {
        setRoute('menu');
      });
      return;
    }

    if (state.route === 'select') {
      mountTemplate(SCREENS.select);
      applyI18nToCurrentScreen();
      const wrap = document.getElementById('selectMapWrap');
      const hint = document.getElementById('selectHint');
      const btnBack = document.getElementById('btnBackToMenu');

      wrap.innerHTML = CAPITAL_DOMINION.WORLD_SVG;
      const svg = wrap.querySelector('svg');
      const nodes = svg.querySelectorAll('.country');

      nodes.forEach((node) => {
        const key = node.getAttribute('data-key');
        const data = CAPITAL_DOMINION.COUNTRIES[key];
        if (!data) return;
        node.setAttribute('tabindex', '0');
        node.setAttribute('role', 'button');
        node.setAttribute('aria-label', getCountryDisplayName(key));

        const onPick = () => {
          nodes.forEach(n => n.removeAttribute('data-selected'));
          node.setAttribute('data-selected', 'true');
          hint.textContent = t('select.selected', { name: getCountryDisplayName(key) });
          window.setTimeout(() => startGameWithCountry(key), 120);
        };

        node.addEventListener('click', onPick);
        node.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') onPick();
        });
      });

      btnBack.addEventListener('click', () => setRoute('menu'));
      return;
    }

    if (state.route === 'game') {
      mountTemplate(SCREENS.game);
      applyI18nToCurrentScreen();
      document.getElementById('btnExit').addEventListener('click', () => {
        // Return to menu (menu now asks whether to continue).
        const settingsSnapshot = snapshotSettingsFromState(state);
        const nameSnapshot = state.playerCountryName || '';
        saveProgress();
        saveSettings();
        state = applySettingsToState(defaultState(), settingsSnapshot);
        state.playerCountryName = nameSnapshot;
        render();
      });
      document.getElementById('btnSaveNow').addEventListener('click', () => {
        saveProgress();
        saveSettings();
        setMessage(t('msg.saveOk'));
      });

      renderGame();
      startTicking();
      if (state.message) setMessage(state.message);
      return;
    }
  }

  function renderGame() {
    const mapWrap = document.getElementById('gameMapWrap');
    mapWrap.innerHTML = CAPITAL_DOMINION.WORLD_SVG;

    const svg = mapWrap.querySelector('svg');
    const nodes = svg.querySelectorAll('.country');

    nodes.forEach((node) => {
      const key = node.getAttribute('data-key');
      const ownedNow = state.owned.includes(key);
      node.setAttribute('data-owned', ownedNow ? 'true' : 'false');
      node.setAttribute('tabindex', '0');
      node.setAttribute('role', 'button');
      node.setAttribute('aria-label', ownedNow ? `${getCountryDisplayName(key)} (${t('stat.conquered')})` : getCountryDisplayName(key));

      const onClick = () => {
        // IMPORTANT: compute ownership at click time (handlers are long-lived)
        const owned = state.owned.includes(key);
        if (owned) {
          node.setAttribute('data-owned', 'true');
          node.removeAttribute('data-selected');
          setMessage(t('msg.alreadyOwned'));
          return;
        }

        // Select & show cost, second click buys (keeps UX minimal without extra modals)
        if (state.selectedTargetKey !== key) {
          state.selectedTargetKey = key;
          nodes.forEach(n => n.removeAttribute('data-selected'));
          node.setAttribute('data-selected', 'true');

          const target = getBaseCountry(key);
          const cost = countryValueForPurchase(target);
          setMessage(t('msg.target', { name: getCountryDisplayName(key), cost: formatNumber(cost) }));
          return;
        }

        const target = getBaseCountry(key);
        const cost = countryValueForPurchase(target);
        if (state.money < cost) {
          setMessage(t('msg.notEnough', { cost: formatNumber(cost) }));
          return;
        }

        state.money -= cost;
        state.owned.push(key);

        // Merge stats and add small global bonus (as per spec)
        mergeCountryStats(state.country, target);
        state.country.technology += 0.5;
        state.country.trade += 0.5;
        state.country.industry += 0.5;

        node.setAttribute('data-owned', 'true');
        node.removeAttribute('data-selected');
        state.selectedTargetKey = null;

        setMessage(t('msg.annexed', { name: getCountryDisplayName(key) }));
        saveProgress();
        saveSettings();
        renderGameHUD();

        // Win check
        const allKeys = Object.keys(CAPITAL_DOMINION.COUNTRIES);
        if (state.owned.length >= allKeys.length) {
          setMessage(t('msg.winAll'));
        } else if (state.money >= 1e12) {
          setMessage(t('msg.winTrillion'));
        }
      };

      node.addEventListener('click', onClick);
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') onClick();
      });
    });

    renderGameHUD();
    renderUpgrades();
  }

  function renderGameHUD() {
    if (!state.country) return;

    const uiCountryName = document.getElementById('uiCountryName');
    const uiMoney = document.getElementById('uiMoney');
    const uiMps = document.getElementById('uiMps');
    const uiStats = document.getElementById('uiStats');

    const baseName = state.selectedCountryKey ? getCountryDisplayName(state.selectedCountryKey) : state.country.name;
    uiCountryName.textContent = state.playerCountryName ? `${state.playerCountryName} (${baseName})` : baseName;
    uiMoney.textContent = formatNumber(state.money);

    const mps = computeMoneyPerSecond(state.country);
    uiMps.textContent = formatNumber(mps);

    uiStats.innerHTML = '';
    const stats = [
      [t('stat.population'), `${formatNumber(state.country.population)} M`],
      [t('stat.education'), formatNumber(state.country.education)],
      [t('stat.technology'), formatNumber(state.country.technology)],
      [t('stat.trade'), formatNumber(state.country.trade)],
      [t('stat.industry'), formatNumber(state.country.industry)],
      [t('stat.resources'), formatNumber(state.country.resources)],
      [t('stat.happiness'), `${formatNumber(state.country.happiness)}%`],
      [t('stat.tax'), `${formatNumber(state.country.taxRate)}%`],
      [t('stat.stability'), `${formatNumber(state.country.stability)}%`],
      [t('stat.conquered'), `${state.owned.length}/${Object.keys(CAPITAL_DOMINION.COUNTRIES).length}`],
    ];

    stats.forEach(([k, v]) => {
      const row = document.createElement('div');
      row.className = 'stat';
      row.innerHTML = `<span class="stat__k">${k}</span><span class="stat__v">${v}</span>`;
      uiStats.appendChild(row);
    });

    const uiStageSub = document.getElementById('uiStageSub');
    if (uiStageSub) {
      uiStageSub.textContent = state.selectedTargetKey ? t('game.mapHintConfirm') : t('game.mapHint');
    }
  }

  function upgradeCost(baseCost, level) {
    return baseCost * Math.pow(1.15, level);
  }

  function taxPointsTotal() {
    return (state.upgrades.raiseTax || 0) + (state.upgrades.lowerTax || 0);
  }

  function allocateTaxPoint(kind) {
    // Shared pool: raiseTax + lowerTax <= 10
    const MAX = 10;
    const otherKind = kind === 'raiseTax' ? 'lowerTax' : 'raiseTax';

    state.upgrades[kind] = state.upgrades[kind] || 0;
    state.upgrades[otherKind] = state.upgrades[otherKind] || 0;

    const total = taxPointsTotal();
    if (total >= MAX) {
      // Shift 1 point from the opposite side if possible
      if (state.upgrades[otherKind] <= 0) {
        setMessage(t('msg.taxLimit'));
        return false;
      }
      state.upgrades[otherKind] -= 1;
      state.upgrades[kind] += 1;
    } else {
      state.upgrades[kind] += 1;
    }

    state.upgrades.raiseTax = clamp(state.upgrades.raiseTax, 0, MAX);
    state.upgrades.lowerTax = clamp(state.upgrades.lowerTax, 0, MAX);

    recomputeTaxRateFromPoints();
    return true;
  }

  function trySpend(cost) {
    if (state.money < cost) {
      setMessage(t('msg.notEnough', { cost: formatNumber(cost) }));
      return false;
    }
    state.money -= cost;
    return true;
  }

  function renderUpgrades() {
    const ui = document.getElementById('uiUpgrades');
    if (!ui) return;

    const defs = [
      {
        id: 'population',
        nameKey: 'upgrade.population',
        baseCost: 120,
        apply: () => { state.country.population += 5; },
      },
      {
        id: 'education',
        nameKey: 'upgrade.education',
        baseCost: 180,
        apply: () => { state.country.education += 2; state.country.happiness = clamp(state.country.happiness + 0.2, 10, 95); },
      },
      {
        id: 'technology',
        nameKey: 'upgrade.technology',
        baseCost: 220,
        apply: () => { state.country.technology += 2.2; },
      },
      {
        id: 'trade',
        nameKey: 'upgrade.trade',
        baseCost: 200,
        apply: () => { state.country.trade += 2.0; },
      },
      {
        id: 'industry',
        nameKey: 'upgrade.industry',
        baseCost: 210,
        apply: () => { state.country.industry += 2.1; },
      },
      {
        id: 'happiness',
        nameKey: 'upgrade.happiness',
        baseCost: 260,
        apply: () => { state.country.happiness = clamp(state.country.happiness + 3.5, 10, 95); },
      },
      {
        id: 'reform',
        nameKey: 'upgrade.reform',
        baseCost: 300,
        apply: () => { state.country.stability = clamp(state.country.stability + 3.0, 10, 95); },
      },
      {
        id: 'raiseTax',
        nameKey: 'upgrade.raiseTax',
        baseCost: 140,
        apply: () => {
          const ok = allocateTaxPoint('raiseTax');
          if (!ok) throw new Error('TAX_ALLOC_DENIED');
        },
      },
      {
        id: 'lowerTax',
        nameKey: 'upgrade.lowerTax',
        baseCost: 140,
        apply: () => {
          const ok = allocateTaxPoint('lowerTax');
          if (!ok) throw new Error('TAX_ALLOC_DENIED');
        },
      },
    ];

    ui.innerHTML = '';

    defs.forEach((def) => {
      const level = state.upgrades[def.id] || 0;
      const cost = upgradeCost(def.baseCost, level);
      const name = t(def.nameKey);

      const card = document.createElement('div');
      card.className = 'upgrade';

      const top = document.createElement('div');
      top.className = 'upgrade__top';
      top.innerHTML = `<div class="upgrade__name">${name}</div><div class="upgrade__lvl">${t('upgrade.level', { n: level })}</div>`;

      const btn = document.createElement('button');
      btn.className = 'btn upgrade__btn';
      btn.type = 'button';
      btn.textContent = t('upgrade.buy', { cost: formatNumber(cost) });
      btn.addEventListener('click', () => {
        if (!state.country) return;
        const ok = trySpend(cost);
        if (!ok) return;

        // Tax upgrades are a shared pool; their apply() already mutates levels.
        if (def.id === 'raiseTax' || def.id === 'lowerTax') {
          const allocated = allocateTaxPoint(def.id);
          if (!allocated) {
            state.money += cost;
            renderUpgrades();
            renderGameHUD();
            return;
          }
        } else {
          state.upgrades[def.id] = level + 1;
          def.apply();
        }

        setMessage(t('msg.upgradeBought', { name }));
        saveProgress();
        saveSettings();
        renderUpgrades();
        renderGameHUD();
      });

      card.appendChild(top);
      card.appendChild(btn);
      ui.appendChild(card);
    });
  }

  window.addEventListener('beforeunload', () => {
    try {
      if (state.country) saveProgress();
      saveSettings();
    } catch { /* ignore */ }
  });

  // Boot
  (function init() {
    const settings = loadSettings();
    if (settings) {
      state.lang = settings.lang || 'en';
      state.musicEnabled = !!settings.musicEnabled;
      state.musicVolume = clamp(settings.musicVolume ?? 0.6, 0, 1);
    }

    render();

    // Try to start music only after a user gesture (autoplay rules)
    document.addEventListener('click', () => { syncMusicPlayback(); }, { once: true });
  })();
})();
