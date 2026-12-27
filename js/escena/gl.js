// Render WebGL2 mínimo para figuras matemáticas. Un solo contexto para todas las figuras:
// cada una se dibuja aquí y se copia a su propio lienzo 2D, así una página con muchas
// figuras no agota los contextos que permite el navegador.

const VS_MALLA = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec2 aUV; layout(location=3) in float aEsc;
uniform mat4 uVP; uniform float uSesgo; out vec3 vPos; out vec3 vNor; out vec2 vUV; out float vEsc;
void main(){ vPos=aPos; vNor=aNor; vUV=aUV; vEsc=aEsc; gl_Position=uVP*vec4(aPos,1.); gl_Position.z-=uSesgo*gl_Position.w; }`;

const FS_MALLA = `#version 300 es
precision highp float;
in vec3 vPos; in vec3 vNor; in vec2 vUV; in float vEsc; out vec4 sal;
uniform vec3 uOjo, uLuz, uFrente, uDorso, uSombra, uColU, uColV, uColR, uPos, uNeg;
uniform vec4 uDom, uRect, uDisco, uCorte; uniform vec2 uPaso, uOrigen; uniform float uGrosor, uFuerza, uAlfa, uBorde, uContorno, uPlano; uniform int uModo, uHayR;
float px(float f){ float g=length(vec2(dFdx(f),dFdy(f))); return g>1e-9 ? abs(f)/g : 1e4; }
float raya(float w,float paso,float ori,float ancho){ if(paso<=0.) return 0.; float q=(w-ori)/paso, g=length(vec2(dFdx(q),dFdy(q)));
  float d=abs(fract(q-.5)-.5)/max(g,1e-9); return (1.-smoothstep(ancho-.5,ancho+.7,d))*(1.-smoothstep(.16,.42,g)); }
