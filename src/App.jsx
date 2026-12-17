import { useEffect, useState } from 'react'
import logo from '../img/lm.svg'
import portrait from '../img/hero2.jpg'
import MazeHero from './MazeHero'
import Work from './Work'

function Symbols() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="symbols" aria-hidden="true">
      <symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8"/></symbol>
      <symbol id="star" viewBox="0 0 32 32"><path d="M16 0v32M0 16h32M4.69 4.69l22.62 22.62m0-22.62L4.69 27.31" stroke="currentColor" strokeWidth="5"/></symbol>
    </svg>
  )
}

function Header() {
  const [resumeOpen, setResumeOpen] = useState(false)
  useEffect(() => {
    if (!resumeOpen) return
    function close(event) {
      if (event.key === 'Escape') setResumeOpen(false)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [resumeOpen])

  return (
    <>
      <header className="wrap">
        <a className="brand" href="#top" aria-label="Louis Mineo home"><img src={logo} width="60" height="34" alt="" /></a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <button className="pill resume" type="button" aria-label="Request résumé" onClick={() => setResumeOpen(true)}>Résumé<svg className="ne" aria-hidden="true"><use href="#arrow"/></svg></button>
      </header>
      {resumeOpen && (
        <div className="resume-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) setResumeOpen(false)
        }}>
          <section className="resume-modal" role="dialog" aria-modal="true" aria-labelledby="resume-title">
            <button className="resume-close" type="button" aria-label="Close" autoFocus onClick={() => setResumeOpen(false)}>×</button>
            <p className="resume-eyebrow">Résumé</p>
            <h2 id="resume-title">Want a copy?</h2>
            <p>Send me a message on LinkedIn and I’ll be happy to share it.</p>
            <a className="pill resume-link" href="https://www.linkedin.com/in/louis-mineo-linn-min-htoo/" target="_blank" rel="noopener noreferrer">Message me on LinkedIn <svg className="ne" aria-hidden="true"><use href="#arrow"/></svg></a>
          </section>
        </div>
      )}
    </>
  )
}

function Hero() {
  return (
    <div className="hero wrap">
        <div className="intro">
          <p className="role"><svg aria-hidden="true"><use href="#star"/></svg>Software Developer</p>
          <h1>Louis<br />Mineo<span>.</span></h1>
          <p className="summary">Based in Singapore. I build web and mobile apps, game engines, and interactive experiences.</p>
          <div className="actions">
            <a className="pill primary" href="#work">View work<svg className="down" aria-hidden="true"><use href="#arrow"/></svg></a>
            <a className="text-link" href="#contact">Get in touch<svg className="ne" aria-hidden="true"><use href="#arrow"/></svg></a>
          </div>
        </div>
        <MazeHero />
      </div>
  )
}

function About() {
  return (
    <section id="about" className="wrap" aria-labelledby="about-heading">
        <h2 id="about-heading">About me</h2>
        <div className="about-layout">
          <img src={portrait} width="824" height="1099" loading="lazy"
               alt="Louis Mineo by a mountain lake" className="about-portrait" />
          <div className="about-story">
            <p>I started out studying finance and data analytics. A programming class at Singapore Polytechnic changed my plans.</p>
            <p>At AXA, I used Python to automate reports and Tableau to make the results easier to read. I also studied real-time simulations and built a game engine in C++.</p>
            <div className="about-row">
              <h3>Experience</h3>
              <dl>
                <dt>Yokogawa Engineering Asia</dt>
                <dd>Software Developer</dd>
                <dt>Mavericks Consulting</dt>
                <dd>Junior Consultant Software Developer</dd>
                <dt>AXA Insurance Singapore</dt>
                <dd>Digital Commerce Admin Assistant · Intern</dd>
              </dl>
            </div>
            <div className="about-row">
              <h3>Education</h3>
              <dl>
                <dt>Singapore Institute of Technology &amp; DigiPen</dt>
                <dd>BSc in Computer Science in Real-Time Interactive Simulations, Honours with Merit</dd>
                <dt>Singapore Polytechnic</dt>
                <dd>Diploma in Financial Informatics</dd>
              </dl>
            </div>
            <div className="about-row">
              <h3>Tools I use</h3>
              <p>TypeScript, React, Next.js, Kotlin, C++, Python, Playwright, AWS and Firebase</p>
            </div>
          </div>
        </div>
      </section>
  )
}

function Footer() {
  return (
    <footer id="contact">
      <div className="wrap">
        <h2>Get in touch<svg className="ne" aria-hidden="true"><use href="#arrow"/></svg></h2>
        <a className="email" href="mailto:louismineo@gmail.com">louismineo@gmail.com</a>
        <div className="end">
          <span>© Louis Mineo</span>
          <a href="https://github.com/louismineo">GitHub <svg className="ne" aria-hidden="true"><use href="#arrow"/></svg></a>
          <a href="#top">Back to top <svg className="up" aria-hidden="true"><use href="#arrow"/></svg></a>
        </div>
      </div>
    </footer>
  )
}
export default function App() {
  return (
    <>
      <Symbols />
      <Header />
      <main>
        <Hero />
        <Work />
        <About />
      </main>
      <Footer />
    </>
  )
}


