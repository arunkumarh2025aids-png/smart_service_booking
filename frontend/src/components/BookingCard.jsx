import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, ArrowUpRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function BookingCard({ booking, detailBasePath = '/customer/bookings' }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400">{booking.bookingCode}</p>
          <h3 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
            {booking.serviceId?.name || 'Service Booking'}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={booking.status} />
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {formatCurrency(booking.price)}
          </span>
        </div>
      </div>

      <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
        {booking.problemDescription}
      </p>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" />
          {formatDate(booking.appointmentDate)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {booking.appointmentTime}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {booking.address}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Provider: {booking.providerId?.name || 'Awaiting assignment'}
        </span>
        <Link
          to={`${detailBasePath}/${booking._id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
        >
          View Timeline
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

