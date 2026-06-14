document.addEventListener('DOMContentLoaded', () => {
    // 1. DETECCIÓN DINÁMICA DEL PREFIJO DE RUTA
    // Si la página actual está dentro de la carpeta 'pages', necesitamos regresar un nivel (../)
    const esCarpetaPages = window.location.pathname.includes('/pages/');
    const prefijoRuta = esCarpetaPages ? '../' : '';

    // 2. INICIALIZACIÓN Y CONTROL DEL MODO CLARO / OSCURO
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    
    // Recuperar el estado persistente o usar el claro por defecto
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    // Sincronizar imagen SVG inicial usando el prefijo dinámico
    if (themeIcon) {
        themeIcon.src = currentTheme === 'light' 
            ? `${prefijoRuta}assets/moon-svgrepo-com.svg` 
            : `${prefijoRuta}assets/sun-svgrepo-com.svg`;
        themeIcon.alt = currentTheme === 'light' ? 'Modo Oscuro' : 'Modo Claro';
    }
    
    // Evento de intercambio al hacer clic
    if (themeToggleBtn && themeIcon) {
        themeToggleBtn.addEventListener('click', () => {
            const theme = document.documentElement.getAttribute('data-theme');
            if (theme === 'light') {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                themeIcon.src = `${prefijoRuta}assets/sun-svgrepo-com.svg`;
                themeIcon.alt = 'Modo Claro';
            } else {
                document.documentElement.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
                themeIcon.src = `${prefijoRuta}assets/moon-svgrepo-com.svg`;
                themeIcon.alt = 'Modo Oscuro';
            }
        });
    }

    // 3. MONITOREO DINÁMICO DE RED (ONLINE / OFFLINE)
    updateNetworkStatus();
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);
});

// Función global de actualización de estado de conexión
function updateNetworkStatus() {
    const statusDiv = document.getElementById('network-status');
    if (!statusDiv) return;

    if (navigator.onLine) {
        statusDiv.textContent = '🟢 Online';
        statusDiv.className = 'status-online';
    } else {
        statusDiv.textContent = '🔴 Offline';
        statusDiv.className = 'status-offline';
    }
}