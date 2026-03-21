import { useState, useEffect } from 'react';
import api from '../lib/api';
import { format, isPast, isBefore, addDays } from 'date-fns';
import { DailyReportGenerator } from '../components/DailyReportGenerator';
import PipelineSummary from '../components/PipelineSummary';

export default function Dashboard() {
  const [summary, setSummary] = useState({
    activeCampaigns: 0,
    overdueTasks: 0,
    brokenAutomations: 0,
    leadsToday: 24, // Mock for now
  });

  const [issues, setIssues] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    // Fetch summary
    api.get('/dashboard/summary').then(res => {
      setSummary(prev => ({...prev, ...res.data}));
    }).catch(console.error);

    api.get('/dashboard/issues').then(res => setIssues(res.data)).catch(console.error);

    Promise.all([
      api.get('/tasks'),
      api.get('/campaigns')
    ]).then(([tasksRes, campaignsRes]) => {
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      // Compute recent activity (last 5 updated items)
      let allItems = [];
      tasksRes.data.forEach(t => allItems.push({ ...t, itemType: 'Task' }));
      campaignsRes.data.forEach(c => allItems.push({ ...c, itemType: 'Campaign' }));

      allItems.sort((a, b) => new Date(b.last_updated || 0) - new Date(a.last_updated || 0));

      setRecentActivity(allItems.slice(0, 5).map(item => {
          let statusLabel = null;
          let labelColor = null;

          if(item.itemType === 'Task' && item.status !== 'Done') {
              if (item.due_date && isPast(new Date(item.due_date))) {
                  statusLabel = 'Overdue'; labelColor = 'red';
              } else if (item.last_updated && isBefore(new Date(item.last_updated), oneDayAgo)) {
                  statusLabel = 'Stale'; labelColor = 'yellow';
              } else {
                  statusLabel = 'On Track'; labelColor = 'green';
              }
          }
          return { ...item, statusLabel, labelColor };
      }));
    });
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Command Center</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <span className="text-gray-500 text-sm font-medium">Leads Today</span>
          <span className="text-3xl font-bold text-gray-900 mt-2">{summary.leadsToday}</span>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <span className="text-gray-500 text-sm font-medium">Active Campaigns</span>
          <span className="text-3xl font-bold text-gray-900 mt-2">{summary.activeCampaigns}</span>
        </div>
        <div className="bg-white p-6 rounded-xl border border-red-100 shadow-sm flex flex-col">
          <span className="text-red-600 text-sm font-medium">Tasks Overdue</span>
          <span className="text-3xl font-bold text-red-700 mt-2">{summary.overdueTasks}</span>
        </div>
        <div className="bg-white p-6 rounded-xl border border-orange-100 shadow-sm flex flex-col">
          <span className="text-orange-600 text-sm font-medium">Broken Automations</span>
          <span className="text-3xl font-bold text-orange-700 mt-2">{summary.brokenAutomations}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Issues Panel */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            ⚠️ Needs Attention
          </h2>
          {issues.length === 0 ? (
            <div className="text-gray-500 text-center py-8">All clear! No pending issues.</div>
          ) : (
            <div className="space-y-3">
              {issues.map((issue, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      issue.color === 'red' ? 'bg-red-100 text-red-700' :
                      issue.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-orange-100 text-orange-800'
                    }`}>
                      {issue.issue}
                    </span>
                    <span className="font-medium text-gray-900">{issue.title}</span>
                  </div>
                  <span className="text-sm text-gray-500 capitalize">{issue.type}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <PipelineSummary />

        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
          {recentActivity.length === 0 ? (
             <div className="text-gray-500 text-sm">No recent activity.</div>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100">
                  <div>
                      <div className="font-medium text-gray-900 text-sm">{item.title}</div>
                      <div className="text-xs text-gray-500">{item.itemType} • {item.last_updated ? format(new Date(item.last_updated), 'MMM d, h:mm a') : '-'}</div>
                  </div>
                  {item.statusLabel && (
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                          item.labelColor === 'red' ? 'bg-red-100 text-red-700' :
                          item.labelColor === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-700'
                      }`}>
                          {item.statusLabel}
                      </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <DailyReportGenerator />
    </div>
  );
}