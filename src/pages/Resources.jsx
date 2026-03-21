import { useState, useEffect } from 'react';
import api from '../lib/api';
import EditModal from '../components/EditModal';

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const categories = ['All', 'SOPs', 'Templates', 'Client Assets', 'Training'];

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = () => {
    api.get('/resources').then(res => setResources(res.data)).catch(console.error);
  };

  const schema = [
    { key: 'title', label: 'Title', type: 'text', required: true, default: '' },
    { key: 'category', label: 'Category', type: 'select', options: ['SOPs', 'Templates', 'Client Assets', 'Training'], default: 'SOPs' },
    { key: 'link_or_file', label: 'Link or File URL', type: 'text', required: true, default: '' },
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
          api.put(`/resources/${editingItem.id}`, data).then(() => {
              fetchResources();
              setIsModalOpen(false);
          });
      } else {
          api.post('/resources', data).then(() => {
              fetchResources();
              setIsModalOpen(false);
          });
      }
  };

  const deleteResource = (id) => {
      if(window.confirm("Are you sure you want to delete this resource?")) {
          api.delete(`/resources/${id}`).then(() => fetchResources());
      }
  };

  const handleOpenLink = (url) => {
      window.open(url, '_blank', 'noopener,noreferrer');
  };

  const filteredResources = categoryFilter === 'All'
    ? resources
    : resources.filter(r => r.category === categoryFilter);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Resources</h1>
        <button onClick={handleCreateNew} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm">
          + New Resource
        </button>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredResources.map(res => (
          <div key={res.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-blue-50 to-transparent -mr-8 -mt-8 rounded-full opacity-50 transition-transform group-hover:scale-150"></div>

            <div className="flex justify-between items-start mb-3 relative z-10">
              <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                res.category === 'SOPs' ? 'bg-purple-100 text-purple-800' :
                res.category === 'Templates' ? 'bg-pink-100 text-pink-800' :
                res.category === 'Client Assets' ? 'bg-teal-100 text-teal-800' :
                res.category === 'Training' ? 'bg-indigo-100 text-indigo-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {res.category}
              </span>
              <div className="flex gap-2 relative z-20">
                <button onClick={() => handleEdit(res)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
                <button onClick={() => deleteResource(res.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Del</button>
              </div>
            </div>

            <h3 className="font-bold text-gray-900 mb-2 relative z-10">{res.title}</h3>

            <div className="text-gray-600 text-sm mb-4 flex-1 relative z-10 space-y-2">
               {res.notes ? (
                   (() => {
                       try {
                           const parsed = JSON.parse(res.notes);
                           return parsed.length > 0 ? (
                               <p className="line-clamp-2 italic text-gray-500">"{parsed[parsed.length-1].text}"</p>
                           ) : <p className="text-gray-400 italic">No notes</p>
                       } catch(e) {
                           return <p className="line-clamp-2">{res.notes}</p>
                       }
                   })()
               ) : <p className="text-gray-400 italic">No notes</p>}
            </div>

            <button onClick={() => handleOpenLink(res.link_or_file)} className="inline-flex items-center justify-center w-full py-2 bg-gray-50 hover:bg-blue-50 text-blue-600 rounded-lg text-sm font-semibold border border-gray-200 transition-colors relative z-10 mt-auto">
              Open Resource
            </button>
          </div>
        ))}
        {filteredResources.length === 0 && (
          <div className="col-span-full text-center text-gray-500 py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
            No resources found in this category.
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