import * as T from 'three'
const vertex = `
attribute float _ink;
varying float id;
varying vec3 pos,nrm,loc,localN;
void main(){
 pos=(modelMatrix*vec4(position,1.)).xyz;
 loc=position; localN=normal;
 nrm=mat3(modelMatrix)*normal;
 id=_ink;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`
const fragment = `
varying float id;
varying vec3 pos,nrm,loc,localN;
uniform float silver,lights,pixel;
uniform vec3 palette[23];
float ramp(float a,float v){float w=max(0.003, fwidth(v)*.6);return smoothstep(a-w,a+w,v);}
float roll(float a,float v){return smoothstep(a-.065,a+.065,v);}
float band(float v,float a,float b){return ramp(a,v)-ramp(b,v);}
void main(){
 int m=int(id+.5);
 vec3 N=normalize(nrm+vec3(1e-7)),V=normalize(cameraPosition-pos);
 if(dot(N,V)<0.)N=-N;
 vec3 R=reflect(-V,N);
 float f=1.-abs(dot(N,V)),h=R.y+.085*R.x+.07*sin(3.*R.z+pos.x*1.7)+.025*pos.x;
 vec3 L=normalize(vec3(-.32,.95,.56));
 float d=.15+.83*dot(N,L);
 float key=.22+.32*ramp(-.02,d)+.29*ramp(.36,d)+.26*ramp(.72,d);
 vec3 ink=vec3(.023,.026,.033),chalk=vec3(.995,.991,.956);
 vec3 col=palette[m]*key;
 vec2 p=gl_FragCoord.xy/pixel;
 vec2 q=mat2(.891,-.454,.454,.891)*p;
 float dotField=length(fract(q/3.55)-.5);
 float grain=1.-smoothstep(.15,.26,dotField);
 float stripe=smoothstep(.74,.99,cos((p.x-.63*p.y)*1.74));
 float narrow=band(h,.49,.517)+band(h,-.038,-.012);
 float flash=band(h,.54,.78)*ramp(-.12,R.z+.54*R.x+.38*sin(pos.x*2.3)) + band(h,.87,1.25);
 float edge=pow(f,3.);
 if(m==1){
   vec3 shade=mix(vec3(.046,.052,.067),vec3(.08,.095,.119),roll(-.17,h));
   shade+=vec3(.072,.084,.108)*roll(.015,h)+vec3(.086,.096,.127)*roll(.16,h);
   shade+=vec3(.091,.097,.104)*roll(.314,h);
   shade+=vec3(.099,.11,.114)*roll(.46,h);
   shade*=.59+.41*ramp(-.04,d);
   float belt=band(h,-.58,-.419)*ramp(-.28,N.y)*(.55+.45*ramp(.22,R.x));
   shade+=vec3(.31,.329,.345)*belt;
   shade*=.77;float sword=band(h,.217+.12*R.x,.25+.124*R.x)*ramp(.12,R.z-.8*R.x);
   vec3 pearl=vec3(.385,.415,.443)+vec3(.26,.25,.224)*roll(-.24,h)+.18*roll(.07,h)+.128*roll(.38,h);
   pearl*=.49+.51*min(key,1.);
   pearl-=band(h,-.26,-.126)*.177;
   col=mix(shade,pearl,silver);
   col=mix(col,chalk,clamp(.58*flash+.73*sword+(.4+edge)*narrow+.88*edge,0.,1.));
   col*=1.-(.14+.29*(1.-key))*grain*(1.-flash*.82);
   col*=1.-.32*stripe*(1.-ramp(-.06,h));
   col=mix(col,ink,.65*ramp(.866,f));
 }else if(m==10){
   float g=R.y+.19*R.z-.35*R.x;
   float l=band(g,.08,.41)+band(g,.47,.493)+band(g,.67,.78);
   float wedge=band(R.x-.27*R.z+.22*pos.x,-.78,-.56)+band(R.x-.27*R.z+.22*pos.x,-.53,-.491);
   col=vec3(.044,.06,.08)+vec3(.105,.136,.159)*ramp(.07,g)+vec3(.143,.151,.183)*l;
   col+=vec3(.25,.254,.26)*wedge;
   col+=vec3(.32,.36,.4)*edge;
   col*=1.-.26*grain;
 }else if(m==3){
   // A two-over-two carbon twill. Project in the panel frame so the
   // fibers move with the hinged panels and fade before they alias.
   vec3 weights=abs(normalize(localN+1e-7));
   vec2 uv=weights.y>max(weights.x,weights.z)?loc.xz:weights.x>weights.z?loc.zy:loc.xy;
   vec2 yarn=mat2(.866,-.5,.5,.866)*uv*196.;
   float coverage=1.-smoothstep(.42,1.56,max(fwidth(yarn.x),fwidth(yarn.y)));
   float weft=step(2.,mod(floor(yarn.x)+floor(yarn.y),4.));
   float ridge=sin(3.14159*fract(mix(yarn.x,yarn.y,weft)));
   float weave=mix(.5,ridge*mix(.29,1.,weft),coverage);
   col=vec3(.077,.082,.097)*(.56+.65*key)+vec3(.066,.069,.078)*weave;
   col+=.158*edge+(.073+.06*weave)*band(h,.32,.61)+.032*narrow;
 }else if(m==2){
   col=vec3(.103,.11,.127)*(.52+.54*key)+.066*band(h,.07,.52)+.085*edge;
   col*=1.-.36*grain;
 }else if(m==16){
   // Inscribed honeycomb grille with a narrow polished top bevel.
   vec2 grid=(abs(localN.y)>.62?loc.xz:abs(localN.x)>.46?loc.zy:loc.xy)*43.;
   vec2 stepSize=vec2(1.,1.73205);
   vec2 a=mod(grid,stepSize)-.5*stepSize,b=mod(grid+.5*stepSize,stepSize)-.5*stepSize;
   vec2 cell=dot(a,a)<dot(b,b)?a:b;
   float dist=max(abs(cell.x),dot(abs(cell),vec2(.5,.866)));
   float w=max(.015,.62*fwidth(dist));
   float rim=smoothstep(.41-w,.41+w,dist);
   col=ink*.74+rim*(.083+.12*max(cell.y*2.,0.))+.056*edge;
 }else if(m==0||m==17||m==21){col=palette[m]*(.77+.22*key);}
 else if(m==8){col=chalk;}
 else if(m==9){col=vec3(1.,.784,.01)*(.76+.24*ramp(.09,d))+.09*edge;}
 else if(m==11||m==20){
   float light=smoothstep(abs(loc.z)*.67,abs(loc.z)*.67+.27,lights);
   col=mix(palette[m]*(m==11?.5:.79),vec3(.936,.978,1.),light);
 }else if(m==12){col=mix(vec3(.46,.041,.056),vec3(1.1,.125,.075),lights)+.073*edge;}
 else if(m==13){col=vec3(.067,.089,.117)+.2*band(h,.14,.29)+.13*edge+.06*band(h,.43,.5);}
 else if(m==7||m==19){
   col=vec3(.28,.3,.33)+.4*ramp(-.56,h)-.39*band(h,-.12,.12)+.257*ramp(.26,h)+.4*edge;
 }else{
   col=palette[m]*(.23+.8*key)+.12*edge+.13*band(h,.52,.76);
   col*=1.-.24*grain;
 }
 gl_FragColor=vec4(col,m==10?.78+.21*edge:1.);
}
`
const screen = `
varying vec2 uvp;
uniform sampler2D img,depthMap;
uniform vec2 size;
uniform float px,progress,heat,clock;
uniform vec2 jets[2];
float hash(vec2 a){return fract(52.982*fract(dot(a,vec2(.06711056,.00583715))));}
float dep(vec2 uv){return .035/(1.00035-texture2D(depthMap,uv).r);}
void main(){
 vec2 p=gl_FragCoord.xy/px;
 vec2 t=uvp;
 // Screen-space refraction close to each hot exhaust outlet.
 if(heat>.01){
   for(int i=0;i<2;i++){
     vec2 dist=(uvp-jets[i])*size/px;
     float vapor=exp(-dot(dist,dist)/2370.)*smoothstep(-54.,-4.,dist.y);
     t.x+=vapor*heat*sin(.22*dist.y-9.*clock+sin(.096*dist.x))*.0028;
     t.y+=vapor*heat*cos(.27*dist.x+7.*clock)*.0013;
   }
 }
 float noise=hash(gl_FragCoord.xy);
 float grain=hash(floor(p*.946));
 float d=dep(t);
 vec2 s=px/size;
 float farZ=0.,nearZ=120.;
 for(int i=0;i<8;i++){
   float angle=float(i)*.785398;
   float l=dep(t+vec2(cos(angle),sin(angle))*s*1.23);
   nearZ=min(nearZ,l);farZ=max(farZ,l);
 }
 float bg=step(85.,nearZ);
 float contour=smoothstep(.009,.054,(d-nearZ)/max(.3,d));
 float line=smoothstep(.042,.14,(farZ-d)/d);
 vec3 ink=vec3(.027,.03,.039);
 vec3 c=texture2D(img,t).rgb;
 float rim=max(contour,.81*line);
 vec2 q=mat2(.866,-.5,.5,.866)*p;
 float dist=length((uvp-.5)*vec2(1.225,.82));
 float fleck=hash(floor(p*.29));
 vec3 paper=vec3(.963,.954,.926)+.025*(grain-.5)+.028*(noise-.5)+.008*(fleck-.5);
 paper+=.019-.061*dist*dist;
 float stipple=1.-smoothstep(.045,.23,length(fract(q/4.2)-.5));
 paper-=.11*stipple*smoothstep(.426,.755,dist);
 if(d>85.) c=c+paper*(1.-texture2D(img,t).a);
 c=mix(c,ink,rim*.968);
 c+=.024*(noise-.5);
 if(progress<1.){
   float w=t.x+.075*t.y+.028*sin(t.y*11.)+.008*fleck;
   float phase=progress*2.44-w;
   float shape=1.-bg;
   float bright=dot(c,vec3(.29,.6,.11));
   float outline=clamp(rim+length(fwidth(c))*.76,0.,1.);
   vec3 draft=mix(paper,ink,max(outline,smoothstep(.58,.74,phase)*(1.-bright))*(1.-.23*stipple));
   c=mix(paper,mix(draft,c,smoothstep(.769,1.15,phase)),max(shape,.9*texture2D(img,t).a)*smoothstep(-.19,.06,phase));
 }
 gl_FragColor=vec4(c,1.);
}`
export function press(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  })
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(26, 1, 0.035, 100)
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: 4,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  const u = {
    silver: { value: 0 },
    lights: { value: 1 },
    pixel: { value: 1 },
    palette: { value: [] as T.Vector3[] },
  }
  const paint = new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: u,
    side: T.DoubleSide,
  })
  const tinted = new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: u,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: true,
  })
  tinted.forceSinglePass = true
  const finish = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const pu = {
    img: { value: target.texture },
    depthMap: { value: target.depthTexture },
    size: { value: new T.Vector2() },
    px: u.pixel,
    progress: { value: 1 },
    clock: { value: 0 },
    heat: { value: 0 },
    jets: { value: [new T.Vector2(), new T.Vector2()] },
  }
  finish.add(
    new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: pu,
        depthTest: false,
        depthWrite: false,
        vertexShader: 'varying vec2 uvp;void main(){uvp=uv;gl_Position=vec4(position,1.0);}',
        fragmentShader: screen,
      }),
    ),
  )
  renderer.setClearColor(0, 0)
  const floor = new T.Mesh(
    new T.PlaneGeometry(9, 6),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { lights: u.lights, fade: { value: 1 } },
      vertexShader:
        'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 q;uniform float lights,fade;
   void main(){
    vec2 a=q*vec2(1.,-1.);
    vec2 b=a-vec2(.075,-.062);
    float d=length(pow(abs(b/vec2(2.46,1.048)),vec2(3.)));
    float n=fract(sin(dot(floor(a*vec2(2.,179.)),vec2(13.3,77.1)))*338.49);
    float shadow=1.-smoothstep(.88,1.048,d+.05*n);
    float tire=length((abs(a)-vec2(1.345,.901))*vec2(2.79,4.7));
    shadow=max(shadow,1.-smoothstep(.7,1.12,tire));
    float strokes=a.y*103.+a.x*3.;
    float ink=mix(step(.78,fract(strokes)),.22,smoothstep(.26,.82,fwidth(strokes)));
    shadow+=.33*ink*(1.-smoothstep(.86,1.85,d-.34*n));
    shadow=max(shadow,.15*(1.-smoothstep(1.,2.25,d)));
    // Feather the projected light on the paper and keep the contact shadow intact.
    float forward=-a.x-2.28;
    float spread=.14+.19*max(0.,forward);
    float across=(abs(a.y)-.74)/spread;
    float pool=lights*.68*exp(-across*across)*smoothstep(0.,.41,forward)*(1.-smoothstep(.39,1.85,forward));
    float occlusion=clamp(shadow,0.,1.);
    float lit=pool*(1.-occlusion);
    float alpha=occlusion+lit;
    vec3 floorColor=(vec3(.027,.028,.034)*occlusion+vec3(.972,.989,1.)*lit)/max(.00001,alpha);
    gl_FragColor=vec4(floorColor,alpha*fade);
   }`,
    }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.002
  scene.add(floor)
  const size = (w: number, h: number, dpr: number) => {
    const W = Math.round(w * dpr),
      H = Math.round(h * dpr)
    renderer.setSize(W, H, false)
    target.setSize(W, H)
    pu.size.value.set(W, H)
    u.pixel.value = dpr
    cam.aspect = W / H
    cam.updateProjectionMatrix()
  }
  function render() {
    renderer.setRenderTarget(target)
    renderer.render(scene, cam)
    renderer.setRenderTarget(null)
    renderer.render(finish, ortho)
  }
  return { scene, cam, renderer, size, render, paint, tinted, u, pu, floor }
}
