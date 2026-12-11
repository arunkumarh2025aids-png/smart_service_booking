import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, Star, XCircle, RefreshCw } from 'lucide-react';
import { bookingsApi, reviewsApi } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import ConfirmationModal from '../../components/ConfirmationModal';
import { TIME_SLOTS, formatCurrency, formatDate } from '../../utils/formatters';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ appointmentDate: '', appointmentTime: '10:30' });

  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookingsApi.getMy({ status: statusFilter || undefined });
      setBookings(res?.data?.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingsApi.cancel(cancelTarget._id, 'Cancelled by customer');
      toast.success('Booking cancelled.');
      setCancelTarget(null);
      fetchBookings();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      await bookingsApi.update(rescheduleTarget._id, rescheduleForm);
      toast.success('Appointment rescheduled.');
      setRescheduleTarget(null);
      fetchBookings();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await reviewsApi.create({
        bookingId: reviewTarget._id,
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment,
      });
      toast.success('Feedback submitted!');
      setReviewTarget(null);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">My Bookings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track status, reschedule appointments, cancel, or leave feedback.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">All Statuses</option>
          {['Pending', 'Confirmed', 'Accepted', 'Assigned', 'In Progress', 'Completed', 'Cancelled', 'Rejected'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading booking history..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchBookings} />
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700">
          No bookings found.{' '}
          <Link to="/customer/book" className="font-semibold text-indigo-600 hover:underline">
            Book a service now
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const canCancel = ['Pending', 'Confirmed', 'Accepted', 'Assigned'].includes(b.status);
            const canReschedule = ['Pending', 'Confirmed', 'Accepted', 'Assigned'].includes(b.status);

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
                  </div>

                  <div className="text-right">
                    <StatusBadge status={b.status} />
                    <p className="mt-2 text-base font-bold">{formatCurrency(b.price)}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800">
                  <div className="flex flex-wrap gap-4">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(b.appointmentDate)} · {b.appointmentTime}
                    </span>
                    <span>Provider: {b.providerId?.name || 'Pending assignment'}</span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/customer/bookings/${b._id}`}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      Track Timeline
                    </Link>

                    {canReschedule && (
                      <button
                        type="button"
                        onClick={() => {
                          setRescheduleTarget(b);
                          setRescheduleForm({
                            appointmentDate: new Date(b.appointmentDate).toISOString().slice(0, 10),
                            appointmentTime: b.appointmentTime,
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 px-3 py-1.5 font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Reschedule
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(b)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    )}

                    {b.status === 'Completed' && (
                      <button
                        type="button"
                        onClick={() => setReviewTarget(b)}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-white hover:bg-amber-600"
                      >
                        <Star className="h-3.5 w-3.5" />
                        Leave Review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Booking"
        message={`Are you sure you want to cancel booking ${cancelTarget?.bookingCode}?`}
        confirmLabel="Yes, Cancel Booking"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleRescheduleSubmit}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h3 className="text-lg font-semibold">Reschedule {rescheduleTarget.bookingCode}</h3>
            <div>
              <label className="block text-xs font-semibold">New Date</label>
              <input
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                value={rescheduleForm.appointmentDate}
                onChange={(e) =>
                  setRescheduleForm({ ...rescheduleForm, appointmentDate: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">New Time Slot</label>
              <select
                value={rescheduleForm.appointmentTime}
                onChange={(e) =>
                  setRescheduleForm({ ...rescheduleForm, appointmentTime: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Close
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Save New Slot
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleReviewSubmit}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h3 className="text-lg font-semibold">Rate {reviewTarget.serviceId?.name}</h3>
            <div>
              <label className="block text-xs font-semibold">Rating (1-5)</label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Star{n > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">Comment</label>
              <textarea
                rows={3}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Share your experience..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-transparent p-3 text-sm dark:border-slate-700"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Submit Feedback
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

