import { useState, useEffect } from 'react';
import api from '../lib/api';

export default function PipelineSummary() {
    const [counts, setCounts] = useState({
        'Script': 0, 'Filming': 0, 'Editing': 0, 'Review': 0, 'Approved': 0, 'Uploaded': 0
    });

    useEffect(() => {
        api.get('/pipeline').then(res => {
            const active = res.data.filter(i => i.lifecycle_status === 'active');
            const newCounts = { 'Script': 0, 'Filming': 0, 'Editing': 0, 'Review': 0, 'Approved': 0, 'Uploaded': 0 };
            active.forEach(item => {
                if (newCounts[item.stage] !== undefined) {
                    newCounts[item.stage]++;
                }
            });
            setCounts(newCounts);
        }).catch(console.error);
    }, []);

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Pipeline Status</h2>
          <div className="space-y-4">
            {['Script', 'Filming', 'Editing', 'Review', 'Approved', 'Uploaded'].map(stage => (
              <div key={stage} className="flex items-center justify-between">
                <span className="text-gray-600 font-medium">{stage}</span>
                <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-semibold">
                  {counts[stage]}
                </span>
              </div>
            ))}
          </div>
        </div>
    );
}