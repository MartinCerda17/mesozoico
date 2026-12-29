import * as T from 'three'
// El enfoque se calcula a partir de la profundidad real de la escena.
export function lens(renderer){
 const rt=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),colorSpace:T.SRGBColorSpace})
 const out=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={rgb:{value:rt.texture},depthTex:{value:rt.depthTexture},res:{value:new T.Vector2()},night:{value:0},wet:{value:0},lightDir:{value:new T.Vector2()}}
 const shader=new T.ShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;
 uniform vec2 res,lightDir;uniform float night,wet;
 uniform sampler2D rgb,depthTex;
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 float dist(vec2 p){return 20.4/(170.-texture2D(depthTex,p).r*169.88);}
 void main(){
  float z=dist(v);
  float blur=clamp(abs(z-14.86)-1.06,0.,3.7);
  float grain=hash(gl_FragCoord.xy);
  float rad=(.39+smoothstep(.03,3.7,blur)*2.6)*min(1.5,res.y/804.);
  if(z>130.)rad=1.04;
  vec3 base=texture2D(rgb,v).rgb;
  vec3 result=base;
  if(rad>.5){
   float start=grain*6.28;
   for(int i=0;i<12;i++){
    float j=float(i),a=start+j*2.4;
    vec2 offset=vec2(cos(a),sin(a))*sqrt((j+1.)/12.);
    result+=texture2D(rgb,v+rad*offset/res).rgb;
   }
   result/=13.;
  }
  vec2 ray=vec2((v.x-.71)*res.x/res.y,v.y-.796);
  float h=length(ray);
  float angle=atan(ray.y,ray.x);
  float shafts=.44+.17*sin(angle*26.)+.22*cos(angle*63.+sin(angle*17.))+.09*cos(angle*113.);
  result+=mix(vec3(1.,.76,.396),vec3(.24,.54,.72),night)*(.19*exp(-6.*h)+.097*exp(-2.93*h)*shafts)*(1.-wet)*mix(.32,1.,smoothstep(14.,19.,z));
  float l=dot(result,vec3(.26,.59,.15));
  result=mix(vec3(l),result,.827);
  result=result*vec3(1.046,.979,.886)+vec3(.001,.004,.005);
  result*=1.14/(1.+.23*result);
  result*=1.-.17*dot(v-.5,v-.5);
  gl_FragColor=vec4(result,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(grain-.5)*.017;
 }`})
 out.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 return (scene,camera,night,wet)=>{
  renderer.getDrawingBufferSize(u.res.value)
  u.night.value=night;u.wet.value=wet
  rt.setSize(u.res.value.x,u.res.value.y)
  renderer.setRenderTarget(rt);renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(out,cam)
 }
}
