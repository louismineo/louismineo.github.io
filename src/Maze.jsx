import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { BoxGeometry, CanvasTexture, Color, Float32BufferAttribute, Matrix4, SRGBColorSpace } from 'three'
import { generateMaze } from './generateMaze'

const traceDuration = 1800
const playbackRate = 1.2

// Fixed face colors preserve the original illustration without shadow-map passes.
function block(top, front, right) {
  const geometry = new BoxGeometry()
  const normals = geometry.attributes.normal
  const colors = []
  for (let i=0; i<normals.count; i++) {
    const color = normals.getY(i) ? top : normals.getX(i) ? right : front
    colors.push(...new Color(color).toArray())
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  return geometry
}

function texture(width) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = width
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}

// Bake the wall shadows once per layout, then draw the search on a separate layer.
function makeLayers(model) {
  const n = model.grid.length
  const shadow = texture(512)
  const floor = texture(768)
  const path = texture(768)
  const ground = shadow.image.getContext('2d')
  ground.filter = 'blur(16px)'
  ground.fillStyle = '#15234e55'
  ground.fillRect(48,48,416,416)
  const ctx = floor.image.getContext('2d')
  const unit = floor.image.width/n
  ctx.scale(unit,unit)
  ctx.filter = 'blur(6px)'
  ctx.fillStyle = '#14235677'
  ctx.beginPath()
  for (const {x,z} of model.walls) ctx.rect(x+.15,z+.12,1,1)
  ctx.fill()
  const pen = path.image.getContext('2d')
  pen.scale(unit,unit)
  pen.lineCap = pen.lineJoin = 'round'
  return { shadow, floor, path, pen }
}

function paint({pen, path}, {search, route, grid}, count, progress) {
  pen.clearRect(0,0,grid.length,grid.length)
  pen.globalAlpha = 1-progress
  if (progress < 1) {
    for (let i=1; i<count; i++) {
      const {x,z,parent} = search[i]
      const active = i >= count-6
      pen.beginPath()
      pen.moveTo(parent.x+.5,parent.z+.5)
      pen.lineTo(x+.5,z+.5)
      pen.lineWidth = active ? .56 : .34
      pen.strokeStyle = active ? '#ff642d' : '#526bfa'
      pen.stroke()
    }
  }
  pen.globalAlpha = 1
  if (progress > 0) {
    const end = progress*(route.length-1)
    pen.beginPath()
    for (let i=0; i<=end; i++) pen.lineTo(route[i][0]+.5,route[i][1]+.5)
    if (progress < 1) {
      const i = Math.floor(end)
      const [x,z] = route[i], [a,b] = route[i+1]
      pen.lineTo(x+.5+(a-x)*(end-i),z+.5+(b-z)*(end-i))
    }
    pen.lineWidth = .52
    pen.strokeStyle = '#294cff'
    pen.stroke()
  }
  path.needsUpdate = true
}

