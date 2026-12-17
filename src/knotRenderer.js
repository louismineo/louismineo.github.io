export function mountSculpture(canvas) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  if (motion.matches || !matchMedia('(any-hover: hover)').matches) return
  const controller = new AbortController()
  const { signal } = controller
  canvas.addEventListener('pointerenter', initialize, { once: true, signal })
  const art = canvas.parentElement
  const buffers = []
  let frame, gl, program
  return () => {
    controller.abort()
    cancelAnimationFrame(frame)
    art.classList.remove('is-live')
    for (const buffer of buffers) gl.deleteBuffer(buffer)
    if (program) gl.deleteProgram(program)
  }

  function initialize(){
    gl = canvas.getContext('webgl', {alpha:true, antialias:true, preserveDrawingBuffer:false});
    if (!gl || !gl.getExtension('OES_standard_derivatives')) return;

    // A tube swept along a trefoil. Each ring uses a local orthogonal frame.
    const tau = 2*Math.PI;
    const path = t => {
      const r = 1.77 + .73*Math.cos(3*t);
      return [r*Math.cos(2*t), r*Math.sin(2*t), 1.01*Math.sin(3*t)];
    };
    const diff = (a,b) => a.map((x,i)=>x-b[i]);
    const unit = v => v.map(x=>x/Math.hypot(...v));
    const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
    const vertices = [], indices = [];
    const steps=600, sides=84;
    const centers=Array.from({length:90},(_,i)=>path(tau*i/90));
    let length=0;
    for(let i=0; i<=steps; ++i) {
      const t=tau*i/steps, center=path(t);
      if(i) length+=Math.hypot(...diff(center,path(t-tau/steps)));
      const tangent=unit(diff(path(t+.001),path(t-.001)));
      const u=unit(cross(tangent,[0,0,1])), v=cross(tangent,u);
      for(let j=0;j<sides;j++) {
        const a=tau*j/sides;
        const normal=u.map((x,k)=>x*Math.cos(a)+v[k]*Math.sin(a));
        const pos=center.map((x,k)=>x+.59*normal[k]);
        // Approximate ambient occlusion from the other curves of the knot.
        let shade=0;
        for(const sample of centers) {
          const x=sample[0]-pos[0], y=sample[1]-pos[1], z=sample[2]-pos[2];
          const d=x*x+y*y+z*z;
          shade+=Math.max(0,x*normal[0]+y*normal[1]+z*normal[2]+.16)/(d*d);
        }
        vertices.push(...pos,...normal,...tangent,length,Math.exp(-shade*.18));
        if(i) {
          const p=i*sides+j, q=i*sides+(j+1)%sides;
          indices.push(p-sides,q-sides,p,p,q-sides,q);
        }
      }
    }
    program=gl.createProgram();
    function shader(type,source) {
      const s=gl.createShader(type);
      gl.shaderSource(s,source);
      gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
      gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec3 point, normal, tangent;
      attribute vec2 surface;
      uniform vec3 angle;
      varying vec3 n,t;
      varying vec2 uv;
      void main(){
        vec3 c=cos(angle), s=sin(angle);
        mat3 m=mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.) *
          mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y) *
          mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
        n=m*normal; t=m*tangent; uv=surface;
        vec3 p=m*point;
        gl_Position=vec4(p.xy*.301+vec2(0.,.01),-p.z*.18,1.);
      }`);
    shader(gl.FRAGMENT_SHADER,`
      #extension GL_OES_standard_derivatives : enable
      precision highp float;
      varying vec3 n,t;
      varying vec2 uv;
      void main(){
        float phase=uv.x*${(tau*460/length).toFixed(7)};
        float fade=1.-smoothstep(2.,6.,fwidth(phase));
        float rib=cos(phase)*fade;
        vec3 N=normalize(n+.52*t*sin(phase)*fade);
        vec3 L=normalize(vec3(-.42,.82,.55));
        float light=dot(N,L)*.45+.55;
        vec3 color=mix(vec3(.003,.018,.18),vec3(.11,.26,1.08),pow(light,1.55));
        float spec=pow(max(0.,dot(N,normalize(vec3(-.32,.59,.76)))),12.);
        color+=vec3(.34,.40,.5)*spec;
        color+=vec3(.09,.2,.52)*pow(max(0.,dot(N,normalize(vec3(.9,-.45,.25)))),6.);
        color+=vec3(.11,.21,.38)*pow(1.-abs(n.z),3.);
        color*=.84+.22*rib;
        gl_FragColor=vec4(color*uv.y,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer=(type,data)=>{
      const handle = gl.createBuffer();
      buffers.push(handle);
      gl.bindBuffer(type,handle);
      gl.bufferData(type,data,gl.STATIC_DRAW);
    };
    buffer(gl.ARRAY_BUFFER,new Float32Array(vertices));
    buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
    for(const [name,count,offset] of [['point',3,0],['normal',3,3],['tangent',3,6],['surface',2,9]]) {
      const id=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(id);
      gl.vertexAttribPointer(id,count,gl.FLOAT,false,44,offset*4);
    }
    gl.enable(gl.DEPTH_TEST);
    const angle=gl.getUniformLocation(program,'angle');
    let x=0,y=0,tx=0,ty=0;
    function draw(){
      x+=(tx-x)*.09;
      y+=(ty-y)*.09;
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(angle,.48+y,.16+x,.92);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      frame=Math.abs(tx-x)+Math.abs(ty-y)>.001 ? requestAnimationFrame(draw) : null;
    }
    function rotate(a,b){
      tx=a; ty=b;
      if(!frame) frame=requestAnimationFrame(draw);
    }
    draw();
    art.classList.add('is-live');
    canvas.addEventListener('webglcontextlost',()=>art.classList.remove('is-live'), {signal});
    canvas.addEventListener('pointermove',e=>{
      if(motion.matches || e.pointerType==='touch') return;
      rotate((e.offsetX/canvas.clientWidth-.5)*.86,(e.offsetY/canvas.clientHeight-.5)*.86);
    }, {signal});
    canvas.addEventListener('pointerleave',()=>rotate(0,0), {signal});
  }
}
