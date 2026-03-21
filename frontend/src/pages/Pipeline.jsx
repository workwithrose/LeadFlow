import { useState, useEffect } from 'react';
import api from '../lib/api';
import { format } from 'date-fns';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const STAGES = ['Script', 'Filming', 'Editing', 'Review', 'Approved', 'Uploaded'];

import EditModal from '../components/EditModal';

export default function Pipeline() {
  const [items, setItems] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [activeStageForCreate, setActiveStageForCreate] = useState(STAGES[0]);

  useEffect(() => {
    fetchPipeline();
  }, []);

  const fetchPipeline = () => {
    api.get('/pipeline').then(res => setItems(res.data)).catch(console.error);
  };

  const schema = [
    { key: 'title', label: 'Video Title', type: 'text', required: true, default: '' },
    { key: 'owner', label: 'Owner', type: 'text', required: true, default: 'Unassigned' },
    { key: 'due_date', label: 'Due Date', type: 'date', default: new Date().toISOString().split('T')[0] },
    { key: 'next_action', label: 'Next Action', type: 'text', required: true, default: 'Start working' },
    { key: 'notes', label: 'Notes', type: 'textarea', default: '' }
  ];

  const handleCreateNew = (stage) => {
      setEditingItem(null);
      setActiveStageForCreate(stage);
      setIsModalOpen(true);
  };

  const handleEdit = (item) => {
      setEditingItem(item);
      setIsModalOpen(true);
  };

  const handleSave = (data) => {
      if (editingItem) {
          api.put(`/pipeline/${editingItem.id}`, data).then(() => {
              fetchPipeline();
              setIsModalOpen(false);
          });
      } else {
          api.post('/pipeline', { ...data, stage: activeStageForCreate, lifecycle_status: 'active' }).then(() => {
              fetchPipeline();
              setIsModalOpen(false);
          });
      }
  };

  const toggleArchive = (item) => {
    const newStatus = item.lifecycle_status === 'active' ? 'archived' : 'active';
    api.put(`/pipeline/${item.id}`, { ...item, lifecycle_status: newStatus })
      .then(() => fetchPipeline());
  };

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const draggedItem = items.find(i => i.id.toString() === draggableId);
    if(!draggedItem) return;

    // Optimistic UI update
    setItems(prevItems => prevItems.map(i =>
      i.id.toString() === draggableId ? { ...i, stage: destination.droppableId } : i
    ));

    api.put(`/pipeline/${draggedItem.id}`, { ...draggedItem, stage: destination.droppableId })
      .then(() => fetchPipeline())
      .catch((err) => {
          console.error(err);
          fetchPipeline(); // Revert on failure
      });
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto overflow-x-auto min-h-screen">
      <div className="flex items-center justify-between mb-8 sticky left-0 right-0">
        <h1 className="text-3xl font-bold text-gray-900">Production Pipeline</h1>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"/>
          Show Archived
        </label>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-6 min-w-max pb-8 items-start">
          {STAGES.map(stage => {
            const stageItems = items
                .filter(i => i.stage === stage)
                .filter(i => showArchived ? i.lifecycle_status === 'archived' : i.lifecycle_status === 'active');

            return (
              <div key={stage} className="w-[320px] flex-shrink-0 flex flex-col gap-4 bg-gray-50/50 rounded-xl p-3 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between px-1">
                  <h2 className="font-bold text-gray-700 uppercase tracking-wider text-sm">{stage}</h2>
                  <span className="bg-white text-gray-700 text-xs font-bold px-2 py-1 rounded-full border border-gray-200 shadow-sm">
                    {stageItems.length}
                  </span>
                </div>

                <button onClick={() => handleCreateNew(stage)} className="w-full py-2.5 bg-white hover:bg-gray-50 text-gray-600 rounded-lg text-sm font-medium border border-dashed border-gray-300 shadow-sm transition-colors flex items-center justify-center gap-2">
                  <span className="text-lg">+</span> Add Item
                </button>

                <Droppable droppableId={stage}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex flex-col gap-3 min-h-[150px] rounded-lg transition-colors ${snapshot.isDraggingOver ? 'bg-blue-50/50 ring-2 ring-blue-200 ring-inset' : ''}`}
                    >
                      {stageItems.map((item, index) => (
                          <Draggable key={item.id.toString()} draggableId={item.id.toString()} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`bg-white p-4 rounded-xl border shadow-sm group ${snapshot.isDragging ? 'shadow-lg border-blue-300 ring-2 ring-blue-500 scale-[1.02] rotate-1' : 'border-gray-200 hover:border-gray-300'} transition-all`}
                                style={{
                                    ...provided.draggableProps.style,
                                }}
                              >
                                <h3 className="font-bold text-gray-900 mb-2 leading-tight">{item.title}</h3>

                                <div className="flex items-center gap-2 mb-3">
                                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-xs font-bold text-blue-800">
                                      {item.owner.charAt(0).toUpperCase()}
                                  </div>
                                  <span className="text-sm text-gray-600 font-medium truncate flex-1">{item.owner}</span>
                                  <span className={`text-xs font-bold px-2 py-1 rounded-md ${new Date(item.due_date) < new Date() ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                                    {format(new Date(item.due_date), 'MMM d')}
                                  </span>
                                </div>

                                <div className="bg-blue-50/80 text-blue-900 text-xs p-2.5 rounded-lg mb-3 border border-blue-100/50">
                                  <span className="font-bold uppercase tracking-wider text-[10px] text-blue-600 block mb-1">Next Action</span>
                                  <span className="font-medium line-clamp-2">{item.next_action}</span>
                                </div>

                                <div className="flex items-center justify-end gap-2 text-xs font-medium border-t border-gray-100 pt-3 mt-1">
                                  <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-md transition-colors flex-1">Edit</button>
                                  {item.stage === 'Uploaded' && item.lifecycle_status === 'active' && (
                                     <button onClick={() => toggleArchive(item)} className="text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-md transition-colors flex-1">Archive</button>
                                  )}
                                  {item.lifecycle_status === 'archived' && (
                                     <button onClick={() => toggleArchive(item)} className="text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-md transition-colors flex-1">Restore</button>
                                  )}
                                </div>
                              </div>
                            )}
                          </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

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