void main(){
  if(dot(uCorte.xyz,vPos)>uCorte.w) discard;
  vec3 N=normalize(vNor), V=normalize(uOjo-vPos); float nv=dot(N,V); bool frente=nv>=0.; if(!frente) N=-N;
  vec3 base=frente?uFrente:uDorso;
  if(uModo==1){ float e=clamp(vEsc,-1.,1.); base=mix(base,e>0.?uPos:uNeg,pow(abs(e),.75)*.82); }
  if(uHayR==1){ float m=0.; if(vUV.x>uRect.x&&vUV.x<uRect.y&&vUV.y>uRect.z&&vUV.y<uRect.w) m=1.; base=mix(base,uColR,.42*m); }
  if(uDisco.z>0.){ float r=length(vUV-uDisco.xy)-uDisco.z; base=mix(base,uColR,.4*(1.-smoothstep(-.001,.001,r))); }
  float dif=dot(N,uLuz)*.5+.5; dif=dif*dif*(3.-2.*dif);
  vec3 c=mix(base*uSombra,base,dif); vec3 H=normalize(uLuz+V); c+=vec3(.10)*pow(max(dot(N,H),0.),24.);
  c*=1.-.22*pow(1.-abs(nv),3.);
  c=mix(c,base,uPlano);
  float lu=raya(vUV.y,uPaso.y,uOrigen.y,uGrosor), lv=raya(vUV.x,uPaso.x,uOrigen.x,uGrosor);
  c=mix(c,uColU*(.55+.45*dif),lu*uFuerza); c=mix(c,uColV*(.55+.45*dif),lv*uFuerza);
  float a=uAlfa; if(uAlfa<1.) a=clamp(uAlfa+.75*uFuerza*max(lu,lv)*(1.-uAlfa)+.25*pow(1.-abs(nv),2.)*(1.-uAlfa),0.,1.);
  if(uBorde>0.){ float d=1e4; if(uDom.x>-1e8) d=min(d,px(vUV.x-uDom.x)); if(uDom.y<1e8) d=min(d,px(vUV.x-uDom.y)); if(uDom.z>-1e8) d=min(d,px(vUV.y-uDom.z)); if(uDom.w<1e8) d=min(d,px(vUV.y-uDom.w));
    float b=1.-smoothstep(uBorde-.5,uBorde+.7,d); c=mix(c,uColU*.8,b*.9); a=max(a,b*.9); }
  if(uContorno>0.){ float g=length(vec2(dFdx(nv),dFdy(nv))); if(g>1e-4){ float s=1.-smoothstep(uContorno-.3,uContorno+.9,abs(nv)/g); s*=1.-smoothstep(.12,.3,abs(nv)); c=mix(c,uColU*.75,s*.8); a=max(a,s*.8);} }
  sal=vec4(c*a,a);
}`;

const VS_LINEA = `#version 300 es
precision highp float;
layout(location=0) in vec2 aEsq; layout(location=1) in vec3 aA; layout(location=2) in vec3 aB; layout(location=3) in vec2 aS; layout(location=4) in vec4 aCA; layout(location=5) in vec4 aCB;
uniform mat4 uVP; uniform vec2 uPx; uniform float uAncho, uSesgo, uTapa; out vec3 vP; out vec2 vL; out vec4 vC; out float vS;
void main(){ vec4 a=uVP*vec4(aA,1.), b=uVP*vec4(aB,1.); vec2 sa=a.xy/a.w*uPx*.5, sb=b.xy/b.w*uPx*.5, d=sb-sa; float L=length(d);
  vec2 t=L>1e-4?d/L:vec2(1.,0.), n=vec2(-t.y,t.x); float h=uAncho*.5+1.2; vec4 c=aEsq.x<.5?a:b; float e=h*uTapa; vec2 s=(aEsq.x<.5?sa:sb)+(aEsq.x*2.-1.)*t*e+aEsq.y*n*h;
  gl_Position=vec4(s/(uPx*.5)*c.w,c.z-uSesgo*c.w,c.w); vP=vec3(aEsq.x<.5?-e:L+e,aEsq.y*h,1.)*c.w; vL=vec2(L,0.); vC=aEsq.x<.5?aCA:aCB; vS=aEsq.x<.5?aS.x:aS.y; }`;
const FS_LINEA = `#version 300 es
precision highp float;
in vec3 vP; in vec2 vL; in vec4 vC; in float vS; out vec4 sal; uniform vec4 uColor; uniform float uAncho, uUsaC, uCob; uniform vec2 uRaya;
void main(){ vec2 p=vP.xy/vP.z; float x=clamp(p.x,0.,vL.x), d=length(p-vec2(x,0.)); if(uRaya.x>0.&&mod(vS,uRaya.x+uRaya.y)>uRaya.x) discard;
  float a=1.-smoothstep(uAncho*.5-.6,uAncho*.5+.6,d); vec4 c=uUsaC>.5?vC:uColor; a*=c.a; if(uUsaC>.5) a*=uColor.a; if(a<.01) discard; sal=uCob>.5?vec4(c.rgb,a):vec4(c.rgb*a,a); }`;

const VS_PUNTO = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; uniform mat4 uVP; uniform float uTam, uSesgo;
void main(){ gl_Position=uVP*vec4(aPos,1.); gl_Position.z-=uSesgo*gl_Position.w; gl_PointSize=uTam+3.; }`;
const FS_PUNTO = `#version 300 es
precision highp float;
uniform vec4 uColor, uAro; uniform float uTam; out vec4 sal;
void main(){ float d=length(gl_PointCoord-.5)*(uTam+3.), r=uTam*.5; float a=1.-smoothstep(r-.6,r+.6,d); if(a<.01) discard; vec4 c=mix(uColor,uAro,smoothstep(r-uAro.a*2.-.6,r-uAro.a*2.+.4,d)*step(.001,uAro.a)); a*=uColor.a; sal=vec4(c.rgb*a,a); }`;

