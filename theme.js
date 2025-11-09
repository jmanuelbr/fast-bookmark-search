// ============================================
// SISTEMA DE TEMAS - Fast Bookmark Search
// ============================================
// Gestiona temas claro/oscuro con detección automática del sistema

class ThemeManager {
  constructor() {
    this.currentTheme = 'auto';
    this.THEME_STORAGE_KEY = 'preferredTheme';
    this.THEMES = ['auto', 'light', 'dark'];
  }

  // Detectar preferencia de tema del sistema
  detectSystemTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  // Obtener tema preferido del usuario
  async getPreferredTheme() {
    try {
      const result = await chrome.storage.sync.get(this.THEME_STORAGE_KEY);
      return result[this.THEME_STORAGE_KEY] || 'auto';
    } catch (error) {
      console.error('Error obteniendo tema:', error);
      return 'auto';
    }
  }

  // Guardar tema preferido
  async savePreferredTheme(theme) {
    try {
      await chrome.storage.sync.set({ [this.THEME_STORAGE_KEY]: theme });
      console.log('✅ Tema guardado:', theme);
    } catch (error) {
      console.error('❌ Error guardando tema:', error);
    }
  }

  // Resolver el tema efectivo (si es 'auto', detectar del sistema)
  resolveTheme(theme) {
    if (theme === 'auto') {
      return this.detectSystemTheme();
    }
    return theme;
  }

  // Aplicar tema al documento
  applyTheme(theme) {
    const effectiveTheme = this.resolveTheme(theme);
    
    // Remover clases de tema anteriores
    document.documentElement.classList.remove('theme-light', 'theme-dark');
    
    // Aplicar nueva clase de tema
    document.documentElement.classList.add(`theme-${effectiveTheme}`);
    
    // Guardar tema actual
    this.currentTheme = theme;
    
    console.log(`🎨 Tema aplicado: ${theme} (efectivo: ${effectiveTheme})`);
  }

  // Inicializar sistema de temas
  async initialize() {
    const theme = await this.getPreferredTheme();
    this.applyTheme(theme);
    
    // Escuchar cambios en la preferencia del sistema (solo si el tema es 'auto')
    if (window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', (e) => {
        if (this.currentTheme === 'auto') {
          console.log('🔄 Cambio en preferencia del sistema detectado');
          this.applyTheme('auto');
        }
      });
    }
    
    console.log(`🎨 Sistema de temas inicializado: ${theme}`);
  }

  // Cambiar tema (guarda y aplica)
  async changeTheme(newTheme) {
    if (!this.THEMES.includes(newTheme)) {
      console.warn(`Tema ${newTheme} no válido`);
      return;
    }
    
    await this.savePreferredTheme(newTheme);
    this.applyTheme(newTheme);
    
    // Notificar a otros componentes (popup, options)
    try {
      await chrome.runtime.sendMessage({
        type: 'themeChanged',
        theme: newTheme
      });
    } catch (error) {
      // Ignorar si no hay listeners
    }
  }
}

// Crear instancia global
const themeManager = new ThemeManager();

