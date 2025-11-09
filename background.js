// Service Worker para Manifest V3
// Maneja la indexación y cache de bookmarks en segundo plano

console.log('Fast Bookmark Search - Service Worker iniciado');

// Almacenar estadísticas
let stats = {
  totalBookmarks: 0,
  lastIndexed: null,
  indexSize: 0
};

// Función para procesar y contar bookmarks
function processBookmarkTree(nodes) {
  let count = 0;
  for (const node of nodes) {
    if (node.url) {
      count++;
    }
    if (node.children) {
      count += processBookmarkTree(node.children);
    }
  }
  return count;
}

// Actualizar estadísticas de bookmarks
async function updateStats() {
  try {
    const tree = await chrome.bookmarks.getTree();
    stats.totalBookmarks = processBookmarkTree(tree);
    stats.lastIndexed = new Date().toISOString();
    
    // Guardar en storage para acceso rápido
    await chrome.storage.local.set({ bookmarkStats: stats });
    
    console.log('Estadísticas actualizadas:', stats);
  } catch (error) {
    console.error('Error actualizando estadísticas:', error);
  }
}

// Listeners para cambios en bookmarks
chrome.bookmarks.onCreated.addListener((id, bookmark) => {
  console.log('Bookmark creado:', bookmark.title);
  updateStats();
});

chrome.bookmarks.onRemoved.addListener((id, removeInfo) => {
  console.log('Bookmark eliminado:', id);
  updateStats();
});

chrome.bookmarks.onChanged.addListener((id, changeInfo) => {
  console.log('Bookmark modificado:', id, changeInfo);
  updateStats();
});

chrome.bookmarks.onMoved.addListener((id, moveInfo) => {
  console.log('Bookmark movido:', id);
  updateStats();
});

// Listener para comandos de teclado (opcional, para atajos futuros)
chrome.commands?.onCommand.addListener((command) => {
  if (command === 'open-search') {
    chrome.action.openPopup();
  }
});

// Inicializar al instalar la extensión
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('Extensión instalada/actualizada:', details.reason);
  
  if (details.reason === 'install') {
    console.log('Primera instalación - Indexando bookmarks...');
    await updateStats();
    
    // Mostrar página de bienvenida (opcional)
    // chrome.tabs.create({ url: 'welcome.html' });
  } else if (details.reason === 'update') {
    console.log('Actualización - Re-indexando bookmarks...');
    await updateStats();
  }
});

// Inicializar al iniciar el navegador
chrome.runtime.onStartup.addListener(() => {
  console.log('Navegador iniciado - Actualizando índice...');
  updateStats();
});

// Manejar mensajes desde el popup u otras partes de la extensión
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getStats') {
    sendResponse(stats);
  } else if (message.action === 'rebuildIndex') {
    updateStats().then(() => {
      sendResponse({ success: true, stats });
    });
    return true; // Mantener el canal abierto para respuesta asíncrona
  }
});

// Indexar al inicio
updateStats();

