import React, { useState, useEffect } from 'react';

export default function EditModal({ isOpen, onClose, onSave, item, schema }) {
  const [formData, setFormData] = useState({});
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    if (item) {
      setFormData(item);
    } else {
      // Initialize with schema defaults
      const defaults = {};
      schema.forEach(field => {
        defaults[field.key] = field.default || '';
      });
      setFormData(defaults);
    }
    setNewNote('');
  }, [item, schema]);

  if (!isOpen) return null;

  const handleChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const parseNotes = (notesStr) => {
      try {
          const parsed = JSON.parse(notesStr);
          return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
          return notesStr ? [{text: notesStr, timestamp: new Date().toISOString(), author: 'System'}] : [];
      }
  };

  const handleAddNote = () => {
      if(!newNote.trim()) return;

      const currentNotes = parseNotes(formData.notes);
      const updatedNotes = [...currentNotes, {
          text: newNote,
          timestamp: new Date().toISOString(),
          author: formData.owner || 'User'
      }];

      setFormData(prev => ({...prev, notes: JSON.stringify(updatedNotes)}));
      setNewNote('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-900">{item ? 'Edit Item' : 'Create Item'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 flex flex-col md:flex-row gap-8">
            <form id="edit-form" onSubmit={handleSubmit} className="flex-1 space-y-4">
              {schema.filter(f => f.key !== 'notes').map(field => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                  {field.type === 'select' ? (
                    <select
                      value={formData[field.key] || ''}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                    >
                      <option value="" disabled>Select {field.label}</option>
                      {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  ) : (
                    <input
                      type={field.type || 'text'}
                      value={formData[field.key] || ''}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                      required={field.required}
                    />
                  )}
                </div>
              ))}
            </form>

            <div className="flex-1 border-l border-gray-200 pl-8 flex flex-col h-full">
                <h3 className="font-bold text-gray-900 mb-4">Notes & Activity</h3>
                <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
                    {parseNotes(formData.notes).length === 0 ? (
                        <p className="text-sm text-gray-500 italic">No notes yet.</p>
                    ) : (
                        parseNotes(formData.notes).map((n, idx) => (
                            <div key={idx} className="bg-gray-50 p-3 rounded-lg border border-gray-100 text-sm">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="font-bold text-gray-700">{n.author}</span>
                                    <span className="text-[10px] text-gray-500">{new Date(n.timestamp).toLocaleString()}</span>
                                </div>
                                <p className="text-gray-800 whitespace-pre-wrap">{n.text}</p>
                            </div>
                        ))
                    )}
                </div>

                <div className="mt-auto flex flex-col gap-2 pt-4 border-t border-gray-100">
                    <textarea
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Add a new note..."
                        className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 resize-none h-20"
                    />
                    <button type="button" onClick={handleAddNote} className="self-end bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-medium px-4 py-2 rounded-lg transition-colors border border-gray-200">
                        Append Note
                    </button>
                </div>
            </div>
        </div>

        <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50">Cancel</button>
          <button type="submit" form="edit-form" className="px-4 py-2 bg-blue-600 rounded-lg text-white font-medium hover:bg-blue-700">Save Changes</button>
        </div>
      </div>
    </div>
  );
}