const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5001;

// Helper to update timestamp
const updateTimestamp = (table, id) => {
    const now = new Date().toISOString();
    db.run(`UPDATE ${table} SET last_updated = ? WHERE id = ?`, [now, id]);
};

// Generic CRUD endpoints
const allowedColumns = {
  tasks: ['title', 'owner', 'priority', 'status', 'due_date', 'last_updated', 'next_action', 'notes', 'lifecycle_status', 'is_blocked'],
  campaigns: ['title', 'client_name', 'status', 'leads_count', 'owner', 'launch_date', 'last_updated', 'next_action', 'notes', 'lifecycle_status', 'is_blocked'],
  pipeline_items: ['title', 'owner', 'stage', 'due_date', 'last_updated', 'next_action', 'notes', 'lifecycle_status', 'is_blocked'],
  automations: ['title', 'trigger', 'action', 'platform', 'status', 'owner', 'last_updated', 'next_action', 'notes', 'lifecycle_status', 'is_blocked'],
  resources: ['title', 'category', 'link_or_file', 'notes']
};

const setupCRUD = (app, route, table) => {
  const cols = allowedColumns[table];

  app.get(`/${route}`, (req, res) => {
    const query = `SELECT * FROM ${table}`;
    db.all(query, [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  });

  app.post(`/${route}`, (req, res) => {
    const body = req.body;
    if (cols && cols.includes('last_updated')) {
        body.last_updated = new Date().toISOString();
    }

    const keys = Object.keys(body).filter(k => cols ? cols.includes(k) : true);
    const values = keys.map(k => body[k]);
    const placeholders = keys.map(() => '?').join(',');

    const query = `INSERT INTO ${table} (${keys.join(',')}) VALUES (${placeholders})`;

    db.run(query, values, function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, ...body });
    });
  });

  app.put(`/${route}/:id`, (req, res) => {
    const id = req.params.id;
    const body = req.body;

    if (cols && cols.includes('last_updated')) {
        body.last_updated = new Date().toISOString();
    }

    const keys = Object.keys(body).filter(k => cols ? cols.includes(k) : true);
    const values = keys.map(k => body[k]);
    const setQuery = keys.map(k => `${k} = ?`).join(',');

    const query = `UPDATE ${table} SET ${setQuery} WHERE id = ?`;

    db.run(query, [...values, id], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, ...body });
    });
  });

  app.delete(`/${route}/:id`, (req, res) => {
     // Actually we just set lifecycle_status to archived, but allow true delete for safety in dev
     const id = req.params.id;
     db.run(`DELETE FROM ${table} WHERE id = ?`, [id], function(err){
         if(err) return res.status(500).json({error: err.message});
         res.json({deleted: id});
     })
  })
};

setupCRUD(app, 'tasks', 'tasks');
setupCRUD(app, 'campaigns', 'campaigns');
setupCRUD(app, 'pipeline', 'pipeline_items');
setupCRUD(app, 'automations', 'automations');
setupCRUD(app, 'resources', 'resources');

// Dashboard summary
app.get('/dashboard/summary', (req, res) => {
    // Generate dashboard summary: active campaigns, overdue tasks, broken automations, etc
    const now = new Date().toISOString();
    let summary = {};

    const queries = [
        new Promise((resolve, reject) => {
            db.get("SELECT COUNT(*) as count FROM campaigns WHERE lifecycle_status='active'", [], (err, row) => {
                if(err) reject(err); else resolve({activeCampaigns: row.count});
            })
        }),
        new Promise((resolve, reject) => {
            db.get("SELECT COUNT(*) as count FROM tasks WHERE status != 'Done' AND lifecycle_status='active' AND due_date < ?", [now], (err, row) => {
                if(err) reject(err); else resolve({overdueTasks: row.count});
            })
        }),
        new Promise((resolve, reject) => {
            db.get("SELECT COUNT(*) as count FROM automations WHERE status = 'Broken' AND lifecycle_status='active'", [], (err, row) => {
                if(err) reject(err); else resolve({brokenAutomations: row.count});
            })
        }),
        // Add more dashboard stats as needed
    ]

    Promise.all(queries).then(results => {
        results.forEach(r => Object.assign(summary, r));
        res.json(summary);
    }).catch(err => {
        res.status(500).json({error: err.message});
    })
})

app.get('/dashboard/issues', (req, res) => {
    const now = new Date();
    const nowIso = now.toISOString();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();

    const issues = [];

    const queries = [
        // 1. Overdue tasks (status != Done, lifecycle_status active, past due date)
        new Promise((resolve, reject) => {
            db.all("SELECT id, title FROM tasks WHERE status != 'Done' AND lifecycle_status='active' AND due_date < ?", [nowIso.split('T')[0]], (err, rows) => {
                if (err) return reject(err);
                rows.forEach(r => issues.push({ type: 'task', id: r.id, title: r.title, issue: 'Overdue', color: 'red' }));
                resolve();
            });
        }),
        // 2. Blocked tasks
        new Promise((resolve, reject) => {
            db.all("SELECT id, title FROM tasks WHERE is_blocked = 1 AND status != 'Done' AND lifecycle_status='active'", [], (err, rows) => {
                if (err) return reject(err);
                rows.forEach(r => issues.push({ type: 'task', id: r.id, title: r.title, issue: 'Blocked', color: 'red' }));
                resolve();
            });
        }),
        // 3. Stale tasks (no update in 24h)
        new Promise((resolve, reject) => {
            db.all("SELECT id, title FROM tasks WHERE status != 'Done' AND lifecycle_status='active' AND last_updated < ?", [oneDayAgo], (err, rows) => {
                if (err) return reject(err);
                rows.forEach(r => issues.push({ type: 'task', id: r.id, title: r.title, issue: 'Stale (No update 24h)', color: 'yellow' }));
                resolve();
            });
        }),
        // 4. Stale campaigns (lifecycle_status active, no update in 24h)
        new Promise((resolve, reject) => {
            db.all("SELECT id, title FROM campaigns WHERE lifecycle_status='active' AND status IN ('Running', 'Draft') AND last_updated < ?", [oneDayAgo], (err, rows) => {
                if (err) return reject(err);
                rows.forEach(r => issues.push({ type: 'campaign', id: r.id, title: r.title, issue: 'Stale Campaign', color: 'yellow' }));
                resolve();
            });
        }),
        // 5. Overdue pipeline items (stage != Uploaded, active, past due date)
        new Promise((resolve, reject) => {
            db.all("SELECT id, title FROM pipeline_items WHERE stage != 'Uploaded' AND lifecycle_status='active' AND due_date < ?", [nowIso.split('T')[0]], (err, rows) => {
                if (err) return reject(err);
                rows.forEach(r => issues.push({ type: 'pipeline', id: r.id, title: r.title, issue: 'Overdue Pipeline Item', color: 'red' }));
                resolve();
            });
        }),
        // 6. Broken automations
        new Promise((resolve, reject) => {
            db.all("SELECT id, title FROM automations WHERE status = 'Broken' AND lifecycle_status='active'", [], (err, rows) => {
                if (err) return reject(err);
                rows.forEach(r => issues.push({ type: 'automation', id: r.id, title: r.title, issue: 'Broken Automation', color: 'orange' }));
                resolve();
            });
        })
    ];

    Promise.all(queries).then(() => {
        res.json(issues);
    }).catch(err => {
        res.status(500).json({ error: err.message });
    });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
