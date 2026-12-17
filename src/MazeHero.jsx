import { Component, lazy, Suspense } from 'react'
import preview from '../img/maze.webp'

const InteractiveMaze = lazy(() => import('./Maze'))
const still = <img className="art" src={preview} alt="" />

// Keep the rest of the portfolio usable if WebGL or the renderer fails to load.
export default class MazeHero extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return still
    return <Suspense fallback={still}><InteractiveMaze /></Suspense>
  }
}
