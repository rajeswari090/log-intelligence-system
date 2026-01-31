// ===========================
// Dashboard Module
// ===========================

class DashboardManager {
    constructor() {
        this.stats = null;
        this.refreshInterval = null;
    }

    // Initialize dashboard
    async init() {
        await this.loadStats();
        this.startAutoRefresh();
    }

    // Load and display statistics
    async loadStats() {
        try {
            utils.showLoading();
            this.stats = await apiService.getStats();
            this.updateOverviewCards();
            this.updateCharts();
            this.updateTopIPsTable();
            utils.hideLoading();
            utils.showToast('Dashboard updated successfully', 'success');
        } catch (error) {
            console.error('Error loading stats:', error);
            utils.hideLoading();
            utils.showToast('Failed to load dashboard data', 'error');
        }
    }

    // Update overview stat cards
    updateOverviewCards() {
        if (!this.stats) return;

        // Total Logs
        const totalLogsEl = document.getElementById('totalLogs');
        if (totalLogsEl) {
            totalLogsEl.innerHTML = utils.formatNumber(this.stats.total_logs);
        }

        // 4xx Error Rate
        const error4xxRateEl = document.getElementById('error4xxRate');
        if (error4xxRateEl) {
            error4xxRateEl.innerHTML = utils.formatPercent(this.stats.error_4xx_rate);
        }

        // 5xx Error Rate
        const error5xxRateEl = document.getElementById('error5xxRate');
        if (error5xxRateEl) {
            error5xxRateEl.innerHTML = utils.formatPercent(this.stats.error_5xx_rate);
        }

        // Requests Per Minute
        const requestsPerMinEl = document.getElementById('requestsPerMin');
        if (requestsPerMinEl) {
            requestsPerMinEl.innerHTML = utils.formatNumber(this.stats.requests_per_minute);
        }

        // Update change indicators
        this.updateChangeIndicator('logsChange', this.stats.logs_change, true);
        this.updateChangeIndicator('error4xxChange', this.stats.error_4xx_change, false);
        this.updateChangeIndicator('error5xxChange', this.stats.error_5xx_change, false);
        this.updateChangeIndicator('rpmChange', this.stats.rpm_change, true);
    }

    // Update change indicator
    updateChangeIndicator(elementId, value, positiveIsGood) {
        const el = document.getElementById(elementId);
        if (!el) return;

        const arrow = value > 0 ? '↑' : value < 0 ? '↓' : '→';
        const absValue = Math.abs(value);
        
        let className = 'stat-change';
        if (value > 0) {
            className += positiveIsGood ? ' stat-change-positive' : ' stat-change-negative';
        } else if (value < 0) {
            className += positiveIsGood ? ' stat-change-negative' : ' stat-change-positive';
        } else {
            className += ' stat-change-neutral';
        }

        el.className = className;
        el.innerHTML = `<span>${arrow} ${utils.formatPercent(absValue)}</span> vs last hour`;
    }

    // Update charts
    updateCharts() {
        if (!this.stats) return;

        if (this.stats.time_series) {
            chartsManager.updateTimeSeriesChart(this.stats.time_series);
        }

        if (this.stats.top_endpoints) {
            chartsManager.updateEndpointsChart(this.stats.top_endpoints);
        }
    }

    // Update Top IPs table
    updateTopIPsTable() {
        if (!this.stats || !this.stats.top_ips) return;

        const tbody = document.getElementById('topIpsBody');
        if (!tbody) return;

        tbody.innerHTML = '';

        this.stats.top_ips.forEach((ipData, index) => {
            const rank = index + 1;
            const row = document.createElement('tr');
            
            row.innerHTML = `
                <td>
                    <span class="rank-badge ${utils.getRankClass(rank)}">${rank}</span>
                </td>
                <td>
                    <span class="ip-address">${ipData.ip_address}</span>
                </td>
                <td>${utils.formatNumber(ipData.request_count)}</td>
                <td>
                    <div class="traffic-share">
                        <span class="traffic-percentage">${ipData.traffic_share}%</span>
                        <div class="traffic-bar-container">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${ipData.traffic_share}%"></div>
                            </div>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="status-badge status-success">Active</span>
                </td>
            `;

            tbody.appendChild(row);
        });
    }

    // Start auto-refresh
    startAutoRefresh() {
        this.refreshInterval = setInterval(() => {
            this.loadStats();
        }, CONFIG.CHARTS.REFRESH_INTERVAL);
    }

    // Stop auto-refresh
    stopAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }

    // Manual refresh
    async refresh() {
        this.stopAutoRefresh();
        await this.loadStats();
        this.startAutoRefresh();
    }
}

// Create singleton instance
const dashboardManager = new DashboardManager();
window.dashboardManager = dashboardManager;