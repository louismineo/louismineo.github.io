import { useEffect, useRef } from 'react'
import { mountSculpture } from './knotRenderer.js'
import knot from '../img/knot.webp'

export default function Sculpture() {
  const canvas = useRef(null)
  useEffect(() => mountSculpture(canvas.current), [])

  return (
    <div className="art" aria-hidden="true">
      <img src={knot} alt="" width="1500" height="1500" fetchPriority="high" />
      <canvas ref={canvas} id="sculpture" width="1500" height="1500" />
    </div>
  )
}

