// ============================================
// OPCIONES - Fast Bookmark Search
// ============================================

const HISTORY_STORAGE_KEY = 'bookmarkClickHistory';
const SETTINGS_STORAGE_KEY = 'extensionSettings';
const FRECENCY_STORAGE_KEY = 'bookmarkFrecency';

// ============================================
// I18N - Internacionalización Dinámica
// ============================================
// Usa el sistema i18n-dynamic.js para traducciones dinámicas sin recargar

// Referencias DOM
const historyEnabledToggle = document.getElementById('historyEnabled');
const switchToExistingTabToggle = document.getElementById('switchToExistingTab');
const clearHistoryBtn = document.getElementById('clearHistory');
const clearMessage = document.getElementById('clearMessage');
const historyCountEl = document.getElementById('historyCount');
const totalBookmarksEl = document.getElementById('totalBookmarks');
const statusText = document.getElementById('statusText');

// ============================================
// CARGAR CONFIGURACIÓN
// ============================================

async function loadSettings() {
  try {
    const result = await chrome.storage.sync.get(SETTINGS_STORAGE_KEY);
    const settings = result[SETTINGS_STORAGE_KEY] || {
      historyEnabled: true // Por defecto habilitado
    };

    historyEnabledToggle.checked = settings.historyEnabled;
    // Por defecto ON: solo desactivado si el usuario lo puso explícitamente en false
    switchToExistingTabToggle.checked = settings.switchToExistingTab !== false;
    updateUIState(settings.historyEnabled);
    
    console.log('✅ Configuración cargada:', settings);
  } catch (error) {
    console.error('❌ Error al cargar configuración:', error);
    showStatus(dynamicI18n.getMessage('errorLoadingSettings'), 'error');
  }
}

// ============================================
// GUARDAR CONFIGURACIÓN
// ============================================

async function saveSettings() {
  try {
    const settings = {
      historyEnabled: historyEnabledToggle.checked,
      switchToExistingTab: switchToExistingTabToggle.checked
    };

    await chrome.storage.sync.set({
      [SETTINGS_STORAGE_KEY]: settings
    });

    console.log('✅ Configuración guardada:', settings);
    showStatus(dynamicI18n.getMessage('settingsSaved'), 'success');
    updateUIState(settings.historyEnabled);
  } catch (error) {
    console.error('❌ Error al guardar configuración:', error);
    showStatus(dynamicI18n.getMessage('errorSavingSettings'), 'error');
  }
}

// ============================================
// ACTUALIZAR UI
// ============================================

function updateUIState(historyEnabled) {
  const infoBox = document.getElementById('historyInfo');
  if (historyEnabled) {
    infoBox.style.opacity = '1';
  } else {
    infoBox.style.opacity = '0.6';
  }
}

// ============================================
// CARGAR ESTADÍSTICAS
// ============================================

async function loadStats() {
  try {
    // Cargar historial
    const historyResult = await chrome.storage.local.get(HISTORY_STORAGE_KEY);
    const history = historyResult[HISTORY_STORAGE_KEY] || [];
    historyCountEl.textContent = history.length;

    // Cargar total de bookmarks
    const bookmarks = await chrome.bookmarks.getTree();
    const count = countBookmarks(bookmarks[0]);
    totalBookmarksEl.textContent = count;

    console.log('📊 Estadísticas actualizadas:', { history: history.length, bookmarks: count });
  } catch (error) {
    console.error('❌ Error al cargar estadísticas:', error);
    historyCountEl.textContent = '?';
    totalBookmarksEl.textContent = '?';
  }
}

function countBookmarks(node) {
  let count = 0;
  if (node.url) {
    count = 1;
  }
  if (node.children) {
    for (const child of node.children) {
      count += countBookmarks(child);
    }
  }
  return count;
}

// ============================================
// LIMPIAR HISTORIAL
// ============================================

async function clearHistory() {
  try {
    // Deshabilitar botón mientras procesa
    clearHistoryBtn.disabled = true;
    clearHistoryBtn.innerHTML = `⏳ <span data-i18n="clearing">${dynamicI18n.getMessage('clearing')}</span>`;

    // Limpiar historial y datos de frecuencia (ambos son datos de uso)
    await chrome.storage.local.remove([HISTORY_STORAGE_KEY, FRECENCY_STORAGE_KEY]);

    // Actualizar estadísticas
    historyCountEl.textContent = '0';

    // Mostrar mensaje de éxito
    showClearMessage(dynamicI18n.getMessage('historyCleared'), 'success');

    console.log('✅ Historial limpiado');
  } catch (error) {
    console.error('❌ Error al limpiar historial:', error);
    showClearMessage(dynamicI18n.getMessage('errorClearingHistory'), 'error');
  } finally {
    // Re-habilitar botón
    setTimeout(() => {
      clearHistoryBtn.disabled = false;
      clearHistoryBtn.innerHTML = `🗑️ <span data-i18n="clearHistory">${dynamicI18n.getMessage('clearHistory')}</span>`;
    }, 1000);
  }
}

