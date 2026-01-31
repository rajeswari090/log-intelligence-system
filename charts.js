// ===========================
// Charts Module
// ===========================

class ChartsManager {
    constructor() {
        this.charts = {};
        this.defaultOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            }
        };
    }

    // Initialize all charts
    init() {
        this.initTimeSeriesChart();
        this.initEndpointsChart();
    }

    // Time series chart (requests over time)
    initTimeSeriesChart() {
        const ctx = document.getElementById('timeSeriesChart');
        if (!ctx) return;

        this.charts.timeSeries = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Requests',
                    data: [],
                    borderColor: CHART_COLORS.primary,
                    backgroundColor: this.createGradient(ctx, CHART_COLORS.gradients.primary),
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2,
                    pointRadius: 3,
                    pointHoverRadius: 5,
                    pointBackgroundColor: CHART_COLORS.primary,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                ...this.defaultOptions,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: (value) => utils.formatNumber(value)
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            maxRotation: 45,
                            minRotation: 45
                        }
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        titleFont: {
                            size: 14,
                            weight: 'bold'
                        },
                        bodyFont: {
                            size: 13
                        },
                        callbacks: {
                            label: (context) => {
                                return `Requests: ${utils.formatNumber(context.parsed.y)}`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Top endpoints bar chart
    initEndpointsChart() {
        const ctx = document.getElementById('endpointsChart');
        if (!ctx) return;

        this.charts.endpoints = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Requests',
                    data: [],
                    backgroundColor: CHART_COLORS.primary,
                    borderRadius: 6,
                    borderSkipped: false,
                }]
            },
            options: {
                ...this.defaultOptions,
                indexAxis: 'y',
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            callback: (value) => utils.formatNumber(value)
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    y: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                family: "'SF Mono', monospace",
                                size: 11
                            }
                        }
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        titleFont: {
                            size: 14,
                            weight: 'bold'
                        },
                        bodyFont: {
                            size: 13
                        },
                        callbacks: {
                            label: (context) => {
                                return `Requests: ${utils.formatNumber(context.parsed.x)}`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Update time series chart
    updateTimeSeriesChart(data) {
        if (!this.charts.timeSeries) return;

        const labels = data.map(item => {
            const date = new Date(item.timestamp);
            return date.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        });

        const values = data.map(item => item.requests);

        this.charts.timeSeries.data.labels = labels;
        this.charts.timeSeries.data.datasets[0].data = values;
        this.charts.timeSeries.update('none');
    }

    // Update endpoints chart
    updateEndpointsChart(data) {
        if (!this.charts.endpoints) return;

        const labels = data.map(item => item.endpoint);
        const values = data.map(item => item.count);

        // Create gradient colors based on values
        const maxValue = Math.max(...values);
        const colors = values.map(value => {
            const intensity = value / maxValue;
            const r = Math.floor(79 * intensity);
            const g = Math.floor(70 * intensity);
            const b = Math.floor(229 * intensity);
            return `rgba(${r}, ${g}, ${b}, ${0.6 + intensity * 0.4})`;
        });

        this.charts.endpoints.data.labels = labels;
        this.charts.endpoints.data.datasets[0].data = values;
        this.charts.endpoints.data.datasets[0].backgroundColor = colors;
        this.charts.endpoints.update('none');
    }

    // Create gradient for chart background
    createGradient(ctx, colors) {
        const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, colors[0]);
        gradient.addColorStop(1, colors[1]);
        return gradient;
    }

    // Destroy all charts
    destroy() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }
}

// Create singleton instance
const chartsManager = new ChartsManager();
window.chartsManager = chartsManager;