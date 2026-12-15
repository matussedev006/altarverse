import type { LibraryWork } from '../../../types/content'
import LibraryWorkCard from './LibraryWorkCard'

interface LibraryFeaturedWorksProps {
  works: LibraryWork[]
}

export default function LibraryFeaturedWorks({ works }: LibraryFeaturedWorksProps) {
  return (
    <section className="library-featured" aria-labelledby="library-featured-title">
      <div className="library-section-heading">
        <p className="eyebrow">Obras em destaque</p>
        <h2 id="library-featured-title">Comece por estas histórias</h2>
      </div>
      <div className="library-featured-grid">
        {works.map((work) => (
          <LibraryWorkCard key={work.id} work={work} featured />
        ))}
      </div>
    </section>
  )
}
