import Navigation from './(public)/components/Navigation'
import Hero from './(public)/components/Hero'
import Projects from './(public)/components/Projects'
import Contact from './(public)/components/Contact'
import { getPublicProjects } from '@/lib/projects'

export default async function Home() {
  const projects = await getPublicProjects()
  return (
    <main className="min-h-screen bg-white">
      <Navigation />
      <Hero />
      <Projects projects={projects} />
      <Contact />
    </main>
  )
}
