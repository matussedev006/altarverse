import Hero from '../features/discovery/components/Hero'
import PublicationCta from '../features/discovery/components/PublicationCta'
import FeaturedWorks from '../features/library/components/FeaturedWorks'
import RecentReflections from '../features/reflections/components/RecentReflections'
import FeaturedAuthors from '../features/community/components/FeaturedAuthors'

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedWorks />
      <RecentReflections />
      <FeaturedAuthors />
      <PublicationCta />
    </>
  )
}
