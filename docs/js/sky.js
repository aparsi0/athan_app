/* Athan Web: the living sky. Computed for the user's place and minute, always facing the Qibla.
   Replaces the painted scene (scene.js). Public interface is the same: Scene.init(), Scene.setTimes(mins),
   plus Scene.setPlace(lat, lon). */
(function(){
'use strict';
const FS_SRC="\nprecision highp float;\nuniform vec2 uRes;uniform float uT;uniform vec3 uSun;uniform vec3 uMoon;uniform float uPhase;uniform float uSid;uniform vec3 uAxis;uniform float uCloud;uniform vec2 uLook;uniform float uZoom;uniform vec3 uPl[5];uniform vec3 uPlC[5];uniform vec3 uSt[15];\nconst vec3 bR=vec3(.06,.14,.34);\nfloat hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\nfloat noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}\nvec2 hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy)*2.-1.;}\nfloat gnoise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);return .5+.8*mix(mix(dot(hash2(i),f),dot(hash2(i+vec2(1.,0.)),f-vec2(1.,0.)),u.x),mix(dot(hash2(i+vec2(0.,1.)),f-vec2(0.,1.)),dot(hash2(i+vec2(1.,1.)),f-vec2(1.,1.)),u.x),u.y);}\nconst mat2 RM=mat2(1.62,1.18,-1.18,1.62);\nfloat fbmc(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*gnoise(p);p=RM*p+vec2(17.,9.);a*=.5;}return s;}\nfloat fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*noise(p);p=RM*p+vec2(17.,9.);a*=.5;}return s;}\nfloat fbm3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*noise(p);p=RM*p+vec2(5.,13.);a*=.5;}return s;}\nfloat ridge1(float x,float sd){float s=0.,a=.5;for(int i=0;i<6;i++){float n=noise(vec2(x,sd));s+=a*(1.-abs(2.*n-1.));x=x*2.1+3.7;sd+=11.3;a*=.5;}return s;}\nfloat below(){return clamp(-uSun.y/.31,0.,1.);}\nfloat twi(){return exp(-below()*6.5);}\nvec3 sunLight(){float am=1./(max(uSun.y,0.)+.06);return exp(-vec3(.04,.16,.36)*(am*.36+below()*9.))*twi()*1.3;}\nvec3 atm(vec3 rd){\n float y=max(rd.y,0.),mu=dot(rd,uSun),amV=1./(y+.09),amS=1./(max(uSun.y,0.)+.06);\n vec3 Ts=exp(-vec3(.035,.17,.40)*(amS*.42+below()*8.)*mix(1.,.2,sqrt(y))),Tv=exp(-bR*amV*.3);\n float b=below(),toward=.5+.5*dot(normalize(rd.xz+1e-4),normalize(uSun.xz+1e-4));\n float I=twi()*mix(1.,.3+2.2*toward*toward,b)*(1.+2.5*b);\n vec3 ray=(1.-Tv)*Ts*(.6+.45*mu*mu)*6.;\n float g=.8,hg=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);\n vec3 mie=Ts*hg*.007*min(amV,8.);\n vec3 col=(ray+mie)*I;\n float lowS=1.-smoothstep(0.,.3,abs(uSun.y+.03));\n float anti=pow(max(-dot(normalize(rd.xz+1e-4),normalize(uSun.xz+1e-4)),0.),3.),sAlt=degrees(asin(clamp(uSun.y,-1.,1.))),vAlt=degrees(asin(clamp(rd.y,0.,1.)));\n float tmask=smoothstep(-9.,-2.,sAlt)*(1.-smoothstep(0.,4.,sAlt)),bc=max(2.5,-sAlt+3.5);\n col+=vec3(.26,.075,.14)*exp(-pow((vAlt-bc)/3.8,2.))*anti*tmask*.9;col*=1.-.35*anti*tmask*smoothstep(bc-1.,bc-5.,vAlt);\n col+=vec3(.75,.22,.42)*lowS*(.05+.1*toward)*exp(-y*3.)*twi()*4.+vec3(.2,.1,.42)*lowS*.035*smoothstep(.1,.7,y);\n float ml=max(uMoon.y,0.)*(.5-.5*cos(uPhase*6.2832));\n col+=vec3(.004,.007,.016)*(1.+.8*(1.-y))*(1.+2.5*ml);\n return col;}\nvec3 rotA(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}\nvec3 stars(vec3 rd){\n float nf=smoothstep(.2,.7,below());if(nf<=0.)return vec3(0.);\n vec3 d=rotA(rd,uAxis,uSid);vec2 g=vec2(atan(d.z,d.x),asin(clamp(d.y,-1.,1.)))*70.;\n vec2 id=floor(g),f=fract(g)-.5;float h=hash(id);if(h<.93)return vec3(0.);\n vec2 o=(vec2(hash(id+3.1),hash(id+7.7))-.5)*.7;float r=length(f-o);\n float mag=pow((h-.93)/.07,3.);float tw=.75+.25*sin(uT*3.+h*90.);\n float s=smoothstep(.09+.07*mag,0.,r)*(.25+1.6*mag)*tw;\n vec3 tint=mix(vec3(1.,.85,.7),vec3(.75,.85,1.),hash(id+1.3));\n return tint*s*nf*smoothstep(0.,.12,rd.y);}\nvec3 bodies(vec3 rd){\n vec3 c=vec3(0.);float nf=smoothstep(.12,.6,below()),np=smoothstep(-.02,.28,below()),hz=smoothstep(0.,.06,rd.y);\n for(int i=0;i<15;i++){float r=length(rd-uSt[i]);c+=vec3(.9,.94,1.)*(smoothstep(.0024,.0005,r)*1.5+exp(-r*420.)*.16)*nf;}\n for(int i=0;i<5;i++){float r=length(rd-uPl[i]);c+=uPlC[i]*(smoothstep(.003,.0007,r)*2.4+exp(-r*300.)*.3)*np;}\n return c*hz;}\nvec4 moon(vec3 rd,out vec3 glowc){\n glowc=vec3(0.);float c=dot(rd,uMoon);if(c<.9||uMoon.y<-.04)return vec4(0.);\n vec3 up=vec3(0.,1.,0.),rx=normalize(cross(up,uMoon)),ry=cross(uMoon,rx);\n vec2 p=vec2(dot(rd,rx),dot(rd,ry))/.027;float r=length(p);\n float ill=.5-.5*cos(uPhase*6.2832),day=1.-smoothstep(0.,.5,below());\n glowc=vec3(.7,.8,1.)*(exp(-r*1.1)*.05+exp(-r*.25)*.012)*ill*mix(1.,.15,day);\n if(r>=1.)return vec4(0.);\n float z=sqrt(1.-r*r);vec2 sp=p/(1.+z)*2.2;\n float mare=smoothstep(.42,.62,fbm(sp*1.6+9.)),e=.035;\n float b0=fbm(sp*5.+2.),bx=fbm(sp*5.+2.+vec2(e,0.))-b0,by=fbm(sp*5.+2.+vec2(0.,e))-b0;\n float rp=.0135*uRes.y*uZoom,kb=smoothstep(18.,80.,rp);vec3 nl=normalize(vec3(p.x-bx*7.*kb,p.y-by*7.*kb,z));\n vec3 nw=normalize(rx*nl.x+ry*nl.y-uMoon*nl.z);\n float lit=smoothstep(-.04,.2,dot(nw,uSun))*max(dot(nw,uSun),0.)*1.25+smoothstep(-.02,.05,dot(nw,uSun))*.12;\n vec3 alb=mix(vec3(.93,.91,.85),vec3(.5,.5,.52),mare)*(.82+.36*mix(.5,b0,kb));\n vec3 col=alb*(lit*1.25+.035)*mix(1.,.82,pow(1.-z,2.));\n float a=smoothstep(1.,1.-max(.035,1.6/rp),r);\n return vec4(col*mix(1.,.45,day),a*mix(1.,.7,day));}\nvec4 sunBall(vec3 rd,vec3 sl){\n float c=dot(rd,uSun);if(c<.99||rd.y<0.)return vec4(0.);\n vec3 up=vec3(0.,1.,0.),rx=normalize(cross(up,uSun)),ry=cross(uSun,rx);\n vec2 p=vec2(dot(rd,rx),dot(rd,ry))/.024;float r=length(p);if(r>=1.)return vec4(0.);\n float z=sqrt(1.-r*r),limb=.42+.58*z,gran=.94+.12*fbm(p*9.+uT*.05);\n vec3 tint=mix(vec3(1.,.72,.42),vec3(1.,.97,.9),z);\n return vec4(sl*tint*limb*gran*46.,smoothstep(1.,.95,r));}\nvec3 clouds(vec3 rd,vec3 col,vec3 sl){\n if(rd.y<.012||uCloud<=0.)return col;\n vec2 uv=rd.xz/(rd.y+.09)*.55+vec2(uT*.012,uT*.004);uv+=.5*(vec2(gnoise(uv*.5+3.),gnoise(uv*.5+11.))+.5*vec2(gnoise(uv*1.1+5.),gnoise(uv*1.1+17.))-.75);\n float d=fbmc(uv*1.15)+.26*fbmc(uv*4.3+3.);\n float lo=.84-.34*uCloud;float dens=smoothstep(lo,lo+.4,d);dens*=dens*(3.-2.*dens);\n float mu=dot(rd,uSun);\n vec3 amb=atm(vec3(0.,1.,0.))*1.3+atm(normalize(vec3(-uSun.x,.25,-uSun.z)))*.5;\n if(dens>0.){float dl=fbmc((uv+normalize(uSun.xz+1e-4)*.16)*1.15)+.26*fbmc((uv+uSun.xz*.16)*4.3+3.);\n  float lit=clamp(.55+(d-dl)*3.2,0.,1.)*(1.-.45*dens);\n  float puff=fbmc(uv*9.+5.);lit*=.74+.52*puff;dens*=.86+.28*puff;\n  vec3 c=amb*(.38+.62*lit)+sl*(lit*1.7+.2)*mix(1.,1.7,pow(max(mu,0.),6.));\n  c=mix(c,c*vec3(.5,.54,.62),dens*dens*(1.-lit)*.8);\n  c+=sl*pow(max(mu,0.),24.)*(1.-dens)*2.;\n  float fade=smoothstep(.012,.14,rd.y);\n  col=mix(col,c,dens*fade*.93);}\n vec2 u2=rd.xz/(rd.y+.05)*.22+vec2(uT*.004,0.);\n float ci=smoothstep(.5,.85,fbmc(u2*vec2(1.,3.)+20.))*.35*min(uCloud+.3,1.);\n col=mix(col,amb*.6+sl*1.3,ci*smoothstep(.02,.2,rd.y));\n float az=atan(rd.x,-rd.z);float band=smoothstep(.5,.78,fbm(vec2(az*2.2+uT*.002,rd.y*46.)))*exp(-rd.y*13.)*smoothstep(0.,.02,rd.y)*uCloud;\n col=mix(col,amb*.5+sl*(1.+2.*pow(max(mu,0.),4.)),band*.55);\n return col;}\nvec4 layer(float a,float e,float fr,float sd,float am,float vw,float fog,vec3 sl,vec3 amb,vec3 hz){\n float v=mix(.12,1.,smoothstep(vw*.3,vw,abs(a-.08)))*(1.-.88*smoothstep(3.14-vw,3.1,abs(a)));\n float h=am*v*(ridge1(a*fr,sd)+.05*(1.-abs(2.*noise(vec2(a*fr*23.,sd+5.))-1.))+.022*(1.-abs(2.*noise(vec2(a*fr*61.,sd+9.))-1.)))-.004;\n float near=1.-smoothstep(.1,.4,fog);h+=near*.006*(abs(fract(a*fr*95.)-.5)+.6*abs(fract(a*fr*211.+.3)-.5))*smoothstep(.0,.05,h);\n float al=smoothstep(h+.001,h-.004,e);if(al<=0.)return vec4(0.);\n float h2=am*v*(.5*(1.-abs(2.*noise(vec2((a+.03)*fr,sd))-1.))+.25*(1.-abs(2.*noise(vec2((a+.03)*fr*2.1+3.7,sd+11.3))-1.)));float h1=am*v*(.5*(1.-abs(2.*noise(vec2(a*fr,sd))-1.))+.25*(1.-abs(2.*noise(vec2(a*fr*2.1+3.7,sd+11.3))-1.)));float s=(h2-h1)/.03;\n vec2 q=vec2(a*17.+sd,e*17.+h*9.);float d0=fbm3(q),dx=fbm3(q+vec2(.09,0.))-d0,dy=fbm3(q+vec2(0.,.09))-d0;\n float q2=fbm3(q*3.1+7.);\n float gul=1.-abs(2.*noise(vec2(a*fr*11.+sd+d0*2.,e*60.+h*30.))-1.);\n vec3 n=normalize(vec3(-s*.55-dx*9.,1.,.85-dy*9.));\n float diff=max(dot(n,uSun),0.),rim=pow(clamp(1.-(h-e)/max(h,.001)*6.,0.,1.),2.)*max(-uSun.z,0.)*.5;\n float rel=e/max(am*v*.72,.001);\n vec3 forest=mix(vec3(.022,.04,.024),vec3(.03,.085,.03),near),rock=mix(vec3(.12,.105,.092),vec3(.075,.11,.06),near*.7),scree=vec3(.17,.155,.14);\n vec3 alb=mix(forest,rock,smoothstep(.22,.55,rel+d0*.5-.25));\n alb=mix(alb,scree,smoothstep(.55,.9,rel+q2*.3-.15)*.6);\n alb*=(.8+.4*q2)*(.62+.5*gul);\n float snow=smoothstep(.62,.9,rel+d0*.35)*smoothstep(.07,.11,e)*smoothstep(.25,.5,fog)*(.75+.25*q2);\n alb=mix(alb,vec3(.8,.83,.9),snow*.9);\n float ao=(.5+.5*smoothstep(.3,.62,d0))*(.8+.2*gul);\n vec3 c=alb*(sl*(diff*2.5+rim)+amb*.95*ao);\n float wisp=smoothstep(.42,.7,fbm3(vec2(a*5.+uT*.008+sd,e*26.)))*exp(-max(e,0.)*22.)*.28;\n float f=fog+(1.-fog)*(exp(-max(e,0.)*26.)*.42+wisp);\n return vec4(mix(c,hz,clamp(f,0.,1.)),al);}\nvec3 land(vec3 rd,vec3 col,vec3 sl){\n float a=atan(rd.x,-rd.z),e=rd.y/length(rd.xz);if(e>.5)return col;\n vec3 amb=atm(vec3(0.,1.,0.))*1.6+vec3(.003,.004,.008);\n vec3 hz=atm(normalize(vec3(rd.x,.03,rd.z)));\n vec4 L;\n L=layer(a,e,6.2,80.,.10,.22,.58,sl,amb,hz);col=mix(col,L.rgb,L.a);\n L=layer(a,e,4.4,47.,.15,.34,.4,sl,amb,hz);col=mix(col,L.rgb,L.a);\n L=layer(a,e,3.1,21.,.21,.50,.2,sl,amb,hz);col=mix(col,L.rgb,L.a);\n L=layer(a,e,2.3,3.,.30,.74,.05,sl,amb,hz);col=mix(col,L.rgb,L.a);\n return col;}\nvec3 skyScene(vec3 rd,vec3 sl){\n vec3 col=atm(rd);\n col+=stars(rd);col+=bodies(rd);\n float mu=dot(rd,uSun);\n vec3 mg;vec4 mn=moon(rd,mg);col=mix(col,mn.rgb,mn.a)+mg;\n vec4 sb=sunBall(rd,sl);col=mix(col,sb.rgb,sb.a);\n col=clouds(rd,col,sl);\n col=land(rd,col,sl);\n return col;}\nfloat wv(vec2 p){float s=.11*sin(dot(p,vec2(.29,.96))*2.6+uT*.8)+.06*sin(dot(p,vec2(-.37,.93))*6.5+uT*1.3)+.03*sin(dot(p,vec2(.8,-.6))*15.-uT*1.7);\n return s+.7*fbm3(p*vec2(.9,2.6)+vec2(uT*.22,uT*.1))+.35*fbm3(p*vec2(3.,7.)-vec2(uT*.3,0.));}\nvoid main(){\n vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;\n vec2 sp2=vec2(uv.x*.8,uv.y*.8+.2)/uZoom;float sr2=dot(sp2,sp2);vec3 rc0=vec3(sp2*4.,sr2-4.)/(4.+sr2);float cp=cos(uLook.y),sp=sin(uLook.y),cy=cos(uLook.x),sy=sin(uLook.x);\n float f0=-rc0.z,yw=rc0.y*cp+f0*sp,fw=f0*cp-rc0.y*sp;vec3 rd=vec3(rc0.x*cy+fw*sy,yw,-(fw*cy-rc0.x*sy));\n vec3 sl=sunLight();vec3 col;\n if(rd.y>=0.){col=skyScene(rd,sl);}\n else{\n  float t=1./(-rd.y);vec2 p=rd.xz*t;float k=.22/(1.+t*.12);const float E=.06;\n  float w0=wv(p);vec3 n=normalize(vec3((w0-wv(p+vec2(E,0.)))*k/E*.1,1.,(w0-wv(p+vec2(0.,E)))*k/E*.1));\n  vec3 rf=reflect(rd,n);rf.y=abs(rf.y)+.002;rf=normalize(rf);\n  vec3 rc=skyScene(rf,sl);\n  rc+=sl*pow(max(dot(rf,uSun),0.),500.)*30.*step(-.03,uSun.y);\n  float fr=mix(.3,1.,pow(1.-max(dot(-rd,n),0.),4.));\n  vec3 deep=atm(vec3(0.,1.,0.))*.35+vec3(.002,.004,.007);\n  col=mix(deep,rc*.9,fr);\n  vec3 hz=atm(normalize(vec3(rd.x,.02,rd.z)));\n  col=mix(col,hz,exp(rd.y*55.)*.5);\n }\n vec3 hz2=atm(normalize(vec3(rd.x,.02,rd.z)));\n col=mix(col,hz2*1.02,exp(-abs(rd.y)*70.)*.28);\n col*=1.05;col=clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.);\n col=pow(col,vec3(1./2.2));\n float lum=dot(col,vec3(.299,.587,.114));col=clamp(mix(vec3(lum),col,1.12),0.,1.);\n vec2 q=gl_FragCoord.xy/uRes;col*=.86+.14*pow(16.*q.x*q.y*(1.-q.x)*(1.-q.y),.25);\n col+=(hash(gl_FragCoord.xy+uT)-.5)/255.;\n col+=(hash(gl_FragCoord.xy+fract(uT)*37.)-.5)/160.;\n gl_FragColor=vec4(col,1.);}\n";
const EL={},API={};
const $id=k=>EL[k];
function el(tag,id,parent,text,cls){const e=document.createElement(tag);EL[id]=e;if(text)e.textContent=text;if(cls)e.className=cls;if(parent)parent.appendChild(e);return e}
function build(){
 const stage=el('div','stage',null,null,'sky-stage');stage.id='skyStage';
 const g=el('canvas','gl',stage);g.setAttribute('aria-label','Live sky for your location');g.setAttribute('role','img');
 el('div','tint',stage,null,'sky-tint');el('canvas','ov',stage).setAttribute('aria-hidden','true');
 const old=document.getElementById('scene');if(old)old.replaceWith(stage);else document.body.prepend(stage);
 for(const k of['read','rPhase','rTime','head','len','stills'])el('div',k);el('canvas','barcv');
 const box=document.getElementById('skyControls')||document.createElement('div');
 const main=document.createElement('div');main.className='sky-main';box.appendChild(main);
 const more=document.createElement('div');more.className='sky-more';more.id='skyMore';more.hidden=true;box.appendChild(more);
 const grp=(host,label,seg)=>{const d=document.createElement('div');d.className='sky-grp'+(seg?' sky-seg':'');d.setAttribute('role','group');d.setAttribute('aria-label',label);const s=document.createElement('span');s.className='sky-lbl';s.textContent=label;d.appendChild(s);host.appendChild(d);return d};
 const btn=(p,id,text,on)=>{const b=el('button',id,p,text,'sky-btn');b.type='button';if(on!=null)b.setAttribute('aria-pressed',String(on));return b};
 /* always in reach: what am I looking at, where, and when */
 let p=grp(main,'View',true);btn(p,'v0','With astrolabe',true);btn(p,'v1','Sky only',false);
 p=grp(main,'Look');btn(p,'qib','Face the Qibla');btn(p,'zout','−').setAttribute('aria-label','Zoom out');btn(p,'zin','+').setAttribute('aria-label','Zoom in');
 p=grp(main,'Time');btn(p,'now','Now');
 const mb=document.createElement('button');mb.type='button';mb.className='sky-btn sky-morebtn';mb.textContent='Options';mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-controls','skyMore');main.appendChild(mb);
 mb.addEventListener('click',()=>{more.hidden=!more.hidden;mb.setAttribute('aria-expanded',String(!more.hidden));const bar=box.closest('.sky-bar');if(bar)bar.classList.toggle('open',!more.hidden);document.body.classList.toggle('sky-open',!more.hidden)});
 /* options, grouped by what they act on */
 p=grp(more,'Stars');btn(p,'f0','Constellations',true);btn(p,'f3','Star names',true);btn(p,'f2','Planets',true);btn(p,'f1','Show by day too',false);
 p=grp(more,'Astrolabe');btn(p,'f4','Instrument',true);
 p=grp(more,'Grid lines',true);btn(p,'l0','Off',false);btn(p,'l1','Fine',true);btn(p,'l2','Bold',false);
 p=grp(more,'Land and life');btn(p,'f7','Holy mosques',true);btn(p,'f5','Birds and meteors',true);
 p=grp(more,'Clouds',true);btn(p,'c0','Clear',false);btn(p,'c1','Some',true);btn(p,'c2','Many',false);
 p=grp(more,'Pick a time');btn(p,'play','▶ Play the day');const t=el('input','t',p);t.type='range';t.min=0;t.max=1439;t.step=1;t.value=720;t.className='sky-range';t.setAttribute('aria-label','Time of day');
 for(let i=0;i<5;i++)el('button','p'+i);el('button','f6');
}
function boot(){
build();

const D2R=Math.PI/180,R2D=180/Math.PI;
const PLACES=[{lat:35.78,lon:-78.64,tz:-5,y:2026,m:10,d:28},{lat:30.04,lon:31.24,tz:2,y:2026,m:10,d:28},{lat:59.91,lon:10.75,tz:2,y:2026,m:5,d:21},{lat:64.15,lon:-21.94,tz:0,y:2026,m:11,d:21},{lat:-33.87,lon:151.21,tz:11,y:2026,m:10,d:28}];
let live=true,siteTimes=null,place=PLACES[0],scene=0,cloud=.5,lines=1,mins=1000,playing=false,last=0,ev=[];
const STARS=[['النسر الواقع',18.615,38.78],['النسر الطائر',19.846,8.87],['ذنب الدجاجة',20.69,45.28],['السماك الرامح',14.261,19.18],['السماك الأعزل',13.42,-11.16],['الدبران',4.599,16.51],['رجل الجبار',5.242,-8.2],['إبط الجوزاء',5.919,7.41],['العيوق',5.278,46.0],['قلب الأسد',10.139,11.97],['الشعرى اليمانية',6.752,-16.72],['الشعرى الشامية',7.655,5.22],['قلب العقرب',16.49,-26.43],['الفرد',9.46,-8.66],['فم الحوت',22.96,-29.62]];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function eq(d){const g=(357.529+.98560028*d)*D2R,q=280.459+.98564736*d,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*D2R,e=(23.439-3.6e-7*d)*D2R;
 return{L,e,ra:Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec:Math.asin(Math.sin(e)*Math.sin(L))}}
function altaz(ra,dec,d,p){const gm=(18.697374558+24.06570982441908*d)*15,H=(gm+p.lon)*D2R-ra,la=p.lat*D2R;
 const alt=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(H));
 const az=Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(la)-Math.tan(dec)*Math.cos(la))*R2D+180;return{alt:alt*R2D,az:(az+360)%360}}
const EP=23.439*D2R,KAABA=[21.4225,39.8262];
const bearing=(p,la,lo)=>{const f=p.lat*D2R,dl=(lo-p.lon)*D2R,fk=la*D2R;return(Math.atan2(Math.sin(dl),Math.cos(f)*Math.tan(fk)-Math.sin(f)*Math.cos(dl))*R2D+360)%360};
for(const p of PLACES){p.q=bearing(p,KAABA[0],KAABA[1]);p.bm=bearing(p,24.4672,39.6111);p.ba=bearing(p,31.7761,35.2358)}
const ecl2eq=(l,b)=>({ra:Math.atan2(Math.sin(l)*Math.cos(EP)-Math.tan(b)*Math.sin(EP),Math.cos(l)),dec:Math.asin(Math.sin(b)*Math.cos(EP)+Math.cos(b)*Math.sin(EP)*Math.sin(l))});
const PL=[['عطارد','Mercury',.38709927,.20563593,7.00497902,252.2503235,77.45779628,48.33076593,149472.67411175,'#e6dccb',.8],['الزهرة','Venus',.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255,58517.81538729,'#fff6d8',1.5],
 ['المريخ','Mars',1.52371034,.0933941,1.84969142,-4.55343205,-23.94362959,49.55953891,19140.30268499,'#ff9a6b',1],['المشتري','Jupiter',5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909,3034.74612775,'#ffe9bf',1.3],['زحل','Saturn',9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448,1222.49362201,'#f1d99a',1]];
function helio(a,e,I,L,w,O,Lr,T){const M=(((L+Lr*T-w)%360)+360)%360*D2R;let E=M;for(let i=0;i<8;i++)E=M+e*Math.sin(E);
 const x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E),om=(w-O)*D2R,o=O*D2R,i=I*D2R,c1=Math.cos(om),s1=Math.sin(om),c2=Math.cos(o),s2=Math.sin(o),ci=Math.cos(i),si=Math.sin(i);
 return[(c1*c2-s1*s2*ci)*x+(-s1*c2-c1*s2*ci)*y,(c1*s2+s1*c2*ci)*x+(-s1*s2+c1*c2*ci)*y,s1*si*x+c1*si*y]}
