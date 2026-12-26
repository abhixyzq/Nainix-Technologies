export const metalVertex = `
uniform vec2 touch;
uniform float age;
varying vec3 N,P;
varying vec2 local;
void main(){
 vec3 p=position;
 float d=distance(p.xy,touch);
 float spring=exp(-age*2.7)*exp(-16.*abs(d-age*1.25));
 p.z+=spring*.075*cos(17.*age-12.*d);
 N=normalize(normalMatrix*normal);
 P=(modelViewMatrix*vec4(p,1.)).xyz;
 local=p.xy;
 gl_Position=projectionMatrix*vec4(P,1.);
}`
export const metalFragment = `
uniform float time,light,rough,reveal,tone;
varying vec3 N,P;varying vec2 local;
float hash(vec2 p){return fract(sin(dot(p,vec2(85.13,45.22)))*15432.47);}
void main(){
 if(reveal < 1. && length(local)*.44 + hash(floor(local*90.))*.28 > reveal)discard;
 vec3 n=normalize(N),v=normalize(-P);
 vec3 r=reflect(-v,n);
 float edge=pow(1.-max(dot(n,v),0.),3.);
 float s=dot(r,vec3(cos(light),sin(light),.05))+.14*local.y+.075*local.x+.12*sin(time*.6);
 float band=exp(-pow(abs(s-.27)*mix(10.,3.,rough),2.));
 float brush=(hash(floor(local*vec2(34.,760.)))-.5)*.047;
 float lum=.76+.16*sin(4.*s)+.1*local.y+brush;
 vec3 tint=vec3(.38,.93,1.);
 vec3 c=mix(vec3(lum)*vec3(.97,.99,1.),vec3(.025,.036,.042),tone);
 c+=band*mix(.22,.05,tone)+edge*tint*.74;
 c+=vec3(.17,.6,.68)*smoothstep(.16,.9,-n.y)*.7;
 c+=.34*exp(-abs(s+.6)*24.)*(1.-rough);
 gl_FragColor=vec4(c,1.);
}`
export const waterVertex = `
varying vec3 worldP;
uniform float time;
void main(){
 vec3 p=position;
 p.z=.022*sin(2.*p.x+.6*time)*cos(1.5*p.y+.4*time);
 worldP=(modelMatrix*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
}`
export const waterFragment = `
varying vec3 worldP;
uniform sampler2D reflection;
uniform vec2 screen;
uniform float time,power,wash;
float f(vec2 x){
 float h=sin(x.x*1.4+time*.63)*cos(x.y*1.7+time*.45)*.035;
 h+=.016*sin(dot(x,vec2(3.1,2.6))+time)*sin(x.y*3.-time);
 h+=.008*sin(x.y*8.+time+sin(x.x*1.8))+.003*cos(18.*x.y+sin(x.x*4.+time));
 float d=length(x);
 h+=.014*sin(13.*d-time*2.)*exp(-d*.45);
 for(int i=0;i<5;i++){
 float k=float(i);
 float r=distance(x,vec2(cos(k*4.)*2.,sin(k*4.)*1.35));
 float a=mod(time+k*.72,3.6);
 h+=.025*sin(24.*r-6.*a)*exp(-10.*abs(r-.48*a)-.5*a);
 }
 return h*power;
}
void main(){
 vec2 p=worldP.xz;
 float h=f(p);
 vec3 n=normalize(vec3(h-f(p+vec2(.025,0.)),.025,h-f(p+vec2(0.,.025))));
 vec3 v=normalize(cameraPosition-worldP);
 float fresnel=pow(1.-max(dot(n,v),0.),4.);
 vec2 uv=gl_FragCoord.xy/screen;
 vec2 ripple=n.xz*vec2(.038,.052);
 vec4 mirror=texture2D(reflection,clamp(uv+ripple,.001,.999));
 float shine=pow(max(0.,dot(n,normalize(v+normalize(vec3(-.4,.33,-1.))))),48.);
 vec3 color=vec3(.008,.057,.076)+fresnel*vec3(.065,.22,.26);
 color+=shine*vec3(.21,.63,.67)+vec3(.01,.39,.42)*exp(-.34*dot(p,p))*(.38+n.z*1.5);
 color=mix(color,mirror.rgb*.75+vec3(.0,.062,.07),mirror.a*.88);
 color+=vec3(.3,.65,.74)*smoothstep(14.,85.,length(p));
 gl_FragColor=vec4(color,1.-wash);
}`
export const backdrop = `
varying vec2 uv0;
uniform float time,dive,end,lens,zoom;
uniform vec2 anchor;
float hash(vec2 p){return fract(sin(dot(p,vec2(75.3,19.65)))*14932.);}
void main(){
 vec2 delta=(uv0-anchor)*vec2(zoom,1.);
 float r=length(delta);
 vec2 v=uv0+delta*exp(-abs(r-lens*.95)*42.)*.25*sin(3.14159*lens);
 float y=v.y-anchor.y+.065;
 float sky=exp(-abs(y)*7.5);
 vec3 c=vec3(.009,.035,.052)+vec3(.075,.25,.29)*sky+vec3(.34,.51,.55)*exp(-abs(y)*80.);
 c+=vec3(.12,.35,.39)*exp(-12.*r*r);
 float ray=pow(.5+.5*sin(65.*v.x+5.*v.y+time*.17),5.);
 vec3 abyss=vec3(.008,.052,.085)+vec3(.02,.43,.5)*pow(v.y,4.)*(.46+.36*ray)+vec3(.02,.18,.21)*exp(-10.*r*r);
 c=mix(c,abyss,dive);
 vec2 star=v*vec2(360.,220.);
 c+=step(.994,hash(floor(star)))*smoothstep(.45,.04,length(fract(star)-.5))*.55;
 c+=vec3(.08,.34,.39)*exp(-abs(r-lens*.95)*80.)*sin(lens*3.14159);
 c=mix(c,vec3(.9725,.9765,.9647),end);
 gl_FragColor=vec4(c,1.);
}`
