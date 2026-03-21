import { useState } from 'react';
import api from '../lib/api';

export function DailyReportGenerator() {
  const [reportText, setReportText] = useState('');

  const generateReport = async () => {
    try {
      const tasksRes = await api.get('/tasks');
      const automationsRes = await api.get('/automations');
      const pipelineRes = await api.get('/pipeline');

      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const activeTasks = tasksRes.data.filter(t => t.lifecycle_status === 'active');
      const completedTasks = activeTasks.filter(t => t.status === 'Done' && new Date(t.last_updated) > oneDayAgo);
      const pendingTasks = activeTasks.filter(t => t.status !== 'Done');
      const overdueTasks = activeTasks.filter(t => t.due_date && new Date(t.due_date) < now && t.status !== 'Done');
      const blockedTasks = activeTasks.filter(t => t.is_blocked === 1);

      const brokenAutomations = automationsRes.data.filter(a => a.status === 'Broken' && a.lifecycle_status === 'active');

      let text = `*Daily Report - ${now.toLocaleDateString()}*\n\n`;

      text += `*✅ Completed Tasks (Last 24h):*\n`;
      if(completedTasks.length > 0) {
        completedTasks.forEach(t => text += `- ${t.title} (${t.owner})\n`);
      } else {
        text += `- None\n`;
      }

      text += `\n*⏳ Pending Tasks:*\n`;
      text += `- ${pendingTasks.length} active tasks\n`;

      text += `\n*🚨 Overdue Items:*\n`;
      if(overdueTasks.length > 0) {
        overdueTasks.forEach(t => text += `- ${t.title} (${t.owner})\n`);
      } else {
        text += `- None\n`;
      }

      text += `\n*🛑 Blockers & Issues:*\n`;
      blockedTasks.forEach(t => text += `- BLOCKED TASK: ${t.title} (${t.owner})\n`);
      brokenAutomations.forEach(a => text += `- BROKEN AUTOMATION: ${a.title}\n`);
      if(blockedTasks.length === 0 && brokenAutomations.length === 0) {
          text += `- None\n`;
      }

      setReportText(text);
    } catch (err) {
      console.error(err);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(reportText);
    alert('Copied to clipboard!');
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mt-8">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex justify-between items-center">
        Daily Report Generator
        <button onClick={generateReport} className="text-sm bg-blue-100 hover:bg-blue-200 text-blue-800 px-4 py-2 rounded-lg font-medium transition-colors">
          Generate Report
        </button>
      </h2>

      {reportText && (
        <div>
          <pre className="bg-gray-50 p-4 rounded-lg text-sm text-gray-800 whitespace-pre-wrap font-mono border border-gray-100 mb-4 h-64 overflow-y-auto">
            {reportText}
          </pre>
          <button onClick={copyToClipboard} className="text-sm bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg font-medium transition-colors">
            Copy to Clipboard
          </button>
        </div>
      )}
    </div>
  );
}