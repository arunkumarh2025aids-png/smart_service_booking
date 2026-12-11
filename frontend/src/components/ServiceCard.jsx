import { Link } from 'react-router-dom';
import { Clock, Star, ArrowRight } from 'lucide-react';
import { formatCurrency, formatDuration } from '../utils/formatters';

export default function ServiceCard({ service }) {
  const categoryName = service.category?.name || 'Service';

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700">
      <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        {service.image ? (
          <img
            src={service.image}
            alt={service.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm font-medium text-slate-400">
            {categoryName}
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-800 backdrop-blur dark:bg-slate-900/90 dark:text-slate-100">
          {categoryName}
        </span>
        {!service.isAvailable && (
          <span className="absolute top-3 right-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white">
            Unavailable
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {service.name}
          </h3>
          <span className="shrink-0 text-base font-bold text-indigo-600 dark:text-indigo-400">
            {formatCurrency(service.price)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-600 dark:text-slate-400">
          {service.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatDuration(service.duration)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {service.rating > 0 ? `${service.rating} (${service.numReviews || 0})` : 'New'}
          </span>
        </div>

        <div className="mt-4 flex gap-2">
          <Link
            to={`/services/${service._id}`}
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Details
          </Link>
          <Link
            to={`/customer/book?serviceId=${service._id}`}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Book Now
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

