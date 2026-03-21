import { useState, useEffect } from 'react';
import api from '../lib/api';
import { format } from 'date-fns';

import EditModal from '../components/EditModal';

export default function Automations() {
  const [automations, setAutomations] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    fetchAutomations();
  }, []);

  const fetchAutomations = () => {
    api.get('/automations').then(res => setAutomations(res.data)).catch(console.error);
  };

  const schema = [
    { key: 'title', label: 'Automation Name', type: 'text', required: true, default: '' },
    { key: 'platform', label: 'Platform', type: 'select', options: ['Zapier', 'Make', 'GHL'], default: 'Zapier' },
    { key: 'trigger', label: 'Trigger', type: 'text', required: true, default: '' },
    { key: 'action', label: 'Action', type: 'text', required: true, default: '' },
    { key: 'status', label: 'Status', type: 'select', options: ['Working', 'Broken'], default: 'Working' },
    { key: 'owner', label: 'Owner', type: 'text', required: true, default: 'Unassigned' },
    { key: 'next_action', label: 'Next Action', type: 'text', required: true, default: 'Pending' },
    { key: 'notes', label: 'Notes', type: 'textarea', default: '' }
  ];

  const handleCreateNew = () => {
      setEditingItem(null);
      setIsModalOpen(true);
  };

  const handleEdit = (item) => {
      setEditingItem(item);
      setIsModalOpen(true);
  };

  const handleSave = (data) => {
      if (editingItem) {
          api.put(`/automations/${editingItem.id}`, data).then(() => {
              fetchAutomations();
              setIsModalOpen(false);
          });
      } else {
          api.post('/automations', { ...data, lifecycle_status: 'active' }).then(() => {
              fetchAutomations();
              setIsModalOpen(false);
          });
      }
  };

  const toggleArchive = (auto) => {
    const newStatus = auto.lifecycle_status === 'active' ? 'archived' : 'active';
    api.put(`/automations/${auto.id}`, { ...auto, lifecycle_status: newStatus })
      .then(() => fetchAutomations());
  };

  const toggleStatus = (auto) => {
    const newStatus = auto.status === 'Working' ? 'Broken' : 'Working';
    api.put(`/automations/${auto.id}`, { ...auto, status: newStatus })
      .then(() => fetchAutomations());
  };

  const filteredAutomations = automations.filter(a =>
    showArchived ? a.lifecycle_status === 'archived' : a.lifecycle_status === 'active'
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Automations</h1>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
            Show Archived
          </label>
          <button onClick={handleCreateNew} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm">
            + New Automation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAutomations.map(auto => (
          <div key={auto.id} className={`bg-white p-6 rounded-xl border shadow-sm hover:shadow-md transition-shadow flex flex-col h-full ${
            auto.status === 'Broken' ? 'border-orange-300 bg-orange-50/30' : 'border-gray-200'
          }`}>
            <div className="flex justify-between items-start mb-4">
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                auto.platform === 'Zapier' ? 'bg-[#FF4A00] text-white' :
                auto.platform === 'Make' ? 'bg-[#512D6D] text-white' :
                auto.platform === 'GHL' ? 'bg-[#183B56] text-white' :
                'bg-gray-100 text-gray-800'
              }`}>
                {auto.platform}
              </span>
              <button
                onClick={() => toggleStatus(auto)}
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                  auto.status === 'Working'
                    ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                    : 'bg-orange-100 text-orange-800 border-orange-300 hover:bg-orange-200'
                }`}
              >
                {auto.status}
              </button>
            </div>

            <h3 className="font-bold text-gray-900 text-lg mb-2">{auto.title}</h3>

            <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 border border-gray-100 mb-4 space-y-2">
              <p><strong>Trigger:</strong> {auto.trigger}</p>
              <p><strong>Action:</strong> {auto.action}</p>
            </div>

            <div className="bg-blue-50 text-blue-800 text-sm p-3 rounded-lg border border-blue-100 font-medium mt-auto mb-4">
              <span className="block text-xs text-blue-600 uppercase mb-1">Next Action</span>
              {auto.next_action || 'None specified'}
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-100">
              <span>{auto.owner}</span>
              <div className="flex items-center gap-3">
                <button onClick={() => handleEdit(auto)} className="text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                <span>{auto.last_updated ? format(new Date(auto.last_updated), 'MMM d, h:mm a') : '-'}</span>
                <button onClick={() => toggleArchive(auto)} className="text-gray-400 hover:text-gray-900 font-medium">
                  {auto.lifecycle_status === 'active' ? 'Archive' : 'Restore'}
                </button>
              </div>
            </div>
          </div>
        ))}
        {filteredAutomations.length === 0 && (
          <div className="col-span-full text-center text-gray-500 py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
            No {showArchived ? 'archived' : 'active'} automations found.
          </div>
        )}
      </div>

      <EditModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          item={editingItem}
          schema={schema}
      />
    </div>
  );
}