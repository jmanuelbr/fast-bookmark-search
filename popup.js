// ============================================
// VERSIÓN Y DEBUG
// ============================================
console.log('🚀 POPUP.JS CARGADO - Versión: 1.7.0 - ' + new Date().toISOString());
console.log('✅ Protecciones isDOMReady: ACTIVAS');

// ============================================
// I18N - Internacionalización Dinámica
// ============================================
// Usa el sistema i18n-dynamic.js para traducciones dinámicas sin recargar

// ============================================
// Estado de inicialización del DOM
// ============================================
let isDOMReady = false;

// ============================================
// Sistema de búsqueda ultra-rápida con indexación
// ============================================

class BookmarkSearchEngine {
  constructor() {
    this.bookmarks = [];
    this.index = new Map();
    this.selectedIndex = -1;
    // Mapa url → posición en el historial (0 = más reciente). Alimenta el boost por recencia.
    this.recencyMap = new Map();
    // Mapa url → { count, lastTs }. Alimenta el boost por frecuencia (frecency).
    this.frecencyMap = new Map();
  }

  // Alimenta el boost por recencia a partir del historial de clics.
  // No es frecuencia: solo posición dentro de las últimas URLs distintas.
  setRecencyData(history) {
    this.recencyMap.clear();
    (history || []).forEach((item, i) => {
      if (item && item.url) this.recencyMap.set(item.url, i);
    });
  }

  // Alimenta el boost por frecuencia (frecency) a partir del contador de usos.
  // A diferencia de la recencia (posición en las últimas 15), aquí sí hay
  // conteo acumulado por URL con marca de tiempo del último uso.
  setFrecencyData(frecency) {
    this.frecencyMap.clear();
    if (!frecency) return;
    for (const url in frecency) {
      const entry = frecency[url];
      if (entry && typeof entry.count === 'number') {
        this.frecencyMap.set(url, entry);
      }
    }
  }

