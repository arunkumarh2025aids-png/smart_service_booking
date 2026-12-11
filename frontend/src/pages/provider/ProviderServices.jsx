import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Wrench } from 'lucide-react';
import { categoriesApi, servicesApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDuration } from '../../utils/formatters';

export default function ProviderServices() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    price: 50,
    duration: 60,
    isAvailable: true,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [svcRes, catRes] = await Promise.all([
        servicesApi.getAll({ providerId: user?._id, limit: 50 }),
        categoriesApi.getAll(),
      ]);
      setServices(svcRes?.data?.services || []);
      setCategories(catRes?.data?.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await servicesApi.create({
        ...form,
        price: Number(form.price),
        duration: Number(form.duration),
      });
      toast.success('Service listing created!');
      setShowForm(false);
      setForm({ name: '', description: '', category: '', price: 50, duration: 60, isAvailable: true });
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleAvailability = async (svc) => {
    try {
      await servicesApi.update(svc._id, { isAvailable: !svc.isAvailable });
      toast.success('Service availability updated');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wrench className="h-6 w-6 text-indigo-600" />
          <h1 className="text-2xl font-bold">My Service Listings</h1>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Listing
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900"
        >
          <input
            type="text"
            required
            placeholder="Service Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <select
            required
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            required
            min={0}
            placeholder="Price ($)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <input
            type="number"
            required
            min={15}
            placeholder="Duration (minutes)"
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <textarea
            required
            rows={2}
            placeholder="Service description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent p-3 text-sm sm:col-span-2 dark:border-slate-700"
          />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white"
            >
              Publish Service
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner label="Loading your services..." />
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          You have not added custom service listings yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {services.map((svc) => (
            <div
              key={svc._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex justify-between">
                <h3 className="font-semibold">{svc.name}</h3>
                <span className="font-bold text-indigo-600">{formatCurrency(svc.price)}</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {svc.category?.name} · {formatDuration(svc.duration)}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {svc.description}
              </p>
              <button
                type="button"
                onClick={() => toggleAvailability(svc)}
                className="mt-4 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
              >
                {svc.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

