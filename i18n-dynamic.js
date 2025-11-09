// ============================================
// SISTEMA DE I18N DINÁMICO
// ============================================
// Este módulo permite cambiar el idioma sin recargar la página
// Carga las traducciones desde los archivos _locales/{lang}/messages.json

class DynamicI18n {
  constructor() {
    this.currentLanguage = 'en';
    this.messages = {};
    this.loadingPromise = null;
    this.initialized = false;
  }

  // Lista de idiomas soportados
  static SUPPORTED_LANGUAGES = [
    'en', 'es', 'zh_CN', 'ar', 'pt', 'id', 'fr', 'ja', 'ru', 'de', 'hi', 'ko', 'it', 'tr', 'nl'
  ];

  static LANGUAGE_STORAGE_KEY = 'preferredLanguage';

  // Detectar idioma del navegador
  static detectBrowserLanguage() {
    const browserLang = navigator.language || navigator.userLanguage;
    // Convertir códigos como 'en-US' a 'en', 'zh-CN' a 'zh_CN', etc.
    if (browserLang.startsWith('zh')) {
      return 'zh_CN';
    }
    return browserLang.split('-')[0];
  }

  // Obtener idioma preferido del usuario
  async getPreferredLanguage() {
    try {
      const result = await chrome.storage.sync.get(DynamicI18n.LANGUAGE_STORAGE_KEY);
      let lang = result[DynamicI18n.LANGUAGE_STORAGE_KEY] || 'auto';
      
      if (lang === 'auto') {
        lang = DynamicI18n.detectBrowserLanguage();
        // Verificar si está soportado, sino usar inglés
        if (!DynamicI18n.SUPPORTED_LANGUAGES.includes(lang)) {
          lang = 'en';
        }
      }
      
      return lang;
    } catch (error) {
      console.error('Error obteniendo idioma:', error);
      return 'en';
    }
  }

  // Cargar archivo de mensajes para un idioma específico
  async loadMessages(language) {
    try {
      const url = chrome.runtime.getURL(`_locales/${language}/messages.json`);
      const response = await fetch(url);
      
      if (!response.ok) {
        console.warn(`No se pudo cargar idioma ${language}, usando inglés`);
        // Fallback a inglés
        if (language !== 'en') {
          return await this.loadMessages('en');
        }
        throw new Error(`No se pudo cargar el idioma: ${language}`);
      }
      
      const messages = await response.json();
      console.log(`✅ Mensajes cargados para idioma: ${language}`);
      return messages;
    } catch (error) {
      console.error(`Error cargando mensajes para ${language}:`, error);
      // Si falla, intentar con inglés como último recurso
      if (language !== 'en') {
        return await this.loadMessages('en');
      }
      return {};
    }
  }

  // Inicializar con el idioma preferido
  async initialize() {
    if (this.loadingPromise) {
      return this.loadingPromise;
    }

    this.loadingPromise = (async () => {
      const language = await this.getPreferredLanguage();
      await this.setLanguage(language);
      this.initialized = true;
      console.log(`🌍 I18n inicializado con idioma: ${this.currentLanguage}`);
    })();

    return this.loadingPromise;
  }

  // Cambiar idioma (carga nuevos mensajes)
  async setLanguage(language) {
    // Validar que el idioma esté soportado
    if (!DynamicI18n.SUPPORTED_LANGUAGES.includes(language)) {
      console.warn(`Idioma ${language} no soportado, usando inglés`);
      language = 'en';
    }

    this.currentLanguage = language;
    this.messages = await this.loadMessages(language);
    
    // Guardar preferencia
    try {
      await chrome.storage.sync.set({ [DynamicI18n.LANGUAGE_STORAGE_KEY]: language });
    } catch (error) {
      console.error('Error guardando preferencia de idioma:', error);
    }
  }

  // Obtener mensaje traducido (compatible con chrome.i18n.getMessage)
  getMessage(key, substitutions) {
    const message = this.messages[key];
    
    if (!message) {
      console.warn(`⚠️ Clave de traducción no encontrada: ${key}`);
      return key; // Devolver la clave como fallback
    }

    let text = message.message || key;

    // Soporte para sustituciones (placeholders)
    if (substitutions) {
      const subs = Array.isArray(substitutions) ? substitutions : [substitutions];
      text = text.replace(/\$(\d+)/g, (match, number) => {
        const index = parseInt(number) - 1;
        return subs[index] !== undefined ? subs[index] : match;
      });
    }

    return text;
  }

  // Aplicar traducciones a todos los elementos con data-i18n
  applyToDOM() {
    // Traducir elementos con atributo data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const text = this.getMessage(key);
      
      if (el.tagName === 'OPTION') {
        el.textContent = text;
      } else {
        el.textContent = text;
      }
    });
    
    // Traducir placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.placeholder = this.getMessage(key);
    });
    
    // Traducir títulos
    const titleEl = document.querySelector('title[data-i18n]');
    if (titleEl) {
      document.title = this.getMessage(titleEl.getAttribute('data-i18n'));
    }

    console.log(`🌍 Traducciones aplicadas al DOM (${this.currentLanguage})`);
  }

  // Cambiar idioma y re-aplicar traducciones dinámicamente
  async changeLanguage(newLanguage) {
    console.log(`🔄 Cambiando idioma a: ${newLanguage}`);
    
    // Si es 'auto', detectar el idioma del navegador
    if (newLanguage === 'auto') {
      newLanguage = DynamicI18n.detectBrowserLanguage();
      if (!DynamicI18n.SUPPORTED_LANGUAGES.includes(newLanguage)) {
        newLanguage = 'en';
      }
    }
    
    await this.setLanguage(newLanguage);
    this.applyToDOM();
    
    console.log(`✅ Idioma cambiado a: ${this.currentLanguage}`);
    
    // Notificar a otros listeners (popup, options, etc.)
    chrome.runtime.sendMessage({
      type: 'languageChanged',
      language: this.currentLanguage
    }).catch(() => {
      // Ignorar error si no hay listeners
    });
  }

  // Método de conveniencia (alias para getMessage)
  t(key, substitutions) {
    return this.getMessage(key, substitutions);
  }
}

// Crear instancia global
const dynamicI18n = new DynamicI18n();

// Función helper para compatibilidad con código existente
function i18n(key, substitutions) {
  if (!dynamicI18n.initialized) {
    // Si aún no está inicializado, usar chrome.i18n como fallback
    return chrome.i18n.getMessage(key, substitutions) || key;
  }
  return dynamicI18n.getMessage(key, substitutions);
}