function Board({model, status, finish}) {
  const n = model.grid.length
  const walls = useRef(null)
  const shade = useRef(null)
  const layers = useMemo(() => makeLayers(model), [model])
  const wallShape = useMemo(() => block('#ffffff','#c4cce0','#929fbe'), [])
  const base = useMemo(() => block('#e1e5f0','#2544e8','#142baf'), [])
  const canvas = useThree(state => state.gl.domElement)
  const invalidate = useThree(state => state.invalidate)
  const view = useRef({x:0,y:0,tx:0,ty:0})
  const timeline = useMemo(() => ({start:null, count:0, progress:0, built:false}), [model])
  const motion = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)'), [])

  useEffect(() => { invalidate() }, [model, invalidate])

  useEffect(() => () => {
    layers.shadow.dispose()
    layers.floor.dispose()
    layers.path.dispose()
  }, [layers])

  useEffect(() => {
    function tilt(event) {
      const reset = motion.matches || event.type !== 'pointermove' || event.pointerType === 'touch'
      view.current.tx = reset ? 0 : (event.offsetX/canvas.clientWidth-.5)*.45
      view.current.ty = reset ? 0 : (event.offsetY/canvas.clientHeight-.5)*.36
      invalidate()
    }
    canvas.addEventListener('pointermove', tilt)
    canvas.addEventListener('pointerleave', tilt)
    motion.addEventListener('change', tilt)
    return () => {
      canvas.removeEventListener('pointermove', tilt)
      canvas.removeEventListener('pointerleave', tilt)
      motion.removeEventListener('change', tilt)
    }
  }, [canvas, invalidate, motion])

  useFrame(({camera,size}, dt) => {
    const v = view.current
    const ease = 1-Math.exp(-22*dt)
    v.x += (v.tx-v.x)*ease
    v.y += (v.ty-v.y)*ease
    const yaw = .72+v.x, pitch = .99+v.y
    const radius = 50*Math.cos(pitch)
    camera.position.set(radius*Math.sin(yaw),50*Math.sin(pitch),radius*Math.cos(yaw))
    camera.lookAt(0,0,0)
    camera.zoom = Math.min(size.width,size.height)*.92/(n*Math.SQRT2)
    camera.updateProjectionMatrix()

    timeline.start ??= performance.now()
    const elapsed = motion.matches || finish.current ? Infinity : (performance.now()-timeline.start)*playbackRate
    if (!timeline.built) {
      const matrix = new Matrix4()
      model.walls.forEach(({x,z,start},i) => {
        const t = Math.min(1,Math.max(0,(elapsed-start)/290))
        const h = .72*t*t*(3-2*t)
        matrix.makeScale(1,h,1).setPosition(x-(n-1)/2,h/2,z-(n-1)/2)
        walls.current.setMatrixAt(i,matrix)
      })
      walls.current.instanceMatrix.needsUpdate = true
      shade.current.opacity = Math.min(1,elapsed/model.searchStart)
      timeline.built = elapsed >= model.searchStart
    }
    const fraction = (elapsed-model.searchStart)/(model.traceStart-model.searchStart)
    const count = Math.floor(model.search.length*Math.max(0,Math.min(1,fraction)))
    const progress = Math.min(1,Math.max(0,(elapsed-model.traceStart)/traceDuration))
    if (count !== timeline.count || progress !== timeline.progress) {
      paint(layers,model,count,progress)
      timeline.count = count
      timeline.progress = progress
    }
    const label = elapsed < model.searchStart ? 'Building '+n+' × '+n
      : elapsed < model.traceStart ? count+' cells explored'
      : count+' explored · '+(model.route.length-3)+' steps'
    if (status.current && status.current.textContent !== label) {
      status.current.textContent = label
    }
    if (progress === 1 && status.current) status.current.parentElement.classList.add('solved')
    if (progress < 1 || Math.abs(v.tx-v.x)+Math.abs(v.ty-v.y) > .001) invalidate()
  })

  return (
    <>
      <mesh position={[0,-.78,.25]} rotation={[-Math.PI/2,0,0]}>
        <planeGeometry args={[n*1.23,n*1.23]} />
        <meshBasicMaterial map={layers.shadow} transparent depthWrite={false} />
      </mesh>
      <mesh geometry={base} scale={[n,.36,n]} position={[0,-.18,0]}>
        <meshBasicMaterial vertexColors />
      </mesh>
      <mesh position={[0,.005,0]} rotation={[-Math.PI/2,0,0]} renderOrder={1}>
        <planeGeometry args={[n,n]} />
        <meshBasicMaterial ref={shade} map={layers.floor} transparent depthWrite={false} />
      </mesh>
      <mesh position={[0,.01,0]} rotation={[-Math.PI/2,0,0]} renderOrder={2}>
        <planeGeometry args={[n,n]} />
        <meshBasicMaterial map={layers.path} transparent depthWrite={false} />
      </mesh>
      <instancedMesh ref={walls} args={[wallShape,undefined,model.walls.length]} frustumCulled={false}>
        <meshBasicMaterial vertexColors />
      </instancedMesh>
    </>
  )
}

export default function Maze() {
  const [model, setModel] = useState(generateMaze)
  const status = useRef(null)
  const finish = useRef(false)
  function restart() {
    status.current.parentElement.classList.remove('solved')
    finish.current = false
    setModel(generateMaze())
  }
  return (
    <div className="art">
      <Canvas orthographic flat frameloop="demand" dpr={[1,1.5]} gl={{antialias:true,alpha:true}}>
        <Board model={model} status={status} finish={finish} />
      </Canvas>
      <span className="maze-status" ref={status} />
      <button type="button" className="skip-maze" onClick={() => { finish.current = true }}>Show solution</button>
      <button type="button" className="new-maze" onClick={restart}>
        <span aria-hidden="true">&#8635;</span> New maze
      </button>
    </div>
  )
}

