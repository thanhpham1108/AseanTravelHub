import { Link } from 'react-router-dom'
import { truncateText } from '../utils/helpers.js'

/**
 * Destination card shown on the Home / landing page.
 * @param {{ destination: import('../types').Destination }} props
 */
export default function DestinationCard({ destination }) {
  const { id, name, description, image_url } = destination

  return (
    <Link
      to={`/destination/${id}`}
      className="card block overflow-hidden group focus:outline-none focus:ring-2 focus:ring-brand-teal"
    >
      {/* Image */}
      <div className="relative h-52 bg-slate-100 overflow-hidden">
        {image_url ? (
          <img
            src={image_url}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-4xl">
            🌅
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h2 className="font-bold text-lg text-neutral-text mb-1 group-hover:text-brand-teal transition-colors">
          {name}
        </h2>
        <p className="text-slate-500 text-sm leading-relaxed">
          {truncateText(description, 100)}
        </p>
        <span className="inline-block mt-3 text-brand-teal text-sm font-semibold">
          View Details →
        </span>
      </div>
    </Link>
  )
}
