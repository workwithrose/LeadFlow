import { useState, useEffect } from 'react';
import api from '../lib/api';
import { format } from 'date-fns';
import EditModal from '../components/EditModal';

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = () => {
    api.get('/campaigns').then(res => setCampaigns(res.data)).catch(console.error);
  };

  const schema = [
    { key: 'title', label: 'Campaign Name', type: 'text', required: true, default: '' },
    { key: 'client_name', label: 'Client Name', type: 'text', required: true, default: '' },
    { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Running', 'Paused', 'Completed'], default: 'Draft' },
    { key: 'owner', label: 'Owner', type: 'text', required: true, default: 'Unassigned' },
    { key: 'launch_date', label: 'Launch Date', type: 'date', default: new Date().toISOString().split('T')[0] },
    { key: 'leads_count', label: 'Leads Count', type: 'number', default: 0 },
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
          api.put(`/campaigns/${editingItem.id}`, data).then(() => {
              fetchCampaigns();
              setIsModalOpen(false);
          });
      } else {
          api.post('/campaigns', { ...data, lifecycle_status: 'active' }).then(() => {
              fetchCampaigns();
              setIsModalOpen(false);
          });
      }
  };

  const toggleArchive = (campaign) => {
    const newStatus = campaign.lifecycle_status === 'active' ? 'archived' : 'active';
    api.put(`/campaigns/${campaign.id}`, { ...campaign, lifecycle_status: newStatus })
      .then(() => fetchCampaigns());
  };

  const filteredCampaigns = campaigns.filter(c =>
    showArchived ? c.lifecycle_status === 'archived' : c.lifecycle_status === 'active'
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
            Show Archived
          </label>
          <button onClick={handleCreateNew} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm">
            + New Campaign
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="p-4 font-semibold text-gray-600 text-sm">Campaign Name</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Client</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Status</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Owner</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Next Action</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Last Updated</th>
              <th className="p-4 font-semibold text-gray-600 text-sm text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCampaigns.map(c => (
              <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="p-4 text-gray-900 font-medium">{c.title}</td>
                <td className="p-4 text-gray-600">{c.client_name}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    c.status === 'Running' ? 'bg-green-100 text-green-800' :
                    c.status === 'Draft' ? 'bg-gray-100 text-gray-800' :
                    c.status === 'Paused' ? 'bg-yellow-100 text-yellow-800' :
                    c.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {c.status}
                  </span>
                </td>
                <td className="p-4 text-gray-600 text-sm">{c.owner}</td>
                <td className="p-4 text-gray-600 text-sm">{c.next_action}</td>
                <td className="p-4 text-gray-500 text-xs">{c.last_updated ? format(new Date(c.last_updated), 'MMM d, h:mm a') : '-'}</td>
                <td className="p-4 text-right space-x-3">
                  <button onClick={() => handleEdit(c)} className="text-blue-600 hover:text-blue-800 font-medium text-sm">Edit</button>
                  <button onClick={() => toggleArchive(c)} className="text-gray-400 hover:text-gray-900 font-medium text-sm">
                    {c.lifecycle_status === 'active' ? 'Archive' : 'Restore'}
                  </button>
                </td>
              </tr>
            ))}
            {filteredCampaigns.length === 0 && (
              <tr>
                <td colSpan="7" className="p-8 text-center text-gray-500">
                  No {showArchived ? 'archived' : 'active'} campaigns found.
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
          schema={schema}
      />
    </div>
  );
}