import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, MapPin, User } from 'lucide-react';
import { bookingsApi } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import BookingTimeline from '../../components/BookingTimeline';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function BookingDetails({ backTo = '/customer/bookings' }) {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBooking = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await bookingsApi.getById(id);
        setBooking(res?.data?.booking || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadBooking();
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading booking details..." />;
  if (error) return <ErrorMessage message={error} />;
  if (!booking) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to={backTo}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Bookings
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {booking.bookingCode}
            </p>
            <h1 className="mt-1 text-2xl font-bold">{booking.serviceId?.name}</h1>
          </div>
          <div className="text-right">
            <StatusBadge status={booking.status} />
            <p className="mt-2 text-xl font-bold">{formatCurrency(booking.price)}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span>Date: {formatDate(booking.appointmentDate)}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Clock className="h-4 w-4 text-slate-400" />
            <span>Time: {booking.appointmentTime}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <MapPin className="h-4 w-4 text-slate-400" />
            <span>Address: {booking.address}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <User className="h-4 w-4 text-slate-400" />
            <span>
              Provider: {booking.providerId?.name || 'Awaiting assignment'}
            </span>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Problem Description
          </p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
            {booking.problemDescription}
          </p>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Customer Contact
          </p>
          <p className="mt-1 text-sm font-medium">
            {booking.customerId?.name} · {booking.customerId?.email}
            {booking.customerId?.phone ? ` · ${booking.customerId.phone}` : ''}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-5 text-lg font-semibold">Booking Status Timeline</h2>
        <BookingTimeline history={booking.statusHistory || []} />
      </div>
    </div>
  );
}

