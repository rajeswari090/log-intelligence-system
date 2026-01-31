// ===========================
// Main Application
// ===========================

class Application {
    constructor() {
        this.initialized = false;
    }

    // Initialize the application
    async init() {
        if (this.initialized) return;

        try {
            console.log('🚀 Initializing Log Intelligence System...');

            // Initialize charts
            chartsManager.init();
            console.log('✓ Charts initialized');

            // Initialize dashboard
            await dashboardManager.init();
            console.log('✓ Dashboard loaded');

            // Initialize search
            searchManager.init();
            console.log('✓ Search initialized');

            // Initialize patterns
            patternsManager.init();
            console.log('✓ Patterns initialized');

            // Attach global event listeners
            this.attachGlobalEventListeners();
            console.log('✓ Event listeners attached');

            this.initialized = true;
            console.log('✅ Application initialized successfully');

            // Show welcome message
            this.showWelcomeMessage();

        } catch (error) {
            console.error('❌ Application initialization failed:', error);
            utils.showToast('Application failed to initialize', 'error');
        }
    }

    // Attach global event listeners
    attachGlobalEventListeners() {
        // Refresh button
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', async () => {
                refreshBtn.disabled = true;
                await dashboardManager.refresh();
                setTimeout(() => {
                    refreshBtn.disabled = false;
                }, 1000);
            });
        }

        // Time range selector
        const timeRangeSelect = document.getElementById('timeRangeSelect');
        if (timeRangeSelect) {
            timeRangeSelect.addEventListener('change', () => {
                // This would trigger a backend request with the new time range
                console.log('Time range changed to:', timeRangeSelect.value);
                utils.showToast('Time range updated', 'info');
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + K for search focus
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                document.getElementById('searchInput')?.focus();
            }

            // Ctrl/Cmd + R for refresh
            if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
                e.preventDefault();
                dashboardManager.refresh();
            }
        });

        // Handle visibility change (pause/resume auto-refresh)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                dashboardManager.stopAutoRefresh();
                console.log('Auto-refresh paused (tab hidden)');
            } else {
                dashboardManager.startAutoRefresh();
                console.log('Auto-refresh resumed (tab visible)');
            }
        });
    }

    // Show welcome message
    showWelcomeMessage() {
        if (CONFIG.MOCK_MODE) {
            utils.showToast('Running in demo mode with mock data', 'info');
        }
    }

    // Cleanup on page unload
    cleanup() {
        dashboardManager.stopAutoRefresh();
        chartsManager.destroy();
        console.log('Application cleanup completed');
    }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new Application();
    app.init();

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        app.cleanup();
    });

    // Make app globally available for debugging
    window.app = app;
});

// Handle errors globally
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    utils.showToast('An unexpected error occurred', 'error');
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    utils.showToast('An unexpected error occurred', 'error');
});