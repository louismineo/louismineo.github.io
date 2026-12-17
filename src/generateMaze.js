const size = 21
const directions = [[1,0], [-1,0], [0,1], [0,-1]]

function solve(grid) {
  // Breadth-first search records each discovery and its predecessor for playback.
  const search = [{x:0, z:1, parent:null}]
  const seen = new Set([size])
  for (const cell of search) {
    if (cell.x === size-1) {
      const route = [[size-.5,cell.z]]
      for (let p=cell; p; p=p.parent) route.push([p.x,p.z])
      route.push([-.5,1])
      return { search, route: route.reverse() }
    }
    for (const [dx,dz] of directions) {
      const x = cell.x+dx, z = cell.z+dz
      const key = z*size+x
      if (grid[z]?.[x] === 0 && !seen.has(key)) {
        seen.add(key)
        search.push({x,z,parent:cell})
      }
    }
  }
}

function takeRandom(list) {
  return list.splice(Math.floor(Math.random()*list.length),1)[0]
}

export function generateMaze() {
  // Retry trapped anchors and disconnected exits before showing the build.
  // A northward extension at every anchor is a guaranteed valid fallback.
  let best
  for (let attempt = 0; attempt <= 40; attempt++) {
    if (attempt === 40 && best) break
    const grid = Array.from({length:size}, () => Array(size).fill(0))
    const walls = []
    const anchors = []
    function place(x,z,start) {
      grid[z][x] = 1
      walls.push({x,z,start})
    }
    for (let z=0; z<size; z++) {
      for (let x=0; x<size; x++) {
        if ((x===0 && z===1) || (x===size-1 && z===size-2)) continue
        if (!x || !z || x===size-1 || z===size-1) place(x,z,10*(x+z))
        else if (!(x%2 || z%2)) {
          place(x,z,300+10*(x+z))
          anchors.push([x,z])
        }
      }
    }
    const expected = walls.length + anchors.length
    let next = 950
    while (anchors.length) {
      const [x,z] = takeRandom(anchors)
      const free = directions.filter(([dx,dz]) => !grid[z+dz][x+dx])
      if (!free.length) break
      const [dx,dz] = attempt === 40 ? [0,-1] : takeRandom(free)
      place(x+dx,z+dz,next)
      next += 22
    }
    if (anchors.length || walls.length !== expected) continue
    const result = solve(grid)
    if (!result) continue
    // Prefer longer shortest paths with plenty of reachable side passages.
    const score = result.route.length*2 + result.search.length
    if (!best || score > best.score) {
      best = { grid, walls, ...result, score, searchStart: next+300, traceStart: next+4200 }
    }
  }
  best.walls.sort((a,b)=>a.z-b.z || a.x-b.x)
  return best
}