const VS_CONO = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; uniform mat4 uVP; uniform vec3 uPunta, uE1, uE2, uE3; uniform float uSesgo; out vec3 vN;
void main(){ vec3 p=uPunta+aPos.x*uE1+aPos.y*uE2+aPos.z*uE3; vec3 q=aPos.x*uE1+aPos.y*uE2; float l=length(q); vN=(l>1e-7?q/l:vec3(0.))+.35*normalize(uE3); gl_Position=uVP*vec4(p,1.); gl_Position.z-=uSesgo*gl_Position.w; }`;
const FS_CONO = `#version 300 es
precision highp float;
in vec3 vN; uniform vec4 uColor; uniform vec3 uLuz; out vec4 sal;
void main(){ float d=.82+.18*dot(normalize(vN),uLuz); sal=vec4(uColor.rgb*d*uColor.a,uColor.a); }`;

let gl = null, lienzo = null, prog = {}, formas = {}, generacion = 0, falla = null;
export const hayGL = () => { iniciar(); return !!gl; };
export const generacionGL = () => generacion;

function compilar(vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}
function preparar() {
  generacion++;
  prog = { malla: compilar(VS_MALLA, FS_MALLA), linea: compilar(VS_LINEA, FS_LINEA), punto: compilar(VS_PUNTO, FS_PUNTO), cono: compilar(VS_CONO, FS_CONO) };
  const esq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, esq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const c = [], M = 16; for (let i = 0; i < M; i++) { const a = 2 * Math.PI * i / M, b = 2 * Math.PI * (i + 1) / M; c.push(0, 0, 0, Math.cos(a), Math.sin(a), -1, Math.cos(b), Math.sin(b), -1, .001, 0, -1, Math.cos(b), Math.sin(b), -1, Math.cos(a), Math.sin(a), -1); }
  const cono = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cono); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(c), gl.STATIC_DRAW);
  const vCono = gl.createVertexArray(); gl.bindVertexArray(vCono); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  formas = { esq, vCono, nCono: c.length / 3, msaa: gl.getParameter(gl.SAMPLES) > 1 };
}
function iniciar() {
  if (gl || falla) return;
  try {
    lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 16;
    gl = lienzo.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('sin WebGL2');
    preparar();
    lienzo.addEventListener('webglcontextlost', e => e.preventDefault());
    lienzo.addEventListener('webglcontextrestored', () => { preparar(); document.dispatchEvent(new CustomEvent('gl-restaurado')); });
  } catch (e) { falla = e; gl = null; console.warn('WebGL2 no disponible:', e.message); }
}

// ---- geometría en la GPU; cada objeto guarda sus datos y se vuelve a subir si se pierde el contexto ----
export class BufferMalla {
  constructor() { this.gen = 0; this.sucio = false; }
  poner(m) { this.m = m; this.sucio = true; }
  subir() {
    const nuevo = this.gen !== generacion;
    if (nuevo) { this.vao = gl.createVertexArray(); this.b = [0, 1, 2, 3, 4].map(() => gl.createBuffer()); this.gen = generacion; this.idxSubido = null; }
    if (!nuevo && !this.sucio) return; const m = this.m; gl.bindVertexArray(this.vao);
    [[m.pos, 3], [m.nor, 3], [m.uv, 2], [m.esc, 1]].forEach(([d, s], i) => {
      if (!d) { gl.disableVertexAttribArray(i); gl.vertexAttrib4f(i, 0, 0, 0, 0); return; }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.b[i]); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 0, 0);
    });
    if (this.idxSubido !== m.idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.b[4]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW); this.idxSubido = m.idx; }
    gl.bindVertexArray(null); this.sucio = false;
  }
  soltar() { if (gl && this.gen === generacion && this.vao) { this.b.forEach(b => gl.deleteBuffer(b)); gl.deleteVertexArray(this.vao); } this.gen = 0; }
}
export class BufferLinea {
  constructor() { this.gen = 0; this.n = 0; }
  /** p: Float32Array de 3m coordenadas; NaN corta la línea. col: Float32Array de 4m opcional. */
  poner(p, col) {
    const m = p.length / 3, d = new Float32Array(Math.max(0, m - 1) * 16); let q = 0, s = 0;
    for (let i = 0; i + 1 < m; i++) {
      const a = 3 * i, b = a + 3; if (!(p[a] === p[a]) || !(p[b] === p[b])) continue;
      const l = Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]);
      for (let j = 0; j < 3; j++) { d[q + j] = p[a + j]; d[q + 3 + j] = p[b + j]; } d[q + 6] = s; s += l; d[q + 7] = s;
      if (col) for (let j = 0; j < 4; j++) { d[q + 8 + j] = col[4 * i + j]; d[q + 12 + j] = col[4 * i + 4 + j]; } q += 16;
    }
    this.d = d.subarray(0, q); this.n = q / 16; this.sucio = true; this.usaC = !!col;
  }
  subir() {
    const nuevo = this.gen !== generacion;
    if (nuevo) {
      this.vao = gl.createVertexArray(); this.b = gl.createBuffer(); this.gen = generacion; gl.bindVertexArray(this.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, formas.esq); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.b); [[1, 3, 0], [2, 3, 12], [3, 2, 24], [4, 4, 32], [5, 4, 48]].forEach(([l, s, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 64, o); gl.vertexAttribDivisor(l, 1); });
      gl.bindVertexArray(null);
    }
    if (nuevo || this.sucio) { gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, this.d, gl.DYNAMIC_DRAW); this.sucio = false; }
  }
  soltar() { if (gl && this.gen === generacion && this.vao) { gl.deleteBuffer(this.b); gl.deleteVertexArray(this.vao); } this.gen = 0; }
}

const NADA = [1e9, 1e9, 1e9, 1e9];
/** Dibuja una lista de objetos y copia el resultado en ctx (lienzo 2D de w x h píxeles). */
export function pintar(ctx, w, h, cam, objetos, fondo) {
  iniciar(); if (!gl) return false;
  if (lienzo.width < w || lienzo.height < h) { lienzo.width = Math.max(lienzo.width, w); lienzo.height = Math.max(lienzo.height, h); }
  gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h);
  gl.clearColor(fondo[0], fondo[1], fondo[2], 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE);
  const vis = objetos.filter(o => o.visible), mallas = vis.filter(o => o.tipo === 'malla' && o.buf.m), lineas = vis.filter(o => o.tipo === 'linea' && o.buf.n), puntos = vis.filter(o => o.tipo === 'punto' && o.p), conos = vis.filter(o => o.tipo === 'flecha' && o.punta);
  const comun = q => { gl.useProgram(q.p); gl.uniformMatrix4fv(q.u.uVP, false, cam.vp); if (q.u.uLuz) gl.uniform3fv(q.u.uLuz, cam.luz); if (q.u.uPx) gl.uniform2f(q.u.uPx, w, h); return q.u; };

  const malla = (o, u) => {
    o.buf.subir(); const e = o.estilo;
    gl.uniform3fv(u.uFrente, e.frente); gl.uniform3fv(u.uDorso, e.dorso); gl.uniform3fv(u.uSombra, e.sombra); gl.uniform3fv(u.uColU, e.colU); gl.uniform3fv(u.uColV, e.colV);
    gl.uniform3fv(u.uPos, e.pos || e.frente); gl.uniform3fv(u.uNeg, e.neg || e.frente); gl.uniform1i(u.uModo, e.escalar ? 1 : 0);
    gl.uniform2fv(u.uPaso, e.paso); gl.uniform2fv(u.uOrigen, e.origen); gl.uniform1f(u.uGrosor, e.grosor * cam.dpr); gl.uniform1f(u.uFuerza, e.fuerza); gl.uniform1f(u.uAlfa, e.alfa); gl.uniform1f(u.uSesgo, e.sesgo || 0);
    gl.uniform1f(u.uBorde, e.borde * cam.dpr); gl.uniform4fv(u.uDom, e.dom); gl.uniform1f(u.uContorno, e.contorno * cam.dpr); gl.uniform1f(u.uPlano, e.plano || 0);
    gl.uniform1i(u.uHayR, e.rect ? 1 : 0); gl.uniform4fv(u.uRect, e.rect || NADA); gl.uniform4fv(u.uDisco, e.disco || [0, 0, 0, 0]); gl.uniform3fv(u.uColR, e.colR || e.frente); gl.uniform4fv(u.uCorte, e.corte || [0, 0, 0, 1]);
    gl.bindVertexArray(o.buf.vao); gl.drawElements(gl.TRIANGLES, o.buf.m.idx.length, gl.UNSIGNED_INT, 0);
  };
  const conMallas = lista => { if (!lista.length) return null; const u = comun(prog.malla); gl.uniform3fv(u.uOjo, cam.ojo); return u; };

  // 1. superficies opacas
  const op = mallas.filter(o => o.estilo.alfa >= 1), tr = mallas.filter(o => o.estilo.alfa < 1); let u = conMallas(op); op.forEach(o => malla(o, u));

  // 2. líneas: halo, parte oculta (atenuada) y parte visible
  const cobertura = b => { if (!formas.msaa) b = false; if (b) { gl.disable(gl.BLEND); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.colorMask(true, true, true, false); } else { gl.enable(gl.BLEND); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.colorMask(true, true, true, true); } return b; };
  const linea = (o, u, ancho, color, sesgo, raya, cob = false, tapa = 1) => {
    o.buf.subir(); gl.uniform1f(u.uTapa, tapa); gl.uniform1f(u.uCob, cobertura(cob) ? 1 : 0); gl.uniform1f(u.uAncho, ancho * cam.dpr); gl.uniform4fv(u.uColor, color); gl.uniform1f(u.uSesgo, sesgo); gl.uniform1f(u.uUsaC, o.buf.usaC && color.usa !== false ? 1 : 0);
    gl.uniform2fv(u.uRaya, raya ? [raya[0] * cam.mundoPorPx, raya[1] * cam.mundoPorPx] : [0, 0]); gl.bindVertexArray(o.buf.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o.buf.n);
  };
  const S = cam.sesgo;
  const pasarLineas = () => {
    if (lineas.length) {
      u = comun(prog.linea);
      gl.depthFunc(gl.GREATER); gl.depthMask(false);
      for (const o of lineas) if (o.estilo.oculta > 0) linea(o, u, o.estilo.ancho * .8, [...o.estilo.color, o.estilo.oculta * o.estilo.alfa], S * (o.estilo.capa || 1), [5, 4]);
      gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
      for (const o of lineas) if (o.estilo.halo) { const c = [...fondo, 1]; c.usa = false; linea(o, u, o.estilo.ancho + 5, c, -S * 6, null, true, 0); }
      for (const o of lineas) linea(o, u, o.estilo.ancho, [...o.estilo.color, o.estilo.alfa], S * (o.estilo.capa || 1), o.estilo.raya, o.estilo.alfa > .99);
      cobertura(false);
    }
    if (conos.length) {
      u = comun(prog.cono); gl.bindVertexArray(formas.vCono);
      const cono = (o, alfa) => { const { punta, e1, e2, e3, estilo } = o; gl.uniform3fv(u.uPunta, punta); gl.uniform3fv(u.uE1, e1); gl.uniform3fv(u.uE2, e2); gl.uniform3fv(u.uE3, e3); gl.uniform4fv(u.uColor, [...estilo.color, alfa]); gl.uniform1f(u.uSesgo, S * 1.5); gl.drawArrays(gl.TRIANGLES, 0, formas.nCono); };
      gl.depthFunc(gl.GREATER); gl.depthMask(false); conos.forEach(o => o.estilo.oculta > 0 && cono(o, o.estilo.oculta)); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); conos.forEach(o => cono(o, 1));
    }
    if (puntos.length) {
      u = comun(prog.punto); if (!formas.pt) { formas.pt = gl.createBuffer(); formas.vPt = gl.createVertexArray(); } if (formas.genPt !== generacion) { formas.pt = gl.createBuffer(); formas.vPt = gl.createVertexArray(); formas.genPt = generacion; gl.bindVertexArray(formas.vPt); gl.bindBuffer(gl.ARRAY_BUFFER, formas.pt); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); }
      gl.bindVertexArray(formas.vPt); gl.bindBuffer(gl.ARRAY_BUFFER, formas.pt);
      for (const o of puntos) {
        const d = o.p.length === 3 && typeof o.p[0] === 'number' ? new Float32Array(o.p) : o.p instanceof Float32Array ? o.p : new Float32Array(o.p.flat()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
        gl.uniform1f(u.uTam, o.estilo.tam * cam.dpr); gl.uniform1f(u.uSesgo, S * 2.4); gl.uniform4fv(u.uAro, o.estilo.aro ? [...fondo, cam.dpr * .8] : [0, 0, 0, 0]);
        if (o.estilo.oculta > 0) { gl.depthFunc(gl.GREATER); gl.depthMask(false); gl.uniform4fv(u.uColor, [...o.estilo.color, o.estilo.oculta]); gl.drawArrays(gl.POINTS, 0, d.length / 3); }
        gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.uniform4fv(u.uColor, [...o.estilo.color, 1]); gl.drawArrays(gl.POINTS, 0, d.length / 3);
      }
    }
  };
  pasarLineas();

  // 3. superficies translúcidas, de atrás hacia delante; en cada una primero las caras traseras
  if (tr.length) {
    tr.sort((a, b) => (b.orden ?? cam.prof(b.centro)) - (a.orden ?? cam.prof(a.centro)));
    gl.depthMask(false); u = conMallas(tr); gl.enable(gl.CULL_FACE);
    for (const o of tr) { gl.cullFace(gl.FRONT); malla(o, u); gl.cullFace(gl.BACK); malla(o, u); }
    gl.disable(gl.CULL_FACE); gl.depthMask(true);
  }
  gl.bindVertexArray(null);
  ctx.globalCompositeOperation = 'copy'; ctx.drawImage(lienzo, 0, lienzo.height - h, w, h, 0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
  return true;
}
