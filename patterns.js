// ===========================
// Patterns Module (AI Security Intelligence)
// ===========================

class PatternsManager {
    constructor() {
        this.patterns = null;
        this.patternsContainer = document.getElementById('patternsContainer');
        this.analyzeBtn = document.getElementById('analyzeBtn');
    }

    // Initialize patterns functionality
    init() {
        this.attachEventListeners();
    }

    // Attach event listeners
    attachEventListeners() {
        if (this.analyzeBtn) {
            this.analyzeBtn.addEventListener('click', () => this.analyzePatterns());
        }
    }

    // Analyze patterns using AI
    async analyzePatterns() {
        try {
            utils.showLoading();
            
            const response = await apiService.getPatterns();
            this.patterns = response;
            
            this.displayPatterns(response);
            utils.hideLoading();
            
        } catch (error) {
            console.error('Pattern analysis error:', error);
            utils.hideLoading();
            utils.showToast('Failed to analyze patterns', 'error');
        }
    }

    // Display patterns
    displayPatterns(response) {
        if (!response || !response.patterns || response.patterns.length === 0) {
            this.showEmptyState();
            return;
        }

        if (!this.patternsContainer) return;

        this.patternsContainer.innerHTML = '';

        response.patterns.forEach(pattern => {
            const patternCard = this.createPatternCard(pattern);
            this.patternsContainer.appendChild(patternCard);
        });

        utils.showToast(`Detected ${response.patterns.length} security pattern${response.patterns.length > 1 ? 's' : ''}`, 'info');
    }

    // Create pattern card element
    createPatternCard(pattern) {
        const card = document.createElement('div');
        card.className = 'pattern-card';
        card.dataset.patternType = this.getPatternType(pattern.pattern_name);

        const riskClass = `risk-${pattern.risk_level.toLowerCase()}`;
        const riskColor = this.getRiskColor(pattern.risk_level);

        card.innerHTML = `
            <div class="pattern-header">
                <div class="pattern-title-section">
                    <h3 class="pattern-name">
                        <svg class="pattern-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            ${this.getPatternIcon(pattern.pattern_name)}
                        </svg>
                        ${pattern.pattern_name}
                    </h3>
                    <p class="pattern-description">${pattern.description}</p>
                </div>
                <div class="pattern-risk">
                    <span class="risk-badge ${riskClass}">
                        <span class="risk-indicator"></span>
                        ${pattern.risk_level}
                    </span>
                </div>
            </div>

            <div class="pattern-metrics">
                <div class="pattern-metric">
                    <span class="metric-label">Affected Requests</span>
                    <span class="metric-value">${utils.formatNumber(pattern.affected_count)}</span>
                </div>
                <div class="pattern-metric">
                    <span class="metric-label">Risk Level</span>
                    <span class="metric-value" style="color: ${riskColor};">${pattern.risk_level}</span>
                </div>
                <div class="pattern-metric">
                    <span class="metric-label">Detection Time</span>
                    <span class="metric-value">${new Date().toLocaleTimeString()}</span>
                </div>
            </div>

            <div class="pattern-samples">
                <div class="pattern-samples-header">
                    <h4 class="pattern-samples-title">Sample Log Entries</h4>
                    <span class="sample-count">${pattern.sample_logs.length} samples</span>
                </div>
                <div class="samples-list">
                    ${pattern.sample_logs.map(log => `
                        <div class="sample-item">${utils.escapeHtml(log)}</div>
                    `).join('')}
                </div>
            </div>

            <div class="pattern-recommendation">
                <div class="recommendation-header">
                    <svg class="recommendation-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>
                    </svg>
                    <h4 class="recommendation-title">Security Recommendation</h4>
                </div>
                <p class="recommendation-text">${pattern.recommendation}</p>
            </div>
        `;

        return card;
    }

    // Get pattern type from name
    getPatternType(name) {
        const nameLower = name.toLowerCase();
        if (nameLower.includes('sql')) return 'sql-injection';
        if (nameLower.includes('bot') || nameLower.includes('scrap')) return 'bot-scraping';
        if (nameLower.includes('brute') || nameLower.includes('force')) return 'brute-force';
        return 'other';
    }

    // Get icon for pattern type
    getPatternIcon(name) {
        const type = this.getPatternType(name);
        
        const icons = {
            'sql-injection': '<path d="M4 7h16M4 12h16M4 17h16"></path><path d="M8 3v18M16 3v18"></path>',
            'bot-scraping': '<rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="12" cy="5" r="2"></circle><path d="M12 7v4"></path>',
            'brute-force': '<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>',
            'other': '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>'
        };
        
        return icons[type] || icons['other'];
    }

    // Get risk color
    getRiskColor(riskLevel) {
        const colors = {
            'LOW': '#16a34a',
            'MEDIUM': '#ca8a04',
            'HIGH': '#dc2626'
        };
        return colors[riskLevel] || '#6b7280';
    }

    // Show empty state
    showEmptyState() {
        if (!this.patternsContainer) return;

        this.patternsContainer.innerHTML = `
            <div class="empty-state">
                <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>
                </svg>
                <h3>No Patterns Detected</h3>
                <p>No security anomalies found in the current log dataset</p>
            </div>
        `;
    }

    // Export patterns report
    exportReport() {
        if (!this.patterns || !this.patterns.patterns) {
            utils.showToast('No patterns to export', 'warning');
            return;
        }

        const report = {
            timestamp: new Date().toISOString(),
            total_patterns: this.patterns.patterns.length,
            patterns: this.patterns.patterns.map(p => ({
                name: p.pattern_name,
                description: p.description,
                affected_count: p.affected_count,
                risk_level: p.risk_level,
                recommendation: p.recommendation,
                samples: p.sample_logs
            }))
        };

        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `security-patterns-report-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);

        utils.showToast('Report exported successfully', 'success');
    }
}

// Create singleton instance
const patternsManager = new PatternsManager();
window.patternsManager = patternsManager;