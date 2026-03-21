import { useState, useEffect } from 'react';
import api from '../lib/api';
import { format, isPast, isBefore, addDays } from 'date-fns';
import EditModal from '../components/EditModal';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = () => {
    api.get('/tasks').then(res => setTasks(res.data)).catch(console.error);
  };

  const taskSchema = [
    { key: 'title', label: 'Title', type: 'text', required: true, default: '' },
    { key: 'owner', label: 'Owner', type: 'text', required: true, default: 'Unassigned' },
    { key: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High'], default: 'Medium' },
    { key: 'status', label: 'Status', type: 'select', options: ['Todo', 'In Progress', 'Done', 'Blocked'], default: 'Todo' },
    { key: 'due_date', label: 'Due Date', type: 'date', default: new Date().toISOString().split('T')[0] },
    { key: 'next_action', label: 'Next Action', type: 'text', required: true, default: 'Pending' },
    { key: 'notes', label: 'Notes', type: 'textarea', default: '' }
  ];

  const handleCreateNew = () => {
      setEditingItem(null);
      setIsModalOpen(true);
  };

  const handleEdit = (task) => {
      setEditingItem(task);
      setIsModalOpen(true);
  };

  const handleSave = (data) => {
      if (editingItem) {
          api.put(`/tasks/${editingItem.id}`, data).then(() => {
              fetchTasks();
              setIsModalOpen(false);
          });
      } else {
          api.post('/tasks', { ...data, lifecycle_status: 'active', is_blocked: 0 }).then(() => {
              fetchTasks();
              setIsModalOpen(false);
          });
      }
  };

  const toggleArchive = (task) => {
    const newStatus = task.lifecycle_status === 'active' ? 'archived' : 'active';
    api.put(`/tasks/${task.id}`, { ...task, lifecycle_status: newStatus })
      .then(() => fetchTasks());
  };

  const toggleBlocked = (task) => {
    const newBlocked = task.is_blocked ? 0 : 1;
    const newStatus = newBlocked ? 'Blocked' : 'Todo';
    api.put(`/tasks/${task.id}`, { ...task, is_blocked: newBlocked, status: newStatus })
      .then(() => fetchTasks());
  };

  const updateStatus = (task, newStatus) => {
    api.put(`/tasks/${task.id}`, { ...task, status: newStatus })
      .then(() => fetchTasks());
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'Archived') return t.lifecycle_status === 'archived';
    if (t.lifecycle_status === 'archived') return false;

    if (filter === 'All') return true;
    if (filter === 'Flagged') return t.is_blocked === 1;
    return t.status === filter;
  });

  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const activeTasks = tasks.filter(t => t.lifecycle_status === 'active' && t.status !== 'Done');
  const overdueCount = activeTasks.filter(t => t.due_date && isPast(new Date(t.due_date))).length;
  const staleCount = activeTasks.filter(t => t.last_updated && isBefore(new Date(t.last_updated), oneDayAgo)).length;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
        <button onClick={handleCreateNew} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm">
          + New Task
        </button>
      </div>

      {(overdueCount > 0 || staleCount > 0) && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl mb-8 flex items-center gap-3 shadow-sm">
          <span className="text-xl">⚠️</span>
          <p className="font-medium">Action Required: {overdueCount} overdue tasks, {staleCount} stale tasks</p>
        </div>
      )}

      <div className="flex gap-2 mb-6">
        {['All', 'Todo', 'In Progress', 'Done', 'Flagged', 'Archived'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="p-4 font-semibold text-gray-600 text-sm">Task Title</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Status</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Owner</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Due Date</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Priority</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Next Action</th>
              <th className="p-4 font-semibold text-gray-600 text-sm text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map(t => {
              const isOverdue = t.due_date && isPast(new Date(t.due_date)) && t.status !== 'Done';
              const isStale = t.last_updated && isBefore(new Date(t.last_updated), oneDayAgo) && t.status !== 'Done';

              return (
                <tr key={t.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-900 font-medium">{t.title}</span>
                      {isOverdue && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 uppercase tracking-wider">Overdue</span>}
                      {isStale && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-100 text-yellow-800 uppercase tracking-wider">Stale</span>}
                      {t.is_blocked === 1 && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-800 text-white uppercase tracking-wider">Blocked</span>}
                    </div>
                  </td>
                  <td className="p-4">
                    <select
                      value={t.status}
                      onChange={(e) => updateStatus(t, e.target.value)}
                      className={`text-sm font-semibold rounded-full px-2.5 py-1 border-0 focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer ${
                        t.status === 'Done' ? 'bg-green-100 text-green-800' :
                        t.status === 'Todo' ? 'bg-gray-100 text-gray-800' :
                        t.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                        t.status === 'Blocked' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-600'
                      }`}
                    >
                      <option value="Todo">Todo</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                      <option value="Blocked">Blocked</option>
                    </select>
                  </td>
                  <td className="p-4 text-gray-600 text-sm">{t.owner}</td>
                  <td className="p-4 text-gray-600 text-sm font-medium">
                    <span className={isOverdue ? 'text-red-600' : ''}>
                      {t.due_date ? format(new Date(t.due_date), 'MMM d, yyyy') : '-'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      t.priority === 'High' ? 'bg-orange-100 text-orange-800' :
                      t.priority === 'Medium' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {t.priority}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600 text-sm max-w-[200px] truncate" title={t.next_action}>
                    {t.next_action}
                  </td>
                  <td className="p-4 text-right space-x-3">
                    <button onClick={() => handleEdit(t)} className="text-blue-600 hover:text-blue-800 font-medium text-sm">Edit</button>
                    <button onClick={() => toggleBlocked(t)} className={`text-sm font-medium ${t.is_blocked ? 'text-gray-900' : 'text-gray-400 hover:text-gray-900'}`}>
                      {t.is_blocked ? 'Unblock' : 'Block'}
                    </button>
                    <button onClick={() => toggleArchive(t)} className="text-gray-400 hover:text-gray-900 font-medium text-sm">
                      {t.lifecycle_status === 'active' ? 'Archive' : 'Restore'}
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredTasks.length === 0 && (
              <tr>
                <td colSpan="7" className="p-8 text-center text-gray-500">
                  No tasks found in this view.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <EditModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          item={editingItem}
          schema={taskSchema}
      />
    </div>
  );
}