function planets(dd,p){const T=dd/36525,E=helio(1.00000261,.01671123,0,100.46457166,102.93768193,0,35999.37244981,T);
 return PL.map(q=>{const h=helio(q[2],q[3],q[4],q[5],q[6],q[7],q[8],T),x=h[0]-E[0],y=h[1]-E[1],z=h[2]-E[2],e=ecl2eq(Math.atan2(y,x),Math.atan2(z,Math.hypot(x,y)));return{ar:q[0],en:q[1],col:q[9],size:q[10],...altaz(e.ra,e.dec,dd,p)}})}
function sky(p,m){const ms=Date.UTC(p.y,p.m,p.d)+(m-p.tz*60)*6e4,dd=ms/864e5-10957.5,s=eq(dd),sun=altaz(s.ra,s.dec,dd,p);
 const Lm=(218.316+13.176396*dd)*D2R,Mm=(134.963+13.064993*dd)*D2R,F=(93.272+13.22935*dd)*D2R,lam=Lm+6.289*D2R*Math.sin(Mm),bet=5.128*D2R*Math.sin(F),me=ecl2eq(lam,bet);
 const phase=(((lam-s.L)/(2*Math.PI))%1+1)%1;
 return{sun,moon:altaz(me.ra,me.dec,dd,p),phase,dd}}
const vec=o=>{const a=(o.az-place.q)*D2R,h=o.alt*D2R;return[Math.sin(a)*Math.cos(h),Math.sin(h),-Math.cos(a)*Math.cos(h)]};

const glc=$id('gl'),ov=$id('ov'),octx=ov.getContext('2d');
const gl=glc.getContext('webgl',{antialias:false,preserveDrawingBuffer:true});
let U={},ok=false,PR=null,FSS='';
if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 const pr=PR=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
 FSS=FS_SRC;gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FSS));gl.linkProgram(pr);
 ok=gl.getProgramParameter(pr,gl.LINK_STATUS);
 if(ok){gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  for(const n of['uRes','uT','uSun','uMoon','uPhase','uSid','uAxis','uCloud','uPl','uPlC','uSt','uLook','uZoom'])U[n]=gl.getUniformLocation(pr,n)}}
if(!ok)$id('rPhase').textContent='This browser cannot render the sample (WebGL is off)';
/* Sharpness: the sky canvas always holds at least one canvas pixel per screen pixel. Where the graphics chip is slow, the
   shader is painted into a hidden texture a band of rows at a time, so the page stays smooth. Each finished picture is
   then dissolved into the next one over the time the next one takes to paint, so clouds and water keep moving evenly
   instead of jumping from picture to picture. While the view is moving, a quicker and softer frame stands in.
   The number of bands looks after itself from how evenly the page is refreshing, never by reading pixels back (that was
   measured to stall this page for 20 ms a time): a page that stutters gets more, thinner bands; one that runs at full
   rate gets fewer, down to one band, which is a whole picture every frame. A count that stuttered is not tried again. */
let prB=null,UB={},fbs=[],txs=[],fbW=0,fbH=0,iW=0,iC=1,iP=2,have=0,fadeT0=0,fadeDur=0,shownF=-1,passT0=0,passBands=0,passY=-1,nB=12,nFloor=1,gapE=17,lastRaf=0,shownFull=false,lastMove=0,lastBand=0,curKey='',curM=-1e9;
if(ok){const sh=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);return o},b=gl.createProgram();
 gl.attachShader(b,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
 gl.attachShader(b,sh(gl.FRAGMENT_SHADER,'#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nuniform sampler2D t;uniform sampler2D t2;uniform float f;uniform vec2 k;uniform vec2 mx;void main(){vec2 u=min(gl_FragCoord.xy*k,mx);gl_FragColor=mix(texture2D(t2,u),texture2D(t,u),f);}'));
 gl.bindAttribLocation(b,gl.getAttribLocation(PR,'p'),'p');gl.linkProgram(b);
 if(gl.getProgramParameter(b,gl.LINK_STATUS)){prB=b;for(const n of['t','t2','f','k','mx'])UB[n]=gl.getUniformLocation(b,n);for(let i=0;i<3;i++){txs.push(gl.createTexture());fbs.push(gl.createFramebuffer())}}}
function fbFit(){const W=glc.width,H=glc.height;if(W===fbW&&H===fbH)return true;gl.activeTexture(gl.TEXTURE0);
 for(let i=0;i<3;i++){gl.bindTexture(gl.TEXTURE_2D,txs[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbs[i]);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,txs[i],0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){gl.bindFramebuffer(gl.FRAMEBUFFER,null);prB=null;return false}}
 fbW=W;fbH=H;passY=-1;shownFull=false;have=0;curKey='';return true}
/* show picture c, dissolved from picture p by the fraction f (1 = c alone); w,h is the part of c that was painted */
function fbShow(c,p,f,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,fbW,fbH);gl.useProgram(prB);const q=w===fbW?gl.NEAREST:gl.LINEAR;
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,txs[p]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,txs[c]);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,q);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,q);gl.uniform1i(UB.t,0);gl.uniform1i(UB.t2,1);gl.uniform1f(UB.f,f);gl.uniform2f(UB.k,w/fbW/fbW,h/fbH/fbH);gl.uniform2f(UB.mx,(w-.5)/fbW,(h-.5)/fbH);
 gl.drawArrays(gl.TRIANGLES,0,3);gl.useProgram(PR);shownF=f}
function fbBand(y,rows,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,fbs[iW]);gl.viewport(0,0,w,h);if(rows<h){gl.enable(gl.SCISSOR_TEST);gl.scissor(0,y,w,rows)}else gl.disable(gl.SCISSOR_TEST);gl.drawArrays(gl.TRIANGLES,0,3)}
/* the picture just painted becomes the one on show; with fade, the one it replaces is kept to dissolve from */
function fbTurn(fade){iP=fade&&have?iC:iW;iC=iW;iW=[0,1,2].find(i=>i!==iC&&i!==iP);have=1}
function shade(m,sync,setU){const W=glc.width,H=glc.height,now=performance.now();
 if(!prB||!fbFit()){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);setU();gl.uniform2f(U.uRes,W,H);gl.drawArrays(gl.TRIANGLES,0,3);return}
 const key=[yaw,pitch,zoom,cloud,place.lat,place.lon,F[2]].join(),dm=Math.abs(m-curM),moved=key!==curKey||Math.min(dm,1440-dm)>.5;
 if(sync){setU();gl.uniform2f(U.uRes,W,H);fbBand(0,H,W,H);have=0;fbTurn(false);fbShow(iC,iC,1,W,H);passY=-1;shownFull=true;fadeDur=0;curKey=key;curM=m;return}
 if(moved){curKey=key;curM=m;lastMove=now;passY=-1;fadeDur=0;have=0;const s=Math.max(.4,Math.min(1,Math.sqrt(3.5/nB))),w=s>.97?W:Math.round(W*s),h=s>.97?H:Math.round(H*s);
  setU();gl.uniform2f(U.uRes,w,h);fbBand(0,h,w,h);if(w===W){fbTurn(false);fbShow(iC,iC,1,W,H);shownFull=true}else{fbShow(iW,iW,1,w,h);shownFull=false}return}
 if(!shownFull&&now-lastMove<180)return;
 if(passY<0){if(gapE>45){nB=Math.min(48,Math.ceil(nB*1.5));nFloor=Math.max(nFloor,nB)}else if(gapE<(nB>6?19:17.4)&&nB>nFloor)nB--;setU();gl.uniform2f(U.uRes,W,H);passY=0;passBands=0;passT0=now;curM=m}
 fbStep(now)}
/* called on every screen refresh: note how evenly the page is running, paint the next band, move the dissolve along */
function fbStep(now){const W=fbW,H=fbH,g=now-lastRaf;lastRaf=now;if(g>0&&g<250)gapE+=(g-gapE)*.1;
 if(passY>=0&&now-lastBand>=30){lastBand=now;const rows=Math.min(H-passY,Math.ceil(H/nB));fbBand(passY,rows,W,H);passBands++;passY+=rows;
  if(passY>=H){const fade=passBands>1&&have&&shownFull;fbTurn(fade);fadeDur=fade?Math.max(80,Math.min(3000,now-passT0)):0;fadeT0=now;shownFull=true;passY=-1;shownF=-1}}
 if(shownFull&&have){const f=fadeDur?Math.min(1,(now-fadeT0)/fadeDur):1;if(f!==shownF)fbShow(iC,iP,f,W,H)}}
/* The mountain outline as the shader draws it. The graphics chip works out the ridge height for 2048 directions, once,
   so that stars, planets' rings and shooting stars drawn over the picture can be kept behind the mountains.
   hOf() below must stay the same as the height h in layer(), and the four calls the same as those in land(). */
let ridgeT=null;
function ridgeBuild(){ridgeT=new Float32Array(2048);if(!ok||!FSS)return;try{const N=2048,cut=FSS.indexOf('vec4 layer(');if(cut<0)return;
  const src=FSS.slice(0,cut)+'float hOf(float a,float fr,float sd,float am,float vw,float fog){float v=mix(.12,1.,smoothstep(vw*.3,vw,abs(a-.08)))*(1.-.88*smoothstep(3.14-vw,3.1,abs(a)));float h=am*v*(ridge1(a*fr,sd)+.05*(1.-abs(2.*noise(vec2(a*fr*23.,sd+5.))-1.))+.022*(1.-abs(2.*noise(vec2(a*fr*61.,sd+9.))-1.)))-.004;float near=1.-smoothstep(.1,.4,fog);h+=near*.006*(abs(fract(a*fr*95.)-.5)+.6*abs(fract(a*fr*211.+.3)-.5))*smoothstep(.0,.05,h);return h;}\nvoid main(){float a=(gl_FragCoord.x/2048.*2.-1.)*3.14159265;float h=max(max(hOf(a,6.2,80.,.10,.22,.58),hOf(a,4.4,47.,.15,.34,.4)),max(hOf(a,3.1,21.,.21,.50,.2),hOf(a,2.3,3.,.30,.74,.05)));float v=clamp(h/.5,0.,1.)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}';
  const sh=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);return o},pg=gl.createProgram();
  gl.attachShader(pg,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,src));gl.bindAttribLocation(pg,gl.getAttribLocation(PR,'p'),'p');gl.linkProgram(pg);
  if(!gl.getProgramParameter(pg,gl.LINK_STATUS)){gl.useProgram(PR);return}
  const tx=gl.createTexture(),fb=gl.createFramebuffer(),px=new Uint8Array(N*4);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE){gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,N,1);gl.useProgram(pg);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,N,1,gl.RGBA,gl.UNSIGNED_BYTE,px);for(let i=0;i<N;i++)ridgeT[i]=(px[i*4]+px[i*4+1]/255)/255*.5}
  gl.useProgram(PR);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.deleteTexture(tx);gl.deleteProgram(pg)}catch(e){console.error('ridge table failed',e)}}
/* is this point of the sky behind the mountains? */
function hid(o){if(!ridgeT)ridgeBuild();const x=((((o.az-place.q)%360+540)%360-180)/360+.5)*2048-.5,i=Math.floor(x),f=x-i,h=ridgeT[((i%2048)+2048)%2048]*(1-f)+ridgeT[(((i+1)%2048)+2048)%2048]*f;return Math.tan(o.alt*D2R)<h-.003}
function fitStage(){const r=glc.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=devicePixelRatio||1,w=Math.min(1700,Math.round(r.width*Math.min(1.5,dpr))),wo=Math.min(3000,Math.round(r.width*Math.min(2,dpr)));
 glc.width=w;glc.height=Math.round(w*r.height/r.width);ov.width=wo;ov.height=Math.round(wo*r.height/r.width);if(!zoomSet)zoom=Z0()}
function skyline(c,gx,gy,u,glow){
 const b=[[-46,9,7],[-38,7,11],[-31,10,8],[18,8,10],[26,11,7],[37,9,12]];
 for(const x of b)c.fillRect(gx+x[0]*u,gy-x[2]*u,x[1]*u,x[2]*u);
 c.fillRect(gx-16*u,gy-13*u,32*u,13*u);
 c.beginPath();c.moveTo(gx-11*u,gy-13*u);c.bezierCurveTo(gx-12*u,gy-27*u,gx-3*u,gy-30*u,gx,gy-33*u);c.bezierCurveTo(gx+3*u,gy-30*u,gx+12*u,gy-27*u,gx+11*u,gy-13*u);c.fill();
 c.fillRect(gx-.25*u,gy-37*u,.5*u,4*u);
 for(const s of[-1,1]){const mx=gx+s*21*u;c.fillRect(mx-1.5*u,gy-42*u,3*u,42*u);c.fillRect(mx-2.5*u,gy-30*u,5*u,1.3*u);c.fillRect(mx-2.3*u,gy-40*u,4.6*u,1.1*u);
  c.beginPath();c.moveTo(mx-1.5*u,gy-42*u);c.lineTo(mx,gy-49*u);c.lineTo(mx+1.5*u,gy-42*u);c.fill();
  c.beginPath();c.ellipse(gx+s*10*u,gy-13*u,4.5*u,4.5*u,0,Math.PI,0);c.fill()}
 if(glow>0){c.save();c.fillStyle=`rgba(255,190,105,${.9*glow})`;c.shadowColor='rgba(255,170,80,.9)';c.shadowBlur=4*u;
  for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(gx+i*4*u-u,gy-1*u);c.lineTo(gx+i*4*u-u,gy-6*u);c.arc(gx+i*4*u,gy-6*u,u,Math.PI,0);c.lineTo(gx+i*4*u+u,gy-1*u);c.fill()}
  let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(const x of b)for(let k=0;k<5;k++){const a=r(),q=r();if(r()<.45)continue;c.fillRect(gx+(x[0]+1+a*(x[1]-2.6))*u,gy-(1.6+q*(x[2]-3.4))*u,1*u,1.3*u)}
  for(const s2 of[-1,1])c.fillRect(gx+s2*21*u-.5*u,gy-39*u,u,1.6*u);c.restore()}}
