/* global window */
(function () {
  const DICTS = {
    en: {
      'game.title': 'Capital - Capitalism',
      'game.tagline': 'Idle + economic management (1-bit)',

      'menu.language': 'Language',
      'menu.music': 'Music',
      'menu.musicOn': 'Music: On',
      'menu.musicOff': 'Music: Off',
      'menu.volume': 'Volume',
      'menu.lastSave': 'Last Save',
      'menu.continue': 'Continue',
      'menu.new': 'New',
      'menu.countryNameLabel': 'Your country name',
      'menu.countryNamePh': 'e.g.: Nova Albion',
      'menu.play': 'Play',
      'menu.credits': 'Credits',
      'menu.reset': 'Reset Save',
      'menu.resetTitle': 'Deletes your local save',
      'menu.jam': 'Jam: 1-Bit Jam 9',

      'credits.title': 'Credits',
      'credits.dev': 'Developer:',
      'credits.jam': '1-Bit Jam 9 (itch.io)',

      'select.title': 'Country Selection',
      'select.subtitle': 'Click a country on the map',
      'select.none': 'No country selected.',
      'select.selected': 'Selected: {name}',

      'game.upgrades': 'Upgrades',
      'game.world': 'Global Dominion - Capitalism',
      'game.mapHint': 'Click a country to buy/annex.',
      'game.mapHintConfirm': 'Click again to buy the target.',

      'hud.country': 'Country',
      'hud.capital': 'Capital',
      'hud.mps': '$/s',

      'stat.population': 'Population',
      'stat.education': 'Education',
      'stat.technology': 'Technology',
      'stat.trade': 'Trade',
      'stat.industry': 'Industry',
      'stat.resources': 'Resources',
      'stat.happiness': 'Happiness',
      'stat.tax': 'Tax',
      'stat.stability': 'Stability',
      'stat.conquered': 'Conquered',

      'upgrade.buy': 'Buy ({cost})',
      'upgrade.population': 'Increase Population',
      'upgrade.education': 'Invest in Education',
      'upgrade.technology': 'Invest in Technology',
      'upgrade.trade': 'Invest in Trade',
      'upgrade.industry': 'Invest in Industry',
      'upgrade.happiness': 'Happiness Campaign',
      'upgrade.reform': 'Political Reforms',
      'upgrade.raiseTax': 'Raise Taxes',
      'upgrade.lowerTax': 'Lower Taxes',
      'upgrade.level': 'Level {n}',

      'common.back': 'Back',
      'common.save': 'Save',
      'common.exit': 'Exit',

      'msg.saveOk': 'Save OK.',
      'msg.alreadyOwned': 'This territory is already yours.',
      'msg.target': 'Target: {name} | Cost: {cost} | Click again to buy.',
      'msg.notEnough': 'Not enough capital: need {cost}.',
      'msg.annexed': 'You bought and annexed {name}.',
      'msg.winAll': 'Victory: you conquered all countries!',
      'msg.winTrillion': 'Victory: you reached 1 trillion capital!',
      'msg.offlineGain': 'Offline gain: +{gain} in {seconds}s',
      'msg.taxLimit': 'Tax: 10-point limit reached.',
      'msg.upgradeBought': 'Upgrade bought: {name}.',

      'aria.sidebar': 'Country panel',
      'aria.sidebarBody': 'Stats and upgrades',
      'aria.map': 'Map',
    },

    es: {
      'game.title': 'Capital - Capitalism',
      'game.tagline': 'Idle + gestión económica (1-bit)',

      'menu.language': 'Idioma',
      'menu.music': 'Música',
      'menu.musicOn': 'Música: Activada',
      'menu.musicOff': 'Música: Desactivada',
      'menu.volume': 'Volumen',
      'menu.lastSave': 'Último guardado',
      'menu.continue': 'Continuar',
      'menu.new': 'Nuevo',
      'menu.countryNameLabel': 'Nombre de tu país',
      'menu.countryNamePh': 'p. ej.: Nova Albion',
      'menu.play': 'Jugar',
      'menu.credits': 'Créditos',
      'menu.reset': 'Borrar guardado',
      'menu.resetTitle': 'Elimina el guardado local',
      'menu.jam': 'Jam: 1-Bit Jam 9',

      'credits.title': 'Créditos',
      'credits.dev': 'Desarrollador:',
      'credits.jam': '1-Bit Jam 9 (itch.io)',

      'select.title': 'Selección de País',
      'select.subtitle': 'Haz clic en un país del mapa',
      'select.none': 'Ningún país seleccionado.',
      'select.selected': 'Seleccionado: {name}',

      'game.upgrades': 'Mejoras',
      'game.world': 'Dominio Global - Capitalismo',
      'game.mapHint': 'Haz clic en un país para comprar/anexar.',
      'game.mapHintConfirm': 'Haz clic otra vez para comprar el objetivo.',

      'stat.population': 'Población',
      'stat.education': 'Educación',
      'stat.technology': 'Tecnología',
      'stat.trade': 'Comercio',
      'stat.industry': 'Industria',
      'stat.resources': 'Recursos',
      'stat.happiness': 'Felicidad',
      'stat.tax': 'Impuesto',
      'stat.stability': 'Estabilidad',
      'stat.conquered': 'Conquistados',

      'upgrade.buy': 'Comprar ({cost})',
      'upgrade.population': 'Aumentar Población',
      'upgrade.education': 'Invertir en Educación',
      'upgrade.technology': 'Invertir en Tecnología',
      'upgrade.trade': 'Invertir en Comercio',
      'upgrade.industry': 'Invertir en Industria',
      'upgrade.happiness': 'Campaña de Felicidad',
      'upgrade.reform': 'Reformas Políticas',
      'upgrade.raiseTax': 'Subir Impuestos',
      'upgrade.lowerTax': 'Bajar Impuestos',
      'upgrade.level': 'Nivel {n}',

      'common.back': 'Atrás',
      'common.save': 'Guardar',
      'common.exit': 'Salir',

      'msg.saveOk': 'Guardado OK.',
      'msg.alreadyOwned': 'Este territorio ya es tuyo.',
      'msg.target': 'Objetivo: {name} | Costo: {cost} | Haz clic otra vez para comprar.',
      'msg.notEnough': 'Capital insuficiente: necesitas {cost}.',
      'msg.annexed': 'Compraste y anexaste {name}.',
      'msg.winAll': 'Victoria: ¡conquistaste todos los países!',
      'msg.winTrillion': 'Victoria: ¡alcanzaste 1 billón de capital!',
      'msg.offlineGain': 'Ganancia offline: +{gain} en {seconds}s',
      'msg.taxLimit': 'Impuesto: se alcanzó el límite de 10 puntos.',
      'msg.upgradeBought': 'Mejora comprada: {name}.',

      'aria.sidebar': 'Panel del país',
      'aria.sidebarBody': 'Atributos y mejoras',
      'aria.map': 'Mapa',
    },

    pt: {
      'game.title': 'Capital - Capitalism',
      'game.tagline': 'Idle + gestão econômica (1-bit)',

      'menu.language': 'Idioma',
      'menu.music': 'Música',
      'menu.musicOn': 'Música: Ligada',
      'menu.musicOff': 'Música: Desligada',
      'menu.volume': 'Volume',
      'menu.lastSave': 'Último Save',
      'menu.continue': 'Continuar',
      'menu.new': 'Novo',
      'menu.countryNameLabel': 'Nome do seu país',
      'menu.countryNamePh': 'Ex.: Nova Albion',
      'menu.play': 'Jogar',
      'menu.credits': 'Créditos',
      'menu.reset': 'Reset Save',
      'menu.resetTitle': 'Apaga o save local',
      'menu.jam': 'Jam: 1-Bit Jam 9',

      'credits.title': 'Créditos',
      'credits.dev': 'Desenvolvedor:',
      'credits.jam': '1-Bit Jam 9 (itch.io)',

      'select.title': 'Seleção de País',
      'select.subtitle': 'Clique em um país no mapa',
      'select.none': 'Nenhum país selecionado.',
      'select.selected': 'Selecionado: {name}',

      'game.upgrades': 'Upgrades',
      'game.world': 'Domínio Global - Capitalismo',
      'game.mapHint': 'Clique em um país para comprar/anexar.',
      'game.mapHintConfirm': 'Clique novamente para comprar o alvo.',

      'stat.population': 'População',
      'stat.education': 'Educação',
      'stat.technology': 'Tecnologia',
      'stat.trade': 'Comércio',
      'stat.industry': 'Indústria',
      'stat.resources': 'Recursos',
      'stat.happiness': 'Felicidade',
      'stat.tax': 'Imposto',
      'stat.stability': 'Estabilidade',
      'stat.conquered': 'Conquistados',

      'upgrade.buy': 'Comprar ({cost})',
      'upgrade.population': 'Aumentar População',
      'upgrade.education': 'Investir em Educação',
      'upgrade.technology': 'Investir em Tecnologia',
      'upgrade.trade': 'Investir em Comércio',
      'upgrade.industry': 'Investir em Indústria',
      'upgrade.happiness': 'Campanha de Felicidade',
      'upgrade.reform': 'Reformas Políticas',
      'upgrade.raiseTax': 'Aumentar Impostos',
      'upgrade.lowerTax': 'Reduzir Impostos',
      'upgrade.level': 'Nível {n}',

      'common.back': 'Voltar',
      'common.save': 'Salvar',
      'common.exit': 'Sair',

      'msg.saveOk': 'Save OK.',
      'msg.alreadyOwned': 'Já é seu território.',
      'msg.target': 'Alvo: {name} | Custo: {cost} | Clique novamente para comprar.',
      'msg.notEnough': 'Capital insuficiente: precisa {cost}.',
      'msg.annexed': 'Comprou e anexou {name}.',
      'msg.winAll': 'Vitória: conquistou todos os países!',
      'msg.winTrillion': 'Vitória: atingiu 1 trilhão de capital!',
      'msg.offlineGain': 'Ganho offline: +{gain} em {seconds}s',
      'msg.taxLimit': 'Imposto: limite de 10 pontos atingido.',
      'msg.upgradeBought': 'Upgrade comprado: {name}.',

      'aria.sidebar': 'Painel do país',
      'aria.sidebarBody': 'Atributos e upgrades',
      'aria.map': 'Mapa',
    },
  };

  function t(lang, key, params) {
    const dict = DICTS[lang] || DICTS.en;
    let s = dict[key] || DICTS.en[key] || key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        s = s.replaceAll(`{${k}}`, String(v));
      }
    }
    return s;
  }

  function applyI18n(root, lang) {
    const el = root || document;
    el.querySelectorAll('[data-i18n]').forEach((node) => {
      node.textContent = t(lang, node.getAttribute('data-i18n'));
    });
    el.querySelectorAll('[data-i18n-title]').forEach((node) => {
      node.title = t(lang, node.getAttribute('data-i18n-title'));
    });
    el.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
      node.placeholder = t(lang, node.getAttribute('data-i18n-placeholder'));
    });

    el.querySelectorAll('[data-i18n-aria-label]').forEach((node) => {
      node.setAttribute('aria-label', t(lang, node.getAttribute('data-i18n-aria-label')));
    });
  }

  function localeForLang(lang) {
    if (lang === 'pt') return 'pt-BR';
    if (lang === 'es') return 'es-ES';
    return 'en-US';
  }

  window.CAPITAL_DOMINION = window.CAPITAL_DOMINION || {};
  window.CAPITAL_DOMINION.I18N = { t, applyI18n, localeForLang, DICTS };
})();
