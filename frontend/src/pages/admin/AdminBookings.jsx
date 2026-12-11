import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminApi, bookingsApi } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [bookRes, provRes] = await Promise.all([
        adminApi.getBookings({ limit: 50 }),
        adminApi.getUsers({ role: 'provider' }),
      ]);
      setBookings(bookRes?.data?.bookings || []);
      setProviders(provRes?.data?.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssignProvider = async (bookingId, providerId) => {
    if (!providerId) return;
    try {
      await bookingsApi.updateStatus(bookingId, {
        status: 'Assigned',
        providerId,
        note: 'Provider assigned by administrator',
      });
      toast.success('Provider assigned.');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (bookingId, status) => {
    try {
      await bookingsApi.updateStatus(bookingId, { status });
      toast.success(`Updated to ${status}`);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">All Platform Bookings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Assign service providers and oversee booking statuses.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading platform bookings..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={loadData} />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-400">{b.bookingCode}</p>
                  <h3 className="text-base font-semibold">{b.serviceId?.name}</h3>
                  <p className="text-xs text-slate-500">
                    Customer: {b.customerId?.name} · {formatDate(b.appointmentDate)} at{' '}
                    {b.appointmentTime}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={b.status} />
                  <span className="font-bold">{formatCurrency(b.price)}</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={b.providerId?._id || ''}
                    onChange={(e) => handleAssignProvider(b._id, e.target.value)}
                    className="rounded-lg border border-slate-200 bg-transparent px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="">Assign Provider...</option>
                    {providers.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} {p.specialization ? `(${p.specialization})` : ''}
                      </option>
                    ))}
                  </select>

                  <select
                    value={b.status}
                    onChange={(e) => handleStatusChange(b._id, e.target.value)}
                    className="rounded-lg border border-slate-200 bg-transparent px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    {['Pending', 'Confirmed', 'Accepted', 'Assigned', 'In Progress', 'Completed', 'Cancelled', 'Rejected'].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <Link
                  to={`/admin/bookings/${b._id}`}
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  View Timeline →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

