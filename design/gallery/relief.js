// Coordinates in model units. X runs along the section, Y up, Z into the page.
// One orthographic transform for terrain, tracers and labels.
export function projection (yaw,pitch,w,h) {
  const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch)
  const sx=1000*a+460*Math.abs(b), sz=460*a+1000*Math.abs(b)
  const scale=Math.min(w*.87/sx,h*.82/(560*c+sz*d))
  const matrix=[a,-b*d,-b*c, 0,c,-d, b,a*d,a*c]
  function project(x,y,z) {
    x-=500;y+=170;z-=230
    return [w/2+scale*(a*x+b*z),h/2-scale*(d*(a*z-b*x)+c*y),c*(a*z-b*x)-y*d]
  }
  return {matrix,ratio:[2*scale/w,2*scale/h],project,scale}
}

// Batches below the WebGL 1 unsigned short index limit.
function mesh (cols,rows,sample) {
  const n=cols+1,points=new Float32Array(n*(rows+1)*6)
  for(let j=0;j<=rows;j++){
    for(let i=0;i<n;i++) points.set(sample(i/cols,j/rows),(j*n+i)*6)
  }
  const indices=new Uint16Array(rows*cols*6)
  let k=0
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const p=i+j*n
    indices[k++]=p; indices[k++]=p+1; indices[k++]=p+n
    indices[k++]=p+1; indices[k++]=p+n+1; indices[k++]=p+n
  }
  return {points,indices}
}
function build (surface,cut) {
  const batches=[]
  function wall(cols,rows,axis,shade) {
    const edge=Array.from({length:cols+1},(_,i)=>{
      const [x,z]=axis(i/cols)
      return [x,surface(x,z)[0],z]
    })
    const parts=Math.ceil((cols+1)*(rows+1)/64000)
    for(let part=0;part<parts;part++) batches.push(mesh(cols,Math.ceil(rows/parts),(s,t)=>{
      const [x,top,z]=edge[Math.round(s*cols)],q=(part+t)/parts
      const y=top*(1-q)-450*q
      const [r,g,b]=cut(x,y,z)
      return [x,y,z,r*shade,g*shade,b*shade]
    }))
  }
  wall(191,171,s=>[0,s*460],.72)
  wall(191,171,s=>[1000,s*460],.57)
  wall(500,240,s=>[s*1000,0],1)
  for(let part=0;part<3;part++){
    batches.push(mesh(540,84,(s,t)=>{
      const x=s*1000,z=(part+t)*460/3
      const [y,...rgb]=surface(x,z)
      return [x,y,z,...rgb]
    }))
  }
  return batches
}

const vertex = `
  attribute vec3 position, color;
  uniform mat3 projection;
  uniform vec2 ratio;
  varying vec3 tint;
  void main() {
    vec3 p=projection*(position-vec3(500.,-170.,230.));
    gl_Position=vec4(p.xy*ratio,p.z/1400.,1.);
    tint=color/255.;
  }`
const fragment = `
  precision mediump float;
  varying vec3 tint;
  void main(){gl_FragColor=vec4(tint,1.);}`

function hardware (gl,batches) {
  const prog=gl.createProgram()
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const s=gl.createShader(kind)
    gl.shaderSource(s,src)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(prog,s)
    gl.deleteShader(s)
  }
  gl.linkProgram(prog)
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog))
  gl.useProgram(prog)
  const buffers=batches.map(({points,indices})=>{
    const v=gl.createBuffer(),f=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,v)
    gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
    return {v,f,count:indices.length}
  })
  const pos=gl.getAttribLocation(prog,'position'),col=gl.getAttribLocation(prog,'color')
  const u=gl.getUniformLocation(prog,'projection'),size=gl.getUniformLocation(prog,'ratio')
  gl.enableVertexAttribArray(pos)
  gl.enableVertexAttribArray(col)
  gl.enable(gl.DEPTH_TEST)
  return {
    draw({matrix,ratio}) {
      gl.viewport(0,0,gl.canvas.width,gl.canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniformMatrix3fv(u,false,matrix)
      gl.uniform2fv(size,ratio)
      for(const {v,f,count} of buffers){
        gl.bindBuffer(gl.ARRAY_BUFFER,v)
        gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0)
        gl.vertexAttribPointer(col,3,gl.FLOAT,false,24,12)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f)
        gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
      }
    },
    destroy() {
      for(const {v,f} of buffers){gl.deleteBuffer(v);gl.deleteBuffer(f)}
      gl.deleteProgram(prog)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }
}

// CPU rasterisation of the same geometry for browsers without WebGL.
function software (canvas,batches) {
  const ctx=canvas.getContext('2d')
  function draw({project}) {
    const w=canvas.width,h=canvas.height,frame=ctx.createImageData(w,h)
    const depth=new Float32Array(w*h).fill(Infinity)
    for(const {points:p,indices:f} of batches){
      const v=new Float32Array(p.length/2)
      for(let i=0;i<p.length;i+=6) v.set(project(p[i],p[i+1],p[i+2]),i/2)
      for(let i=0;i<f.length;i+=3){
        const a=3*f[i],b=3*f[i+1],c=3*f[i+2]
        const x=v[a],y=v[a+1],dx=v[b]-x,dy=v[b+1]-y,ex=v[c]-x,ey=v[c+1]-y
        const det=dx*ey-dy*ex
        if(Math.abs(det)<1e-7) continue
        const x0=Math.max(0,Math.ceil(Math.min(x,v[b],v[c])))
        const x1=Math.min(w-1,Math.floor(Math.max(x,v[b],v[c])))
        const y0=Math.max(0,Math.ceil(Math.min(y,v[b+1],v[c+1])))
        const y1=Math.min(h-1,Math.floor(Math.max(y,v[b+1],v[c+1])))
        for(let j=y0;j<=y1;j++) for(let k=x0;k<=x1;k++) {
          const u=((k-x)*ey-(j-y)*ex)/det,t=((j-y)*dx-(k-x)*dy)/det,l=1-u-t
          if(u<-.0001||t<-.0001||l<-.0001) continue
          const d=l*v[a+2]+u*v[b+2]+t*v[c+2],index=j*w+k
          if(d>=depth[index]) continue
          depth[index]=d
          for(let q=3;q<6;q++)frame.data[4*index+q-3]=l*p[a*2+q]+u*p[b*2+q]+t*p[c*2+q]
          frame.data[4*index+3]=255
        }
      }
    }
    ctx.putImageData(frame,0,0)
  }
  return {draw,destroy(){}}
}
export function relief (canvas,surface,cut) {
  const batches=build(surface,cut)
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true})
  return gl?hardware(gl,batches):software(canvas,batches)
}
