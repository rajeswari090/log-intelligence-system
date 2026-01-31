// ===========================
// Configuration
// ===========================

const CONFIG = {
    // API Base URL - Update this to your backend URL
    API_BASE_URL: 'http://localhost:8082',
    
    // API Endpoints
    ENDPOINTS: {
        STATS: '/stats',
        SEARCH: '/search',
        PATTERNS: '/patterns',
        INGEST: '/ingest'
    },
    
    // Chart Configuration
    CHARTS: {
        TIME_SERIES_POINTS: 24,
        TOP_ENDPOINTS_LIMIT: 10,
        REFRESH_INTERVAL: 30000, // 30 seconds
    },
    
    // UI Configuration
    UI: {
        TOAST_DURATION: 5000,
        ANIMATION_DURATION: 300,
        DEBOUNCE_DELAY: 300,
    },
    
    // Mock Data Mode (for development without backend)
    MOCK_MODE: true, // Set to false when backend is ready
};

// Color schemes for charts
const CHART_COLORS = {
    primary: '#4f46e5',
    success: '#22c55e',
    warning: '#eab308',
    danger: '#ef4444',
    gray: '#6b7280',
    
    gradients: {
        primary: ['rgba(79, 70, 229, 0.2)', 'rgba(79, 70, 229, 0.05)'],
        success: ['rgba(34, 197, 94, 0.2)', 'rgba(34, 197, 94, 0.05)'],
    }
};

// Export for use in other modules
window.CONFIG = CONFIG;
window.CHART_COLORS = CHART_COLORS;