'use client'

import { useState } from 'react'
import { ProjectWithMedia } from '@/lib/types/database'
import { getProjects } from '@/lib/projects'
import ProjectCard from './ProjectCard'
import ProjectModal from './ProjectModal'

const projects = getProjects()

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState<ProjectWithMedia | null>(null)

  if (projects.length === 0) {
    return (
      <section id="projeler" className="pt-20 pb-16 px-4 bg-white">
        <div className="container mx-auto text-center">
          <h2 className="text-5xl md:text-6xl font-bold text-zinc-900 mb-8">
            Projelerimiz
          </h2>
          <p className="text-xl text-zinc-600">
            Projeler yakında eklenecektir.
          </p>
        </div>
      </section>
    )
  }

  return (
    <>
      <section id="projeler" className="relative pt-24 pb-24 px-4 bg-gradient-to-b from-white via-slate-50 to-white">
        <div className="container mx-auto">
          {/* Başlık */}
          <div className="text-center mb-16">
            <h2 className="text-6xl md:text-7xl lg:text-8xl font-bold text-navy mb-6 tracking-tight">
              Projeler
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Başarıyla tamamladığımız ve devam eden inşaat projelerimiz
            </p>
            <div aria-hidden className="mx-auto mt-6 h-1 w-16 rounded-full bg-gradient-to-r from-orange-500 to-orange-400" />
          </div>

          {/* Proje Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onClick={() => setSelectedProject(project)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Project Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </>
  )
}
