import React, { useEffect, useRef } from 'react'

export default function Particles({
  particleColors = ['#ffffff', '#8b5cf6', '#67e8f9'],
  particleCount = 160,
  particleSpread = 10,
  speed = 0.07,
  particleBaseSize = 80,
  moveParticlesOnHover = true,
  particleHoverFactor = 1.2,
  alphaParticles = true,
  disableRotation = false,
  style = {}
}) {
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const mouseRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) return

    let W = canvas.offsetWidth
    let H = canvas.offsetHeight
    canvas.width = W * devicePixelRatio
    canvas.height = H * devicePixelRatio

    const onResize = () => {
      W = canvas.offsetWidth
      H = canvas.offsetHeight
      canvas.width = W * devicePixelRatio
      canvas.height = H * devicePixelRatio
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    window.addEventListener('resize', onResize)

    const onMouse = (e) => {
      const rect = canvas.getBoundingClientRect()
      mouseRef.current = {
        x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
        y: -((e.clientY - rect.top) / rect.height) * 2 + 1
      }
    }
    if (moveParticlesOnHover) window.addEventListener('mousemove', onMouse)

    // Parse colors
    function hexToRgb(hex) {
      const r = parseInt(hex.slice(1, 3), 16) / 255
      const g = parseInt(hex.slice(3, 5), 16) / 255
      const b = parseInt(hex.slice(5, 7), 16) / 255
      return [r, g, b]
    }

    // Create particles
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 4)
    const velocities = []
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * particleSpread
      positions[i * 3 + 1] = (Math.random() - 0.5) * particleSpread
      positions[i * 3 + 2] = (Math.random() - 0.5) * particleSpread * 0.5
      const c = hexToRgb(particleColors[Math.floor(Math.random() * particleColors.length)])
      colors[i * 4] = c[0]
      colors[i * 4 + 1] = c[1]
      colors[i * 4 + 2] = c[2]
      colors[i * 4 + 3] = alphaParticles ? Math.random() * 0.7 + 0.3 : 1.0
      velocities.push({
        x: (Math.random() - 0.5) * speed * 0.5,
        y: (Math.random() - 0.5) * speed * 0.5,
        z: (Math.random() - 0.5) * speed * 0.1
      })
    }

    const vsSource = `
      attribute vec3 a_position;
      attribute vec4 a_color;
      uniform mat4 u_projMatrix;
      uniform mat4 u_viewMatrix;
      uniform float u_size;
      varying vec4 v_color;
      void main() {
        v_color = a_color;
        vec4 mvPos = u_viewMatrix * vec4(a_position, 1.0);
        gl_PointSize = u_size * (1.0 / -mvPos.z);
        gl_Position = u_projMatrix * mvPos;
      }
    `
    const fsSource = `
      precision mediump float;
      varying vec4 v_color;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float a = 1.0 - smoothstep(0.3, 0.5, d);
        gl_FragColor = vec4(v_color.rgb, v_color.a * a);
      }
    `

    function compileShader(type, src) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }

    const prog = gl.createProgram()
    gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vsSource))
    gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fsSource))
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const posBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW)
    const posLoc = gl.getAttribLocation(prog, 'a_position')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0)

    const colBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, colBuf)
    gl.bufferData(gl.ARRAY_BUFFER, colors, gl.STATIC_DRAW)
    const colLoc = gl.getAttribLocation(prog, 'a_color')
    gl.enableVertexAttribArray(colLoc)
    gl.vertexAttribPointer(colLoc, 4, gl.FLOAT, false, 0, 0)

    const projLoc = gl.getUniformLocation(prog, 'u_projMatrix')
    const viewLoc = gl.getUniformLocation(prog, 'u_viewMatrix')
    const sizeLoc = gl.getUniformLocation(prog, 'u_size')

    function perspective(fov, aspect, near, far) {
      const f = 1.0 / Math.tan((fov * Math.PI) / 360)
      const d = far - near
      return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, -(far + near) / d, -1,
        0, 0, -(2 * far * near) / d, 0
      ])
    }

    function lookAt(eye, center, up) {
      const z = normalize(sub(eye, center))
      const x = normalize(cross(up, z))
      const y = cross(z, x)
      return new Float32Array([
        x[0], y[0], z[0], 0,
        x[1], y[1], z[1], 0,
        x[2], y[2], z[2], 0,
        -dot(x, eye), -dot(y, eye), -dot(z, eye), 1
      ])
    }

    function sub(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]] }
    function cross(a, b) { return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]] }
    function dot(a, b) { return a[0]*b[0]+a[1]*b[1]+a[2]*b[2] }
    function normalize(v) { const l = Math.sqrt(dot(v,v)); return [v[0]/l, v[1]/l, v[2]/l] }

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    gl.enable(gl.DEPTH_TEST)

    let t = 0
    function render() {
      t += 0.016
      W = canvas.offsetWidth
      H = canvas.offsetHeight

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

      const aspect = W / H
      const proj = perspective(60, aspect, 0.1, 100)
      gl.uniformMatrix4fv(projLoc, false, proj)

      const camX = disableRotation ? 0 : Math.sin(t * 0.05) * 0.3
      const camY = disableRotation ? 0 : Math.cos(t * 0.07) * 0.15
      const view = lookAt([camX, camY, 6], [0, 0, 0], [0, 1, 0])
      gl.uniformMatrix4fv(viewLoc, false, view)
      gl.uniform1f(sizeLoc, particleBaseSize)

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] += velocities[i].x
        positions[i * 3 + 1] += velocities[i].y
        positions[i * 3 + 2] += velocities[i].z

        const lim = particleSpread / 2
        if (Math.abs(positions[i * 3]) > lim) velocities[i].x *= -1
        if (Math.abs(positions[i * 3 + 1]) > lim) velocities[i].y *= -1
        if (Math.abs(positions[i * 3 + 2]) > lim * 0.5) velocities[i].z *= -1

        if (moveParticlesOnHover) {
          const mx = mouseRef.current.x * 2
          const my = mouseRef.current.y * 2
          const dx = positions[i * 3] - mx
          const dy = positions[i * 3 + 1] - my
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 1.5) {
            velocities[i].x += (dx / dist) * 0.002 * particleHoverFactor
            velocities[i].y += (dy / dist) * 0.002 * particleHoverFactor
          }
        }
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW)
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
      gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0)

      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf)
      gl.vertexAttribPointer(colLoc, 4, gl.FLOAT, false, 0, 0)

      gl.drawArrays(gl.POINTS, 0, particleCount)
      animRef.current = requestAnimationFrame(render)
    }
    render()

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMouse)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute', inset: 0,
        width: '100%', height: '100%',
        display: 'block', pointerEvents: 'none',
        ...style
      }}
    />
  )
}