  // Normaliza texto para búsqueda (elimina acentos, minúsculas)
  normalizeText(text) {
    if (!text) return '';
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  // Crea índice invertido para búsqueda ultra-rápida
  buildIndex(bookmarks) {
    this.bookmarks = bookmarks;
    this.index.clear();

    bookmarks.forEach((bookmark, idx) => {
      const words = new Set();
      
      // Indexar palabras del título
      if (bookmark.title) {
        const titleWords = this.normalizeText(bookmark.title).split(/\s+/);
        titleWords.forEach(word => {
          if (word.length > 0) words.add(word);
          // Añadir prefijos para búsqueda por inicio de palabra
          for (let i = 1; i <= word.length; i++) {
            words.add(word.substring(0, i));
          }
        });
      }

      // Indexar palabras de la URL
      if (bookmark.url) {
        const urlWords = this.normalizeText(bookmark.url)
          .replace(/https?:\/\//, '')
          .replace(/www\./, '')
          .split(/[\/\.\-_\?&=]+/);
        
        urlWords.forEach(word => {
          if (word.length > 0) words.add(word);
          // Prefijos para URLs
          for (let i = 1; i <= Math.min(word.length, 10); i++) {
            words.add(word.substring(0, i));
          }
        });
      }

      // Indexar ruta de carpetas
      if (bookmark.path) {
        const pathWords = this.normalizeText(bookmark.path).split(/[\/>]+/);
        pathWords.forEach(word => {
          if (word.length > 0) words.add(word);
        });
      }

      // Añadir al índice invertido
      words.forEach(word => {
        if (!this.index.has(word)) {
          this.index.set(word, []);
        }
        this.index.get(word).push(idx);
      });
    });

    console.log(`Índice construido: ${this.bookmarks.length} bookmarks, ${this.index.size} términos indexados`);
  }

  // Calcula score de relevancia
  calculateScore(bookmark, query) {
    const normalizedQuery = this.normalizeText(query);
    const titleNorm = this.normalizeText(bookmark.title);
    const urlNorm = this.normalizeText(bookmark.url);
    
    let score = 0;

    // Coincidencia exacta en título (máxima prioridad)
    if (titleNorm.includes(normalizedQuery)) {
      score += 1000;
      // Bonus si empieza con la búsqueda
      if (titleNorm.startsWith(normalizedQuery)) {
        score += 500;
      }
    }

    // Coincidencia en URL
    if (urlNorm.includes(normalizedQuery)) {
      score += 300;
    }

    // Coincidencia en ruta
    if (bookmark.path && this.normalizeText(bookmark.path).includes(normalizedQuery)) {
      score += 100;
    }

    // Bonus por palabras completas
    const queryWords = normalizedQuery.split(/\s+/);
    queryWords.forEach(word => {
      if (titleNorm.split(/\s+/).includes(word)) {
        score += 200;
      }
    });

    // Penalizar URLs muy largas (probablemente menos relevantes)
    if (bookmark.url.length > 100) {
      score -= 50;
    }

    // Bonus por bookmarks accedidos recientemente (si está disponible)
    if (bookmark.dateAdded) {
      const daysSinceAdded = (Date.now() - bookmark.dateAdded) / (1000 * 60 * 60 * 24);
      if (daysSinceAdded < 30) {
        score += 50;
      }
    }

    // Boost por recencia de uso: sube los bookmarks que el usuario abrió
    // recientemente (según clickHistory). Cuanto más arriba en el historial, más peso.
    if (this.recencyMap.has(bookmark.url)) {
      const rank = this.recencyMap.get(bookmark.url);
      score += Math.max(20, 260 - rank * 16);
    }

    // Boost por frecuencia de uso (frecency): premia los bookmarks abiertos
    // muchas veces, con rendimientos decrecientes (log) y decaimiento según
    // cuánto hace del último uso. Complementa a la recencia (que solo mira las
    // últimas 15 URLs). Coste O(1): un lookup en el mapa + aritmética simple,
    // sin escaneos nuevos → no toca el rendimiento del camino de búsqueda.
    if (this.frecencyMap.has(bookmark.url)) {
      const entry = this.frecencyMap.get(bookmark.url);
      const freqScore = Math.min(200, Math.log2(entry.count + 1) * 40);
      const days = (Date.now() - entry.lastTs) / (1000 * 60 * 60 * 24);
      const decay = days < 7 ? 1 : days < 30 ? 0.6 : days < 90 ? 0.3 : 0.15;
      score += freqScore * decay;
    }

    return score;
  }

  // ============================================
  // Fuzzy search por subsecuencia (red de seguridad escalonada)
  // ============================================

  // Comprueba si `query` (normalizada, sin espacios) es subsecuencia de `text`
  // (normalizado). Devuelve { score, positions } o null si no casa.
  // Las posiciones se calculan sobre el texto normalizado; como la
  // normalización preserva la longitud para el alfabeto latino habitual, se
  // reutilizan sobre el texto original (mismo criterio que highlightMatch).
  fuzzySubsequence(query, text) {
    if (!query || !text) return null;

    let qi = 0;
    let score = 0;
    let streak = 0;
    let prevMatchIdx = -2;
    const positions = [];

    for (let ti = 0; ti < text.length && qi < query.length; ti++) {
      if (text[ti] === query[qi]) {
        positions.push(ti);

        // Bonus por caracteres consecutivos (match compacto = mejor)
        if (prevMatchIdx === ti - 1) {
          streak++;
          score += 5 + streak * 3;
        } else {
          streak = 0;
          score += 1;
        }

        // Bonus por match en inicio de palabra
        if (ti === 0 || /[\s\/\.\-_>]/.test(text[ti - 1])) {
          score += 10;
        }

        prevMatchIdx = ti;
        qi++;
      }
    }

    // Solo es match si se consumió toda la query
    if (qi < query.length) return null;

    // Penalización leve por longitud: preferimos matches más ajustados
    score -= text.length * 0.1;

    return { score, positions };
  }

  // Resalta caracteres concretos por posición (para resultados fuzzy).
  highlightPositions(text, positions) {
    if (!text || !positions || positions.length === 0) return text;

    const set = new Set(positions);
    let result = '';
    let inSpan = false;

    for (let i = 0; i < text.length; i++) {
      const on = set.has(i);
      if (on && !inSpan) {
        result += '<span class="highlight">';
        inSpan = true;
      } else if (!on && inSpan) {
        result += '</span>';
        inSpan = false;
      }
      result += text[i];
    }
    if (inSpan) result += '</span>';

    return result;
  }

  // Búsqueda ultra-rápida
  search(query, limit = 50) {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const normalizedQuery = this.normalizeText(query.trim());
    const queryWords = normalizedQuery.split(/\s+/).filter(w => w.length > 0);
    
    if (queryWords.length === 0) {
      return [];
    }

    // Buscar en el índice
    const candidateIndices = new Set();
    
    // Para cada palabra de la búsqueda, obtener candidatos
    queryWords.forEach(word => {
      if (this.index.has(word)) {
        this.index.get(word).forEach(idx => candidateIndices.add(idx));
      }
    });

    // Si no hay candidatos en el índice, hacer búsqueda directa (fallback)
    if (candidateIndices.size === 0) {
      this.bookmarks.forEach((_, idx) => candidateIndices.add(idx));
    }

    // Calcular scores y filtrar (CAMINO RÁPIDO EXACTO — sin cambios de comportamiento)
    const results = [];
    const matchedIndices = new Set();
    candidateIndices.forEach(idx => {
      const bookmark = this.bookmarks[idx];
      const score = this.calculateScore(bookmark, normalizedQuery);

      if (score > 0) {
        results.push({
          ...bookmark,
          score
        });
        matchedIndices.add(idx);
      }
    });

    // Ordenar los resultados exactos por score
    results.sort((a, b) => b.score - a.score);

    // ============================================
    // FUZZY ESCALONADO (red de seguridad)
    // Solo se ejecuta si la query tiene ≥3 caracteres y el camino exacto
    // se quedó corto (<8 resultados). En el uso normal ni se ejecuta.
    // ============================================
    const rawQuery = query.trim();
    const FUZZY_MIN_LENGTH = 3;
    const FUZZY_EXACT_THRESHOLD = 8;

    if (rawQuery.length >= FUZZY_MIN_LENGTH && results.length < FUZZY_EXACT_THRESHOLD) {
      const fuzzyQuery = normalizedQuery.replace(/\s+/g, '');
      const fuzzyResults = [];

      if (fuzzyQuery.length >= FUZZY_MIN_LENGTH) {
        this.bookmarks.forEach((bookmark, idx) => {
          if (matchedIndices.has(idx)) return; // ya está en los exactos

          const titleNorm = this.normalizeText(bookmark.title);
          const urlNorm = this.normalizeText(bookmark.url);

          const titleMatch = this.fuzzySubsequence(fuzzyQuery, titleNorm);
          const urlMatch = this.fuzzySubsequence(fuzzyQuery, urlNorm);

          if (!titleMatch && !urlMatch) return;

          // El título pesa más que la URL
          const titleScore = titleMatch ? titleMatch.score * 1.5 : -Infinity;
          const urlScore = urlMatch ? urlMatch.score : -Infinity;

          fuzzyResults.push({
            ...bookmark,
            score: Math.max(titleScore, urlScore),
            isFuzzy: true,
            fuzzyTitlePositions: titleMatch ? titleMatch.positions : [],
            fuzzyUrlPositions: urlMatch ? urlMatch.positions : []
          });
        });

        fuzzyResults.sort((a, b) => b.score - a.score);
      }

      // Concatenar: exactos SIEMPRE primero, fuzzy debajo
      return results.concat(fuzzyResults).slice(0, limit);
    }

    return results.slice(0, limit);
  }

  // Resalta texto coincidente
  highlightMatch(text, query) {
    if (!text || !query) return text;
    
    const normalizedQuery = this.normalizeText(query);
    const normalizedText = this.normalizeText(text);
    
    // Encontrar todas las coincidencias
    const queryWords = normalizedQuery.split(/\s+/).filter(w => w.length > 0);
    let result = text;
    
    queryWords.forEach(word => {
      const regex = new RegExp(`(${this.escapeRegex(word)})`, 'gi');
      const tempText = this.normalizeText(result);
      
      // Encontrar posiciones de coincidencia
      let match;
      const matches = [];
      const tempRegex = new RegExp(this.escapeRegex(word), 'gi');
      
      while ((match = tempRegex.exec(tempText)) !== null) {
        matches.push({
          start: match.index,
          end: match.index + match[0].length
        });
      }

      // Aplicar highlights desde el final para no afectar los índices
      matches.reverse().forEach(m => {
        result = result.substring(0, m.start) +
                '<span class="highlight">' +
                result.substring(m.start, m.end) +
                '</span>' +
                result.substring(m.end);
      });
    });
    
    return result;
  }

  escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

// Inicialización
const searchEngine = new BookmarkSearchEngine();
let allBookmarks = [];
let isLoading = false;
let isIndexReady = false;

// 📊 Sistema de Historial
const HISTORY_LIMIT = 15;
const HISTORY_STORAGE_KEY = 'bookmarkClickHistory';
const SETTINGS_STORAGE_KEY = 'extensionSettings';

// 📈 Sistema de Frecuencia (frecency): conteo acumulado de aperturas por URL.
// Independiente del historial de 15 elementos: aquí guardamos un contador con
// marca de tiempo, acotado a FRECENCY_LIMIT URLs (poda de las menos valiosas).
const FRECENCY_STORAGE_KEY = 'bookmarkFrecency';
const FRECENCY_LIMIT = 500;
let frecencyData = {}; // { [url]: { count, lastTs } }
let isFrecencyLoaded = false;
let clickHistory = []; // Inicializado como array vacío
let currentDisplayedItems = []; // Guardar referencia a items actuales (resultados o historial)
let historyEnabled = true; // Por defecto habilitado
let isHistoryLoaded = false; // Flag para saber si el historial ya se cargó
let switchToExistingTab = true; // Feature A: saltar a pestaña existente (por defecto ON)

// 📊 Funciones de Historial

// Cargar configuración de la extensión
async function loadSettings() {
  try {
    const result = await chrome.storage.sync.get(SETTINGS_STORAGE_KEY);
    const settings = result[SETTINGS_STORAGE_KEY] || {
      historyEnabled: true // Por defecto habilitado
    };
    historyEnabled = settings.historyEnabled;
    // Por defecto ON: solo se desactiva si el usuario lo puso explícitamente en false
    switchToExistingTab = settings.switchToExistingTab !== false;
    console.log(`⚙️ Configuración cargada: Historial ${historyEnabled ? 'habilitado' : 'deshabilitado'}, Saltar a pestaña ${switchToExistingTab ? 'ON' : 'OFF'}`);
    return settings;
  } catch (error) {
    console.error('Error cargando configuración:', error);
    historyEnabled = true; // Por defecto habilitado en caso de error
    switchToExistingTab = true;
    return { historyEnabled: true, switchToExistingTab: true };
  }
}

// Cargar historial desde chrome.storage
async function loadHistory() {
  try {
    const result = await chrome.storage.local.get([HISTORY_STORAGE_KEY]);
    clickHistory = result[HISTORY_STORAGE_KEY] || [];
    isHistoryLoaded = true; // Marcar como cargado
    searchEngine.setRecencyData(clickHistory); // Alimentar boost por recencia
    console.log(`📊 Historial cargado: ${clickHistory.length} elementos`);
    return clickHistory;
  } catch (error) {
    console.error('Error cargando historial:', error);
    clickHistory = [];
    isHistoryLoaded = true; // Marcar como cargado incluso en error
    return [];
  }
}

// Guardar historial en chrome.storage
async function saveHistory() {
  // No intentar guardar si el historial no se ha cargado aún
  if (!isHistoryLoaded) {
    console.warn('⚠️ Intento de guardar historial antes de que se cargue, omitiendo...');
    return;
  }
  
  // No intentar guardar si clickHistory no está inicializado correctamente
  if (!clickHistory || !Array.isArray(clickHistory)) {
    console.warn('⚠️ clickHistory no es un array válido, omitiendo guardado...');
    return;
  }
  
  try {
    await chrome.storage.local.set({ [HISTORY_STORAGE_KEY]: clickHistory });
    console.log(`💾 Historial guardado: ${clickHistory.length} elementos`);
  } catch (error) {
    console.error('❌ Error guardando historial:', error);
  }
}

// Agregar bookmark al historial
async function addToHistory(bookmark) {
  // 🚫 No agregar al historial si está deshabilitado
  if (!historyEnabled) {
    console.log('⚙️ Historial deshabilitado, no se guarda');
    return;
  }
  
  // Crear copia del bookmark con timestamp
  const historyItem = {
    id: bookmark.id,
    title: bookmark.title,
    url: bookmark.url,
    path: bookmark.path,
    timestamp: Date.now()
  };

  // Eliminar duplicados (mismo URL)
  clickHistory = clickHistory.filter(item => item.url !== bookmark.url);

  // Agregar al inicio (más reciente primero)
  clickHistory.unshift(historyItem);

  // Limitar a HISTORY_LIMIT elementos
  if (clickHistory.length > HISTORY_LIMIT) {
    clickHistory = clickHistory.slice(0, HISTORY_LIMIT);
  }

  // Actualizar boost por recencia con el historial nuevo
  searchEngine.setRecencyData(clickHistory);

  // Guardar en storage
  await saveHistory();
  
  console.log(`➕ Agregado al historial: ${bookmark.title}`);
}

// 📈 Funciones de Frecuencia (frecency)

// Cargar frecency desde chrome.storage y alimentar el motor de búsqueda.
async function loadFrecency() {
  try {
    const result = await chrome.storage.local.get([FRECENCY_STORAGE_KEY]);
    frecencyData = result[FRECENCY_STORAGE_KEY] || {};
    isFrecencyLoaded = true;
    searchEngine.setFrecencyData(frecencyData);
    console.log(`📈 Frecency cargada: ${Object.keys(frecencyData).length} URLs`);
  } catch (error) {
    console.error('Error cargando frecency:', error);
    frecencyData = {};
    isFrecencyLoaded = true;
  }
}

// Registrar una apertura: incrementa el contador de la URL y actualiza lastTs.
// Respeta la misma privacidad que el historial (solo cuenta si está habilitado).
// Poda las entradas menos valiosas si se supera FRECENCY_LIMIT. Todo esto ocurre
// al abrir un bookmark (fuera del camino de búsqueda), nunca por pulsación.
async function recordFrecency(url) {
  if (!historyEnabled) return; // misma política de privacidad que el historial
  if (!isFrecencyLoaded || !url) return;

  const now = Date.now();
  const entry = frecencyData[url] || { count: 0, lastTs: 0 };
  entry.count += 1;
  entry.lastTs = now;
  frecencyData[url] = entry;

  // Poda: si superamos el límite, quitar las entradas menos valiosas
  // (menor conteo y, a igualdad, más antiguas).
  const urls = Object.keys(frecencyData);
  if (urls.length > FRECENCY_LIMIT) {
    urls.sort((a, b) => {
      const ea = frecencyData[a];
      const eb = frecencyData[b];
      if (ea.count !== eb.count) return ea.count - eb.count;
      return ea.lastTs - eb.lastTs;
    });
    const toRemove = urls.length - FRECENCY_LIMIT;
    for (let i = 0; i < toRemove; i++) {
      delete frecencyData[urls[i]];
    }
  }

  searchEngine.setFrecencyData(frecencyData);

  try {
    await chrome.storage.local.set({ [FRECENCY_STORAGE_KEY]: frecencyData });
  } catch (error) {
    console.error('❌ Error guardando frecency:', error);
  }
}

// ============================================
// Feature A: apertura inteligente (saltar a pestaña existente)
// ============================================

// Normaliza una URL para comparar "misma página": ignora el fragmento (#...)
// y la barra final, pero respeta el query string (?...).
function normalizeUrlForMatch(url) {
  try {
    const u = new URL(url);
    u.hash = '';
    let normalized = u.href;
    // Quitar barra final (salvo que la ruta sea solo "/")
    if (normalized.endsWith('/') && u.pathname !== '/') {
      normalized = normalized.slice(0, -1);
    } else if (u.pathname === '/' && !u.search) {
      normalized = normalized.replace(/\/$/, '');
    }
    return normalized;
  } catch {
    return url;
  }
}

// Busca una pestaña abierta que corresponda a la URL (en todas las ventanas).
// Si hay varias, devuelve la usada más recientemente (lastAccessed).
async function findExistingTab(url) {
  try {
    const target = normalizeUrlForMatch(url);
    const tabs = await chrome.tabs.query({});
    const matches = tabs.filter(t => t.url && normalizeUrlForMatch(t.url) === target);
    if (matches.length === 0) return null;
    matches.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
    return matches[0];
  } catch (error) {
    console.error('Error buscando pestaña existente:', error);
    return null;
  }
}

// Abre un bookmark: salta a la pestaña existente si procede, o abre una nueva.
// forceNewTab (Ctrl/Cmd) ignora el salto y fuerza pestaña nueva.
async function openBookmark(bookmark, forceNewTab = false) {
  // 📊 Registrar en historial antes de abrir (sigue contando como "uso")
  await addToHistory(bookmark);
  // 📈 Registrar la apertura para el ranking por frecuencia (frecency)
  await recordFrecency(bookmark.url);

  const url = bookmark.url;

  if (!forceNewTab && switchToExistingTab) {
    const existing = await findExistingTab(url);
    if (existing) {
      await chrome.tabs.update(existing.id, { active: true });
      if (existing.windowId !== undefined) {
        await chrome.windows.update(existing.windowId, { focused: true });
      }
      window.close();
      return;
    }
  }

  chrome.tabs.create({ url });
  window.close();
}

// Obtener favicon de una URL
function getFaviconUrl(url) {
  try {
    const urlObj = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=32`;
  } catch {
    return 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>';
  }
}

// Procesar árbol de bookmarks recursivamente
function processBookmarks(nodes, path = '') {
  const results = [];
  
  for (const node of nodes) {
    if (node.url) {
      results.push({
        id: node.id,
        title: node.title || 'Sin título',
        url: node.url,
        path: path,
        dateAdded: node.dateAdded
      });
    }
    
    if (node.children) {
      const newPath = path ? `${path} > ${node.title}` : node.title;
      results.push(...processBookmarks(node.children, newPath));
    }
  }
  
  return results;
}

// Cargar todos los bookmarks
async function loadBookmarks() {
  // Evitar cargas múltiples simultáneas
  if (isLoading) {
    console.log('Ya se están cargando bookmarks, ignorando...');
    return;
  }
  
  // Verificar que el DOM esté listo (para acceder a indicadores visuales)
  const domReady = isDOMReady;
  
  isLoading = true;
  isIndexReady = false;
  
  const loadingIndicator = domReady ? document.getElementById('loadingIndicator') : null;
  if (loadingIndicator) {
    loadingIndicator.classList.remove('hidden');
  }
  
  try {
    const tree = await chrome.bookmarks.getTree();
    allBookmarks = processBookmarks(tree);
    searchEngine.buildIndex(allBookmarks);
    isIndexReady = true;
    
    const totalBookmarksEl = domReady ? document.getElementById('totalBookmarks') : null;
    if (totalBookmarksEl) {
      totalBookmarksEl.textContent = `${allBookmarks.length} ${i18n('totalBookmarks')}`;
    }
    console.log(`Cargados ${allBookmarks.length} bookmarks`);
  } catch (error) {
    console.error('Error cargando bookmarks:', error);
    if (domReady) {
      showError(i18n('errorLoadingBookmarks'));
    }
  } finally {
    isLoading = false;
    if (loadingIndicator) {
      loadingIndicator.classList.add('hidden');
    }
  }
}

// Mostrar resultados o historial
function displayResults(results, query) {
  // Verificar que el DOM esté listo
  if (!isDOMReady) {
    console.warn('⚠️ displayResults llamado antes de que DOM esté listo, ignorando');
    return;
  }
  
  const resultsList = document.getElementById('resultsList');
  const noResults = document.getElementById('noResults');
  const resultCount = document.getElementById('resultCount');
  
  // Verificar que los elementos existan
  if (!resultsList || !noResults || !resultCount) {
    console.error('❌ Elementos del DOM no encontrados', {
      resultsList: !!resultsList,
      noResults: !!noResults,
      resultCount: !!resultCount
    });
    return;
  }
  
  // Resetear selección al inicio
  searchEngine.selectedIndex = -1;

  // 📊 Si no hay búsqueda y hay historial, mostrar historial (solo si está habilitado)
  if (results.length === 0 && query.trim().length === 0 && historyEnabled && clickHistory.length > 0) {
    displayHistory();
    return;
  }

  if (results.length === 0) {
    resultsList.innerHTML = '';
    if (query.trim().length > 0) {
      noResults.innerHTML = `
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <path d="m21 21-4.35-4.35"></path>
        </svg>
        <p>${i18n('noResultsFound')} "${query}"</p>
      `;
    } else {
      noResults.innerHTML = `
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
        </svg>
        <p>${i18n('searchInBookmarks')}</p>
      `;
    }
    noResults.classList.remove('hidden');
    resultCount.textContent = `0 ${i18n('results')}`;
    return;
  }

  noResults.classList.add('hidden');
  const resultWord = results.length !== 1 ? i18n('results') : i18n('result');
  resultCount.textContent = `${results.length} ${resultWord}`;

  // Guardar referencia a los resultados actuales
  currentDisplayedItems = results;

  const html = results.map((bookmark, index) => {
    // Resultados fuzzy: resaltar por posiciones. Exactos: resaltado por subcadena.
    const titleHtml = bookmark.isFuzzy
      ? searchEngine.highlightPositions(bookmark.title, bookmark.fuzzyTitlePositions)
      : searchEngine.highlightMatch(bookmark.title, query);
    const urlHtml = bookmark.isFuzzy
      ? searchEngine.highlightPositions(bookmark.url, bookmark.fuzzyUrlPositions)
      : searchEngine.highlightMatch(bookmark.url, query);
    return `
    <div class="result-item${bookmark.isFuzzy ? ' fuzzy-item' : ''}" data-index="${index}" data-url="${bookmark.url}">
      <img class="result-favicon" src="${getFaviconUrl(bookmark.url)}" alt="">
      <div class="result-content">
        <div class="result-title">${titleHtml}</div>
        <div class="result-url">${urlHtml}</div>
        ${bookmark.path ? `<div class="result-path">${bookmark.path}</div>` : ''}
      </div>
    </div>
  `;
  }).join('');

  resultsList.innerHTML = html;

  // Agregar event listeners
  const items = resultsList.querySelectorAll('.result-item');
  items.forEach((item, index) => {
    // Event listener para click en el item
    item.addEventListener('click', async (e) => {
      // Ctrl/Cmd fuerza pestaña nueva (ignora el salto a pestaña existente)
      const forceNewTab = e.ctrlKey || e.metaKey;
      const bookmark = results[index];
      await openBookmark(bookmark, forceNewTab);
    });

    // Event listener para hover
    item.addEventListener('mouseenter', () => {
      items.forEach(i => i.classList.remove('selected'));
      item.classList.add('selected');
      searchEngine.selectedIndex = parseInt(item.dataset.index);
    });

    // Event listener para error en favicon (sin inline handler)
    const favicon = item.querySelector('.result-favicon');
    if (favicon) {
      favicon.addEventListener('error', function() {
        this.style.display = 'none';
      });
    }
  });

  // 🎯 Auto-seleccionar el primer resultado
  if (items.length > 0) {
    searchEngine.selectedIndex = 0;
    items[0].classList.add('selected');
    // Asegurar que el primer elemento sea visible
    items[0].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

// 📊 Mostrar historial de clics
function displayHistory() {
  // Verificar que el DOM esté listo
  if (!isDOMReady) {
    console.warn('⚠️ displayHistory llamado antes de que DOM esté listo, ignorando');
    return;
  }
  
  const resultsList = document.getElementById('resultsList');
  const noResults = document.getElementById('noResults');
  const resultCount = document.getElementById('resultCount');

  // Verificar que los elementos existan
  if (!resultsList || !noResults || !resultCount) {
    console.error('❌ Elementos del DOM no encontrados en displayHistory', {
      resultsList: !!resultsList,
      noResults: !!noResults,
      resultCount: !!resultCount
    });
    return;
  }

  console.log(`📊 Mostrando historial: ${clickHistory.length} elementos`);

  // Ocultar mensaje de "no results"
  noResults.classList.add('hidden');
  resultCount.textContent = `${i18n('recent')} (${clickHistory.length})`;

  // Guardar referencia al historial actual
  currentDisplayedItems = clickHistory;

  // Crear HTML del historial
  const html = clickHistory.map((bookmark, index) => `
    <div class="result-item history-item" data-index="${index}" data-url="${bookmark.url}" data-bookmark='${JSON.stringify(bookmark).replace(/'/g, "&apos;")}'>
      <img class="result-favicon" src="${getFaviconUrl(bookmark.url)}" alt="">
      <div class="result-content">
        <div class="result-title">${bookmark.title}</div>
        <div class="result-url">${bookmark.url}</div>
        ${bookmark.path ? `<div class="result-path">${bookmark.path}</div>` : ''}
      </div>
    </div>
  `).join('');

  resultsList.innerHTML = html;

  // Agregar event listeners
  const items = resultsList.querySelectorAll('.result-item');
  items.forEach((item, index) => {
    // Event listener para click
    item.addEventListener('click', async (e) => {
      // Ctrl/Cmd fuerza pestaña nueva (ignora el salto a pestaña existente)
      const forceNewTab = e.ctrlKey || e.metaKey;
      const bookmark = clickHistory[index];
      await openBookmark(bookmark, forceNewTab);
    });

    // Event listener para hover
    item.addEventListener('mouseenter', () => {
      items.forEach(i => i.classList.remove('selected'));
      item.classList.add('selected');
      searchEngine.selectedIndex = parseInt(item.dataset.index);
    });

    // Event listener para error en favicon
    const favicon = item.querySelector('.result-favicon');
    if (favicon) {
      favicon.addEventListener('error', function() {
        this.style.display = 'none';
      });
    }
  });

  // 🎯 Auto-seleccionar el primer elemento del historial
  if (items.length > 0) {
    searchEngine.selectedIndex = 0;
    items[0].classList.add('selected');
  }
}

// Manejo de navegación con teclado
function handleKeyNavigation(event) {
  const items = document.querySelectorAll('.result-item');
  if (items.length === 0) return;

  const ctrl = event.ctrlKey;
  const letter = event.key.length === 1 ? event.key.toLowerCase() : event.key;

  // Bajar: ↓, Ctrl+N, Ctrl+J (bindings estilo Emacs/Vim, además de las flechas)
  const isDown = event.key === 'ArrowDown' || (ctrl && (letter === 'n' || letter === 'j'));
  // Subir: ↑, Ctrl+K, Ctrl+P
  const isUp = event.key === 'ArrowUp' || (ctrl && (letter === 'k' || letter === 'p'));

  if (isDown) {
    event.preventDefault();
    searchEngine.selectedIndex = Math.min(searchEngine.selectedIndex + 1, items.length - 1);
    updateSelection(items);
  } else if (isUp) {
    event.preventDefault();
    searchEngine.selectedIndex = Math.max(searchEngine.selectedIndex - 1, 0);
    updateSelection(items);
  } else if ((event.ctrlKey || event.metaKey) && letter === 'c') {
    // Copiar la URL del resultado seleccionado con Ctrl/Cmd+C.
    // Si hay texto seleccionado en el input, respetamos el copiado normal del navegador.
    const input = document.getElementById('searchInput');
    const hasTextSelection = input && input.selectionStart !== input.selectionEnd;
    if (!hasTextSelection) {
      event.preventDefault();
      copySelectedUrl();
    }
  } else if (event.key === 'Enter') {
    event.preventDefault();
    if (searchEngine.selectedIndex >= 0 && searchEngine.selectedIndex < items.length) {
      // Ctrl/Cmd fuerza pestaña nueva (ignora el salto a pestaña existente)
      const forceNewTab = event.ctrlKey || event.metaKey;
      const bookmark = currentDisplayedItems && currentDisplayedItems[searchEngine.selectedIndex];

      if (bookmark) {
        openBookmark(bookmark, forceNewTab);
      } else {
        // Fallback defensivo: abrir por la URL del DOM
        chrome.tabs.create({ url: items[searchEngine.selectedIndex].dataset.url });
        window.close();
      }
    }
  }
}

function updateSelection(items) {
  items.forEach((item, index) => {
    if (index === searchEngine.selectedIndex) {
      item.classList.add('selected');
      item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else {
      item.classList.remove('selected');
    }
  });
}

// 📋 Copiar al portapapeles la URL del resultado actualmente seleccionado.
async function copySelectedUrl() {
  const idx = searchEngine.selectedIndex;
  if (idx < 0) return;

  const item = currentDisplayedItems && currentDisplayedItems[idx];
  if (!item || !item.url) return;

  try {
    await navigator.clipboard.writeText(item.url);
    flashCopied(idx);
    console.log(`📋 URL copiada: ${item.url}`);
  } catch (error) {
    console.error('❌ Error copiando URL al portapapeles:', error);
  }
}

// Feedback visual breve (marca ✓, sin texto → neutral respecto al idioma).
function flashCopied(index) {
  const items = document.querySelectorAll('.result-item');
  const el = items[index];
  if (!el) return;
  el.classList.add('copied');
  setTimeout(() => el.classList.remove('copied'), 900);
}

function showError(message) {
  // Verificar que el DOM esté listo
  if (!isDOMReady) {
    console.warn('⚠️ showError llamado antes de que DOM esté listo, mostrando en consola');
    console.error('Error:', message);
    return;
  }
  
  const resultsList = document.getElementById('resultsList');
  const noResults = document.getElementById('noResults');
  
  if (!resultsList || !noResults) {
    console.error('❌ Elementos no encontrados para mostrar error');
    return;
  }
  
  // Ocultar el mensaje de "no results" por defecto
  noResults.classList.add('hidden');
  
  // Mostrar error en el contenedor de resultados
  resultsList.innerHTML = `
    <div class="empty-state">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <p>${message}</p>
    </div>
  `;
}

// Event listeners
document.addEventListener('DOMContentLoaded', async () => {
  // 🎨 Inicializar sistema de temas
  await themeManager.initialize();
  
  // 🌍 Inicializar sistema de traducciones dinámicas
  await dynamicI18n.initialize();
  dynamicI18n.applyToDOM();
  
  // Verificar que todos los elementos críticos del DOM existan
  const searchInput = document.getElementById('searchInput');
  const resultsList = document.getElementById('resultsList');
  const noResults = document.getElementById('noResults');
  const resultCount = document.getElementById('resultCount');
  
  if (!searchInput || !resultsList || !noResults || !resultCount) {
    console.error('❌ Elementos críticos del DOM no encontrados al iniciar', {
      searchInput: !!searchInput,
      resultsList: !!resultsList,
      noResults: !!noResults,
      resultCount: !!resultCount
    });
    return;
  }
  
  console.log('✅ Todos los elementos del DOM verificados correctamente');
  
  // Marcar que el DOM está listo ANTES de cargar datos
  isDOMReady = true;
  console.log('✅ DOM completamente inicializado');
  
  // Cargar configuración, bookmarks e historial al iniciar
  await Promise.all([
    loadSettings(),
    loadBookmarks(),
    loadHistory(),
    loadFrecency()
  ]);
  
  // Mostrar historial si está habilitado, existe y no hay búsqueda
  if (historyEnabled && clickHistory.length > 0 && searchInput.value.trim() === '') {
    displayHistory();
  }
  
  // Auto-focus en el input
  searchInput.focus();

  // Búsqueda en tiempo real
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value;
    
    console.log('🔍 Búsqueda:', query, '| Índice listo:', isIndexReady, '| Cargando:', isLoading);
    
    // Solo buscar si el índice está listo
    if (!isIndexReady) {
      console.warn('⚠️ Índice no está listo aún, esperando...');
      return;
    }
    
    const results = searchEngine.search(query);
    console.log(`✅ Encontrados ${results.length} resultados para "${query}"`);
    displayResults(results, query);
  });

  // Navegación con teclado
  searchInput.addEventListener('keydown', handleKeyNavigation);

  // Cerrar con ESC
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.close();
    }
  });
});

// Actualizar bookmarks cuando cambien (con debounce para evitar recargas excesivas)
let reloadTimeout = null;

function scheduleReload() {
  // Solo proceder si el DOM está listo
  if (!isDOMReady) {
    console.log('⏸️ DOM no está listo, ignorando cambio de bookmarks');
    return;
  }
  
  // Cancelar reload anterior si existe
  if (reloadTimeout) {
    clearTimeout(reloadTimeout);
  }
  
  // Programar reload después de 500ms de inactividad
  reloadTimeout = setTimeout(() => {
    console.log('Recargando bookmarks por cambio detectado...');
    loadBookmarks();
  }, 500);
}

chrome.bookmarks.onCreated.addListener(scheduleReload);
chrome.bookmarks.onRemoved.addListener(scheduleReload);
chrome.bookmarks.onChanged.addListener(scheduleReload);
chrome.bookmarks.onMoved.addListener(scheduleReload);

// Escuchar cambios en la configuración
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes[SETTINGS_STORAGE_KEY]) {
    const newSettings = changes[SETTINGS_STORAGE_KEY].newValue;
    if (newSettings) {
      historyEnabled = newSettings.historyEnabled;
      switchToExistingTab = newSettings.switchToExistingTab !== false;
      console.log(`⚙️ Configuración actualizada: Historial ${historyEnabled ? 'habilitado' : 'deshabilitado'}, Saltar a pestaña ${switchToExistingTab ? 'ON' : 'OFF'}`);
    }
  }
});

// 🌍 Escuchar cambios de idioma desde la página de opciones
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'languageChanged') {
    // Solo proceder si el DOM está listo
    if (!isDOMReady) {
      console.log('⏸️ DOM no está listo, ignorando cambio de idioma');
      sendResponse({ success: false, reason: 'DOM not ready' });
      return true;
    }
    
    console.log(`🔄 Aplicando cambio de idioma a: ${message.language}`);
    dynamicI18n.setLanguage(message.language).then(() => {
      dynamicI18n.applyToDOM();
      
      // Re-mostrar los resultados actuales con el nuevo idioma
      const searchInput = document.getElementById('searchInput');
      if (searchInput) {
        const query = searchInput.value.trim();
        if (query.length > 0) {
          const results = searchEngine.search(query);
          displayResults(results, query);
        } else if (historyEnabled && clickHistory.length > 0) {
          displayHistory();
        }
      }
    });
    sendResponse({ success: true });
  }
  
  // 🎨 Escuchar cambios de tema desde la página de opciones
  if (message.type === 'themeChanged') {
    console.log(`🔄 Aplicando cambio de tema a: ${message.theme}`);
    themeManager.applyTheme(message.theme);
    sendResponse({ success: true });
  }
  
  return true; // Mantener el canal abierto para respuesta asíncrona
});

