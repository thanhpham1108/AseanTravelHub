import { useDestinations } from '../hooks/useDestinations.js'
import DestinationCard from '../components/DestinationCard.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'

export default function HomePage() {
  const { destinations, loading, error } = useDestinations()

  return (
    <section>
      {/* Hero */}
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-neutral-text mb-3">
          Discover <span className="text-brand-teal">Southeast Asia</span>
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto text-base">
          Explore curated destinations across ASEAN countries, enriched with AI-powered review insights.
        </p>
      </div>

      {/* State: Loading */}
      {loading && <LoadingSpinner label="Loading destinations…" size="lg" />}

      {/* State: Error */}
      {error && (
        <div className="text-center text-error py-12">
          <p className="text-lg font-semibold">Oops! Something went wrong.</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      )}

      {/* State: Empty */}
      {!loading && !error && destinations.length === 0 && (
        <div className="text-center py-20 text-slate-400">
          <p className="text-5xl mb-4">🌏</p>
          <p className="text-lg font-semibold">No destinations yet.</p>
          <p className="text-sm mt-1">Head to the <a href="/admin" className="text-brand-teal underline">Admin panel</a> to add one.</p>
        </div>
      )}

      {/* Destination grid */}
      {!loading && destinations.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map(dest => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      )}
    </section>
  )
}
