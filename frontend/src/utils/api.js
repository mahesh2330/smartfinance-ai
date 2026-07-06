const BASE_URL = ''; // Proxied through Vite dev server config in dev, or relative in production

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  if (response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login';
    throw new Error('Unauthorized session expired');
  }

  const contentType = response.headers.get('content-type');
  let data = null;
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg = data?.detail || data || 'Request failed';
    throw new Error(errorMsg);
  }

  return data;
}

export const api = {
  auth: {
    register: (email, password, fullName) => 
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, full_name: fullName })
      }),
    login: (email, password) => 
      request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      }),
    getProfile: () => request('/api/auth/profile'),
    updateProfile: (email, fullName) => 
      request('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ email, full_name: fullName })
      }),
  },
  incomes: {
    list: () => request('/api/incomes'),
    create: (income) => 
      request('/api/incomes', {
        method: 'POST',
        body: JSON.stringify(income)
      }),
    delete: (id) => 
      request(`/api/incomes/${id}`, {
        method: 'DELETE'
      }),
  },
  expenses: {
    list: () => request('/api/expenses'),
    create: (expense) => 
      request('/api/expenses', {
        method: 'POST',
        body: JSON.stringify(expense)
      }),
    delete: (id) => 
      request(`/api/expenses/${id}`, {
        method: 'DELETE'
      }),
  },
  budgets: {
    list: () => request('/api/budgets'),
    create: (budget) => 
      request('/api/budgets', {
        method: 'POST',
        body: JSON.stringify(budget)
      }),
    delete: (id) => 
      request(`/api/budgets/${id}`, {
        method: 'DELETE'
      }),
    getRecommendations: (income) => 
      request(`/api/budgets/recommend?income=${income}`),
  },
  savings: {
    list: () => request('/api/savings-goals'),
    create: (goal) => 
      request('/api/savings-goals', {
        method: 'POST',
        body: JSON.stringify(goal)
      }),
    update: (id, currentAmount) => 
      request(`/api/savings-goals/${id}?current_amount=${currentAmount}`, {
        method: 'PUT'
      }),
    analyze: (id) => request(`/api/savings-goals/${id}/analyze`),
    delete: (id) => 
      request(`/api/savings-goals/${id}`, {
        method: 'DELETE'
      }),
  },
  bills: {
    list: () => request('/api/bills'),
    create: (bill) => 
      request('/api/bills', {
        method: 'POST',
        body: JSON.stringify(bill)
      }),
    pay: (id) => 
      request(`/api/bills/${id}/pay`, {
        method: 'PUT'
      }),
    delete: (id) => 
      request(`/api/bills/${id}`, {
        method: 'DELETE'
      }),
  },
  notifications: {
    list: () => request('/api/notifications'),
    read: (id) => 
      request(`/api/notifications/${id}/read`, {
        method: 'PUT'
      }),
    readAll: () => 
      request('/api/notifications/read-all', {
        method: 'PUT'
      }),
  },
  ai: {
    getDashboardInsights: () => request('/api/ai/dashboard-insights'),
    askQuestion: (question) => 
      request('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ question })
      }),
  }
};

// CSV Export Helper
export function exportToCSV(filename, headers, rows) {
  const csvContent = "data:text/csv;charset=utf-8," 
    + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
