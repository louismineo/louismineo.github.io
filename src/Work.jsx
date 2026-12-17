import { useLayoutEffect, useRef, useState } from 'react'
import { projects } from './projects'

function ProjectDialog({ project, onClose }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (project) {
      ref.current.showModal()
      ref.current.scrollTop = 0
    }
  }, [project])

  function closeOutside(event) {
    const dialog = event.currentTarget
    if (event.target !== dialog) return
    const { left, right, top, bottom } = dialog.getBoundingClientRect()
    if (event.clientX < left || event.clientX > right ||
        event.clientY < top || event.clientY > bottom) dialog.close()
  }

  return (
    <dialog ref={ref} aria-labelledby="work-title" onClick={closeOutside} onClose={onClose}>
      <form method="dialog"><button aria-label="Close project">×</button></form>
      <h3 id="work-title">{project?.title}</h3>
      {project && (
        <div className="work-detail">
          <p>{project.description}</p>
          <strong>{project.stack}</strong>
          <img src={project.image} alt={project.alt} />
          {project.label && <a href={project.url} target="_blank" rel="noopener">{project.label}</a>}
          {project.sections?.map(({ heading, text, detail }) => (
            <section className="case-section" key={heading}>
              <h4>{heading}</h4>
              <p>{text}</p>
              {detail && <p>{detail}</p>}
            </section>
          ))}
        </div>
      )}
    </dialog>
  )
}

export default function Work() {
  const [selected, setSelected] = useState(null)

  function open(event, project) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setSelected(project)
  }

  return (
    <section id="work" className="wrap">
      <h2>Selected work</h2>
      <div className="work-grid">
        {projects.map(project => (
          <article key={project.id}>
            <a className="work-link" href={project.url} aria-haspopup="dialog"
               onClick={event => open(event, project)}>
              <div className={'work-image work-' + project.id}>
                <img loading="lazy" src={project.poster} alt="" />
                {project.id === 'run' && <img loading="lazy" src={project.poster} alt="" />}
              </div>
              <h3>{project.title}</h3>
              <p>{project.category}</p>
            </a>
          </article>
        ))}
      </div>
      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
