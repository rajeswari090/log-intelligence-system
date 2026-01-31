// ===========================
// API Service Module
// ===========================

class APIService {
    constructor() {
        this.baseURL = CONFIG.API_BASE_URL;
        this.mockMode = CONFIG.MOCK_MODE;
    }

    // Generic fetch wrapper
    async fetch(endpoint, options = {}) {
        if (this.mockMode) {
            return this.getMockData(endpoint, options);
        }

        try {
            const url = `${this.baseURL}${endpoint}`;
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Get dashboard statistics
    async getStats() {
        return this.fetch(CONFIG.ENDPOINTS.STATS);
    }

    // Search logs with natural language
    async searchLogs(query) {
        return this.fetch(CONFIG.ENDPOINTS.SEARCH, {
            method: 'POST',
            body: JSON.stringify({ query })
        });
    }

    // Get AI-detected patterns
    async getPatterns() {
        return this.fetch(CONFIG.ENDPOINTS.PATTERNS);
    }

    // Mock data generator for development
    getMockData(endpoint, options) {
        return new Promise((resolve) => {
            setTimeout(() => {
                if (endpoint === CONFIG.ENDPOINTS.STATS) {
                    resolve(this.generateMockStats());
                } else if (endpoint === CONFIG.ENDPOINTS.SEARCH) {
                    const body = JSON.parse(options.body);
                    resolve(this.generateMockSearchResults(body.query));
                } else if (endpoint === CONFIG.ENDPOINTS.PATTERNS) {
                    resolve(this.generateMockPatterns());
                }
            }, 500); // Simulate network delay
        });
    }

    generateMockStats() {
        const totalLogs = 1247893;
        const error4xxCount = Math.floor(totalLogs * 0.034);
        const error5xxCount = Math.floor(totalLogs * 0.012);
        
        return {
            total_logs: totalLogs,
            error_4xx_rate: 3.4,
            error_5xx_rate: 1.2,
            requests_per_minute: 867,
            logs_change: 12.5,
            error_4xx_change: 2.3,
            error_5xx_change: -0.8,
            rpm_change: 5.2,
            
            time_series: this.generateTimeSeriesData(),
            top_endpoints: this.generateTopEndpoints(),
            top_ips: this.generateTopIPs(totalLogs)
        };
    }

    generateTimeSeriesData() {
        const data = [];
        const now = new Date();
        
        for (let i = 23; i >= 0; i--) {
            const time = new Date(now.getTime() - i * 60 * 60 * 1000);
            const baseRequests = 800 + Math.random() * 400;
            
            data.push({
                timestamp: time.toISOString(),
                requests: Math.floor(baseRequests),
                errors: Math.floor(baseRequests * (0.03 + Math.random() * 0.02))
            });
        }
        
        return data;
    }

    generateTopEndpoints() {
        const endpoints = [
            '/api/users', '/api/products', '/api/orders', '/api/auth/login',
            '/api/search', '/api/checkout', '/api/analytics', '/api/notifications',
            '/api/settings', '/api/reports'
        ];
        
        return endpoints.map((endpoint, index) => ({
            endpoint,
            count: Math.floor(150000 / (index + 1) + Math.random() * 10000)
        })).sort((a, b) => b.count - a.count);
    }

    generateTopIPs(totalLogs) {
        const ips = [
            '192.168.1.101', '10.0.0.45', '172.16.0.22', '192.168.1.89',
            '10.0.0.123', '172.16.0.56', '192.168.1.234', '10.0.0.78',
            '172.16.0.99', '192.168.1.145'
        ];
        
        return ips.map((ip, index) => {
            const count = Math.floor(totalLogs * (0.15 / (index + 1)));
            return {
                ip_address: ip,
                request_count: count,
                traffic_share: ((count / totalLogs) * 100).toFixed(2)
            };
        });
    }

    generateMockSearchResults(query) {
        const results = [];
        const count = 10 + Math.floor(Math.random() * 40);
        
        const methods = ['GET', 'POST', 'PUT', 'DELETE'];
        const endpoints = ['/api/users', '/api/products', '/api/orders', '/api/auth/login'];
        const statuses = query.includes('500') ? [500, 502, 503] : 
                        query.includes('4') ? [400, 401, 403, 404] :
                        [200, 201, 204, 304, 400, 404, 500];
        
        for (let i = 0; i < count; i++) {
            const timestamp = new Date(Date.now() - Math.random() * 3600000);
            results.push({
                id: i + 1,
                ip_address: `192.168.1.${Math.floor(Math.random() * 255)}`,
                timestamp: timestamp.toISOString(),
                http_method: methods[Math.floor(Math.random() * methods.length)],
                endpoint: endpoints[Math.floor(Math.random() * endpoints.length)],
                status_code: statuses[Math.floor(Math.random() * statuses.length)],
                user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            });
        }
        
        return {
            query,
            results,
            total_count: results.length
        };
    }

    generateMockPatterns() {
        return {
            patterns: [
                {
                    pattern_name: 'SQL Injection Attempts',
                    description: 'Detected multiple requests containing SQL injection patterns in query parameters and POST data. These attempts include UNION-based, error-based, and boolean-based blind SQL injection techniques.',
                    affected_count: 247,
                    risk_level: 'HIGH',
                    recommendation: 'Implement parameterized queries, use prepared statements, enable WAF rules for SQL injection, and review all user input validation mechanisms. Consider blocking the source IPs immediately.',
                    sample_logs: [
                        'POST /api/users?id=1\' OR \'1\'=\'1 - 192.168.1.45 - Status: 500',
                        'GET /api/search?q=test\' UNION SELECT password FROM users-- - 10.0.0.22 - Status: 500',
                        'POST /api/login - Body contains: admin\'-- - 172.16.0.89 - Status: 401'
                    ]
                },
                {
                    pattern_name: 'Bot Scraping Activity',
                    description: 'Identified automated scraping behavior with high-frequency requests from specific user agents. Pattern includes sequential endpoint access, consistent timing intervals, and missing browser fingerprints.',
                    affected_count: 1823,
                    risk_level: 'MEDIUM',
                    recommendation: 'Implement rate limiting per IP/user agent, use CAPTCHA for suspicious traffic, analyze and block bot user agents, and consider implementing API authentication for sensitive endpoints.',
                    sample_logs: [
                        'GET /api/products - User-Agent: python-requests/2.28.0 - 192.168.1.101 - 150 req/min',
                        'GET /api/catalog - User-Agent: Scrapy/2.7.0 - 10.0.0.45 - 200 req/min',
                        'GET /api/items - User-Agent: curl/7.68.0 - 172.16.0.22 - 180 req/min'
                    ]
                },
                {
                    pattern_name: 'Brute Force Login Attempts',
                    description: 'Multiple failed authentication attempts detected from several IP addresses targeting login endpoints. Pattern shows systematic password guessing with common credentials and dictionary attacks.',
                    affected_count: 892,
                    risk_level: 'HIGH',
                    recommendation: 'Enable account lockout after failed attempts, implement progressive delays, use multi-factor authentication, monitor and alert on failed login patterns, and consider geographic IP filtering.',
                    sample_logs: [
                        'POST /api/auth/login - IP: 192.168.1.89 - Failed attempts: 45 in 5 minutes',
                        'POST /api/auth/login - IP: 10.0.0.123 - Failed attempts: 67 in 10 minutes',
                        'POST /api/login - IP: 172.16.0.56 - Failed attempts: 34 in 3 minutes'
                    ]
                }
            ],
            analysis_timestamp: new Date().toISOString(),
            total_patterns: 3
        };
    }
}

// Create singleton instance
const apiService = new APIService();
window.apiService = apiService;