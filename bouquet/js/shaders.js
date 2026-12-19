const POINT_VS = `
attribute float aPhase;attribute vec3 aPos, aCol, aVec; attribute vec2 aSF;
uniform mat3 uR; uniform float uT, uF, uAsp, uPs, uAlpha, uBias, uHair;
varying vec4 vC;
vec3 flow(vec3 p, float t){
 return vec3(
 sin(p.y*1.9 + t*0.55) + 0.6*sin(p.z*3.1 + p.x*1.3 + t*0.37),
 sin(p.x*2.2 + t*0.47 + 1.7) + 0.6*sin(p.z*2.7 - t*0.41 + p.y*0.9),
 sin(p.x*2.9 + p.y*1.1 + t*0.43) + 0.6*sin(p.y*2.5 - t*0.52));
}
void main(){
 float s = aSF.x, tip = aSF.y;
 vec3 p = uAlpha>0.99 ? aPos/12000.0 : aPos;
 float id=uAlpha==0.5?s:aPhase;
 if(id>0.0 && id<1.0){
  float beat=uT*(0.68+0.32*id)+id*24.0;
  p+=smoothstep(-1.0,0.44,p.y)*vec3(.029*sin(beat),.012*cos(beat*.89),.024*sin(beat+1.6));
 }else if(id==1.0){
  float tail=smoothstep(1.1,1.69,-p.y);
  p+=tail*vec3(.076*sin(uT*1.35+p.x*4.0+p.y*7.0),.014*cos(uT),.09*cos(uT*1.5+p.y*6.0));
 }
 float age=fract(uT/32.0+s+.052);
 if(uAlpha==0.375){
  float f=age*5.2;
  float spin=f*14.0+s*20.0;
  vec3 v=aVec;
  v.yz=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*v.yz;
  v.xy=mat2(cos(spin*.4),sin(spin*.4),-sin(spin*.4),cos(spin*.4))*v.xy;
  p.xz*=1.0+.33*(1.0-exp(-6.0*f));
  p+=vec3(.18*sin(12.0*f),-2.95*f+.09*sin(f*9.0),.09*sin(f*10.0))+v;
 }
 if(uAlpha==0.625){
  p.y=mod(p.y+uT*(.055+.065*s)+2.0,4.0)-2.0;
  p.x+=.12*sin(uT*.68+s*42.0);
 }
 p += 0.045 * flow(p, uT);
 p += 0.012 * flow(p*3.7 + 4.0, uT*1.9);
 p += 0.0011 * vec3(sin(uT*2.3 + s*90.0), cos(uT*2.9 + s*70.0), sin(uT*1.7 + s*50.0));
 vec3 hv = aVec * uHair * (0.7 + 0.5*sin(uT*1.4 + s*40.0));
 hv += length(aVec) * 0.4 * vec3(sin(uT*2.1 + s*61.0), cos(uT*1.7 + s*47.0), sin(uT*1.3 + s*29.0));
 if(tip>0.)p+=hv;
 vec3 q = uR * p;
 float w = 6.0 - q.z;
 gl_Position = vec4(q.x*uF/uAsp, (q.y - 0.15)*uF, (-q.z*0.15 - uBias)*w, w);
 gl_PointSize = uPs * (0.82+0.36*s) * 6.0 / w;
 vC = vec4(aCol, uAlpha * (1.0 - 0.45*tip));
 if(uAlpha==0.625){
  gl_PointSize*=6.0+7.0*s;
  vC.a=(.47+.4*sin(s*78.0+uT*1.8))*(1.0-smoothstep(1.6,2.,abs(p.y)));
 }
 if(uAlpha==0.5){
  gl_PointSize*=3.2+3.1*fract(91.0*p.x);
  vC.a=.62+.26*sin(uT*2.3+p.x*47.0);
 }
 if(uAlpha==0.375)vC.a=smoothstep(0.,.012,age)*(1.-smoothstep(.15,.19,age));
}`;
const POINT_FS = `precision mediump float; varying vec4 vC; uniform highp float uAlpha;
void main(){
 if(uAlpha>0.99){
  vec2 d=gl_PointCoord*2.0-1.0;
  float r=dot(d,d);
  if(r>1.0)discard;
  gl_FragColor=vec4(vC.rgb*(1.09-.18*r),1.);
 }else if(uAlpha==.625||uAlpha==.5){
  vec2 d=gl_PointCoord*2.-1.;
  float r=length(d);
  if(r>1.)discard;
  float light=uAlpha==.625?exp(-6.*r)+.7*exp(-72.*r*r):
    .32*pow(r,4.)+1.2*exp(-48.*dot(d+vec2(.27,.29),d+vec2(.27,.29)))+.42*exp(-30.*abs(r-.76));
  gl_FragColor=vec4(vC.rgb,vC.a*light);
 }else gl_FragColor=vC;
}`;
const TAG_VS = `
attribute vec3 vertex,paint;
uniform mat3 rotation;
uniform vec2 focus;
varying vec3 uv;
void main(){
 vec3 q=rotation*vertex;
 float w=6.-q.z;
 gl_Position=vec4((q.xy-vec2(0.,.15))*focus,-q.z*.15*w,w);
 uv=paint;
}`;
const TAG_FS = `
precision mediump float;
uniform sampler2D paper;
varying vec3 uv;
void main(){
 vec3 col=uv.x<0.?vec3(1.,.76,.43):texture2D(paper,uv.xy).rgb;
 gl_FragColor=vec4(col*uv.z,1.);
}`;