// ============================================
// MENSAJES DE ESTADO
// ============================================

function showStatus(message, type = 'success') {
  statusText.textContent = message;
  
  // Volver al mensaje por defecto después de 3 segundos
  setTimeout(() => {
    statusText.textContent = dynamicI18n.getMessage('settingsSavedAuto');
  }, 3000);
}

function showClearMessage(message, type) {
  clearMessage.textContent = message;
  clearMessage.className = `message ${type}`;
  clearMessage.classList.remove('hidden');
  
  // Ocultar mensaje después de 4 segundos
  setTimeout(() => {
    clearMessage.classList.add('hidden');
  }, 4000);
}

// ============================================
// EVENT LISTENERS
// ============================================

// Toggle de historial
historyEnabledToggle.addEventListener('change', () => {
  saveSettings();
});

// Toggle de saltar a pestaña existente
switchToExistingTabToggle.addEventListener('change', () => {
  saveSettings();
});

// Botón de limpiar historial
clearHistoryBtn.addEventListener('click', () => {
  // Confirmar antes de limpiar
  const confirmed = confirm(dynamicI18n.getMessage('clearHistoryConfirm'));
  
  if (confirmed) {
    clearHistory();
  }
});

// Recargar estadísticas cada 5 segundos (por si se actualiza desde otra pestaña)
setInterval(loadStats, 5000);

// ============================================
// SELECTOR DE TEMA
// ============================================

const themeSelect = document.getElementById('themeSelect');

// Cargar tema seleccionado
async function loadThemeSelection() {
  const theme = await themeManager.getPreferredTheme();
  themeSelect.value = theme;
}

// Event listener para cambio de tema (dinámico, sin recargar)
themeSelect.addEventListener('change', async (e) => {
  const newTheme = e.target.value;
  
  console.log(`🎨 Cambiando tema a: ${newTheme}`);
  
  // Cambiar tema dinámicamente
  await themeManager.changeTheme(newTheme);
  
  // Mostrar mensaje de éxito
  showStatus(dynamicI18n.getMessage('settingsSaved'), 'success');
  
  console.log(`✅ Tema cambiado a: ${newTheme}`);
});

// ============================================
// SELECTOR DE IDIOMA
// ============================================

const languageSelect = document.getElementById('languageSelect');

// Cargar idioma seleccionado
async function loadLanguageSelection() {
  const result = await chrome.storage.sync.get(DynamicI18n.LANGUAGE_STORAGE_KEY);
  const lang = result[DynamicI18n.LANGUAGE_STORAGE_KEY] || 'auto';
  languageSelect.value = lang;
}

// Event listener para cambio de idioma (ahora dinámico, sin recargar)
languageSelect.addEventListener('change', async (e) => {
  const newLang = e.target.value;
  
  console.log(`🔄 Cambiando idioma a: ${newLang}`);
  
  // Cambiar idioma dinámicamente usando el sistema i18n
  await dynamicI18n.changeLanguage(newLang);
  
  // Mostrar mensaje de éxito (ya en el nuevo idioma)
  showStatus(dynamicI18n.getMessage('settingsSaved'), 'success');
  
  // Recargar estadísticas con el nuevo idioma
  await loadStats();
  
  console.log(`✅ Idioma cambiado a: ${dynamicI18n.currentLanguage}`);
});

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 Página de opciones iniciada');
  
  // 🎨 Inicializar sistema de temas
  await themeManager.initialize();
  
  // 🌍 Inicializar sistema de traducciones dinámicas
  await dynamicI18n.initialize();
  dynamicI18n.applyToDOM();
  
  await loadThemeSelection();
  await loadLanguageSelection();
  await loadSettings();
  await loadStats();
  
  console.log('✅ Opciones listas');
});

// Escuchar cambios en el storage para actualizar en tiempo real
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes[HISTORY_STORAGE_KEY]) {
    loadStats();
  }
  if (namespace === 'sync' && changes[SETTINGS_STORAGE_KEY]) {
    loadSettings();
  }
});

