/** One triangle that covers the whole canvas. */
export const VERTEX_SHADER = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }
`;

/**
 * Draws folds of light on black and refracts them through every glass element.
 *
 * R: stage size in CSS px, T: time in s, S: device pixels per CSS px,
 * K: variant (0 hero, 1 projects, 2 contact), I: intensity 0..1,
 * G: glass boxes as x, y, width, height, Q: their corner radii.
 */
export const FRAGMENT_SHADER = `precision highp float;
uniform vec2 R;uniform float T,S,K,I;uniform vec4 G[4];uniform float Q[4];
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float fold(float d,float sharp,float soft){return d>0.?exp(-d*sharp):exp(d*soft);}
float light(vec2 p,float c){
  float t=T*.11+K*7.3;
  float w=.16*sin(p.x*1.5+t)+.07*sin(p.x*3.4-t*1.3+p.y*1.6)+.035*sin(p.x*6.1+t*1.7);
  float s=0.;
  for(int i=0;i<6;i++){
    float f=float(i);
    float y=p.y-w*(1.+.22*f)-(f-2.3)*.105-.07*sin(p.x*(1.1+.34*f)+t*(.8+.13*f)+f*1.9);
    float m=.5+.5*sin(p.x*(1.5+.4*f)+f*2.4-t*.7);
    s+=fold(y+c*(.004+.006*m),46.-4.*f,5.2+f)*(.12+.88*m*m)*(.62-.05*f);
  }
  return s;
}
vec3 field(vec2 x){
  vec2 u=x/R;float asp=R.x/R.y;float narrow=1.-smoothstep(.6,1.15,asp);
  vec2 p;float env;
  if(K<.5){
    p=(x-vec2(R.x*mix(.80,.62,narrow),R.y*mix(.56,.34,narrow)))/max(R.y*.62,R.x*.42);p=rot(mix(.62,.5,narrow))*p;
    vec2 e=(u-vec2(mix(.86,.8,narrow),mix(.52,.30,narrow)))/vec2(mix(.50,.75,narrow),.52);
    env=exp(-dot(e,e)*1.5);
    vec2 b=(u-vec2(.5,.80))/vec2(.70,.10);env+=.75*exp(-dot(b,b)*1.3);
  }else if(K<1.5){
    p=(x-R*vec2(.42,.60))/max(R.y*.7,R.x*.42);p=rot(-.38)*p;
    vec2 e=(u-vec2(.5,.60))/vec2(.55,.32);env=1.05*exp(-dot(e,e)*1.7);
  }else{
    p=(x-R*vec2(.70,.55))/max(R.y*.9,R.x*.40);p=rot(.3)*p;
    vec2 e=(u-vec2(.74,.55))/vec2(.46,.42);env=.95*exp(-dot(e,e)*1.6);
  }
  vec3 c=vec3(light(p,-1.),light(p,.2),light(p,1.6));
  c*=vec3(.64,.92,1.10);
  c=c*c*.95+c*.17;
  float edge=smoothstep(0.,.10,1.-u.y)*(K<.5?1.:smoothstep(0.,.16,u.y));
  return c*env*edge;
}
float box(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 x=vec2(gl_FragCoord.x,R.y*S-gl_FragCoord.y)/S;
  vec2 o=x;float inside=0.,rim=0.,dim=1.;
  for(int i=0;i<4;i++){
    if(G[i].z<1.)continue;
    vec2 h=G[i].zw*.5,c=G[i].xy+h;float r=Q[i];vec2 p=x-c;float d=box(p,h,r);
    if(d<0.){
      vec2 e=vec2(1.,0.);vec2 n=normalize(vec2(box(p+e.xy,h,r)-box(p-e.xy,h,r),box(p+e.yx,h,r)-box(p-e.yx,h,r))+1e-5);
      float bz=min(34.,min(h.x,h.y)*.5);float k=1.-clamp(-d/bz,0.,1.);
      float curve=1.-sqrt(max(0.,1.-k*k));
      o=x-n*curve*bz*2.6-(x-c)*.10;
      inside=1.;rim=k;
    }else{dim*=1.-.35*exp(-d*.05);}
  }
  vec3 col=field(o);
  if(inside>.5){
    vec3 soft=(field(o+vec2(16.,7.))+field(o+vec2(-14.,10.))+field(o+vec2(2.,-17.))+col)*.25;
    float k=smoothstep(.0,.75,rim);
    col=mix(soft*.58,col*1.8+.014,k);
  }else col*=dim;
  col=1.-exp(-col*1.55*I);
  col+=vec3(5.,5.,7.)/255.;
  col+=(hash(gl_FragCoord.xy)-.5)/170.;
  gl_FragColor=vec4(col,1.);
}`;
