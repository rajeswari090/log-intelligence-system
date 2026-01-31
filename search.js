// ===========================
// Search Module
// ===========================

class SearchManager {
    constructor() {
        this.currentResults = null;
        this.searchInput = document.getElementById('searchInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.searchResults = document.getElementById('searchResults');
        this.searchResultsBody = document.getElementById('searchResultsBody');
        this.searchResultsCount = document.getElementById('searchResultsCount');
        this.searchResultsTitle = document.getElementById('searchResultsTitle');
        this.clearSearchBtn = document.getElementById('clearSearchBtn');
    }

    // Initialize search functionality
    init() {
        this.attachEventListeners();
        this.initSuggestions();
    }

    // Attach event listeners
    attachEventListeners() {
        // Search button click
        if (this.searchBtn) {
            this.searchBtn.addEventListener('click', () => this.performSearch());
        }

        // Enter key in search input
        if (this.searchInput) {
            this.searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch();
                }
            });
        }

        // Clear search button
        if (this.clearSearchBtn) {
            this.clearSearchBtn.addEventListener('click', () => this.clearResults());
        }
    }

    // Initialize suggestion chips
    initSuggestions() {
        const suggestionChips = document.querySelectorAll('.suggestion-chip');
        suggestionChips.forEach(chip => {
            chip.addEventListener('click', () => {
                const query = chip.dataset.query;
                if (this.searchInput) {
                    this.searchInput.value = query;
                    this.performSearch();
                }
            });
        });
    }

    // Perform search
    async performSearch() {
        const query = this.searchInput?.value.trim();
        
        if (!query) {
            utils.showToast('Please enter a search query', 'warning');
            return;
        }

        try {
            utils.showLoading();
            
            const response = await apiService.searchLogs(query);
            this.currentResults = response;
            
            this.displayResults(response);
            utils.hideLoading();
            
        } catch (error) {
            console.error('Search error:', error);
            utils.hideLoading();
            utils.showToast('Search failed. Please try again.', 'error');
        }
    }

    // Display search results
    displayResults(response) {
        if (!response || !response.results) {
            this.clearResults();
            return;
        }

        // Show results container
        if (this.searchResults) {
            this.searchResults.style.display = 'block';
        }

        // Update title
        if (this.searchResultsTitle) {
            this.searchResultsTitle.textContent = `Results for "${response.query}"`;
        }

        // Update count
        if (this.searchResultsCount) {
            this.searchResultsCount.textContent = 
                `${utils.formatNumber(response.total_count)} result${response.total_count !== 1 ? 's' : ''} found`;
        }

        // Populate table
        this.populateTable(response.results);

        // Scroll to results
        this.searchResults?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        utils.showToast(`Found ${response.total_count} matching logs`, 'success');
    }

    // Populate results table
    populateTable(results) {
        if (!this.searchResultsBody) return;

        this.searchResultsBody.innerHTML = '';

        if (!results || results.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td colspan="6" style="text-align: center; padding: 2rem; color: var(--gray-500);">
                    No results found
                </td>
            `;
            this.searchResultsBody.appendChild(row);
            return;
        }

        results.forEach(log => {
            const row = document.createElement('tr');
            
            row.innerHTML = `
                <td>
                    <span class="timestamp">${utils.formatTimestamp(log.timestamp)}</span>
                </td>
                <td>
                    <span class="ip-address">${log.ip_address}</span>
                </td>
                <td>
                    <span class="method-badge ${utils.getMethodClass(log.http_method)}">${log.http_method}</span>
                </td>
                <td>
                    <span class="endpoint">${log.endpoint}</span>
                </td>
                <td>
                    <span class="status-badge ${utils.getStatusClass(log.status_code)}">${log.status_code}</span>
                </td>
                <td>
                    <span class="user-agent" title="${utils.escapeHtml(log.user_agent)}">
                        ${utils.truncate(log.user_agent, 50)}
                    </span>
                </td>
            `;

            this.searchResultsBody.appendChild(row);
        });
    }

    // Clear search results
    clearResults() {
        if (this.searchResults) {
            this.searchResults.style.display = 'none';
        }
        
        if (this.searchResultsBody) {
            this.searchResultsBody.innerHTML = '';
        }
        
        if (this.searchInput) {
            this.searchInput.value = '';
        }
        
        this.currentResults = null;
    }

    // Export results to CSV
    exportToCSV() {
        if (!this.currentResults || !this.currentResults.results) {
            utils.showToast('No results to export', 'warning');
            return;
        }

        const headers = ['Timestamp', 'IP Address', 'Method', 'Endpoint', 'Status', 'User Agent'];
        const rows = this.currentResults.results.map(log => [
            log.timestamp,
            log.ip_address,
            log.http_method,
            log.endpoint,
            log.status_code,
            log.user_agent
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `log-search-results-${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        utils.showToast('Results exported successfully', 'success');
    }
}

// Create singleton instance
const searchManager = new SearchManager();
window.searchManager = searchManager;