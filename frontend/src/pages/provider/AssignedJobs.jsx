import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, PlayCircle, XCircle, Calendar } from 'lucide-react';
import { bookingsApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function AssignedJobs() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJobs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookingsApi.getAll({ limit: 50 });
      setBookings(res?.data?.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleStatusChange = async (bookingId, status) => {
    try {
      await bookingsApi.updateStatus(bookingId, { status });
      toast.success(`Job updated to ${status}`);
      loadJobs();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Assigned Jobs & Requests</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Accept customer requests, view contact details, and update job progress.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading assigned jobs..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={loadJobs} />
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          No active or pending jobs found.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const isAssignedToMe = b.providerId?._id === user?._id;
            const canAccept = ['Pending', 'Confirmed', 'Assigned'].includes(b.status);
            const canStart = ['Accepted', 'Assigned', 'Confirmed'].includes(b.status) && isAssignedToMe;
            const canComplete = b.status === 'In Progress' && isAssignedToMe;
            const canReject = ['Pending', 'Confirmed', 'Assigned'].includes(b.status);

            return (
              <div
                key={b._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-400">{b.bookingCode}</p>
                    <h3 className="text-lg font-semibold">{b.serviceId?.name}</h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {b.problemDescription}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      <strong>Customer:</strong> {b.customerId?.name} ({b.customerId?.email}
                      {b.customerId?.phone ? ` · ${b.customerId.phone}` : ''}) ·{' '}
                      <strong>Address:</strong> {b.address}
                    </p>
                  </div>

                  <div className="text-right">
                    <StatusBadge status={b.status} />
                    <p className="mt-2 text-base font-bold">{formatCurrency(b.price)}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(b.appointmentDate)} · {b.appointmentTime}
                  </span>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/provider/bookings/${b._id}`}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold hover:bg-slate-50 dark:border-slate-700"
                    >
                      Details
                    </Link>

                    {canAccept && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(b._id, 'Accepted')}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Accept
                      </button>
                    )}

                    {canStart && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(b._id, 'In Progress')}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        Start Work
                      </button>
                    )}

                    {canComplete && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(b._id, 'Completed')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Completed
                      </button>
                    )}

                    {canReject && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(b._id, 'Rejected')}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

