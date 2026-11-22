const isDashboardPage = ['/dashboard', '/dashboard.html'].includes(window.location.pathname);

const API_CONFIG = {
  BASE_URL: window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : 'https://afterhours-backend-i9nc.onrender.com/api',
  MODE: isDashboardPage ? 'live' : 'mock',
  ENDPOINTS: {
    MISSED_CALL_WEBHOOK: '/telephony/missed-call',
    WHATSAPP_SEND: '/messaging/whatsapp/send',
    EMAIL_SEND: '/messaging/email/send',
    CRM_LEAD_SYNC: '/crm/leads/sync',
    AI_SUGGEST: '/ai/generate-response'
  }
};

const ApiService = {
  async request(endpoint, payload = {}) {
    if (API_CONFIG.MODE === 'mock') {
      return { success: true, status: 'OK' };
    }

    const token = localStorage.getItem('authToken') || '';
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ ...payload, timestamp: new Date().toISOString() })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
};

