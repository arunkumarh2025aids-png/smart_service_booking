import { useEffect, useState } from 'react';
import { Activity, Bot, Database } from 'lucide-react';
import { aiApi, checkApiHealth } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminSettings() {
  const [sysHealth, setSysHealth] = useState(null);
  const [aiHealth, setAiHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([checkApiHealth(), aiApi.health()])
      .then(([sysRes, aiRes]) => {
        setSysHealth(sysRes?.data || null);
        setAiHealth(aiRes || null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Checking platform configuration..." />;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">System Settings & Health</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Live backend, MongoDB Atlas, and OpenAI integration status.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <Activity className="h-5 w-5 text-indigo-600" />
          <p className="mt-3 text-xs text-slate-500">API Status</p>
          <p className="mt-1 font-semibold capitalize">{sysHealth?.status || 'Unknown'}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <Database className="h-5 w-5 text-indigo-600" />
          <p className="mt-3 text-xs text-slate-500">MongoDB Atlas</p>
          <p className="mt-1 font-semibold capitalize">
            {sysHealth?.databaseStatus || 'Disconnected'}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <Bot className="h-5 w-5 text-indigo-600" />
          <p className="mt-3 text-xs text-slate-500">AI Service ({aiHealth?.model})</p>
          <p className="mt-1 font-semibold">
            {aiHealth?.configured ? 'OpenAI Active' : 'Fallback Active'}
          </p>
        </div>
      </div>
    </div>
  );
}

