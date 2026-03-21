const now = new Date();
const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
const futureDate = new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString().split('T')[0];
const pastDate = new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString().split('T')[0];

let mockDb = {
  tasks: [
    { id: 1, title: 'Follow up with leads', owner: 'Alice', priority: 'High', status: 'Todo', due_date: futureDate, last_updated: new Date().toISOString(), next_action: 'Call', notes: '[]', lifecycle_status: 'active', is_blocked: 0 },
    { id: 2, title: 'Draft monthly report', owner: 'Bob', priority: 'Medium', status: 'In Progress', due_date: pastDate, last_updated: oneDayAgo, next_action: 'Write intro', notes: '[]', lifecycle_status: 'active', is_blocked: 0 },
    { id: 3, title: 'Fix tracking pixel', owner: 'Charlie', priority: 'High', status: 'Blocked', due_date: futureDate, last_updated: new Date().toISOString(), next_action: 'Wait for dev', notes: '[]', lifecycle_status: 'active', is_blocked: 1 },
  ],
  campaigns: [
    { id: 1, title: 'Q3 Meta Ads', client_name: 'Acme Corp', status: 'Running', leads_count: 142, owner: 'Alice', launch_date: pastDate, last_updated: new Date().toISOString(), next_action: 'Monitor ROAS', notes: '[]', lifecycle_status: 'active' },
    { id: 2, title: 'Holiday Promo', client_name: 'Globex', status: 'Draft', leads_count: 0, owner: 'Bob', launch_date: futureDate, last_updated: oneDayAgo, next_action: 'Finalize creatives', notes: '[]', lifecycle_status: 'active' }
  ],
  pipeline: [
    { id: 1, title: 'Product Launch Video', owner: 'Charlie', stage: 'Editing', due_date: futureDate, last_updated: new Date().toISOString(), next_action: 'Add subtitles', notes: '[]', lifecycle_status: 'active' },
    { id: 2, title: 'Testimonial Reel', owner: 'Alice', stage: 'Script', due_date: pastDate, last_updated: new Date().toISOString(), next_action: 'Review script', notes: '[]', lifecycle_status: 'active' }
  ],
  automations: [
    { id: 1, title: 'New Lead to GHL', trigger: 'FB Lead Ad', action: 'Create Contact', platform: 'Zapier', status: 'Working', owner: 'Alice', last_updated: new Date().toISOString(), next_action: 'None', notes: '[]', lifecycle_status: 'active' },
    { id: 2, title: 'Failed Payment Alert', trigger: 'Stripe Failed', action: 'Slack Message', platform: 'Make', status: 'Broken', owner: 'Bob', last_updated: new Date().toISOString(), next_action: 'Fix API Key', notes: '[]', lifecycle_status: 'active' }
  ],
  resources: [
    { id: 1, title: 'Onboarding SOP', category: 'SOPs', link_or_file: '#', notes: '[]' },
    { id: 2, title: 'Ad Creative Template', category: 'Templates', link_or_file: '#', notes: '[]' }
  ]
};

const delay = (ms = 100) => new Promise(res => setTimeout(res, ms));

const api = {
  get: async (url) => {
    await delay();
    const route = url.split('/')[1];

    if (route === 'dashboard') {
        const subRoute = url.split('/')[2];
        if (subRoute === 'summary') {
            return { data: {
                activeCampaigns: mockDb.campaigns.filter(c => c.lifecycle_status === 'active').length,
                overdueTasks: mockDb.tasks.filter(t => t.status !== 'Done' && t.lifecycle_status === 'active' && t.due_date && new Date(t.due_date) < new Date()).length,
                brokenAutomations: mockDb.automations.filter(a => a.status === 'Broken' && a.lifecycle_status === 'active').length,
                leadsToday: 42
            }};
        }
        if (subRoute === 'issues') {
            let issues = [];
            const nowIsoDate = new Date().toISOString().split('T')[0];

            mockDb.tasks.forEach(t => {
                if(t.status !== 'Done' && t.lifecycle_status === 'active') {
                    if (t.due_date && t.due_date < nowIsoDate) {
                        issues.push({ type: 'task', id: t.id, title: t.title, issue: 'Overdue', color: 'red' });
                    }
                    if (t.is_blocked === 1) {
                        issues.push({ type: 'task', id: t.id, title: t.title, issue: 'Blocked', color: 'red' });
                    }
                    if (t.last_updated && t.last_updated < oneDayAgo) {
                        issues.push({ type: 'task', id: t.id, title: t.title, issue: 'Stale (No update 24h)', color: 'yellow' });
                    }
                }
            });
            mockDb.campaigns.forEach(c => {
                if(c.lifecycle_status === 'active' && ['Running', 'Draft'].includes(c.status) && c.last_updated < oneDayAgo) {
                    issues.push({ type: 'campaign', id: c.id, title: c.title, issue: 'Stale Campaign', color: 'yellow' });
                }
            });
            mockDb.pipeline.forEach(p => {
                if(p.stage !== 'Uploaded' && p.lifecycle_status === 'active' && p.due_date && p.due_date < nowIsoDate) {
                    issues.push({ type: 'pipeline', id: p.id, title: p.title, issue: 'Overdue Pipeline Item', color: 'red' });
                }
            });
            mockDb.automations.forEach(a => {
                if(a.status === 'Broken' && a.lifecycle_status === 'active') {
                    issues.push({ type: 'automation', id: a.id, title: a.title, issue: 'Broken Automation', color: 'orange' });
                }
            });

            return { data: issues };
        }
    }

    if (mockDb[route]) {
      return { data: [...mockDb[route]] };
    }
    return { data: [] };
  },

  post: async (url, data) => {
    await delay();
    const route = url.split('/')[1];
    if (mockDb[route]) {
      const newItem = {
        id: Date.now(),
        last_updated: new Date().toISOString(),
        ...data
      };
      mockDb[route].push(newItem);
      return { data: newItem };
    }
    throw new Error('Route not found');
  },

  put: async (url, data) => {
    await delay();
    const parts = url.split('/');
    const route = parts[1];
    const id = parseInt(parts[2]);

    if (mockDb[route]) {
      const index = mockDb[route].findIndex(item => item.id === id);
      if (index !== -1) {
        mockDb[route][index] = {
          ...mockDb[route][index],
          ...data,
          last_updated: new Date().toISOString()
        };
        return { data: mockDb[route][index] };
      }
    }
    throw new Error('Item not found');
  },

  delete: async (url) => {
    await delay();
    const parts = url.split('/');
    const route = parts[1];
    const id = parseInt(parts[2]);

    if (mockDb[route]) {
      mockDb[route] = mockDb[route].filter(item => item.id !== id);
      return { data: { deleted: true } };
    }
    throw new Error('Item not found');
  }
};

export default api;