import { useState, useEffect } from 'react';
import api from '../lib/api';
import { format, isPast, isBefore } from 'date-fns';

export default function MyWork() {
  const [tasks, setTasks] = useState([]);
  const [pipeline, setPipeline] = useState([]);
  const [campaigns, setCampaigns] = useState([]);

  // Available users derived from all items (mocking a user list)
  const [allUsers, setAllUsers] = useState(['Unassigned']);
  const [currentUser, setCurrentUser] = useState('Unassigned');

  useEffect(() => {
    Promise.all([
      api.get('/tasks'),
      api.get('/pipeline'),
      api.get('/campaigns')
    ]).then(([t, p, c]) => {
      const allData = [...t.data, ...p.data, ...c.data];
      const uniqueUsers = Array.from(new Set(allData.map(i => i.owner).filter(Boolean)));
      if (!uniqueUsers.includes('Unassigned')) uniqueUsers.unshift('Unassigned');
      setAllUsers(uniqueUsers);

      setTasks(t.data.filter(i => i.owner === currentUser && i.lifecycle_status === 'active' && i.status !== 'Done'));
      setPipeline(p.data.filter(i => i.owner === currentUser && i.lifecycle_status === 'active'));
      setCampaigns(c.data.filter(i => i.owner === currentUser && i.lifecycle_status === 'active'));
    });
  }, [currentUser]);

  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const needsAttention = tasks.filter(t =>
    (t.due_date && isPast(new Date(t.due_date))) ||
    (t.last_updated && isBefore(new Date(t.last_updated), oneDayAgo)) ||
    t.is_blocked === 1
  );

  const allOtherWork = [
    ...tasks.filter(t => !needsAttention.includes(t)),
    ...pipeline,
    ...campaigns
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Work</h1>
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-600">Viewing as:</label>
          <select
            value={currentUser}
            onChange={(e) => setCurrentUser(e.target.value)}
            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 shadow-sm font-medium"
          >
            {allUsers.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-xl font-bold text-red-700 mb-4 flex items-center gap-2">
          🔴 Needs Attention
        </h2>

        {needsAttention.length === 0 ? (
          <p className="text-gray-500 italic p-4 bg-gray-50 rounded-lg border border-gray-100">You're all caught up!</p>
        ) : (
          <div className="space-y-3">
            {needsAttention.map(item => (
              <div key={item.id} className="bg-white p-4 rounded-xl border-l-4 border-l-red-500 border-y border-r border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-900 text-lg">{item.title}</h3>
                  <div className="flex gap-2">
                    {item.is_blocked === 1 && <span className="px-2 py-1 rounded bg-red-100 text-red-800 text-xs font-bold uppercase tracking-wider">Blocked</span>}
                    {item.due_date && isPast(new Date(item.due_date)) && <span className="px-2 py-1 rounded bg-orange-100 text-orange-800 text-xs font-bold uppercase tracking-wider">Overdue</span>}
                    {item.last_updated && isBefore(new Date(item.last_updated), oneDayAgo) && <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-800 text-xs font-bold uppercase tracking-wider">Stale</span>}
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700 border border-gray-100 font-medium">
                  Next Action: <span className="text-blue-600">{item.next_action || 'None specified'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">All Other Work</h2>

        {allOtherWork.length === 0 ? (
          <p className="text-gray-500 italic p-4 bg-gray-50 rounded-lg border border-gray-100">No other active items.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allOtherWork.map(item => (
              <div key={item.id + item.title} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    {item.stage ? 'Pipeline' : item.leads_count !== undefined ? 'Campaign' : 'Task'}
                  </span>
                  {item.due_date && (
                    <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                      Due: {format(new Date(item.due_date), 'MMM d')}
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-gray-900 mb-4 flex-1">{item.title}</h3>

                <div className="bg-blue-50 text-blue-800 text-sm p-3 rounded-lg border border-blue-100 font-medium mt-auto">
                  <span className="block text-xs text-blue-600 uppercase mb-1">Next Action</span>
                  {item.next_action || 'None specified'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}