/* the view opens zoomed out (0.7 of the old framing); the floor stays where it was */
const Z0=()=>ov.width<ov.height?.434:.784;let yaw=0,pitch=0,zoom=.784,zoomSet=false;
function proj(o){const w=vec(o),f2=-w[2],cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),x=w[0]*cy-f2*sy,fw=w[0]*sy+f2*cy,y=w[1]*cp-fw*sp,f=w[1]*sp+fw*cp;if(f<-.82)return null;const H=ov.height,W=ov.width,g=2/(1+f);return[((x*g*zoom/.8)*H+W)/2,H-(((y*g*zoom-.2)/.8)*H+H)/2]}
function path(c,pts){c.beginPath();let pen=false;for(const o of pts){const q=o?proj(o):null;if(!q){pen=false;continue}pen?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);pen=true}c.stroke()}
const AR=n=>n.toLocaleString('ar-EG'),ZOD=['الحمل','الثور','الجوزاء','السرطان','الأسد','السنبلة','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'],EPS=23.439*D2R;
function star8(c,x,y,r,rot){c.beginPath();for(let i=0;i<16;i++){const a=rot+i*Math.PI/8,rr=i%2?r*.5:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath()}
let gK=1;function gild(c,pts,w,al,dash){al*=gK;const u=ov.height/100;c.setLineDash(dash||[]);c.strokeStyle=`rgba(46,28,6,${al*.55})`;c.lineWidth=w*2.4;path(c,pts);
 c.strokeStyle=`rgba(232,190,96,${al})`;c.lineWidth=w;path(c,pts);c.strokeStyle=`rgba(255,244,205,${al*.75})`;c.lineWidth=w*.3;path(c,pts);c.setLineDash([])}
/* names and numbers shrink gradually as the view zooms out past normal, so they stop covering what they name */
const zkf=()=>Math.max(.42,Math.min(1,Math.pow(zoom/Z0(),.75)));let uScaled=false;
function label(c,t,x,y,px,col,bold){const zk=zkf();px=Math.max(px*.72*(uScaled?1:zk),(7+4*(zk-.42)/.58)*ov.width/(ov.clientWidth||ov.width));c.direction=/[\u0600-\u06FF]/.test(t)&&!/^[\u0660-\u0669°]+$/.test(t)?'rtl':'ltr';c.font=`${bold?'700 ':''}${px}px Amiri,serif`;c.textAlign='center';c.lineJoin='round';c.strokeStyle='rgba(30,18,4,.8)';c.lineWidth=px*.22;c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
function siteLight(S){const day=clamp((S.sun.alt+6)/14),right=Math.sin((S.sun.az-place.q)*D2R)>0,night=clamp((-S.sun.alt-2)/8),fl=Math.max(day,.78*night);return{day,right,night,fl,sh:(v,f)=>{const k=(.3+.7*fl)*f;return`rgb(${Math.min(255,v[0]*k)|0},${Math.min(255,v[1]*k)|0},${Math.min(255,v[2]*k)|0})`}}}
const lod=w=>{const t=clamp((w-46)/70);return t*t*(3-2*t)};
function dome(c,x,y,r,col,L,hgt,ribs){const g=c.createLinearGradient(x-r,0,x+r,0),k=.3+.7*L.fl,m=(v,f)=>`rgb(${Math.min(255,v[0]*k*f)|0},${Math.min(255,v[1]*k*f)|0},${Math.min(255,v[2]*k*f)|0})`;
 g.addColorStop(0,m(col,L.right?.5:1.12));g.addColorStop(L.right?.68:.32,m(col,1.22));g.addColorStop(1,m(col,L.right?1.12:.5));c.fillStyle=g;
 const sil=()=>{c.beginPath();c.moveTo(x-r,y);c.bezierCurveTo(x-r*1.12,y-r*.9*hgt,x-r*.35,y-r*1.25*hgt,x,y-r*1.55*hgt);c.bezierCurveTo(x+r*.35,y-r*1.25*hgt,x+r*1.12,y-r*.9*hgt,x+r,y);c.closePath()};sil();c.fill();
 if(ribs&&r>7){c.save();sil();c.clip();c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=Math.max(.5,r*.022);for(let i=1;i<ribs;i++){const s=Math.sin((i/ribs-.5)*Math.PI);c.beginPath();c.moveTo(x+s*r,y);c.bezierCurveTo(x+s*r*1.1,y-r*.9*hgt,x+s*r*.4,y-r*1.25*hgt,x,y-r*1.55*hgt);c.stroke()}c.restore()}
 if(r>5){c.save();sil();c.clip();const hx=x+(L.right?.38:-.38)*r,hg=c.createRadialGradient(hx,y-r*.95*hgt,0,hx,y-r*.95*hgt,r*.6);hg.addColorStop(0,`rgba(255,255,240,${.5*L.fl})`);hg.addColorStop(1,'rgba(255,255,240,0)');c.fillStyle=hg;c.fillRect(x-r,y-r*2*hgt,2*r,2*r*hgt);c.restore()}
 c.strokeStyle='#e9c66e';c.lineWidth=Math.max(.6,r*.05);c.beginPath();c.moveTo(x,y-r*1.55*hgt);c.lineTo(x,y-r*1.9*hgt);c.stroke();c.fillStyle='#e9c66e';c.beginPath();c.arc(x,y-r*1.68*hgt,r*.06,0,7);c.fill();c.beginPath();c.arc(x,y-r*2.02*hgt,r*.12,.7,5.6);c.stroke()}
/* a white minaret in tiers: square foot, octagonal shaft, two balconies, lantern, gold crescent */
function minaret(c,X,y,mh,mw,L,lit,cap){const st=[244,240,230],side=lit?1.06:.8,sh=f=>L.sh(st,f*side);
 c.fillStyle=sh(1);c.fillRect(X-mw*.62,y-mh*.34,mw*1.24,mh*.34);c.fillRect(X-mw*.46,y-mh*.62,mw*.92,mh*.28);c.fillRect(X-mw*.32,y-mh*.84,mw*.64,mh*.22);c.fillRect(X-mw*.2,y-mh*.93,mw*.4,mh*.09);
 c.fillStyle=sh(.8);c.fillRect(X+(L.right?-mw*.62:mw*.28),y-mh*.34,mw*.34,mh*.34);c.fillRect(X+(L.right?-mw*.46:mw*.2),y-mh*.62,mw*.26,mh*.28);
 c.fillStyle=sh(1.08);for(const[f,k]of[[.34,.95],[.62,.74],[.84,.5]]){c.fillRect(X-mw*k,y-mh*f-mh*.012,mw*2*k,mh*.024);c.fillStyle=sh(.7);c.fillRect(X-mw*k*.9,y-mh*f+mh*.012,mw*1.8*k,mh*.01);c.fillStyle=sh(1.08)}
 if(mw>5){c.fillStyle=L.night>0?`rgba(255,214,140,${.5+.5*L.night})`:L.sh([84,78,66],1);for(const f of[.2,.46,.7]){c.beginPath();c.moveTo(X-mw*.1,y-mh*f);c.lineTo(X-mw*.1,y-mh*(f+.05));c.arc(X,y-mh*(f+.05),mw*.1,Math.PI,0);c.lineTo(X+mw*.1,y-mh*f);c.fill()}}
 c.fillStyle=L.sh(cap||[214,172,70],1.05);c.beginPath();c.moveTo(X-mw*.22,y-mh*.93);c.quadraticCurveTo(X-mw*.2,y-mh*.99,X,y-mh*1.03);c.quadraticCurveTo(X+mw*.2,y-mh*.99,X+mw*.22,y-mh*.93);c.fill();
 c.strokeStyle='#e9c66e';c.lineWidth=Math.max(.5,mw*.09);c.beginPath();c.moveTo(X,y-mh*1.03);c.lineTo(X,y-mh*1.09);c.stroke();c.beginPath();c.arc(X,y-mh*1.105,mw*.11,.7,5.6);c.stroke()}
function arcade(c,x0,x1,y,h,n,L,st,tiers){const w=(x1-x0)/n;c.fillStyle=L.sh(st,1);c.fillRect(x0,y-h,x1-x0,h);c.fillStyle=L.sh(st,.8);c.fillRect(x0,y-h,x1-x0,h*.07);
 for(let t=0;t<tiers;t++){const yb=y-h*t/tiers-h*.04,ah=h/tiers*.5;c.fillStyle=L.night>0?`rgba(255,206,120,${.4+.6*L.night})`:L.sh([96,86,70],1);
  for(let i=0;i<n;i++){const ax=x0+i*w+w*.2,aw=w*.6;c.beginPath();c.moveTo(ax,yb);c.lineTo(ax,yb-ah);c.arc(ax+aw/2,yb-ah,aw/2,Math.PI,0);c.lineTo(ax+aw,yb);c.fill()}
  c.fillStyle=L.sh(st,.86);c.fillRect(x0,y-h*(t+1)/tiers+h*.02,x1-x0,h*.03)}}
function glow(c,x,y,r,a){if(a<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,226,170,${a})`);g.addColorStop(1,'rgba(255,226,170,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
/* miniature models of the three sites (drawKaaba, drawNabawi, drawAqsa) */
function drawKaaba(ctx, x, y, w, L = {}) {
    if (!(w > 0)) return;

    const clamp = v => Math.max(0, Math.min(1, v));
    const day = clamp(L.day ?? 1);
    const night = clamp(L.night ?? 0);
    const right = L.right ?? true;

    const medium = w >= 70;
    const detail = w >= 150;
    const fine = w >= 300;
    const ultra = w >= 450;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w / 1000, w / 1000);

    // ---------- Lighting ----------

    function color(rgb, facing = 0) {
        const lit = facing === 0
            ? 0.91
            : ((facing > 0) === right ? 1.13 : 0.72);

        const a = 0.20 + day * 0.80;
        const f = a * lit;

        return `rgb(${rgb.map((v, i) =>
            Math.round(Math.min(255,
                v * f + night * [3, 5, 10][i]
            ))
        ).join(",")})`;
    }

    function poly(points, fill, stroke, width = 2) {
        ctx.beginPath();
        points.forEach(([px, py], i) => {
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        });
        ctx.closePath();

        if (fill) {
            ctx.fillStyle = fill;
            ctx.fill();
        }

        if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = width;
            ctx.stroke();
        }
    }

    function rect(x, y, width, height, fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, width, height);
    }

    // ---------- Geometry ----------

    const A = [-460, -105]; // Black Stone corner
    const B = [60, -8];     // Iraqi corner
    const C = [345, -118];  // Western corner

    const H = 790;

    const top = p => [p[0], p[1] - H];

    const D = [
        A[0] + C[0] - B[0],
        A[1] + C[1] - B[1]
    ];

    // ---------- Ground contact ----------

    const shadow = ctx.createRadialGradient(
        -30, -30, 15,
        -30, -30, 430
    );

    shadow.addColorStop(0, "rgba(0,0,0,0.32)");
    shadow.addColorStop(1, "rgba(0,0,0,0)");

    ctx.save();
    ctx.translate(-30, -28);
    ctx.scale(1, 0.22);
    ctx.translate(30, 28);
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(-30, -30, 430, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // ---------- Face-local coordinates ----------
    // u = horizontal position along the wall.
    // z = height above its base.

    function face(a, b, facing, doorFace) {
        ctx.save();

        ctx.transform(
            (b[0] - a[0]) / 1000,
            (b[1] - a[1]) / 1000,
            0, -1,
            a[0], a[1]
        );

        // Silk material with broad vertical folds.
        const silk = ctx.createLinearGradient(
            0, 0, 1000, 0
        );

        silk.addColorStop(0,
            color([10, 10, 13], facing));
        silk.addColorStop(0.24,
            color([25, 24, 29], facing));
        silk.addColorStop(0.51,
            color([13, 13, 17], facing));
        silk.addColorStop(0.78,
            color([22, 21, 25], facing));
        silk.addColorStop(1,
            color([7, 7, 10], facing));

        rect(0, 0, 1000, H, silk);

        // Fine vertical folds in the Kiswah.
        if (detail) {
            for (let i = 1; i < 34; i++) {
                const u = i * 29;

                const a =
                    0.025 +
                    0.025 * Math.sin(i * 2.37);

                rect(u, 28, 4, H - 28,
                    `rgba(255,255,255,${a})`);

                rect(u + 5, 28, 6, H - 28,
                    "rgba(0,0,0,0.12)");
            }
        }

        // Marble Shadharwan.
        // Door face only; the Hijr side is different.

        if (doorFace) {
            function marbleSegment(u0, u1) {
                const marble = ctx.createLinearGradient(
                    0, -2, 0, 39
                );

                marble.addColorStop(0,
                    color([151, 146, 139], facing));
                marble.addColorStop(0.45,
                    color([235, 232, 220], facing));
                marble.addColorStop(1,
                    color([185, 180, 171], facing));

                rect(u0, 0, u1-u0, 36, marble);
                rect(u0, 0, u1-u0, 6,
                    color([118, 116, 110], facing));

                if (detail) {
                    for (let u = u0+75; u < u1; u+=75) {
                        rect(u, 3, 2, 30,
                            color([145, 143, 137], facing));
                    }
                }
            }

            marbleSegment(0, 110);
            marbleSegment(258, 1000);

        } else {
            rect(0, 0, 1000, 9,
                color([151, 148, 140], facing));
        }

        // ---------- Gold Hizam ----------

        const bandY = H * 0.735;
        const bandH = 61;

        const gold = ctx.createLinearGradient(
            0, bandY, 0, bandY+bandH
        );

        gold.addColorStop(0,
            color([117, 78, 22], facing));
        gold.addColorStop(0.20,
            color([202, 156, 58], facing));
        gold.addColorStop(0.50,
            color([239, 198, 92], facing));
        gold.addColorStop(0.82,
            color([169, 116, 36], facing));
        gold.addColorStop(1,
            color([232, 190, 85], facing));

        // Dark embroidered backing and gold borders.
        rect(0, bandY, 1000, bandH,
            color([22, 19, 17], facing));

        rect(0, bandY, 1000, 6, gold);
        rect(0, bandY+bandH-6, 1000, 6, gold);

        if (!medium) {
            rect(0, bandY+8, 1000, bandH-16, gold);
        } else {
            const panels = doorFace ? 7 : 5;
            const pw = 1000 / panels;

            for (let i = 0; i < panels; i++) {
                const u = i * pw + 7;

                ctx.strokeStyle = gold;
                ctx.lineWidth = 4;

                ctx.strokeRect(
                    u, bandY+10,
                    pw-14, bandH-20
                );

                // Embroidery-like geometric ornament.
                // Deliberately not invented Arabic scripture.

                if (!detail) {
                    ctx.fillStyle = gold;
                    ctx.beginPath();
                    ctx.ellipse(u+(pw-14)/2, bandY+bandH/2, (pw-25)*0.36, 13, 0, 0, Math.PI*2);
                    ctx.fill();
                } else {
                    /* flowing embroidered strokes in the manner of the band's script; abstract, not real text */
                    ctx.strokeStyle = gold; ctx.lineCap = "round";
                    const x0 = u+10, x1 = u+pw-24, n = 6;
                    ctx.lineWidth = 5;
                    ctx.beginPath(); ctx.moveTo(x1, bandY+19);
                    ctx.bezierCurveTo(x1-(x1-x0)*.3, bandY+13, x0+(x1-x0)*.3, bandY+25, x0, bandY+18); ctx.stroke();
                    for (let j = 0; j < n; j++) {
                        const q = x0+(x1-x0)*(j+.5)/n, hh = 16+9*Math.sin(i*3.1+j*1.9);
                        ctx.lineWidth = 4.2;
                        ctx.beginPath(); ctx.moveTo(q, bandY+18);
                        ctx.quadraticCurveTo(q+3, bandY+18+hh*.6, q-4+8*Math.sin(j*2.3+i), bandY+18+hh); ctx.stroke();
                        if ((j+i)%2 === 0) { ctx.beginPath(); ctx.arc(q-7, bandY+30+5*Math.sin(j), 6, 0.3, 4.4); ctx.lineWidth = 3.2; ctx.stroke(); }
                        if (fine) { ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(q+6, bandY+13+2*(j%2), 2.2, 0, 7); ctx.fill(); }
                    }
                }

                if (fine) {
                    ctx.strokeStyle =
                        color([49, 35, 15], facing);
                    ctx.lineWidth = 2;

                    for (let j = 0; j < 7; j++) {
                        const q = u+12+j*(pw-38)/7;

                        ctx.beginPath();
                        ctx.moveTo(q, bandY+20);
                        ctx.lineTo(q+5, bandY+40);
                        ctx.stroke();
                    }
                }
            }
        }

        // Smaller embroidered panels beneath the belt.
        if (detail) {
            /* lamp-shaped and square embroidered panels beneath the belt */
            const dark = color([20,18,16], facing);
            for (let k = 0, u = doorFace ? 395 : 150; u < 940; u += doorFace ? 150 : 175, k++) {
                const z = bandY-62;
                if (k % 2 === 0) {
                    ctx.fillStyle = gold;
                    ctx.beginPath(); ctx.moveTo(u, z+34); ctx.bezierCurveTo(u+34, z+26, u+30, z-20, u, z-34);
                    ctx.bezierCurveTo(u-30, z-20, u-34, z+26, u, z+34); ctx.fill();
                    ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(u, z, 17, 22, 0, 0, Math.PI*2); ctx.fill();
                    ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(u-9, z+6); ctx.quadraticCurveTo(u, z-10, u+9, z+6); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(u, z+10); ctx.lineTo(u, z-12); ctx.stroke();
                } else {
                    ctx.fillStyle = gold; ctx.fillRect(u-36, z-26, 72, 52);
                    ctx.fillStyle = dark; ctx.fillRect(u-30, z-20, 60, 40);
                    ctx.strokeStyle = gold; ctx.lineWidth = 3.4;
                    for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(u-24, z-11+j*11); ctx.bezierCurveTo(u-8, z-17+j*11, u+8, z-5+j*11, u+24, z-11+j*11); ctx.stroke(); }
                }
            }
            /* embroidered corner panels */
            for (const u of [26, 974]) {
                if (doorFace && u < 100) continue;
                ctx.fillStyle = gold;
                for (let z = bandY-150; z > bandY-330; z -= 46) { ctx.beginPath(); ctx.moveTo(u, z+20); ctx.lineTo(u+15, z); ctx.lineTo(u, z-20); ctx.lineTo(u-15, z); ctx.closePath(); ctx.fill(); }
            }
            /* woven chevrons of the cloth, seen only up close */
            if (fine) {
                ctx.strokeStyle = "rgba(255,255,255,0.045)"; ctx.lineWidth = 2;
                for (let z = 60; z < bandY-20; z += 46) { ctx.beginPath(); for (let u = 0; u <= 1000; u += 40) { const zz = z+((u/40)%2 ? 16 : 0); u ? ctx.lineTo(u, zz) : ctx.moveTo(u, zz); } ctx.stroke(); }
            }
            /* the door curtain (sitara): a tall gold-worked panel from the belt down over the door */
            if (doorFace) {
                const sx = 76, sw = 216, sz0 = 120, sz1 = bandY-10;
                rect(sx, sz0, sw, sz1-sz0, color([16,14,13], facing));
                ctx.strokeStyle = gold; ctx.lineWidth = 6; ctx.strokeRect(sx+4, sz0+4, sw-8, sz1-sz0-8);
                ctx.lineWidth = 2.5; ctx.strokeRect(sx+13, sz0+13, sw-26, sz1-sz0-26);
                /* arch and cartouches above the door */
                ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx+26, 345); ctx.lineTo(sx+26, 400);
                ctx.bezierCurveTo(sx+26, 452, sx+sw/2-20, 470, sx+sw/2, 492);
                ctx.bezierCurveTo(sx+sw/2+20, 470, sx+sw-26, 452, sx+sw-26, 400); ctx.lineTo(sx+sw-26, 345); ctx.stroke();
                ctx.fillStyle = gold; ctx.beginPath(); ctx.ellipse(sx+sw/2, 405, 34, 26, 0, 0, Math.PI*2); ctx.fill();
                ctx.fillStyle = color([16,14,13], facing); ctx.beginPath(); ctx.ellipse(sx+sw/2, 405, 25, 18, 0, 0, Math.PI*2); ctx.fill();
                for (const z of [512, 542]) { ctx.fillStyle = gold; ctx.fillRect(sx+24, z, sw-48, 20); ctx.fillStyle = color([16,14,13], facing); ctx.fillRect(sx+30, z+4, sw-60, 12);
                    ctx.strokeStyle = gold; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(sx+36, z+10); ctx.bezierCurveTo(sx+80, z+3, sx+130, z+17, sx+sw-36, z+10); ctx.stroke(); }
                for (const u of [sx+50, sx+sw-50]) { ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(u, 362, 13, 0, 7); ctx.fill(); }
            }
        }

        // ---------- Elevated golden door ----------

        if (doorFace) {
            const dx = 110;
            const dy = 135;
            const dw = 148;
            const dh = 190;

            rect(dx-13, dy-9, dw+26, dh+18,
                color([62, 40, 12], facing));

            const doorGold = ctx.createLinearGradient(
                dx, 0, dx+dw, 0
            );

            doorGold.addColorStop(0,
                color([149, 96, 28], facing));
            doorGold.addColorStop(0.30,
                color([240, 198, 88], facing));
            doorGold.addColorStop(0.55,
                color([187, 132, 42], facing));
            doorGold.addColorStop(0.82,
                color([241, 202, 103], facing));
            doorGold.addColorStop(1,
                color([124, 83, 23], facing));

            rect(dx, dy, dw, dh, doorGold);

            if (medium) {
                rect(dx+dw/2-3, dy, 6, dh,
                    color([76, 48, 15], facing));
            }

            if (detail) {
                ctx.strokeStyle =
                    color([107, 68, 18], facing);
                ctx.lineWidth = 3;

                for (let j = 0; j < 2; j++) {
                    for (let k = 0; k < 3; k++) {
                        const px =
                            dx+9+j*dw/2;
                        const py =
                            dy+13+k*dh/3;

                        ctx.strokeRect(
                            px, py,
                            dw/2-18, dh/3-15
                        );

                        if (fine) {
                            ctx.beginPath();
                            ctx.ellipse(
                                px+(dw/2-18)/2,
                                py+(dh/3-15)/2,
                                15, 17, 0,
                                0, Math.PI*2
                            );
                            ctx.stroke();
                        }
                    }
                }

                // Raised marble threshold.
                rect(dx-8, dy-9, dw+16, 10,
                    color([196,188,163], facing));
            }

            // Embroidered surround suggesting a
            // lifted door curtain (Sitarah).
            if (fine) {
                ctx.strokeStyle = gold;
                ctx.lineWidth = 6;

                ctx.strokeRect(
                    dx-22, dy-13,
                    dw+44, dh+38
                );
            }

            // Black Stone near eastern corner.
            const stoneX = 12;
            const stoneZ = 87;

            ctx.fillStyle =
                color([174,172,164], facing);

            ctx.beginPath();
            ctx.ellipse(
                stoneX+13, stoneZ,
                22, 16, 0, 0, Math.PI*2
            );
            ctx.fill();

            ctx.fillStyle = "#100F12";
            ctx.beginPath();
            ctx.ellipse(
                stoneX+13, stoneZ,
                13, 10, 0, 0, Math.PI*2
            );
            ctx.fill();
        }

        // Cloth seams and subtle corner reinforcement.
        if (ultra) {
            for (let u = 155; u < 1000; u += 170) {
                rect(u, 40, 2, H-50,
                    "rgba(150,145,150,0.10)");
            }
        }

        ctx.restore();
    }

    // ---------- Main cuboid ----------

    // Roof visible only as a shallow upper plane.
    poly(
        [top(A), top(B), top(C), top(D)],
        color([31, 30, 35], 0)
    );

    face(A, B, -1, true);
    face(B, C, +1, false);

    // ---------- Golden Mizab ----------

    if (detail) {
        const u = 0.51;

        const mx = B[0]+(C[0]-B[0])*u;
        const my = B[1]+(C[1]-B[1])*u-H;

        poly([
            [mx-8, my+2],
            [mx+23, my-5],
            [mx+53, my+11],
            [mx+23, my+19]
        ], color([211,167,65], +1));

        poly([
            [mx+23,my+19],
            [mx+53,my+11],
            [mx+53,my+19],
            [mx+23,my+28]
        ], color([119,80,21], +1));
    }

    // ---------- Hijr Ismail ----------
    // Open crescent on the northern side.
    // Ends remain separated from the Kaaba.

    function hijrPoint(t, r, z) {
        return [
            280 + 210*r*Math.cos(t),
            -75 + 66*r*Math.sin(t) - z
        ];
    }

    const segments = detail ? 32 : 14;
    const start = -0.50;
    const end = 1.88;
    const wallH = 67;

    // Outer marble wall.
    for (let i = 0; i < segments; i++) {
        const a =
            start+(end-start)*i/segments;
        const b =
            start+(end-start)*(i+1)/segments;

        const normal = Math.cos((a+b)/2);

        poly([
            hijrPoint(a,1,0),
            hijrPoint(b,1,0),
            hijrPoint(b,1,wallH),
            hijrPoint(a,1,wallH)
        ], color(
            [211,209,198],
            normal >= 0 ? 1 : -1
        ));

        // Upper marble coping.
        poly([
            hijrPoint(a,1,wallH),
            hijrPoint(b,1,wallH),
            hijrPoint(b,0.83,wallH),
            hijrPoint(a,0.83,wallH)
        ], color([246,240,224], 0));
    }

    ctx.restore();
}

function drawNabawi(ctx, x, y, w, L = {}) {
    if (!(w > 0)) return;

    const clamp = v => Math.max(0, Math.min(1, v));

    const day = clamp(L.day ?? 1);
    const night = clamp(L.night ?? 0);
    const right = L.right ?? true;

    const medium = w >= 60;
    const detail = w >= 120;
    const fine = w >= 240;
    const ultra = w >= 400;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w/1000, w/1000);

    // ---------- Material and lighting ----------

    function color(rgb, facing = 0) {
        const direct = facing === 0
            ? 0.94
            : ((facing > 0) === right ? 1.12 : 0.73);

        const f = (0.20 + 0.80*day)*direct;

        return `rgb(${rgb.map((v,i) =>
            Math.round(Math.min(
                255, v*f + night*[6,9,16][i]
            ))
        ).join(",")})`;
    }

    function windowColor() {
        const dark = [24,29,32];
        const warm = [255,193,95];

        return `rgb(${dark.map((v,i) =>
            Math.round(v+(warm[i]-v)*night)
        ).join(",")})`;
    }

    function rect(x,y,w,h,c) {
        ctx.fillStyle = c;
        ctx.fillRect(x,y,w,h);
    }

    function poly(points,c,stroke) {
        ctx.beginPath();
        points.forEach(([a,b],i) =>
            i ? ctx.lineTo(a,b) : ctx.moveTo(a,b)
        );
        ctx.closePath();

        ctx.fillStyle = c;
        ctx.fill();

        if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }

    function circle(x,y,r,c) {
        ctx.beginPath();
        ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle = c;
        ctx.fill();
    }

    const stone = [231,225,211];
    const trim = [183,166,137];
    const gold = [210,169,75];

    function cylindricalGradient(x,r,rgb) {
        const g = ctx.createLinearGradient(
            x-r,0,x+r,0
        );

        for (let i=0; i<=4; i++) {
            const t = i/4;
            const facing = t < 0.5 ? -1 : 1;

            const curvature =
                0.77+0.23*Math.sin(Math.PI*t);

            g.addColorStop(t,
                color(
                    rgb.map(v=>v*curvature),
                    facing
                )
            );
        }

        return g;
    }

    // ---------- Pointed architectural arch ----------

    function archPath(cx,base,aw,ah) {
        ctx.beginPath();

        ctx.moveTo(cx-aw/2,base);

        ctx.lineTo(
            cx-aw/2,
            base-ah*0.57
        );

        ctx.quadraticCurveTo(
            cx-aw*0.47,base-ah*0.84,
            cx,base-ah
        );

        ctx.quadraticCurveTo(
            cx+aw*0.47,base-ah*0.84,
            cx+aw/2,base-ah*0.57
        );

        ctx.lineTo(cx+aw/2,base);
        ctx.closePath();
    }

    function arch(cx,base,aw,ah,facing = -1) {
        // Carved outer arch.
        archPath(cx,base,aw+7,ah+6);
        ctx.fillStyle = color(trim,facing);
        ctx.fill();

        // Recessed inner arch.
        archPath(cx,base,aw,ah);
        ctx.fillStyle = windowColor();
        ctx.fill();

        if (detail) {
            ctx.save();
            ctx.clip();

            const inner = ctx.createLinearGradient(
                cx,base-ah,cx,base
            );

            inner.addColorStop(
                0,"rgba(0,0,0,0.55)"
            );
            inner.addColorStop(
                0.8,"rgba(0,0,0,0)"
            );

            rect(cx-aw/2,base-ah,aw,ah,inner);

            if (fine) {
                rect(cx-1.5,base-ah*0.60,3,
                    ah*0.60,color(stone,facing));

                rect(cx-aw/2,base-ah*0.43,aw,2,
                    color(stone,facing));
            }

            ctx.restore();
        }

        if (night > 0.15 && detail) {
            const glow = ctx.createRadialGradient(
                cx,base-9,0,
                cx,base-9,aw*0.8
            );

            glow.addColorStop(
                0,`rgba(255,182,76,${night*0.17})`
            );
            glow.addColorStop(
                1,"rgba(255,182,76,0)"
            );

            rect(cx-aw,base-aw,aw*2,aw*1.5,glow);
        }
    }

    // ---------- Minarets ----------

    function minaret(cx,base,H,R,old = false) {
        ctx.save();
        ctx.translate(cx,base);

        function shaft(y0,y1,r0,r1,rgb = stone) {
            poly([
                [-r0,y0],
                [ r0,y0],
                [ r1,y1],
                [-r1,y1]
            ], cylindricalGradient(
                0,Math.max(r0,r1),rgb
            ));
        }

        function balcony(z,r) {
            // Projecting stone support.
            poly([
                [-r,z+10],
                [ r,z+10],
                [ r*1.50,z+3],
                [-r*1.50,z+3]
            ],color(trim,0));

            ctx.fillStyle =
                cylindricalGradient(0,r*1.50,stone);

            ctx.fillRect(
                -r*1.50,z-5,r*3.0,9
            );

            rect(-r*1.50,z-8,r*3.0,3,
                color([249,241,217],0));

            if (fine) {
                for (let i=-4;i<=4;i++) {
                    rect(i*r*0.31-1,z-5,2,7,
                        color(trim,0));
                }
            }
        }

        // Square lower pedestal.
        rect(-R*1.18,-H*0.15,
            R*2.36,H*0.15,
            color(stone,-1));

        rect(-R*1.18,-H*0.15,
            R*0.43,H*0.15,
            color(stone,+1));

        // Stacked tapering shaft.
        shaft(-H*0.12,-H*0.43,R,R*0.86);
        balcony(-H*0.43,R*0.86);

        shaft(-H*0.43,-H*0.67,R*0.72,R*0.68);
        balcony(-H*0.67,R*0.68);

        shaft(-H*0.67,-H*0.83,R*0.53,R*0.50);
        balcony(-H*0.83,R*0.50);

        if (detail) {
            for (const z of [
                -H*0.30,
                -H*0.56,
                -H*0.76
            ]) {
                arch(
                    0,z,R*0.45,R*1.25,0
                );
            }
        }

        shaft(-H*0.83,-H*0.91,
            R*0.37,R*0.32);

        // Slender cap and pointed spire.
        poly([
            [-R*0.49,-H*0.91],
            [ R*0.49,-H*0.91],
            [0,-H*0.985]
        ],color(
            old ? [70,109,88] : [179,157,112],
            0
        ));

        rect(-1.7,-H*1.015,3.4,H*0.04,
            color(gold,0));

        if (medium) {
            circle(
                0,-H*1.015,
                Math.max(3,R*0.14),
                color(gold,0)
            );
        }

        if (detail) {
            // Crescent finial.
            ctx.strokeStyle = color(gold,0);
            ctx.lineWidth = 2.5;
            ctx.beginPath();

            ctx.arc(
                0,-H*1.025,
                R*0.27,
                0.18*Math.PI,1.82*Math.PI
            );

            ctx.stroke();
        }

        ctx.restore();
    }

    // ---------- Domes ----------

    function dome(cx,base,r,h,rgb,green = false) {
        const drumH = h*0.23;
        const domeBase = base-drumH;

        const drum = cylindricalGradient(
            cx,r*0.95,
            green ? [173,174,154] : stone
        );

        rect(cx-r*0.96,base-drumH,
            r*1.92,drumH,drum);

        rect(cx-r,base-5,r*2,5,
            color(trim,0));

        rect(cx-r,base-drumH,
            r*2,5,color(trim,0));

        if (detail) {
            for (let i=-3;i<=3;i++) {
                arch(
                    cx+i*r*0.245,
                    base-5,
                    r*0.13,
                    drumH*0.60,
                    i < 0 ? -1 : 1
                );
            }
        }

        const g = ctx.createRadialGradient(
            cx+(right?1:-1)*r*0.34,
            domeBase-h*0.64,
            r*0.025,
            cx,domeBase-h*0.20,r*1.30
        );

        g.addColorStop(0,
            color(rgb.map(v=>v*1.42),0));

        g.addColorStop(0.38,color(rgb,0));

        g.addColorStop(1,
            color(rgb.map(v=>v*0.47),0));

        // Slightly bulbous raised dome profile.
        ctx.beginPath();
        ctx.moveTo(cx-r,domeBase);

        ctx.bezierCurveTo(
            cx-r*1.04,domeBase-h*0.51,
            cx-r*0.52,domeBase-h*0.98,
            cx,domeBase-h
        );

        ctx.bezierCurveTo(
            cx+r*0.52,domeBase-h*0.98,
            cx+r*1.04,domeBase-h*0.51,
            cx+r,domeBase
        );

        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();

        if (detail) {
            ctx.save();
            ctx.clip();

            for (let i=-4;i<=4;i++) {
                const q=i/5;

                ctx.strokeStyle =
                    i === 0
                    ? "rgba(240,255,235,0.13)"
                    : "rgba(0,0,0,0.14)";

                ctx.lineWidth = fine ? 2 : 3;

                ctx.beginPath();
                ctx.moveTo(cx,domeBase-h);

                ctx.bezierCurveTo(
                    cx+q*r*0.58,
                    domeBase-h*0.86,
                    cx+q*r,
                    domeBase-h*0.32,
                    cx+q*r,domeBase
                );

                ctx.stroke();
            }

            ctx.restore();
        }

        rect(cx-r,domeBase-2,r*2,5,
            color(rgb.map(v=>v*0.70),0));

        if (green) {
            /* lead plates in courses, a gold girdle, and the tall finial of stacked orbs under a crescent */
            if (fine) {
                ctx.save();
                ctx.beginPath(); ctx.moveTo(cx-r,domeBase);
                ctx.bezierCurveTo(cx-r*1.04,domeBase-h*0.51,cx-r*0.52,domeBase-h*0.98,cx,domeBase-h);
                ctx.bezierCurveTo(cx+r*0.52,domeBase-h*0.98,cx+r*1.04,domeBase-h*0.51,cx+r,domeBase);
                ctx.closePath(); ctx.clip();
                ctx.strokeStyle = "rgba(0,0,0,0.16)"; ctx.lineWidth = 1.6;
                for (let k=1;k<7;k++) { const yy=domeBase-h*k/7.4; ctx.beginPath(); ctx.moveTo(cx-r,yy); ctx.quadraticCurveTo(cx,yy+h*0.05,cx+r,yy); ctx.stroke(); }
                ctx.strokeStyle = "rgba(215,255,225,0.10)"; ctx.lineWidth = 1.2;
                for (let k=1;k<7;k++) { const yy=domeBase-h*k/7.4-2; ctx.beginPath(); ctx.moveTo(cx-r,yy); ctx.quadraticCurveTo(cx,yy+h*0.05,cx+r,yy); ctx.stroke(); }
                ctx.restore();
            }
            rect(cx-r*1.02,domeBase-7,r*2.04,5,color(gold,0));
            rect(cx-r*1.02,domeBase+1,r*2.04,3,color([24,84,52],0));
            rect(cx-3,domeBase-h-58,6,60,color(gold,0));
            circle(cx,domeBase-h-10,9,color(gold,0));
            circle(cx,domeBase-h-27,6.5,color(gold,0));
            circle(cx,domeBase-h-41,4.5,color(gold,0));
            ctx.strokeStyle = color(gold,0); ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(cx,domeBase-h-64,11,0.2*Math.PI,1.8*Math.PI); ctx.stroke();
            return;
        }

        // Gold finial.
        rect(cx-2.5,domeBase-h-24,5,27,
            color(gold,0));

        circle(cx,domeBase-h-12,4.5,
            color(gold,0));

        if (medium) {
            ctx.strokeStyle = color(gold,0);
            ctx.lineWidth = 3;

            ctx.beginPath();
            ctx.arc(
                cx,domeBase-h-26,7,
                0.2*Math.PI,1.8*Math.PI
            );
            ctx.stroke();
        }
    }

    // ---------- Mosque platform ----------

    poly([
        [-500,-7],
        [392,-7],
        [500,-72],
        [-385,-72]
    ],color([191,186,174],0));

    rect(-500,-7,892,7,
        color([138,136,131],-1));

    // ---------- Distant minarets ----------
    // A representative visible subset of the real ten.

    minaret(-402,-105,440,17);
    minaret(397,-119,460,18);

    if (medium) {
        minaret(-175,-126,405,14);
        minaret(125,-126,420,14);
    }

    // ---------- Main mosque body ----------

    poly([
        [-450,-142],
        [350,-142],
        [465,-205],
        [-335,-205]
    ],color([213,207,192],0));

    // Side facade.
    poly([
        [350,-142],
        [465,-205],
        [465,-65],
        [350,-2]
    ],color(stone,+1));

    // Front facade.
    rect(-450,-142,800,140,
        color(stone,-1));

    // Side arches in projected wall coordinates.
    ctx.save();

    ctx.transform(
        1,-63/115,
        0,1,
        350,-2
    );

    for (let i=0;i<3;i++) {
        arch(19+i*38,-12,24,83,+1);
    }

    rect(0,-142,115,12,color(trim,+1));
    rect(0,-130,115,4,color(stone,+1));

    ctx.restore();

    // ---------- Front facade arcades ----------

    const bays = 13;
    const bayW = 800/bays;

    for (let i=0;i<bays;i++) {
        const cx=-450+bayW*(i+0.5);

        arch(cx,-13,bayW*0.60,88,-1);

        if (detail) {
            const px=-450+i*bayW;

            rect(px+2,-115,7,105,
                color([245,239,224],-1));

            rect(px-1,-117,13,7,
                color(trim,-1));

            rect(px-1,-17,13,7,
                color(trim,-1));
        }
    }

    // Layered horizontal cornices.
    rect(-450,-144,800,12,color(trim,-1));
    rect(-450,-132,800,5,color(stone,-1));
    rect(-450,-121,800,5,color(trim,-1));

    // Roof parapet.
    rect(-450,-157,800,15,
        color(stone,-1));

    if (medium) {
        for (let i=0;i<28;i++) {
            const u=-447+i*28.2;

            poly([
                [u,-157],
                [u,-168],
                [u+7,-174],
                [u+14,-168],
                [u+14,-157]
            ],color(stone,-1));
        }
    }

    // ---------- Smaller roof domes ----------

    if (medium) {
        for (let i=0;i<5;i++) {
            dome(
                -342+i*91,-194,
                32,23,[177,183,181]
            );
        }
    }

    // Raised block supporting Ottoman section.
    rect(35,-177,280,35,
        color([223,215,196],-1));

    rect(35,-180,280,6,
        color(trim,-1));

    // White podium of the Green Dome: merlons along the top, a row of small arched windows.
    rect(100,-205,210,28,color([240,236,224],-1));
    rect(100,-208,210,5,color(trim,-1));
    if (medium) {
        for (let i=0;i<13;i++) {
            const u=103+i*16.2;
            poly([[u,-208],[u,-216],[u+4,-221],[u+8,-216],[u+8,-208]],color([240,236,224],-1));
        }
    }
    if (detail) {
        for (let i=0;i<8;i++) arch(118+i*25,-181,9,17,-1);
        rect(100,-181,210,3,color([38,120,74],-1));
    }

    // Silver dome west of the Green Dome.
    dome(
        55,-180,
        56,57,
        [160,172,176]
    );

    // Iconic Green Dome near southeastern corner.
    dome(
        205,-208,
        91,112,
        [21,116,68],
        true
    );

    // ---------- Near minarets ----------

    minaret(-438,-2,500,20,true);
    minaret(357,-8,530,21,true);

    // ---------- Courtyard umbrellas ----------

    function umbrella(cx,base,r,H) {
        rect(cx-3,base-H,6,H,
            color([179,162,129],0));

        rect(cx-8,base-9,16,9,
            color(trim,0));

        const cy=base-H;

        poly([
            [cx-r,cy+12],
            [cx-r*0.84,cy-10],
            [cx,cy-42],
            [cx+r*0.84,cy-10],
            [cx+r,cy+12],
            [cx,cy+21]
        ],color([242,232,209],0));

        poly([
            [cx-r,cy+12],
            [cx,cy-42],
            [cx,cy+21]
        ],color([229,216,189],-1));

        poly([
            [cx,cy-42],
            [cx+r,cy+12],
            [cx,cy+21]
        ],color([248,239,218],+1));

        if (fine) {
            ctx.strokeStyle =
                color([166,145,105],0);
            ctx.lineWidth=2;

            for (const dx of [-1,-0.5,0.5,1]) {
                ctx.beginPath();
                ctx.moveTo(cx,cy-42);

                ctx.quadraticCurveTo(
                    cx+dx*r*0.32,cy-12,
                    cx+dx*r,cy+12
                );
                ctx.stroke();
            }

            rect(cx-r,cy+10,r*2,3,
                color([59,103,137],0));
        }
    }

    // Restrained foreground group, avoiding the dome.
    if (w >= 190) {
        umbrella(-305,-2,65,98);
        umbrella(-160,-2,61,91);

        if (ultra) {
            umbrella(-24,-2,53,83);
        }
    }

    ctx.restore();
}

function drawAqsa(ctx, x, y, w, L = {}) {
    if (!(w > 0)) return;

    const clamp = v => Math.max(0, Math.min(1,v));

    const day = clamp(L.day ?? 1);
    const night = clamp(L.night ?? 0);
    const right = L.right ?? true;

    const medium = w >= 60;
    const detail = w >= 120;
    const fine = w >= 240;
    const ultra = w >= 400;

    ctx.save();
    ctx.translate(x,y);
    ctx.scale(w/1000,w/1000);

    // ---------- Materials ----------

    const limestone = [212,197,169];
    const marble = [233,226,207];
    const blue = [32,92,143];
    const turquoise = [53,151,154];
    const gold = [222,174,50];
    const lead = [113,123,135];

    function color(rgb,facing = 0) {
        const direct = facing === 0
            ? 0.94
            : ((facing > 0) === right ? 1.13 : 0.72);

        const f = (0.19+day*0.81)*direct;

        return `rgb(${rgb.map((v,i)=>
            Math.round(Math.min(
                255,v*f+night*[5,8,15][i]
            ))
        ).join(",")})`;
    }

    function windowColor() {
        const dark = [26,31,36];
        const warm = [255,189,82];

        return `rgb(${dark.map((v,i)=>
            Math.round(v+(warm[i]-v)*night)
        ).join(",")})`;
    }

    function rect(x,y,w,h,c) {
        ctx.fillStyle=c;
        ctx.fillRect(x,y,w,h);
    }

    function poly(points,c,stroke,width=1) {
        ctx.beginPath();

        points.forEach(([a,b],i)=>
            i ? ctx.lineTo(a,b) : ctx.moveTo(a,b)
        );

        ctx.closePath();
        ctx.fillStyle=c;
        ctx.fill();

        if(stroke) {
            ctx.strokeStyle=stroke;
            ctx.lineWidth=width;
            ctx.stroke();
        }
    }

    function circle(x,y,r,c) {
        ctx.beginPath();
        ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle=c;
        ctx.fill();
    }

    function archPath(cx,base,aw,ah) {
        ctx.beginPath();

        ctx.moveTo(cx-aw/2,base);
        ctx.lineTo(cx-aw/2,base-ah*0.55);

        ctx.quadraticCurveTo(
            cx-aw*0.48,base-ah*0.79,
            cx,base-ah
        );

        ctx.quadraticCurveTo(
            cx+aw*0.48,base-ah*0.79,
            cx+aw/2,base-ah*0.55
        );

        ctx.lineTo(cx+aw/2,base);
        ctx.closePath();
    }

    // ---------- Stone masonry ----------

    function masonry(x,y,W,H,facing,step=18) {
        if (!detail) return;

        ctx.save();
        ctx.beginPath();
        ctx.rect(x,y,W,H);
        ctx.clip();

        for(let row=0;row<H/step;row++) {
            const yy=y+row*step;

            for(let col=-1;col<W/step/2;col++) {
                const xx =
                    x+col*step*2+(row%2)*step;

                const v =
                    0.92+0.08*
                    Math.sin(row*7.13+col*3.27);

                rect(xx+1,yy+1,
                    step*2-2,step-2,
                    color(
                        limestone.map(a=>a*v),
                        facing
                    )
                );
            }

            rect(x,yy,W,1.2,
                color([157,145,122],facing));
        }

        ctx.restore();
    }

    // ---------- Arched openings ----------

    function arch(cx,base,aw,ah,facing=-1) {
        archPath(cx,base,aw+8,ah+6);
        ctx.fillStyle =
            color([173,155,125],facing);
        ctx.fill();

        archPath(cx,base,aw,ah);
        ctx.fillStyle=windowColor();
        ctx.fill();

        if (detail) {
            ctx.save();
            ctx.clip();

            const shadow =
                ctx.createLinearGradient(
                    cx,base-ah,cx,base
                );

            shadow.addColorStop(
                0,"rgba(0,0,0,0.60)"
            );
            shadow.addColorStop(
                0.65,"rgba(0,0,0,0)"
            );

            rect(
                cx-aw/2,base-ah,
                aw,ah,shadow
            );

            ctx.restore();
        }
    }

    // ---------- Cylindrical drum ----------

    function drum(cx,base,r,H,rgb,windows=7) {
        const g=ctx.createLinearGradient(
            cx-r,0,cx+r,0
        );

        g.addColorStop(
            0,color(rgb,-1)
        );

        g.addColorStop(
            0.5,color(
                rgb.map(v=>v*1.03),0
            )
        );

        g.addColorStop(
            1,color(rgb,+1)
        );

        rect(cx-r,base-H,r*2,H,g);

        rect(cx-r-3,base-4,
            r*2+6,5,color(marble,0));

        rect(cx-r-3,base-H,
            r*2+6,5,color(marble,0));

        if (medium) {
            // Visible subset of the windows
            // around the cylindrical drum.

            for(let i=0;i<windows;i++) {
                const angle=
                    -1.17+2.34*i/(windows-1);

                const px=cx+r*Math.sin(angle);

                const aw=
                    r*0.17*Math.cos(angle);

                arch(
                    px,base-9,
                    aw,H*0.66,
                    angle < 0 ? -1 : +1
                );
            }
        }
    }

    // ---------- Curved metallic domes ----------

    function dome(cx,base,r,H,rgb,gilded=false) {
        const highlightX=
            cx+(right?1:-1)*r*0.34;

        const g=ctx.createRadialGradient(
            highlightX,base-H*0.70,
            r*0.02,
            cx,base-H*0.25,
            r*1.45
        );

        if(gilded) {
            g.addColorStop(0,
                color([255,237,153],0));

            g.addColorStop(0.22,
                color([250,212,92],0));

            g.addColorStop(0.55,
                color([213,161,35],0));

            g.addColorStop(0.83,
                color([150,101,17],0));

            g.addColorStop(1,
                color([103,65,12],0));
        } else {
            g.addColorStop(0,
                color([199,207,215],0));

            g.addColorStop(0.38,
                color(rgb,0));

            g.addColorStop(1,
                color([48,56,67],0));
        }

        ctx.beginPath();
        ctx.moveTo(cx-r,base);

        ctx.bezierCurveTo(
            cx-r*1.04,base-H*0.48,
            cx-r*0.59,base-H*0.98,
            cx,base-H
        );

        ctx.bezierCurveTo(
            cx+r*0.59,base-H*0.98,
            cx+r*1.04,base-H*0.48,
            cx+r,base
        );

        ctx.closePath();
        ctx.fillStyle=g;
        ctx.fill();

        // Lead ribs / gilded metal panel seams.
        if(detail) {
            ctx.save();
            ctx.clip();

            const ribs=gilded?9:11;

            for(let i=0;i<ribs;i++) {
                const q=-0.95+
                    1.90*i/(ribs-1);

                ctx.beginPath();
                ctx.moveTo(cx,base-H);

                ctx.bezierCurveTo(
                    cx+q*r*0.52,
                    base-H*0.90,
                    cx+q*r,
                    base-H*0.37,
                    cx+q*r,base
                );

                ctx.lineWidth=fine?1.5:2.5;

                ctx.strokeStyle=gilded
                    ? "rgba(75,45,4,0.17)"
                    : "rgba(12,20,29,0.24)";

                ctx.stroke();
            }

            // Subtle horizontal metal-panel joints.
            if(ultra && gilded) {
                for(let i=1;i<7;i++) {
                    const yy=base-H*i/7;

                    ctx.beginPath();
                    ctx.moveTo(cx-r,yy);

                    ctx.quadraticCurveTo(
                        cx,yy+H*0.035,
                        cx+r,yy
                    );

                    ctx.strokeStyle=
                        "rgba(80,47,8,0.10)";

                    ctx.lineWidth=1.4;
                    ctx.stroke();
                }
            }

            ctx.restore();
        }

        rect(cx-r-2,base-3,r*2+4,7,
            color(
                gilded?[151,105,24]:[79,86,94],
                0
            ));

        // Gold finial.
        rect(cx-2.1,base-H-27,4.2,29,
            color(gold,0));

        circle(cx,base-H-13,4.1,
            color(gold,0));

        if(medium) {
            ctx.beginPath();

            ctx.arc(
                cx,base-H-29,7,
                0.18*Math.PI,1.82*Math.PI
            );

            ctx.strokeStyle=color(gold,0);
            ctx.lineWidth=3;
            ctx.stroke();
        }
    }

    // ==================================================
    // COMMON SACRED ENCLOSURE
    // ==================================================

    poly([
        [-500,-10],
        [470,-10],
        [500,-50],
        [-465,-50]
    ],color([187,177,155],0));

    rect(-500,-10,970,10,
        color([135,124,106],-1));

    if(detail) {
        for(let i=-450;i<470;i+=70) {
            poly([
                [i,-10],
                [i+2,-10],
                [i+27,-50],
                [i+25,-50]
            ],color([159,149,130],0));
        }
    }

    // ==================================================
    // BUILDING 1: QIBLI MOSQUE
    // ==================================================

    // Long prayer hall in oblique projection.
    // Front entrance faces north.

    const qLeft=-470;
    const qRight=-116;
    const qFront=-20;

    // Roof.
    poly([
        [qLeft,-150],
        [qRight,-150],
        [-35,-202],
        [-389,-202]
    ],color([182,174,157],0));

    // Eastern/western side as a presentation face.
    poly([
        [qRight,-150],
        [-35,-202],
        [-35,-72],
        [qRight,qFront]
    ],color(limestone,+1));

    // Side-wall architecture.
    ctx.save();

    ctx.transform(
        1,-52/81,
        0,1,
        qRight,qFront
    );

    masonry(0,-130,81,130,+1,15);

    if(medium) {
        for(let i=0;i<3;i++) {
            arch(
                14+i*27,
                -40,
                11,39,+1
            );
        }
    }

    rect(0,-130,81,7,
        color(marble,+1));

    ctx.restore();

    // Main front wall.
    rect(qLeft,-150,
        qRight-qLeft,130,
        color(limestone,-1));

    masonry(
        qLeft,-150,
        qRight-qLeft,130,-1,16
    );

    // Higher central roof section / nave.
    poly([
        [-365,-151],
        [-245,-151],
        [-204,-183],
        [-325,-183]
    ],color([181,170,149],0));

    // Lead dome stands behind the entrance facade.
    drum(
        -279,-188,
        70,34,
        [168,160,144],7
    );

    dome(
        -279,-222,
        75,72,
        lead,false
    );

    // ---------- Seven-arch entrance portico ----------

    const center=-293;
    const sideW=43;
    const centralW=72;

    // Lower lateral portico.
    rect(-470,-115,354,95,
        color(limestone,-1));

    // Raised, wider central entrance.
    rect(center-centralW/2-7,
        -165,
        centralW+14,145,
        color(limestone,-1));

    masonry(
        center-centralW/2-7,-165,
        centralW+14,145,-1,15
    );

    // Central pointed entrance.
    arch(center,-20,56,126,-1);

    // Three smaller arches on each side.
    for(let i=0;i<3;i++) {
        const offset=
            centralW/2+sideW/2+i*sideW;

        arch(
            center-offset,
            -20,30,76,-1
        );

        arch(
            center+offset,
            -20,30,76,-1
        );
    }

    // Cornices.
    rect(-470,-119,131,6,
        color(marble,-1));

    rect(-247,-119,131,6,
        color(marble,-1));

    rect(center-centralW/2-9,
        -168,centralW+18,7,
        color(marble,-1));

    // Fine arch voussoirs.
    if(fine) {
        ctx.strokeStyle=
            color([143,129,106],-1);

        ctx.lineWidth=1.8;

        for(let i=-5;i<=5;i++) {
            const a=Math.PI+i*0.19;

            ctx.beginPath();

            ctx.moveTo(
                center+29*Math.sin(a),
                -106+36*Math.cos(a)
            );

            ctx.lineTo(
                center+35*Math.sin(a),
                -106+43*Math.cos(a)
            );

            ctx.stroke();
        }

        // Recessed stone panels above outer arches.
        for(let i=0;i<3;i++) {
            const off=
                centralW/2+sideW/2+i*sideW;

            for(const side of [-1,1]) {
                const px=center+side*off;

                rect(px-9,-111,18,6,
                    color([165,153,130],-1));
            }
        }
    }

    // Continuous limestone entrance steps.
    rect(-478,-20,370,5,
        color(marble,0));

    rect(-483,-15,380,5,
        color([189,179,160],0));

    // ==================================================
    // BUILDING 2: DOME OF THE ROCK
    // ==================================================

    const cx=255;
    const cy=-48;

    const R=219;      // Octagonal body radius.
    const depth=46;  // Projected ground-plane depth.
    const wallH=128;

    // Independent raised marble platform.
    poly([
        [24,-20],
        [454,-20],
        [493,-52],
        [62,-91],
        [7,-50]
    ],color(marble,0));

    poly([
        [24,-20],
        [454,-20],
        [454,-10],
        [24,-10]
    ],color([160,149,128],-1));

    // Generate actual octagonal geometry.
    const verts=[];

    for(let i=0;i<8;i++) {
        const a=
            Math.PI/8+i*Math.PI/4;

        verts.push([
            cx+R*Math.cos(a),
            cy+depth*Math.sin(a)
        ]);
    }

    const topVerts=verts.map(
        ([px,py])=>[px,py-wallH]
    );

    // ---------- Octagonal roof ----------

    poly(
        topVerts,
        color([130,139,140],0)
    );

    // ---------- Visible octagonal wall faces ----------

    for(let i=0;i<8;i++) {
        const a=verts[i];
        const b=verts[(i+1)%8];

        const midY=(a[1]+b[1])/2;

        // Only camera-facing walls.
        if(midY <= cy+0.01) continue;

        const dx=b[0]-a[0];
        const dy=b[1]-a[1];

        const faceW=Math.hypot(dx,dy);

        const facing=
            (a[0]+b[0])/2 > cx ? +1 : -1;

        const centralFace=
            Math.abs((a[0]+b[0])/2-cx)<R*0.15;

        ctx.save();

        ctx.transform(
            dx/faceW,dy/faceW,
            0,1,
            a[0],a[1]
        );

        // Lower marble revetment.
        rect(0,-wallH,
            faceW,wallH,
            color(marble,facing));

        // Upper glazed tilework.
        rect(0,-wallH+5,
            faceW,wallH*0.66,
            color(blue,facing));

        // Turquoise architectural band.
        rect(0,-wallH+9,
            faceW,10,
            color(turquoise,facing));

        // Dark blue inscription-like frieze.
        rect(0,-wallH+20,
            faceW,10,
            color([21,48,105],facing));

        // Geometric motifs, not fictitious inscriptions.
        if(detail) {
            for(let u=7;u<faceW-5;u+=11) {
                poly([
                    [u,-wallH+21],
                    [u+3,-wallH+24],
                    [u,-wallH+28],
                    [u-3,-wallH+24]
                ],color([219,205,133],facing));
            }
        }

        // Arched windows.
        const count=centralFace?5:4;

        for(let j=0;j<count;j++) {
            const u=faceW*(j+0.5)/count;
            const aw=faceW/count*0.49;

            // Pale decorative stone surround.
            archPath(
                u,-wallH*0.36,
                aw+5,46
            );

            ctx.fillStyle=
                color([204,214,197],facing);

            ctx.fill();

            // Recessed stained-glass opening.
            archPath(
                u,-wallH*0.36,
                aw,41
            );

            ctx.fillStyle=windowColor();
            ctx.fill();

            if(fine) {
                ctx.save();
                ctx.clip();

                rect(
                    u-1.4,-wallH*0.36-41,
                    2.8,41,
                    color(turquoise,facing)
                );

                for(let k=1;k<=3;k++) {
                    rect(
                        u-aw/2,
                        -wallH*0.36-k*10,
                        aw,1.8,
                        color(turquoise,facing)
                    );
                }

                ctx.restore();
            }
        }

        // Lower marble panels.
        if(detail) {
            const n=Math.max(
                2,Math.round(faceW/30)
            );

            for(let j=0;j<n;j++) {
                const px=j*faceW/n;
                const pw=faceW/n;

                ctx.strokeStyle=
                    color([164,156,139],facing);

                ctx.lineWidth=1.6;

                ctx.strokeRect(
                    px+3,-wallH*0.34,
                    pw-6,wallH*0.28
                );

                if(ultra) {
                    ctx.beginPath();

                    ctx.moveTo(
                        px+pw*0.20,
                        -wallH*0.31
                    );

                    ctx.bezierCurveTo(
                        px+pw*0.80,-wallH*0.26,
                        px+pw*0.20,-wallH*0.19,
                        px+pw*0.80,-wallH*0.08
                    );

                    ctx.strokeStyle=
                        "rgba(92,101,106,0.15)";

                    ctx.stroke();
                }
            }
        }

        // Corner pilasters.
        rect(0,-wallH,4,wallH,
            color([181,180,164],facing));

        rect(faceW-4,-wallH,4,wallH,
            color([181,180,164],facing));

        // Upper cornice.
        rect(0,-wallH,faceW,7,
            color(marble,facing));

        ctx.restore();
    }

    // ---------- Cylindrical tiled drum ----------

    const drumBase=cy-wallH+3;
    const drumR=108;
    const drumH=67;

    drum(
        cx,drumBase,
        drumR,drumH,
        [39,91,126],7
    );

    // Turquoise decorative drum frieze.
    rect(
        cx-drumR,
        drumBase-drumH+5,
        drumR*2,8,
        color(turquoise,0)
    );

    if(fine) {
        for(let j=-9;j<=9;j++) {
            circle(
                cx+j*10,
                drumBase-drumH+9,
                1.7,
                color(marble,0)
            );
        }
    }

    // ---------- Golden dome ----------

    dome(
        cx,
        drumBase-drumH,
        114,117,
        gold,true
    );

    // ---------- Entrance porch ----------
    // A small projection in front of the visible face.

    const entranceY=cy+depth*0.924;

    rect(cx-35,entranceY-72,
        70,72,color(marble,-1));

    arch(
        cx,entranceY,
        38,63,-1
    );

    poly([
        [cx-44,entranceY-72],
        [cx+44,entranceY-72],
        [cx+34,entranceY-86],
        [cx-34,entranceY-86]
    ],color([165,163,147],0));

    rect(cx-43,entranceY-74,86,5,
        color(marble,0));

    if(detail) {
        rect(cx-33,entranceY-68,5,68,
            color([247,240,219],-1));

        rect(cx+28,entranceY-68,5,68,
            color([247,240,219],+1));
    }

    ctx.restore();
}

const siteL=L=>({day:L.fl,right:L.right,night:L.night});
function nabawi(c,x,y,w,S){const L=siteLight(S);drawNabawi(c,x,y+.02*w,w*1.12,siteL(L));glow(c,x,y-.2*w,w,.22*L.night)}
function stoneMinaret(c,X,y,mh,mw,L){const st=[216,200,168],sh=f=>L.sh(st,f),lit=L.right?1.06:.84,drk=L.right?.78:1.02,win=L.night>0?`rgba(255,206,120,${.4+.6*L.night})`:L.sh([62,52,38],1);
 const blk=(x0,x1,v0,v1)=>{c.fillStyle=sh(drk);c.fillRect(X+x0*mw,y-mh*v1,(x1-x0)*mw,mh*(v1-v0));c.fillStyle=sh(lit);c.fillRect(X+(L.right?x0+(x1-x0)*.42:x0)*mw,y-mh*v1,(x1-x0)*mw*.58,mh*(v1-v0))};
 const arch=(v,aw,ah)=>{c.fillStyle=win;c.beginPath();c.moveTo(X-aw*mw/2,y-mh*v);c.lineTo(X-aw*mw/2,y-mh*(v+ah*.6));c.quadraticCurveTo(X,y-mh*(v+ah*1.25),X+aw*mw/2,y-mh*(v+ah*.6));c.lineTo(X+aw*mw/2,y-mh*v);c.fill()};
 blk(-.5,.5,0,.62);c.fillStyle=sh(.7);for(const v of[.2,.4,.585])c.fillRect(X-.54*mw,y-mh*v,1.08*mw,mh*.012);
 if(mw>5){arch(.26,.26,.07);arch(.46,.26,.07)}
 /* corbelled balcony with a railing */
 c.fillStyle=sh(.8);c.beginPath();c.moveTo(X-.5*mw,y-mh*.6);c.lineTo(X-.82*mw,y-mh*.645);c.lineTo(X+.82*mw,y-mh*.645);c.lineTo(X+.5*mw,y-mh*.6);c.fill();
 c.fillStyle=sh(1.05);c.fillRect(X-.84*mw,y-mh*.672,1.68*mw,mh*.028);if(mw>7){c.fillStyle=sh(.62);for(let i=0;i<8;i++)c.fillRect(X-.8*mw+i*.215*mw,y-mh*.668,mw*.05,mh*.02)}
 /* lantern stage, small dome, crescent */
 blk(-.34,.34,.645,.83);if(mw>4)arch(.69,.3,.08);c.fillStyle=sh(.72);c.fillRect(X-.4*mw,y-mh*.842,.8*mw,mh*.014);
 blk(-.24,.24,.842,.885);
 const r=.3*mw,g=c.createLinearGradient(X-r,0,X+r,0);g.addColorStop(0,L.sh([150,150,152],L.right?.6:1.1));g.addColorStop(1,L.sh([150,150,152],L.right?1.1:.6));c.fillStyle=g;
 c.beginPath();c.moveTo(X-r,y-mh*.885);c.bezierCurveTo(X-r*1.15,y-mh*.93,X-r*.4,y-mh*.955,X,y-mh*.975);c.bezierCurveTo(X+r*.4,y-mh*.955,X+r*1.15,y-mh*.93,X+r,y-mh*.885);c.fill();
 c.strokeStyle='#e9c66e';c.lineWidth=Math.max(.5,mw*.07);c.beginPath();c.moveTo(X,y-mh*.975);c.lineTo(X,y-mh*1.02);c.stroke();c.beginPath();c.arc(X,y-mh*1.035,mw*.1,.7,5.6);c.stroke()}
function aqsa(c,x,y,w,S){const L=siteLight(S),d=lod(w);
 /* the minaret by the Qibli hall, at its south-west corner */
 stoneMinaret(c,x-.49*w,y-.01*w,.47*w,.058*w,L);
 if(d>0){c.save();c.globalAlpha=d;for(const[tx,th]of[[-.6,.24],[-.41,.2],[-.02,.3],[.03,.22],[.5,.26],[.55,.18]]){const X=x+tx*w,hh=th*w,ww=.045*w;c.fillStyle=L.sh([26,54,34],1);c.beginPath();c.ellipse(X,y-.03*w-hh/2,ww/2,hh/2,0,0,7);c.fill();c.fillStyle=L.sh([40,74,46],1.1);c.beginPath();c.ellipse(X+(L.right?ww*.12:-ww*.12),y-.03*w-hh*.55,ww*.22,hh*.36,0,0,7);c.fill()}c.restore()}
 drawAqsa(c,x,y+.02*w,w*1.12,siteL(L));glow(c,x,y-.2*w,w,.22*L.night);
 const d2=clamp((w/(ov.width/(ov.clientWidth||ov.width))-150)/60);if(d2>0){const u=ov.height/100;c.save();c.globalAlpha=d2;label(c,'قبة الصخرة',x+.285*w,y-.49*w,2.3*u,'#ffe9b5',true);label(c,'المصلى القبلي',x-.31*w,y-.4*w,2.3*u,'#ffe9b5',true);c.restore()}}
function kaabaCore(c,x,y,w,S){const L=siteLight(S);drawKaaba(c,x+.03*w,y+.06*w,w*.78,siteL(L));glow(c,x,y-.3*w,w*1.2,.2*L.night)}
function kaaba(c,x,y,w,S){const L=siteLight(S),d=lod(w);if(d<=0){kaabaCore(c,x,y,w,S);return}
 const st=[240,232,214];c.save();c.globalAlpha=d;
 /* the Haram behind: two-storey lit arcade and two white minarets */
 for(const mx of[-.33,.33])minaret(c,x+mx*w,y-.02*w,w*.66,w*.05,L,(mx>0)===L.right);
 arcade(c,x-.56*w,x+.56*w,y-.01*w,w*.2,22,L,st,2);
 /* the white marble mataf */
 const g=c.createRadialGradient(x,y+.03*w,0,x,y+.03*w,.58*w);g.addColorStop(0,L.sh([250,248,242],1.05));g.addColorStop(.8,L.sh([232,230,224],.95));g.addColorStop(1,'rgba(232,230,224,0)');c.fillStyle=g;c.beginPath();c.ellipse(x,y+.035*w,.58*w,.06*w,0,0,7);c.fill();
 c.restore();kaabaCore(c,x,y+.02*w*d,w*(1-.5*d),S)}
function sites(S){const c=octx,W=ov.width,H=ov.height,u=H/100;c.save();
 {const sep=d=>Math.abs(((d+540)%360)-180),minS=Math.min(sep(place.bm-place.q),sep(place.ba-place.q),sep(place.ba-place.bm)),tight=minS<8;
  const sm=t=>{t=clamp(t);return t*t*(3-2*t)},zr=zoom/Z0(),near=sm((zr-1.3)/.4);
  const sites=[{az:place.ba,ar:'المسجد الأقصى المبارك',mid:'المسجد الأقصى',fn:aqsa,w:5.6*zoom,row:2},{az:place.bm,ar:'المسجد النبوي الشريف',mid:'المسجد النبوي',fn:nabawi,w:5.6*zoom,row:1},{az:place.q,ar:'الكعبة المشرفة · المسجد الحرام',ar2:'القبلة',mid:'القبلة · الكعبة',fn:kaaba,w:6.4*zoom,row:0}];
  /* zoomed out only the Kaaba shows, at its true bearing under the Qibla mark. Zooming in brings the other two in, with their names, at the same time.
     The Kaaba never moves; if the other two are too close to it they are pushed outward on their own side, leaving a gap between each. */
  const at=new Map(),kq=proj({alt:0,az:place.q});
  if(kq){const kb=sites[2];at.set(kb,kq[0]);
   if(F[7]&&near>.02){const others=[];for(const st of sites){if(!st.row)continue;const q=proj({alt:0,az:st.az});if(q)others.push([st,q[0]])}
    for(const dir of[-1,1]){const side=others.filter(o=>(o[1]-kq[0])*dir>0||(o[1]===kq[0]&&dir>0)).sort((a,b)=>(a[1]-b[1])*dir);let edge=kq[0]+dir*kb.w*u/2,prevW=kb.w;
     for(const[st,x]of side){const gap=.35*(prevW+st.w)/2*u,want=edge+dir*(gap+st.w*u/2),nx=dir>0?Math.max(x,want):Math.min(x,want);at.set(st,nx);edge=nx+dir*st.w*u/2;prevW=st.w}}}}
  siteHits=[];for(const st of sites){if(!at.has(st))continue;const q=proj({alt:0,az:st.az});if(!q)continue;const dx=at.get(st),q2=[dx,q[1]+(9.5+(tight&&st.row?2.6+st.row*5.6:0))*u];
   const any=st.row?near:1;c.globalAlpha=any;if(any>.5)siteHits.push({x:dx,y:q[1],w:st.w*u,row:st.row});st.fn(c,dx,q[1],st.w*u,S);c.globalAlpha=1;
   /* names in three steps: far = the Qibla alone; nearer = short names; near = full names */
   const wpx=st.w*u/(ov.width/(ov.clientWidth||ov.width)),aC=sm((zr-3.4)/.8)*sm((wpx-90)/40),aB=near*(1-aC),aA=st.row?0:1-near;
   if(any>.02){c.globalAlpha=any;c.strokeStyle='rgba(241,207,122,.6)';c.lineWidth=.1*u;c.beginPath();c.moveTo(dx,q[1]+.8*u);c.lineTo(q2[0],q2[1]-2*u);c.stroke()}
   if(aA>.02){c.globalAlpha=aA;label(c,'القبلة',q2[0],q2[1]+1.5*u,3.4*u,'#fff1cf',true)}
   if(aB>.02){c.globalAlpha=aB;label(c,st.mid,q2[0],q2[1]+1.5*u,(st.row?2.6:3.2)*u,'#fff1cf',true)}
   if(aC>.02){c.globalAlpha=aC;label(c,st.ar,q2[0],q2[1]+1.5*u,(st.row?2.6:3.2)*u,'#fff1cf',true);if(st.ar2)label(c,st.ar2,q2[0],q2[1]+4.3*u,3*u,'#f1cf7a',true)}
   if((!natural||!st.row)&&any>.02){c.globalAlpha=any;label(c,AR(Math.round(st.az))+'°'+(natural?' من الشمال':''),q2[0],q2[1]+(st.row?4.4:4.4+2.5*aC)*u,(natural?2.3:2.1)*u,'#f1cf7a')}c.globalAlpha=1}}
 c.restore()}
function astro(S){if(!lines||natural){if(F[4]&&!natural)astrolabe(octx,S);else aHit=null;return}const c=octx,W=ov.width,H=ov.height,u=H/100*zkf(),k=1,vq=place.q+yaw*R2D,top=pitch>.25?89:82;
 const night=Math.max(0,Math.min(1,(-S.sun.alt-2)/10)),A=(.5+.35*night)*Math.min(k,1.3);
 gK=lines===1?.3:1;uScaled=true;c.save();c.lineCap='round';
 /* altitude circles: a doubled gold hairline every 30, single between, numbered in Arabic-Indic figures */
 for(let a=10;a<=80;a+=10){const pts=[];for(let z=vq-(a>50||pitch>.3?180:88);z<=vq+(a>50||pitch>.3?180:88);z+=2)pts.push({alt:a,az:z});
  if(a%30===0){gild(c,pts,.2*u*k,A);gild(c,pts.map(o=>({alt:o.alt+.9,az:o.az})),.09*u*k,A*.8)}else gild(c,pts,.1*u*k,A*.6)}
 const zs=W<H?30:15,zr=pitch>.3?180:100,z0=Math.ceil((vq-zr)/zs)*zs;for(let z=z0;z<=vq+zr;z+=zs){const pts=[];for(let a=0;a<=top;a+=2)pts.push({alt:a,az:z});gild(c,pts,(z%45===0?.14:.08)*u*k,A*(z%45===0?.8:.5))}
 for(const a of[10,20,30,40,50,60]){for(const z of[vq-28,vq+28]){const q=proj({alt:a,az:z});if(q)label(c,AR(a),q[0],q[1]-.7*u,2.1*u,`rgba(255,232,175,${A+.25})`)}}
 /* zodiac band along the ecliptic */
 const ecl=[];for(let l=0;l<=360;l+=3){const L=l*D2R;ecl.push(altaz(Math.atan2(Math.cos(EPS)*Math.sin(L),Math.cos(L)),Math.asin(Math.sin(EPS)*Math.sin(L)),S.dd,place))}
 const up=ecl.map(o=>o.alt>1?o:null),sh=d=>up.map(o=>o&&o.alt>3?{alt:o.alt+d,az:o.az}:null);
 c.strokeStyle=`rgba(39,72,140,${.12+.16*night})`;c.lineWidth=1.8*u;path(c,up);
 gild(c,sh(1.2),.1*u*k,A);gild(c,sh(-1.2),.1*u*k,A);
 for(let i=0;i<12;i++){const L=(i*30+15)*D2R,o=altaz(Math.atan2(Math.cos(EPS)*Math.sin(L),Math.cos(L)),Math.asin(Math.sin(EPS)*Math.sin(L)),S.dd,place),q=o.alt>6?proj(o):null;
  if(q&&q[0]>5*u&&q[0]<W-5*u)label(c,ZOD[i],q[0],q[1]+.8*u,2.3*u,`rgba(255,238,190,${.55+.4*night})`);
  const L2=i*30*D2R,o2=altaz(Math.atan2(Math.cos(EPS)*Math.sin(L2),Math.cos(L2)),Math.asin(Math.sin(EPS)*Math.sin(L2)),S.dd,place),q2=o2.alt>3?proj(o2):null;
  if(q2){c.fillStyle='#c2472d';star8(c,q2[0],q2[1],.7*u,0);c.fill()}}
 {const sl=eq(S.dd).L,so=altaz(Math.atan2(Math.cos(EPS)*Math.sin(sl),Math.cos(sl)),Math.asin(Math.sin(EPS)*Math.sin(sl)),S.dd,place);
  for(const[o,t]of[[so,'الشمس'],[S.moon,'القمر']]){if(o.alt<1||hid(o))continue;const q=proj(o);if(q&&q[0]>5*u&&q[0]<W-5*u){c.strokeStyle='rgba(255,236,185,.9)';c.lineWidth=.14*u;c.beginPath();c.arc(q[0],q[1],3.1*H/100*Math.min(1,zoom/Z0())*Math.sqrt(Math.max(zoom,Z0())),0,7);c.stroke();label(c,t,q[0]+4.6*u*Math.sqrt(Math.max(zoom,Z0())),q[1]+5.2*u*Math.sqrt(Math.max(zoom,Z0())),2.6*u,'#fff1cf',true)}}}
 /* horizon: an instrument limb, two rules with alternating ticks */
 const hr=180,hzp=Array.from({length:hr+1},(_,i)=>({alt:0,az:vq-hr+i*2}));gild(c,hzp,.3*u*k,.95);gild(c,hzp.map(o=>({alt:-1.6,az:o.az})),.12*u*k,.8);
 for(let z=Math.ceil((vq-(hr>88?180:80))/5)*5;z<(hr>88?vq+180:vq+80.01);z+=5){const q=proj({alt:0,az:z}),q2=proj({alt:z%15?-.8:-1.6,az:z});if(q&&q2){c.strokeStyle='rgba(240,205,120,.9)';c.lineWidth=.12*u;c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q2[0],q2[1]);c.stroke();if(z%15===0&&z%90!==0&&[place.q,place.bm,place.ba].every(b=>Math.abs(((z-b)%360+540)%360-180)>5/zoom)){const q3=proj({alt:-3.6,az:z});if(q3)label(c,AR(((z%360)+360)%360)+'°',q3[0],q3[1],1.8*u,'rgba(255,236,185,.85)')}}}
 for(let kk=Math.ceil((vq-(hr>88?180:80))/90);kk*90<(hr>88?vq+180:vq+80.01);kk++){const z0_=kk*90,t=['الشمال','المشرق','الجنوب','المغرب'][((kk%4)+4)%4];if(Math.abs(((z0_-place.q)%360+540)%360-180)<9)continue;const q=proj({alt:-7.2,az:z0_});if(q)label(c,t,q[0],q[1],2.6*u,'rgba(255,236,185,.95)')}
 /* the sun's road today: a gilded ribbon with a rosette at each prayer */
 const pts=[];for(let m=0;m<1440;m+=4){const o=sky(place,m).sun;pts.push(o.alt>=-.9?o:null)}
 gild(c,pts,.42*u*k,1,[1.6*u,1.1*u]);
 for(const e of ev){const o=sky(place,e.m).sun,q=proj({alt:Math.max(o.alt,0),az:o.az});if(!q)continue;const below=o.alt<-1,done=e.m<=mins;
  c.fillStyle='rgba(30,18,4,.6)';star8(c,q[0],q[1],2*u,Math.PI/8);c.fill();
  c.fillStyle=done?'#f1cf7a':'#c2472d';c.strokeStyle='#fff0c4';c.lineWidth=.2*u;star8(c,q[0],q[1],1.6*u,Math.PI/8);c.fill();c.stroke();
  c.fillStyle=done?'#c2472d':'#f1cf7a';c.beginPath();c.arc(q[0],q[1],.45*u,0,7);c.fill();
  label(c,e.ar,q[0],below?q[1]+7.4*u:q[1]-2.8*u,3.2*u,'#fff1cf',true)}
 /* the planets, at their computed places */
 if(F[2]&&(S.sun.alt<3||F[1])){for(const pnt of planets(S.dd,place)){if(pnt.alt<2||hid(pnt))continue;const q=proj(pnt);if(!q||q[0]<3*u||q[0]>W-3*u)continue;const r=.55*u*pnt.size;
      c.strokeStyle='rgba(241,207,122,.9)';c.lineWidth=.12*u;c.beginPath();c.arc(q[0],q[1],r*2.6*Math.min(1,zoom/Z0())/zkf(),0,7);c.stroke();label(c,pnt.ar,q[0],q[1]-r*3.4,2.4*u,'#fff1cf',true)}}
 /* named stars: flame pointers, as on a rete */
 if(F[3]&&(night>.25||F[1])){const a=F[1]?Math.max(.8,(night-.25)/.75):(night-.25)/.75;c.globalAlpha=a;for(const[name,raH,dec]of STARS){const o=altaz(raH*15*D2R,dec*D2R,S.dd,place);if(o.alt<5||hid(o))continue;const q=proj(o);if(!q||q[0]<4*u||q[0]>W-4*u)continue;
   c.save();c.translate(q[0],q[1]);c.rotate(.5);c.fillStyle='#e8be60';c.strokeStyle='rgba(46,28,6,.8)';c.lineWidth=.12*u;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(1.2*u,1*u,.4*u,2.2*u,1.3*u,3.6*u);c.bezierCurveTo(-.2*u,2.9*u,-1.1*u,1.7*u,0,0);c.fill();c.stroke();c.restore();
   label(c,name,q[0],q[1]-1.6*u,2.1*u,'#ffe9b5')}c.globalAlpha=1}
 /* page frame: not part of the sky, so it keeps its size */
 {const u=H/100;c.strokeStyle='rgba(232,190,96,.85)';c.lineWidth=.22*u;c.strokeRect(1.4*u,1.4*u,W-2.8*u,H-2.8*u);c.lineWidth=.08*u;c.strokeRect(2.2*u,2.2*u,W-4.4*u,H-4.4*u);
 for(const[x,y]of[[1.8*u,1.8*u],[W-1.8*u,1.8*u],[1.8*u,H-1.8*u]]){c.fillStyle='#e8be60';star8(c,x,y,1.3*u,0);c.fill();c.fillStyle='#c2472d';c.beginPath();c.arc(x,y,.35*u,0,7);c.fill()}}
 c.restore();uScaled=false;if(F[4])astrolabe(c,S);else aHit=null}
let big=false,view=0,aHit=null,siteHits=[],natural=false;const PANO={k:[21.4225,39.8262],m:[24.4672,39.6111],q:[31.7761,35.2358],r:[31.7780,35.2354]},siteAt=(x,y)=>{let best=null,bd=1e9;for(const h of siteHits){const dx=Math.abs(x-h.x);if(dx<Math.max(.6*h.w,14)&&y>h.y-Math.max(h.w,24)&&y<h.y+Math.max(.15*h.w,10)&&dx<bd){bd=dx;best=h}}if(!best)return null;return best.row===0?'k':best.row===1?'m':x>best.x?'r':'q'},openPano=k=>{const a=document.createElement('a');a.href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+PANO[k].join(',');a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()};const F=[true,false,true,true,true,true,false,true];
function astrolabe(c,S){const W=ov.width,H=ov.height,R=big?Math.min(H*.31,W*.42):Math.min(H*.085,W*.09),cx=big?W/2:W-R-H*.035,cy=big?H*.53+.3*R:H-R-H*.035,u=R/45,sg=place.lat<0?-1:1,la=Math.abs(place.lat)*D2R,full=R>170;
 aHit={cx,cy,R};const ENG='#3d2a0c',EN2='rgba(61,42,12,.55)',VERM='#a8402a';
 const sE=eq(S.dd),lst=((18.697374558+24.06570982441908*S.dd)*15+place.lon)*D2R,dec=Math.asin(Math.sin(EPS)*Math.sin(sE.L)),Hs=lst-sE.ra,alt=S.sun.alt;
 const Rl=R*.86,Rcap=R*.8,Req=Rcap/Math.tan((45+23.439/2)*D2R),Rcan=Req*Math.tan((45-23.439/2)*D2R);
 const pos=(h,d)=>{const r=Req*Math.tan(Math.PI/4-d*sg/2);return[cx+r*Math.sin(h*sg),cy-r*Math.cos(h*sg)]};
 const brass=(x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#f4dc94');g.addColorStop(.35,'#d2ab52');g.addColorStop(.6,'#e6c670');g.addColorStop(1,'#9a7426');return g};
 if(big){c.fillStyle='rgba(6,8,16,.55)';c.fillRect(0,0,W,H)}
 /* throne (kursi), shackle and ring */
 c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=5*u;c.shadowOffsetY=1.6*u;c.fillStyle=brass(cx-R,cy-R,cx+R,cy+R);
 c.beginPath();c.arc(cx,cy,R,0,7);c.fill();
 c.beginPath();c.moveTo(cx-15*u,cy-R+3*u);c.bezierCurveTo(cx-15*u,cy-R-5*u,cx-9*u,cy-R-3*u,cx-8*u,cy-R-8*u);c.bezierCurveTo(cx-7*u,cy-R-13*u,cx-3*u,cy-R-10*u,cx,cy-R-15*u);
 c.bezierCurveTo(cx+3*u,cy-R-10*u,cx+7*u,cy-R-13*u,cx+8*u,cy-R-8*u);c.bezierCurveTo(cx+9*u,cy-R-3*u,cx+15*u,cy-R-5*u,cx+15*u,cy-R+3*u);c.closePath();c.fill();c.restore();
 c.strokeStyle=ENG;c.lineWidth=.35*u;c.beginPath();c.moveTo(cx-15*u,cy-R+3*u);c.bezierCurveTo(cx-15*u,cy-R-5*u,cx-9*u,cy-R-3*u,cx-8*u,cy-R-8*u);c.bezierCurveTo(cx-7*u,cy-R-13*u,cx-3*u,cy-R-10*u,cx,cy-R-15*u);
 c.bezierCurveTo(cx+3*u,cy-R-10*u,cx+7*u,cy-R-13*u,cx+8*u,cy-R-8*u);c.bezierCurveTo(cx+9*u,cy-R-3*u,cx+15*u,cy-R-5*u,cx+15*u,cy-R+3*u);c.stroke();
 c.fillStyle='rgba(20,14,4,.75)';for(const[dx,dy,r]of[[0,-8.5,1.5],[-5,-4.6,1.1],[5,-4.6,1.1],[-10.5,-.8,.8],[10.5,-.8,.8]]){c.beginPath();c.arc(cx+dx*u,cy-R+dy*u,r*u,0,7);c.fill();c.stroke()}
 c.lineWidth=.22*u;c.beginPath();c.arc(cx,cy-R-3.3*u,3.4*u,Math.PI*1.12,Math.PI*1.88);c.stroke();
 c.lineCap='round';for(const[w,col]of[[1.9,'#4a3410'],[1.3,'#d9b655'],[.4,'#f8e7b0']]){c.strokeStyle=col;c.lineWidth=w*u;c.beginPath();c.moveTo(cx-2.2*u,cy-R-14*u);c.quadraticCurveTo(cx,cy-R-20*u,cx+2.2*u,cy-R-14*u);c.stroke();c.beginPath();c.arc(cx,cy-R-22.5*u,4.2*u,0,7);c.stroke()}
 /* brushed metal */
 c.save();c.beginPath();c.arc(cx,cy,R,0,7);c.clip();c.strokeStyle='rgba(255,246,210,.06)';c.lineWidth=.3*u;for(let r=2;r<45;r+=1.3){c.beginPath();c.arc(cx,cy,r*u,r,r+4.6);c.stroke()}c.restore();
 /* limb: degree scale, chequer ring, numerals */
 c.strokeStyle=ENG;c.lineWidth=.5*u;c.beginPath();c.arc(cx,cy,R-.4*u,0,7);c.stroke();
 for(const[r,w]of[[R*.975,.18],[R*.955,.18],[R*.895,.18],[Rl,.4]]){c.lineWidth=w*u;c.beginPath();c.arc(cx,cy,r,0,7);c.stroke()}
 for(let i=0;i<360;i+=full?1:5){const a=i*D2R,r0=i%5===0?R*.895:R*.925;c.lineWidth=(i%5===0?.2:.1)*u;c.beginPath();c.moveTo(cx+Math.sin(a)*r0,cy-Math.cos(a)*r0);c.lineTo(cx+Math.sin(a)*R*.955,cy-Math.cos(a)*R*.955);c.stroke()}
 c.fillStyle=ENG;for(let i=0;i<360;i+=10){c.beginPath();c.arc(cx,cy,R*.975,(i-90)*D2R,(i-85)*D2R);c.arc(cx,cy,R*.955,(i-85)*D2R,(i-90)*D2R,true);c.fill()}
 if(R>110){c.font=`${3*u}px Amiri,serif`;c.textAlign='center';c.textBaseline='middle';c.direction='ltr';for(let i=0;i<360;i+=full?10:30){const q=i%180,vv=q<=90?q:180-q,a=(i+ (full?5:0))*D2R;
   c.save();c.translate(cx+Math.sin(a)*R*.874,cy-Math.cos(a)*R*.874);c.rotate(a);c.fillText(AR(i<=180?(i%90===0&&i%180!==0?90:vv):vv)||'٠',0,0);c.restore()}c.textBaseline='alphabetic'}
 /* plate */
 c.save();c.beginPath();c.arc(cx,cy,Rcap,0,7);c.clip();c.fillStyle=brass(cx+R,cy-R,cx-R,cy+R);c.fillRect(cx-R,cy-R,2*R,2*R);c.fillStyle='rgba(120,88,28,.22)';c.fillRect(cx-R,cy-R,2*R,2*R);
 const alm=a=>{const q=Math.sin(la)+Math.sin(a*D2R);return q>.02?{y:cy-Req*Math.cos(la)/q,r:Req*Math.cos(a*D2R)/q}:null},hz=alm(0),tw=alm(-18),zen=alm(90);
 const day=clamp((alt+4)/14),night=clamp((-alt-6)/12);
 c.fillStyle=night>0?`rgba(24,44,96,${.38*night})`:`rgba(150,200,240,${.22*day})`;c.beginPath();c.arc(cx,hz.y,hz.r,0,7);c.fill();
 c.strokeStyle=ENG;const st=full?3:6;for(let a=st;a<=87;a+=st){const o=alm(a);if(!o)continue;c.lineWidth=(a%30===0?.3:a%(st*2)===0?.16:.09)*u;c.beginPath();c.arc(cx,o.y,o.r,0,7);c.stroke()}
 /* azimuth arcs, above the horizon only */
 c.save();c.beginPath();c.arc(cx,hz.y,hz.r,0,7);c.clip();const yc=cy+Req*Math.tan(la);c.lineWidth=.1*u;
 for(let i=1;i<(full?18:6);i++){const az=i*(full?10:30)*D2R;if(Math.abs(Math.tan(az))<1e-3||Math.abs(az-Math.PI/2)<1e-3){continue}const k=Req/(Math.cos(la)*Math.tan(az)),ra=Math.hypot(k,yc-zen.y);c.beginPath();c.arc(cx+k,yc,ra,0,7);c.stroke();c.beginPath();c.arc(cx-k,yc,ra,0,7);c.stroke()}
 c.lineWidth=.14*u;c.beginPath();c.moveTo(cx-R,yc);c.lineTo(cx+R,yc);c.stroke();c.restore();
 c.lineWidth=.55*u;c.beginPath();c.arc(cx,hz.y,hz.r,0,7);c.stroke();
 if(tw){c.setLineDash([1.4*u,1.2*u]);c.lineWidth=.28*u;c.beginPath();c.arc(cx,tw.y,tw.r,0,7);c.stroke();c.setLineDash([])}
 /* unequal-hour lines under the horizon */
 const tt=Math.tan(la),h0=d=>Math.acos(clamp(-tt*Math.tan(d),-1,1));const posN=(h,d)=>{const r=Req*Math.tan(Math.PI/4-d/2);return[cx+r*Math.sin(h),cy-r*Math.cos(h)]};c.lineWidth=.12*u;
 for(let i=1;i<12;i++){const P=[EPS,0,-EPS].map(d=>{const hh=h0(d);return posN(hh+i*(2*Math.PI-2*hh)/12,d)});c.beginPath();c.moveTo(P[0][0],P[0][1]);c.quadraticCurveTo(2*P[1][0]-(P[0][0]+P[2][0])/2,2*P[1][1]-(P[0][1]+P[2][1])/2,P[2][0],P[2][1]);c.stroke()}
 if(R>110){c.font=`${2.3*u}px Amiri,serif`;c.fillStyle=ENG;c.textAlign='center';c.direction='ltr';for(const a of[30,60]){const o=alm(a);if(o)c.fillText(AR(a),cx+1.6*u,o.y-o.r-.5*u+3*u)}}
 c.restore();
 for(const[r,w]of[[Rcap,.4],[Req,.22],[Rcan,.22]]){c.lineWidth=w*u;c.beginPath();c.arc(cx,cy,r,0,7);c.stroke()}
 c.lineWidth=.2*u;c.beginPath();c.moveTo(cx,cy-Rl);c.lineTo(cx,cy+Rl);c.moveTo(cx-Rl,cy);c.lineTo(cx+Rl,cy);c.stroke();
 /* rete: pierced brass net carrying the ecliptic and the star pointers */
 const E=l=>{const L=l*D2R;return pos(lst-Math.atan2(Math.cos(EPS)*Math.sin(L),Math.cos(L)),Math.asin(Math.sin(EPS)*Math.sin(L)))};
 const piece=(fn,w)=>{c.lineCap='round';c.lineJoin='round';c.save();c.translate(.5*u,.8*u);c.strokeStyle='rgba(20,12,2,.4)';c.lineWidth=(w+.4)*u;fn();c.stroke();c.restore();
  for(const[ww,col]of[[w+.5,'#3d2a0c'],[w,'#dcb85a'],[w*.4,'#f9ecc0']]){c.strokeStyle=col;c.lineWidth=ww*u;fn();c.stroke()}};
 c.save();c.beginPath();c.arc(cx,cy,Rcap+.4*u,0,7);c.clip();
 piece(()=>{c.beginPath();c.arc(cx,cy,Rcap-1.1*u,0,7)},1.9);
 const bar=(ra0)=>piece(()=>{c.beginPath();for(let d=-23;d<=66;d+=4){const q=pos(lst-ra0,d*D2R);d===-23?c.moveTo(q[0],q[1]):c.lineTo(q[0],q[1])}},1.5);
 bar(0);bar(Math.PI);piece(()=>{c.beginPath();for(let d=-23;d<=20;d+=4){const q=pos(lst-Math.PI/2,d*D2R);d===-23?c.moveTo(q[0],q[1]):c.lineTo(q[0],q[1])}},1.5);
 piece(()=>{c.beginPath();for(let l=200;l<=340;l+=5){const L=l*D2R,q=pos(lst-L,2*D2R);l===200?c.moveTo(q[0],q[1]):c.lineTo(q[0],q[1])}},1.3);
 piece(()=>{c.beginPath();for(let l=0;l<=360;l+=3){const q=E(l);l?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])}c.closePath()},3.4);
 c.strokeStyle=ENG;c.fillStyle=ENG;c.textAlign='center';c.textBaseline='middle';
 for(let l=0;l<360;l+=full?5:30){const q=E(l),q1=E(l+1),nx=-(q1[1]-q[1]),ny=q1[0]-q[0],nl=Math.hypot(nx,ny)||1,len=(l%30===0?1.7:.8)*u;c.lineWidth=(l%30===0?.3:.14)*u;c.beginPath();c.moveTo(q[0]-nx/nl*len,q[1]-ny/nl*len);c.lineTo(q[0]+nx/nl*len,q[1]+ny/nl*len);c.stroke()}
 if(full){c.font=`${2.5*u}px Amiri,serif`;c.direction='rtl';for(let i=0;i<12;i++){const q=E(i*30+15),q1=E(i*30+16);c.save();c.translate(q[0],q[1]);let an=Math.atan2(q1[1]-q[1],q1[0]-q[0]);if(Math.cos(an)<0)an+=Math.PI;c.rotate(an);c.fillText(ZOD[i],0,.2*u);c.restore()}}
 for(const[name,raH,d]of STARS){if(d*sg<-23)continue;const p=pos(lst-raH*15*D2R,d*D2R),b0=pos(lst-raH*15*D2R+.16,(d>20?d-14:d+12)*D2R);
  c.save();c.translate(.4*u,.6*u);c.fillStyle='rgba(20,12,2,.4)';c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo((p[0]+b0[0])/2+2.2*u,(p[1]+b0[1])/2,b0[0]+1.4*u,b0[1]);c.lineTo(b0[0]-1.4*u,b0[1]);c.quadraticCurveTo((p[0]+b0[0])/2-.8*u,(p[1]+b0[1])/2,p[0],p[1]);c.fill();c.restore();
  c.fillStyle='#dcb85a';c.strokeStyle=ENG;c.lineWidth=.25*u;c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo((p[0]+b0[0])/2+2.2*u,(p[1]+b0[1])/2,b0[0]+1.4*u,b0[1]);c.lineTo(b0[0]-1.4*u,b0[1]);c.quadraticCurveTo((p[0]+b0[0])/2-.8*u,(p[1]+b0[1])/2,p[0],p[1]);c.fill();c.stroke();
  c.fillStyle=ENG;c.beginPath();c.arc(b0[0],b0[1],.5*u,0,7);c.fill();
  if(full){c.font=`${2.2*u}px Amiri,serif`;c.direction='rtl';c.lineWidth=.5*u;c.strokeStyle='rgba(244,220,148,.85)';c.strokeText(name,b0[0],b0[1]+2.4*u);c.fillStyle=ENG;c.fillText(name,b0[0],b0[1]+2.4*u)}}
 c.textBaseline='alphabetic';c.restore();
 /* prayer marks on the limb */
 for(const e of ev){const o=sky(place,e.m),h=((18.697374558+24.06570982441908*o.dd)*15+place.lon)*D2R-eq(o.dd).ra,x=cx+Math.sin(h)*R*.925,y=cy-Math.cos(h)*R*.925;c.fillStyle=VERM;c.strokeStyle=ENG;c.lineWidth=.15*u;star8(c,x,y,1.7*u,0);c.fill();c.stroke();
  if(full){c.font=`700 ${3*u}px Amiri,serif`;c.direction='rtl';c.textAlign='center';c.lineWidth=.7*u;c.strokeStyle='rgba(10,8,4,.8)';const lx=cx+Math.sin(h)*R*1.09,ly=cy-Math.cos(h)*R*1.09+u;c.strokeText(e.ar,lx,ly);c.fillStyle='#fff1cf';c.fillText(e.ar,lx,ly)}}
 /* alidade (rule) with sighting vanes, through the sun */
 c.save();c.translate(cx,cy);c.rotate(Hs);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=2*u;c.shadowOffsetY=1*u;c.fillStyle=brass(-3*u,-R,3*u,R);c.strokeStyle=ENG;c.lineWidth=.25*u;
 c.beginPath();c.moveTo(-.5*u,-R*.955);c.lineTo(.5*u,-R*.955);c.lineTo(1.9*u,-8*u);c.quadraticCurveTo(4.6*u,0,1.9*u,8*u);c.lineTo(.5*u,R*.955);c.lineTo(-.5*u,R*.955);c.lineTo(-1.9*u,8*u);c.quadraticCurveTo(-4.6*u,0,-1.9*u,-8*u);c.closePath();c.fill();c.shadowColor='transparent';c.stroke();
 c.lineWidth=.12*u;c.beginPath();c.moveTo(0,-R*.95);c.lineTo(0,R*.95);c.stroke();
 for(const y of[-R*.66,R*.66]){c.fillStyle='#b8923c';c.fillRect(-2*u,y-1.5*u,4*u,3*u);c.strokeRect(-2*u,y-1.5*u,4*u,3*u);c.fillStyle='rgba(20,14,4,.8)';c.beginPath();c.arc(0,y,.55*u,0,7);c.fill()}
 c.restore();
 const sp=pos(Hs,dec);c.fillStyle=alt>-.833?'#ffd24a':'#a08a50';c.strokeStyle=ENG;c.lineWidth=.3*u;for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(sp[0]+Math.cos(a)*2.4*u,sp[1]+Math.sin(a)*2.4*u);c.lineTo(sp[0]+Math.cos(a)*3.5*u,sp[1]+Math.sin(a)*3.5*u);c.stroke()}
 c.beginPath();c.arc(sp[0],sp[1],2*u,0,7);c.fill();c.stroke();
 /* pin and horse */
 c.fillStyle=brass(cx-3*u,cy-3*u,cx+3*u,cy+3*u);c.beginPath();c.arc(cx,cy,2.6*u,0,7);c.fill();c.stroke();c.fillStyle=ENG;c.beginPath();c.moveTo(cx-3.6*u,cy-.5*u);c.lineTo(cx+3.2*u,cy-.9*u);c.lineTo(cx+3.2*u,cy+.9*u);c.lineTo(cx-3.6*u,cy+.5*u);c.fill();
 c.fillStyle='#f6e3a4';c.beginPath();c.arc(cx-.6*u,cy-.7*u,.7*u,0,7);c.fill();
 if(full){c.font=`${2.6*u}px Inter,sans-serif`;c.direction='ltr';c.textAlign='center';c.fillStyle='rgba(255,241,207,.9)';c.fillText('Tap the astrolabe to return it to the corner',cx,cy+R+6*u)}}
function events(){const a=[];let prev=sky(place,0).sun.alt,best=-99,noon=720;const s0=sky(place,720),dec=Math.asin(Math.sin(23.439*D2R)*Math.sin(eq(s0.dd).L)),asr=Math.atan(1/(1+Math.tan(Math.abs(place.lat*D2R-dec))))*R2D;
 for(let m=1;m<=1440;m++){const x=sky(place,m).sun.alt;if(x>best){best=x;noon=m}
  const cr=(lvl,up,ar)=>{if(up?(prev<=lvl&&x>lvl):(prev>lvl&&x<=lvl))a.push({m,ar})};
  cr(-18,true,'الفجر');cr(-.833,true,'الشروق');cr(asr,false,'العصر');cr(-.833,false,'المغرب');cr(-18,false,'العشاء');prev=x}
 a.push({m:noon,ar:'الظهر'});ev=a;if(siteTimes){const N={fajr:'الفجر',sunrise:'الشروق',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'},b=[];for(const k in N)if(Number.isFinite(siteTimes[k]))b.push({m:siteTimes[k],ar:N[k]});if(b.length>=5)ev=b}}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));let mets=[],flocks=[],nextM=performance.now()/1000+1.5,nextB=performance.now()/1000+1.5,lastFx=0,fx=true;
function fxDraw(S){if(!fx||reduce||!F[5])return;const c=octx,W=ov.width,H=ov.height,u=H/100,now=performance.now()/1000,dt=Math.min(.1,now-lastFx),vaz=place.q+yaw*R2D,valt=(pitch+.245)*R2D;lastFx=now;
 /* both live in the sky (altitude, azimuth), so they stay put when the view turns */
 const night=clamp((-S.sun.alt-8)/8),day=clamp((S.sun.alt-1)/5);c.save();c.lineCap='round';c.lineJoin='round';
 if(night>.3&&now>nextM){nextM=now+2+Math.random()*7;const sp=38+Math.random()*40,dn=Math.floor(S.dd),rz=(dn*137.5)%360,ra=38+(dn*61.8)%34,az0=vaz+(Math.random()-.5)*110,al0=Math.max(8,Math.min(85,valt+(Math.random()-.3)*45));
  let dz=((az0-rz+540)%360-180)*Math.cos(al0*D2R),dh=al0-ra;const dl=Math.hypot(dz,dh)||1;if(dl<6){dz=1;dh=-.4}const nl=Math.hypot(dz,dh);
  mets.push({az:az0,alt:al0,va:dz/nl*sp,vh:dh/nl*sp,t:0,life:.5+Math.random()*.8,len:6+Math.random()*9})}
 mets=mets.filter(m=>m.t<m.life);
 for(const m of mets){m.t+=dt;m.az+=m.va*dt/Math.max(.3,Math.cos(m.alt*D2R));m.alt+=m.vh*dt;if(m.alt<3||m.alt>89||hid(m)){m.t=m.life;continue}
  const k=Math.sin(Math.PI*m.t/m.life),sp=Math.hypot(m.va,m.vh),hd=proj(m),to={az:m.az-m.va/sp*m.len*k/Math.max(.3,Math.cos(m.alt*D2R)),alt:m.alt-m.vh/sp*m.len*k},tl=proj(to);if(!hd||!tl||hid(to))continue;
  const g=c.createLinearGradient(hd[0],hd[1],tl[0],tl[1]);g.addColorStop(0,`rgba(255,250,232,${.95*k*night})`);g.addColorStop(1,'rgba(255,240,200,0)');c.strokeStyle=g;c.lineWidth=.24*u;c.beginPath();c.moveTo(hd[0],hd[1]);c.lineTo(tl[0],tl[1]);c.stroke();
  c.fillStyle=`rgba(255,255,246,${k*night})`;c.beginPath();c.arc(hd[0],hd[1],.3*u,0,7);c.fill()}
 if(day>.3&&now>nextB){nextB=now+30;const dir=Math.random()<.5?1:-1,n=5+Math.floor(Math.random()*4),sc=.6+Math.random()*.45,birds=[],vee=Math.random()<.6;
  for(let i=0;i<n;i++){const side=i%2?1:-1,r=Math.ceil(i/2);birds.push(vee?{ox:-r*3.4*sc+(Math.random()-.5)*1.8,oy:side*r*1.5*sc+(Math.random()-.5)*1.6,ph:Math.random()*6.28,z:.8+Math.random()*.45,lag:r*.42+Math.random()*.2}:{ox:((i%4)-1.5)*5.2*sc+(Math.random()-.5)*3,oy:(Math.floor(i/4)-.5)*4.6*sc+(Math.random()-.5)*2.8,ph:Math.random()*6.28,z:.6+Math.random()*.7,lag:Math.random()*1.1})}
  flocks.push({az:vaz-dir*72,alt0:6+Math.random()*30,va:dir*(4+Math.random()*3.5),dir,sc,birds,born:now,wob:.4+Math.random()*.8,amp:1.2+Math.random()*2.2})}
 flocks=flocks.filter(f=>Math.abs(((f.az-vaz)%360+540)%360-180)<120&&now-f.born<90);
 for(const f of flocks){const age=now-f.born;f.az+=f.va*dt*(1+.22*Math.sin(age*.55+f.amp));const path=t=>f.alt0+Math.sin(t*f.wob)*f.amp+Math.sin(t*f.wob*.37+f.amp)*f.amp*.8,br=1+.17*Math.sin(age*.42+f.wob*7);c.fillStyle=`rgba(16,18,26,${.9*day})`;
  for(const b of f.birds){const ag=age-b.lag,q=proj({az:f.az+(b.ox*br+.9*Math.sin(now*.23+b.ph)+.45*Math.sin(now*.47+b.ph*1.7))*f.dir,alt:path(ag)+b.oy*br+.6*Math.sin(now*.19+b.ph*2.3)+.25*Math.sin(now*.53+b.ph)});if(!q)continue;const w=1.7*u*f.sc*b.z*clamp(zoom/Z0(),.5,1.5),x=q[0],y=q[1],bank=clamp((path(ag+.3)-path(ag-.3))*.22+.07*Math.cos(now*.23+b.ph),-.5,.5);
   const glide=.5+.5*Math.sin(now*.55+b.ph*2.),ampl=.18+.82*Math.min(1,glide*1.6),fl=Math.sin(now*(6.6+1.4*b.z)+b.ph)*.62*ampl+.12,A=.95*day;
   /* a wing in two joints: leading edge out to the tip, then three flight feathers stepping back to the body */
   const wing=(v,sx)=>{const ey=-.5*w*v,ty=-1.12*w*v,tx=-.36*w*sx;c.beginPath();c.moveTo(.2*w,-.05*w);c.quadraticCurveTo(.13*w,ey*.6,.07*w,ey);c.quadraticCurveTo(-.1*w*sx,(ey+ty)/2,tx,ty);
    c.lineTo(tx-.03*w,ty*.84);c.lineTo(tx+.05*w,ty*.8);c.lineTo(tx+.01*w,ty*.63);c.lineTo(tx+.1*w,ty*.6);c.lineTo(tx+.07*w,ty*.43);c.lineTo(tx+.16*w,ty*.4);c.quadraticCurveTo(-.2*w,ey*.45,-.24*w,-.02*w);c.closePath();c.fill()};
   c.save();c.translate(x,y);c.rotate(-bank*f.dir);c.scale(f.dir,1);
   c.fillStyle=`rgba(64,68,82,${A*.9})`;wing(fl*.86-.06,.8);
   c.fillStyle=`rgba(20,22,30,${A})`;c.beginPath();c.moveTo(.66*w,-.01*w);c.lineTo(.52*w,-.045*w);c.quadraticCurveTo(.46*w,-.12*w,.36*w,-.1*w);c.quadraticCurveTo(.1*w,-.15*w,-.3*w,-.06*w);
   c.lineTo(-.82*w,-.11*w);c.lineTo(-.7*w,-.005*w);c.lineTo(-.84*w,.07*w);c.quadraticCurveTo(-.32*w,.11*w,.1*w,.1*w);c.quadraticCurveTo(.4*w,.09*w,.52*w,.02*w);c.closePath();c.fill();
   c.fillStyle=`rgba(34,37,48,${A})`;wing(fl,1);
   c.fillStyle=`rgba(150,150,160,${A*.5})`;c.beginPath();c.ellipse(.05*w,.055*w,.3*w,.03*w,0,0,7);c.fill();c.restore()}}
 c.restore()}
const CONS=[
 {ar:'الدب الأكبر',s:[[11.062,61.75],[11.031,56.38],[11.897,53.69],[12.257,57.03],[12.9,55.96],[13.399,54.93],[13.792,49.31]],l:[[0,1,2,3,0],[3,4,5,6]]},
 {ar:'الدب الأصغر',s:[[2.53,89.26],[17.537,86.59],[16.766,82.04],[15.734,77.79],[14.845,74.16],[15.345,71.83],[16.292,75.76]],l:[[0,1,2,3,4,5,6,3]],pole:1},
 {ar:'ذات الكرسي',s:[[.153,59.15],[.675,56.54],[.945,60.72],[1.43,60.24],[1.907,63.67]],l:[[0,1,2,3,4]]},
 {ar:'الجبار',s:[[5.919,7.41],[5.419,6.35],[5.533,-.3],[5.604,-1.2],[5.679,-1.94],[5.796,-9.67],[5.242,-8.2]],l:[[0,1,2,3,4,5,6,2],[0,4]]},
 {ar:'الحمل',z:1,s:[[2.833,27.26],[2.12,23.46],[1.911,20.81],[1.892,19.29]],l:[[0,1,2,3]]},
 {ar:'الثور',z:1,s:[[4.599,16.51],[5.438,28.61],[5.627,21.14],[4.33,15.63],[4.477,19.18],[4.011,12.49]],l:[[1,4,3,5],[2,0,3]]},
 {ar:'الجوزاء',z:1,s:[[7.577,31.89],[7.755,28.03],[6.629,16.4],[6.732,25.13],[6.383,22.51],[7.335,21.98]],l:[[0,3,4],[1,5,2],[0,1]]},
 {ar:'السرطان',z:1,s:[[8.975,11.86],[8.745,18.15],[8.721,21.47],[8.275,9.19],[8.778,28.76]],l:[[4,2,1,0],[1,3]]},
 {ar:'الأسد',z:1,s:[[10.139,11.97],[10.122,16.76],[10.333,19.84],[10.278,23.42],[9.879,26.01],[9.764,23.77],[11.818,14.57],[11.235,20.52],[11.237,15.43]],l:[[0,1,2,3,4,5],[2,7,6,8,0],[7,8]]},
 {ar:'السنبلة',z:1,s:[[13.42,-11.16],[12.694,-1.45],[13.036,10.96],[11.845,1.76],[13.578,-.6],[12.927,3.4]],l:[[3,1,0],[1,5,2],[5,4]]},
 {ar:'الميزان',z:1,s:[[14.848,-16.04],[15.283,-9.38],[15.592,-14.79],[15.068,-25.28]],l:[[0,1,2,0,3]]},
 {ar:'العقرب',z:1,s:[[16.49,-26.43],[16.091,-19.81],[16.006,-22.62],[15.981,-26.11],[16.598,-28.22],[16.836,-34.29],[16.864,-38.05],[16.91,-42.36],[17.203,-43.24],[17.622,-43],[17.793,-40.13],[17.708,-39.03],[17.56,-37.1]],l:[[1,2,3],[2,0,4,5,6,7,8,9,10,11,12]]},
 {ar:'القوس',z:1,s:[[18.403,-34.38],[18.35,-29.83],[18.466,-25.42],[18.097,-30.42],[18.921,-26.3],[19.044,-29.88],[18.761,-26.99],[19.116,-27.67]],l:[[3,1,0,5,7,4,6,1],[6,2,1],[6,5],[3,0]]},
 {ar:'الجدي',z:1,s:[[20.301,-12.54],[20.35,-14.78],[21.668,-16.66],[21.784,-16.13],[20.863,-26.92],[21.444,-22.41],[20.768,-25.27],[21.099,-17.23]],l:[[0,1,6,4,5,3,2,7,1]]},
 {ar:'الدلو',z:1,s:[[21.526,-5.57],[22.096,-.32],[22.361,-1.39],[22.48,-.02],[22.589,-.12],[22.911,-15.82],[22.877,-7.58],[20.795,-9.5]],l:[[7,0,1,2,3,4],[2,6,5]]},
 {ar:'الحوت',z:1,s:[[2.034,2.76],[1.525,15.35],[1.756,9.16],[1.049,7.89],[.811,7.59],[23.988,6.86],[23.666,5.63],[23.466,6.38],[23.286,3.28],[23.449,1.26],[23.701,1.78]],l:[[1,2,0,3,4,5,6,7,8,9,10,6]]}];
function cons(S){if(!F[0])return;const real=clamp((-S.sun.alt-6)/8),night=F[1]?Math.max(real,.8):real,dayInk=real<.3;if(night<=0)return;const c=octx,W=ov.width,u=ov.height/100*zkf();uScaled=true;c.save();c.lineCap='round';
 for(const k of CONS){const P=k.s.map(t=>{const o=altaz(t[0]*15*D2R,t[1]*D2R,S.dd,place);return o.alt>1.5&&!hid(o)?proj(o):null});
  c.strokeStyle=dayInk?`rgba(255,255,255,${.7*night})`:`rgba(${k.z?'255,226,160':'190,214,255'},${.55*night})`;c.lineWidth=(dayInk?.18:.14)*u;
  for(const ln of k.l)for(let i=1;i<ln.length;i++){const a=P[ln[i-1]],b=P[ln[i]];if(!a||!b)continue;const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,g=Math.min(.9*u,d*.3);c.beginPath();c.moveTo(a[0]+dx/d*g,a[1]+dy/d*g);c.lineTo(b[0]-dx/d*g,b[1]-dy/d*g);c.stroke()}
  let n=0,sx=0,sy=0,top=1e9;P.forEach((q,i)=>{if(!q)return;n++;sx+=q[0];sy+=q[1];top=Math.min(top,q[1]);const r=(k.pole&&i===0?.7:.42)*u,g=c.createRadialGradient(q[0],q[1],0,q[0],q[1],r*3.2);
   g.addColorStop(0,`rgba(255,253,244,${night})`);g.addColorStop(.3,`rgba(215,228,255,${.5*night})`);g.addColorStop(1,'rgba(215,228,255,0)');c.fillStyle=g;c.beginPath();c.arc(q[0],q[1],r*3.2,0,7);c.fill()});
  if(n>=Math.ceil(k.s.length*.6)){const x=sx/n;if(x>5*u&&x<W-5*u){c.globalAlpha=night;label(c,k.ar,x,top-1.8*u,2.5*u,k.z?'#ffe6ad':'#d6e4ff');c.globalAlpha=1}}
  if(k.pole&&P[0]){c.globalAlpha=night;label(c,'نجم القطب',P[0][0],P[0][1]+3.6*u,2.3*u,'#ffffff',true);c.globalAlpha=1}}
 c.restore();uScaled=false}
let fgPlate=null,fgLit=null,fgTmp=null,fgKey='';
function buildFg(W,H){const u=H/100,ops=[],PW=Math.round(2*Math.PI*H/1.6),Y0=Math.round(H*.5),HB=Math.round(H*1.5);let sd=4242;const R=()=>(sd=sd*16807%2147483647)/2147483647;
 const poly=(pts,col,f,a)=>ops.push({pts,col,f:f||0,a:a==null?1:a}),line=(pts,col,lw,f)=>ops.push({pts,col,f:f||0,a:1,lw});
 const gN=Array.from({length:128},()=>R()),vp=(t,n,o)=>{const a=t*n,i=Math.floor(a),f=a-i,q=f*f*(3-2*f),i0=((i%n)+n)%n,i1=(i0+1)%n;return gN[(i0+(o||0))%128]*(1-q)+gN[(i1+(o||0))%128]*q},vn=x=>{const i=Math.floor(x),t=x-i,q=t*t*(3-2*t);return gN[((i%128)+128)%128]*(1-q)+gN[(((i+1)%128)+128)%128]*q};
 const conifer=(x,y,Hh)=>{const Wd=Hh*(.2+R()*.1),layers=Math.floor(20+R()*12);
  poly([[x-.022*Wd*4,y],[x+.022*Wd*4,y],[x+.008*Wd*4,y-.65*Hh],[x,y-.98*Hh]],[70,54,40]);
  for(let i=0;i<layers;i++){const t=i/layers,yy=y-(.13+t*.83)*Hh,spread=.5*Math.pow(1-t,.82)*(.7+R()*.38);
   for(const side of[-1,1]){const len=spread*(.72+R()*.55)*Wd,droop=(.016+R()*.036)*Hh,sh=R(),top=[],bot=[];
    for(let j=0;j<=9;j++){const v=j/9;top.push([x+side*len*v,yy+droop*v*v-R()*.03*Hh*(1-v)-(j?0:.022*Hh)]);bot.push([x+side*len*v,yy+droop*v*v+(.011+R()*.024)*Hh*(1-v)])}
    poly(top.concat(bot.reverse()),[22+sh*16,50+sh*26,34+sh*14],side);
    for(let j=0;j<9;j++){const v=R(),bx=x+side*len*v,by=yy+droop*v*v;line([[bx,by],[bx+side*len*.14,by-(.013+R()*.018)*Hh]],[40+sh*20,74+sh*26,46+sh*12],Math.max(.6,Hh*.0035),side)}
    if(R()<.5){const v=.3+R()*.6,bx=x+side*len*v,by=yy+droop*v*v;poly([[bx,by-.004*Hh],[bx+side*len*.3,by+.02*Hh],[bx,by+.012*Hh]],[16,38,28],0,.9)}}}
  poly([[x,y-Hh],[x-.03*Wd*1.4,y-.9*Hh],[x+.03*Wd*1.4,y-.905*Hh]],[40,74,46])};
 const rock=(x,y,size)=>{const n=7+Math.floor(R()*3),P=[],sy=.62;for(let i=0;i<n;i++){const a=i/n*6.283+R()*.25,r=(.36+R()*.16)*size;P.push([x+Math.cos(a)*r*1.15,y-size*.28+Math.sin(a)*r*sy])}
  poly(Array.from({length:14},(_,i)=>[x+Math.cos(i/14*6.283)*size*.62,y+size*.03+Math.sin(i/14*6.283)*size*.1]),[10,14,10],0,.5);
  const cxr=x+(R()-.5)*.2*size,cyr=y-size*.28+(-.15+R()*.14)*size,base=96+R()*26,warm=R()*10;
  for(let i=0;i<n;i++){const A=P[i],B=P[(i+1)%n],mx=((A[0]+B[0])/2-x)/size,my=((A[1]+B[1])/2-(y-size*.28))/size,v=base+(my<0?26:-22)+R()*14;
   poly([[cxr,cyr],A,B],[v+warm,v+warm*.6,v],mx<-.14?-1:mx>.14?1:0)}
  for(let i=0;i<2;i++){const A=P[Math.floor(R()*n)];line([[cxr,cyr],[(cxr+A[0])/2+(R()-.5)*size*.1,(cyr+A[1])/2],A],[28,26,24],Math.max(.6,size*.018),0)}
  if(R()<.6)poly(Array.from({length:10},(_,i)=>[cxr-size*.08+Math.cos(i/10*6.283)*size*.2,cyr-size*.1+Math.sin(i/10*6.283)*size*.06]),[92,120,62],0,.8)};
 const tuft=(x,y,Hh)=>{for(let i=0;i<16;i++){const h=Hh*(.35+R()*.65),w=h*(.03+R()*.04),lean=(R()-.5)*h*1.2,root=(R()-.5)*Hh*.7,g=60+R()*60;
   poly([[x+root-w,y],[x+root+lean*.3,y-h*.55],[x+root+lean,y-h],[x+root+lean*.6+w,y-h*.4],[x+root+w,y]],[g*.62,g,g*.42])}};
 /* the bank runs all the way round; it opens onto the water toward the Qibla (centre of the strip) and at two smaller inlets */
 const sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},gap=(th,c,w)=>1-sm((Math.abs(((th-c+9.4248)%6.2832)-3.1416)-w*.25)/w);
 const edge=x=>{const th=(x/PW-.5)*6.2832,open=Math.max(gap(th,0,.62),.8*gap(th,2.2,.4),.7*gap(th,-2.5,.35));return H*(.634+.41*Math.pow(open,1.55))+(vp(x/PW,120)-.5)*3*u*(1-open*.5)+(vp(x/PW,31,50)-.5)*2.2*u*(1-open)};
 const out=[[0,HB+2]];for(let x=0;x<=PW;x+=Math.max(2,PW/900))out.push([x,edge(x)]);out.push([PW,HB+2]);
 poly(out,[86,72,54]);poly(out.map((q,i)=>i===0||i===out.length-1?q:[q[0],q[1]+1.1*u]),[58,92,46]);
 const inside=(x,y)=>y>edge(x)+.5*u&&y<HB,items=[],top=.634;
 for(let x=0;x<PW;x+=PW/300){const e=edge(x);if(e<HB)items.push({k:'r',x,y:e+.9*u,s:1.2+R()*2.4})}
 for(let i=0;i<220;i++){const x=R()*PW,y=H*top+R()*(HB-H*top);if(inside(x,y))items.push({k:'r',x,y,s:1.4+R()*3.2})}
 for(let i=0;i<420;i++){const x=R()*PW,y=H*top+R()*(HB-H*top);if(!inside(x,y))continue;const k=.4+(y/H-top)*2.8,rx=(2+R()*5)*u*k,ry=rx*(.18+R()*.14),dark=R()<.5;poly(Array.from({length:12},(_,j)=>[x+Math.cos(j/12*6.283)*rx*(.8+R()*.4),y+Math.sin(j/12*6.283)*ry*(.8+R()*.4)]),dark?[44,74,38]:[104,88,64],0,.55)}
 for(let i=0;i<9000;i++){const x=R()*PW,y=H*top+R()*(HB-H*top);if(!inside(x,y))continue;if(Math.pow(vp(x/PW+y/H*9/210,210),2.2)<R()*.6)continue;items.push({k:'g',x,y,r:R()})}
 for(let i=0;i<560;i++){const x=R()*PW,y=H*top+R()*(HB-H*top);if(inside(x,y))items.push({k:'f',x,y,r:R()})}
 items.sort((p,q)=>p.y-q.y);
 for(const it of items){const k=.4+(it.y/H-top)*2.8;
  if(it.k==='r')rock(it.x,it.y,it.s*u*k);else if(it.k==='g')tuft(it.x,it.y,(1.1+it.r*1.9)*u*k);
  else{const c=[[214,150,176],[226,206,130],[236,232,222],[176,150,214]][Math.floor(it.r*4)];poly(Array.from({length:6},(_,i)=>[it.x+Math.cos(i)*.2*u*k,it.y-.7*u*k+Math.sin(i)*.2*u*k]),c)}}
 const render=pass=>{const o=document.createElement('canvas');o.width=PW;o.height=HB-Y0;const c=o.getContext('2d');c.lineCap='round';c.lineJoin='round';c.translate(0,-Y0);
  for(const q of ops){let al=q.a,m=.78;if(pass){if(q.f===-pass)continue;m=1;if(q.f===0)al*=.38}
   const col=`rgba(${Math.min(255,q.col[0]*m)|0},${Math.min(255,q.col[1]*m)|0},${Math.min(255,q.col[2]*m)|0},${al})`;c.beginPath();q.pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));
   const fin=()=>{if(q.lw){c.strokeStyle=col;c.lineWidth=q.lw;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}};fin();
   if(q.w===undefined){let a=1e9,b=-1e9;for(const p of q.pts){if(p[0]<a)a=p[0];if(p[0]>b)b=p[0]}q.w=a<0?PW:b>PW?-PW:0}
   if(q.w){c.beginPath();q.pts.forEach((p,i)=>i?c.lineTo(p[0]+q.w,p[1]):c.moveTo(p[0]+q.w,p[1]));fin()}}
  return o};
 return{base:render(0),left:render(-1),right:render(1),PW,Y0,H,HB}}
function drawFg(S){if(!F[6])return;const H=Math.min(ov.height,820),sc=ov.height/H,W=ov.width/sc;if(!fgPlate||fgPlate.H!==H){fgPlate=buildFg(W,H);fgLit=document.createElement('canvas');fgTmp=document.createElement('canvas');fgLit.width=fgTmp.width=fgPlate.PW;fgLit.height=fgTmp.height=fgPlate.HB-fgPlate.Y0;fgKey=''}
 /* one light for everything: cool sky light on all faces, warm sun only on the faces turned to it */
 const a=S.sun.alt,mx=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*Math.max(0,Math.min(1,t))),PW=fgPlate.PW,PH=fgPlate.HB-fgPlate.Y0;
 const amb=a>10?[176,188,208]:a>0?mx([150,138,168],[176,188,208],a/10):a>-8?mx([62,60,96],[150,138,168],(a+8)/8):a>-16?mx([16,22,42],[62,60,96],(a+16)/8):[16,22,42];
 const am=1/(Math.max(Math.sin(a*D2R),0)+.06),str=Math.max(0,Math.min(1,(a+1.5)/7)),sun=[Math.exp(-.04*am*.36),Math.exp(-.16*am*.36),Math.exp(-.36*am*.36)].map(v=>v*str*235);
 const rel=Math.sin((S.sun.az-place.q)*D2R-yaw),side=rel<0?'left':'right',key=amb.map(v=>v>>2).join()+'|'+sun.map(v=>v>>2).join()+side+(Math.abs(rel)*4|0);
 if(key!==fgKey){fgKey=key;const c=fgLit.getContext('2d'),t=fgTmp.getContext('2d'),rgb=v=>`rgb(${v.map(x=>Math.min(255,x)|0).join()})`;
  c.globalCompositeOperation='source-over';c.clearRect(0,0,PW,PH);c.drawImage(fgPlate.base,0,0);c.globalCompositeOperation='multiply';c.fillStyle=rgb(amb);c.fillRect(0,0,PW,PH);c.globalCompositeOperation='destination-in';c.drawImage(fgPlate.base,0,0);
  if(str>0){t.globalCompositeOperation='source-over';t.clearRect(0,0,PW,PH);t.drawImage(fgPlate[side],0,0);t.globalCompositeOperation='multiply';t.fillStyle=rgb(sun.map(v=>v*(.45+.55*Math.abs(rel))));t.fillRect(0,0,PW,PH);t.globalCompositeOperation='destination-in';t.drawImage(fgPlate[side],0,0);
   c.globalCompositeOperation='lighter';c.drawImage(fgTmp,0,0)}c.globalCompositeOperation='source-over'}
 /* the strip is anchored to the land: it slides with the view, wraps all the way round, and scales with zoom about the horizon */
 const hy=H*.625,off=((PW/2-W/2+yaw*H/1.6)%PW+PW)%PW;octx.save();octx.scale(sc,sc);octx.translate(W/2,hy);octx.scale(zoom,zoom);octx.translate(-W/2,-hy+pitch*H/1.6);
 for(const dx of[-off,PW-off,-off-PW])if(dx<W*3&&dx+PW>-W*2)octx.drawImage(fgLit,dx,fgPlate.Y0);octx.restore()}
function clearSky(S){}
function overlay(S){const W=ov.width,H=ov.height;octx.clearRect(0,0,W,H);fxDraw(S);if(!natural)cons(S);drawFg(S);sites(S);if(view===1){clearSky(S);aHit=null}else astro(S);return;
 const hy=H*(1+.2/.8)/2,u=H*.0034,gx=W*.33,alt=S.sun.alt,glow=Math.max(0,Math.min(1,(1.5-alt)/6));
 const haze=Math.max(0,Math.min(1,(alt+8)/20)),v=Math.round(10+26*haze);
 octx.fillStyle=`rgb(${v},${v+1},${v+6})`;skyline(octx,gx,hy+1,u,glow);
 octx.save();octx.translate(0,2*hy+2);octx.scale(1,-1);octx.globalAlpha=.42;octx.filter='blur('+(u*.9).toFixed(1)+'px)';skyline(octx,gx,hy+1,u,glow);octx.restore()}
function draw(m,amb,sync){const S=sky(place,m);if(ok)shade(m,sync,()=>{gl.uniform1f(U.uT,amb);
  gl.uniform3fv(U.uSun,vec(S.sun));gl.uniform3fv(U.uMoon,vec(S.moon));gl.uniform1f(U.uPhase,S.phase);gl.uniform1f(U.uSid,m/1440*6.2832*1.0027);
  const la=place.lat*D2R,qq=place.q*D2R;gl.uniform3f(U.uAxis,-Math.sin(qq)*Math.cos(la),Math.sin(la),-Math.cos(qq)*Math.cos(la));gl.uniform1f(U.uCloud,cloud);gl.uniform2f(U.uLook,yaw,pitch);gl.uniform1f(U.uZoom,zoom);
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),pls=planets(S.dd,place),down=[0,-1,0];
  gl.uniform3fv(U.uPl,new Float32Array(pls.flatMap(o=>F[2]&&o.alt>1?vec(o):down)));gl.uniform3fv(U.uPlC,new Float32Array(pls.flatMap(o=>hex(o.col).map(v=>v*o.size))));
  gl.uniform3fv(U.uSt,new Float32Array(STARS.flatMap(t=>{const o=altaz(t[1]*15*D2R,t[2]*D2R,S.dd,place);return o.alt>1?vec(o):down})))});
 overlay(S);return S}
const fmt=m=>{m=((Math.round(m)%1440)+1440)%1440;const h=Math.floor(m/60);return`${(h%12)||12}:${String(m%60).padStart(2,'0')} ${h<12?'AM':'PM'}`};
function phaseName(S,m){const a=S.sun.alt,up=sky(place,m+5).sun.alt>a;if(a<-18)return'Night';if(a<-6)return up?'Fajr, first light':'Isha, nightfall';if(a<0)return up?'Dawn':'Maghrib, dusk';if(a<6)return up?'Sunrise':'Sunset';return up?'Morning':'Afternoon'}
let info=null;
function buildBar(){const b=$id('barcv'),r=b.getBoundingClientRect();b.width=Math.round(r.width);b.height=Math.round(r.height);const c=b.getContext('2d'),W=b.width;
 for(let i=0;i<W;i++){const a=sky(place,i/W*1440).sun.alt;c.fillStyle=a>0?'#f2c46d':a>-6?'#c0705a':a>-12?'#4a4a8a':a>-18?'#252b5c':'#0b1030';c.fillRect(i,0,1,b.height)}
 let rise=null,set=null,day=0,dark=0,prev=sky(place,0).sun.alt;
 for(let m=1;m<=1440;m++){const a=sky(place,m).sun.alt;if(a>-.833)day++;if(a<-18)dark++;if(prev<=-.833&&a>-.833)rise=m;if(prev>-.833&&a<=-.833)set=m;prev=a}
 info={rise,set};const h=v=>`${Math.floor(v/60)}h ${String(v%60).padStart(2,'0')}m`;
 $id('len').innerHTML=`Daylight <strong>${h(day)}</strong> · Night <strong>${h(1440-day)}</strong>`+(rise!=null?` · Sunrise <strong>${fmt(rise)}</strong>`:'')+(set!=null?` · Sunset <strong>${fmt(set)}</strong>`:'')+(dark===0?' · <strong>No full darkness tonight</strong>':'')+` · Qibla <strong>${Math.round(place.q)}°</strong> · Prophet's Mosque <strong>${Math.round(place.bm)}°</strong> · Al-Aqsa <strong>${Math.round(place.ba)}°</strong> from north`}
const tIn=$id('t'),head=$id('head'),pb=$id('play');
function setUI(S){if(ok)$id('rPhase').textContent=phaseName(S,mins);$id('rTime').textContent=`${fmt(mins)} · looking ${Math.round(((place.q+yaw*R2D)%360+360)%360)}°, ${Math.round((pitch+.245)*R2D)}° up${zoom>Z0()*1.05?', zoom ×'+(zoom/Z0()).toFixed(1):''} · sun alt ${S.sun.alt.toFixed(1)}° az ${S.sun.az.toFixed(0)}° · moon ${Math.round((.5-.5*Math.cos(S.phase*2*Math.PI))*100)}% lit, day ${(S.phase*29.53).toFixed(1)}`;
 if(window.__skyRead)window.__skyRead(ok?phaseName(S,mins):'',fmt(mins));tIn.value=Math.round(mins)%1440;head.style.left=`calc(${(mins%1440)/1440*100}% - 1px)`}
function stills(){return;const d=info,list=[['Dawn',d.rise!=null?d.rise-22:300],['Midday',d.rise!=null&&d.set!=null?(d.rise+d.set)/2:720],['Sunset',d.set!=null?d.set-6:1080],['Night',d.set!=null&&d.rise!=null?((d.set+d.rise+1440)/2)%1440:0]];
 const box=$id('stills');box.innerHTML=list.map((x,i)=>`<figure class="still"><canvas id="st${i}" width="480" height="252" aria-label="${x[0]} sample"></canvas><figcaption>${x[0]} · ${fmt(x[1])}</figcaption></figure>`).join('');
 const keep=mins,kb=big,ky=yaw,kp=pitch,kz=zoom;fx=false;big=false;yaw=0;pitch=0;zoom=Z0();list.forEach((x,i)=>{mins=x[1];draw(x[1],x[1]*.6,true);const c=$id('st'+i).getContext('2d');c.drawImage(glc,0,0,480,252);c.drawImage(ov,0,0,480,252)});mins=keep;fx=true;big=kb;yaw=ky;pitch=kp;zoom=kz}
const amb=now=>reduce?mins*.6:now/1000+mins*.6;
function all(){fitStage();events();buildBar();stills();setUI(draw(mins,amb(performance.now())))}
function press(pre,n,i){for(let j=0;j<n;j++)$id(pre+j).setAttribute('aria-pressed',String(j===i))}
[0,1,2,3,4,5,6,7].forEach(i=>$id('f'+i).addEventListener('click',e=>{F[i]=!F[i];e.currentTarget.setAttribute('aria-pressed',String(F[i]));if(i===1&&F[1]&&!F[0]){F[0]=true;$id('f0').setAttribute('aria-pressed','true')}stills()}));
[0,1].forEach(i=>$id('v'+i).addEventListener('click',()=>{view=i;big=false;press('v',2,i);$id('tint').style.display=i?'none':'';$id('read').style.opacity=i?'.0':'1';stills()}));
$id('now').addEventListener('click',()=>{live=true;playing=false;pb.textContent='▶ Play the day'});
ov.style.cursor='grab';ov.style.touchAction='none';ov.tabIndex=0;ov.setAttribute('aria-label','Sky view. Drag, or use the arrow keys, to look around.');let dragP=null,moved=0;
const clampLook=()=>{pitch=Math.max(-.55,Math.min(1.42,pitch));yaw=((yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI};
ov.addEventListener('pointerdown',e=>{dragP=[e.clientX,e.clientY];moved=0;ov.setPointerCapture(e.pointerId);ov.style.cursor='grabbing'});
ov.addEventListener('pointermove',e=>{if(!dragP||big||pts.size>1)return;const r=ov.getBoundingClientRect(),k=1.6/r.height/zoom,dx=e.clientX-dragP[0],dy=e.clientY-dragP[1];moved+=Math.abs(dx)+Math.abs(dy);yaw-=dx*k;pitch+=dy*k;clampLook();dragP=[e.clientX,e.clientY]});
ov.addEventListener('pointerup',e=>{ov.style.cursor='grab';const wasDrag=moved>6;dragP=null;if(wasDrag)return;const r=ov.getBoundingClientRect(),x=(e.clientX-r.left)*ov.width/r.width,y=(e.clientY-r.top)*ov.height/r.height;if(!big&&!(aHit&&Math.hypot(x-aHit.cx,y-aHit.cy)<aHit.R*1.1)){const k=siteAt(x,y);if(k){openPano(k);return}}if(!aHit)return;if(big||Math.hypot(x-aHit.cx,y-aHit.cy)<aHit.R*1.1)big=!big});
ov.addEventListener('keydown',e=>{const d={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(!d)return;e.preventDefault();yaw+=d[0];pitch+=d[1];clampLook()});
$id('qib').addEventListener('click',()=>{yaw=0;pitch=0;zoom=Z0();zoomSet=false});
const zMin=()=>Z0()/.7*.3;
const setZoom=z=>{zoom=Math.max(zMin(),Math.min(40,z));zoomSet=true};
$id('zin').addEventListener('click',()=>setZoom(zoom*1.6));$id('zout').addEventListener('click',()=>setZoom(zoom/1.6));
ov.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.0016))},{passive:false});
const pts=new Map();let pinch0=0;
ov.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()];pinch0=Math.hypot(a[0]-b[0],a[1]-b[1])/zoom}});
ov.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2&&pinch0){const[a,b]=[...pts.values()];setZoom(Math.hypot(a[0]-b[0],a[1]-b[1])/pinch0);moved=99}});
for(const ev2 of['pointerup','pointercancel'])ov.addEventListener(ev2,e=>{pts.delete(e.pointerId);pinch0=0});
[0,1,2].forEach(i=>$id('l'+i).addEventListener('click',()=>{lines=i;press('l',3,i);stills()}));
[0,.5,1].forEach((v,i)=>$id('c'+i).addEventListener('click',()=>{cloud=v;press('c',3,i);stills()}));
PLACES.forEach((p,i)=>$id('p'+i).addEventListener('click',()=>{place=p;press('p',5,i);all()}));
tIn.addEventListener('input',()=>{live=false;mins=+tIn.value;playing=false;pb.textContent='▶ Play the day'});
pb.addEventListener('click',()=>{live=false;playing=!playing;pb.textContent=playing?'❚❚ Pause':'▶ Play the day';last=performance.now()});
let lastDraw=0;function loop(now){requestAnimationFrame(loop);natural=!document.body.classList.contains('sky-mode');if(document.hidden)return;if(now-lastDraw<(document.body.classList.contains('sky-mode')?31:66)){if(ok&&prB&&(passY>=0||shownFull))fbStep(now);return}lastDraw=now;if(live){const d=new Date();mins=d.getHours()*60+d.getMinutes()+d.getSeconds()/60}else if(playing)mins=(mins+(now-last)/1000*24)%1440;last=now;setUI(draw(mins,amb(now)))}
const ro=new ResizeObserver(()=>fitStage());ro.observe($id('stage'));
const today=()=>{const d=new Date();return{tz:-d.getTimezoneOffset()/60,y:d.getFullYear(),m:d.getMonth(),d:d.getDate()}};
const mk=(lat,lon)=>{const p=Object.assign({lat,lon},today());p.q=bearing(p,KAABA[0],KAABA[1]);p.bm=bearing(p,24.4672,39.6111);p.ba=bearing(p,31.7761,35.2358);return p};
place=mk(PLACES[0].lat,PLACES[0].lon);
API.setPlace=(lat,lon)=>{if(!Number.isFinite(lat)||!Number.isFinite(lon))return;place=mk(lat,lon);fgKey='';all()};
API.setTimes=map=>{siteTimes={};for(const k in map||{})siteTimes[k.toLowerCase()]=map[k];events()};
API.refit=()=>{fitStage()};
API.reset=()=>{live=true;playing=false;pb.textContent='▶ Play the day';yaw=0;pitch=0;zoom=Z0();zoomSet=false;big=false};
addEventListener('resize',()=>fitStage());
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>{all();requestAnimationFrame(loop)});

}
let started=false;
window.Scene={
 times:{},
 init(){if(started)return;started=true;try{boot()}catch(e){console.error('sky failed to start',e)}
  window.__skyRead=(phase,time)=>{const a=document.getElementById('phaseText');if(a&&phase)a.textContent=phase;const o=document.getElementById('sceneReadout');if(o)o.textContent=time+(phase?' · '+phase:'')};
  const tabs=document.getElementById('tabs');if(tabs)tabs.addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(!b)return;const was=document.body.classList.contains('sky-mode'),on=b.dataset.tab==='sky';document.body.classList.toggle('sky-mode',on);if(was&&!on){document.body.classList.remove('sky-open');if(API.reset)API.reset()}setTimeout(sync,0)});const sync=()=>{const bar=document.querySelector('.sky-bar');if(bar&&bar.offsetHeight&&!bar.classList.contains('open'))document.documentElement.style.setProperty('--skybar',bar.offsetHeight+'px');if(API.refit)API.refit()};addEventListener('resize',sync)},
 setTimes(map){try{Object.assign(this.times,map||{});if(API.setTimes)API.setTimes(this.times)}catch(e){console.error('sky setTimes failed',e)}},
 setPlace(lat,lon){try{if(API.setPlace)API.setPlace(lat,lon)}catch(e){console.error('sky setPlace failed',e)}}
};
})();
