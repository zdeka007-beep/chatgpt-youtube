// Второй сезон: шейдеры (WebGL2)
const COMMON=`#version 300 es
precision highp float;precision highp int;out vec4 O;uniform vec2 res;uniform float tm;uniform vec3 ro,ta;uniform float fov,roll;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h33(vec3 p){return vec3(h3(p),h3(p+31.7),h3(p+71.3));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
const mat3 M3=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);const mat2 M2=mat2(.8,.6,-.6,.8);
float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=M3*p*2.03;a*=.5;}return s;}
float f3l(vec3 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n3(p);p=M3*p*2.03;a*=.5;}return s;}
float f2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=M2*p*2.03;a*=.5;}return s;}
vec3 stars(vec3 d,float neb){vec3 c=vec3(0.);for(int k=0;k<3;k++){float z=90.+float(k)*85.;vec3 q=d*z,i=floor(q);vec3 r=h33(i);if(r.x>.93){float e=length(fract(q)-.25-.5*h33(i+9.));float b=smoothstep(.20,.0,e);c+=b*(.55+2.6*pow(r.y,6.))*mix(vec3(1.,.72,.5),vec3(.65,.8,1.),r.z);}}
float bnd=exp(-pow(dot(d,normalize(vec3(.5,.75,-.25)))*3.2,2.));float f=f3l(d*3.+2.);float g=f3l(d*7.+9.);c+=neb*(vec3(.05,.035,.09)*f+bnd*(vec3(.30,.20,.24)*f*f*1.6+vec3(.10,.16,.32)*g*g)*smoothstep(.15,.65,f));return c;}
vec3 tone(vec3 c){c=max(c,0.)*.66;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);float l=dot(c,vec3(.3,.59,.11));return clamp(mix(vec3(l),c,1.04),0.,1.);}
vec3 ray(vec2 fc){vec2 p=(2.*fc-res)/res.y;float c=cos(roll),s=sin(roll);p=mat2(c,s,-s,c)*p;vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0.,1.,.0001))),u=cross(r,f);return normalize(f*fov+r*p.x+u*p.y);}
`;
const SHD={};
// планеты и звёзды
SHD.pl=COMMON+`uniform vec4 B0,B1,B2,B3;uniform vec4 K;uniform vec4 SP;uniform vec3 T0,T1,T2,T3,sunP;uniform vec4 ring;uniform float neb,tilt,burn,ice,cld,amb,scar;uniform sampler2D day,ngt,wat;
float crat(vec3 p){vec3 i=floor(p),f=fract(p);float s=0.;for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++){vec3 g=vec3(x,y,z);vec3 r=h33(i+g);float R=.18+.32*r.x;float e=length(f-g-(r-.5)*.4)/R;s+=(smoothstep(1.25,1.,e)*smoothstep(.72,1.,e)*.7-smoothstep(1.,.3,e)*.6)*R*step(.35,r.y);}return s;}
float hgt(int k,vec3 q){if(k==1)return f3(q*3.)*.5+crat(q*3.2)*.55+crat(q*8.)*.22+crat(q*19.)*.09;if(k==3)return f3(q*2.6)*.8+crat(q*6.)*.12+(1.-abs(2.*f3l(q*5.)-1.))*.18;return 0.;}
vec2 sph(vec3 q){return vec2(atan(q.x,q.z)/6.2831853+.5,asin(clamp(q.y,-1.,1.))/3.14159265+.5);}
void surf(int k,vec3 q,vec3 tint,out vec3 alb,out vec3 em,out float sp,out float cl){em=vec3(0.);sp=0.;cl=0.;alb=tint;float la=asin(clamp(q.y,-1.,1.));
if(k==0){vec2 uv=sph(q);alb=pow(textureLod(day,uv,0.).rgb,vec3(1.35))*1.35;float w=textureLod(wat,uv,0.).r;sp=smoothstep(.3,.7,w);alb=mix(alb,alb*vec3(.75,.95,1.15),sp);em=pow(textureLod(ngt,uv,0.).rgb,vec3(1.5))*vec3(1.6,1.2,.8)*1.6;vec3 w3=q*2.6+vec3(tm*.01,0.,0.);cl=smoothstep(.50,.78,f3(w3+1.6*vec3(f3l(w3*1.3),f3l(w3*1.3+5.),f3l(w3*1.3+11.))))*cld;
if(ice>0.){float ic=smoothstep(1.6-1.75*ice,1.75-1.75*ice,abs(la)+(f3(q*5.)-.5)*.6);alb=mix(alb,mix(vec3(.45,.62,.8),vec3(.9,.95,1.),f3(q*9.)),ic);sp*=1.-ic*.7;em*=1.-ice;}
if(burn>0.){vec3 c0=vec3(-.932,.362,.006);float dd=acos(clamp(dot(q,c0),-1.,1.));float n=f3(q*9.);float fr=smoothstep(burn*3.3,burn*3.3-.5,dd+(n-.5)*.5);float cr=pow(1.-abs(2.*f3(q*13.+tm*.03)-1.),5.);alb=mix(alb,vec3(.05,.035,.03),fr);em=mix(em,vec3(2.0,.48,.06)*(cr*1.5+smoothstep(.58,.85,n)*.45)+vec3(3.,1.3,.4)*smoothstep(.22,.02,dd)*2.,fr);em+=vec3(3.5,1.6,.5)*exp(-pow((dd-burn*3.3)*9.,2.))*step(.01,burn)*(1.-smoothstep(.8,1.,burn));cl*=1.-fr;sp*=1.-fr;}}
else if(k==1){float f=f3(q*3.);alb=mix(tint*.45,tint*1.15,smoothstep(.3,.65,f))*(.85+.3*n3(q*60.));}
else if(k==2){vec3 w=q*vec3(1.6,4.,1.6);float a=f3(w+2.*f3l(w+tm*.02));alb=mix(vec3(.62,.36,.14),vec3(1.,.86,.58),a*1.3);}
else if(k==3){float f=f3(q*2.6),g=f3(q*7.);alb=mix(vec3(.34,.13,.06),vec3(.86,.45,.22),smoothstep(.25,.7,f*.7+g*.35));alb=mix(alb,vec3(.95,.93,.9),smoothstep(1.22,1.3,abs(la)+g*.18));}
else if(k==4){float w=f3l(q*vec3(3.,9.,3.)+tm*.02);float y=la+.05*(w-.5);float b=.5+.5*sin(y*19.+2.*sin(y*7.));float t=f3(vec3(q.x*4.,y*26.,q.z*4.)+vec3(3.*w));alb=mix(vec3(.58,.33,.19),vec3(.98,.90,.76),b*.75+t*.3);alb=mix(alb,vec3(.78,.50,.33),smoothstep(.5,.8,t)*.6);vec3 sc=normalize(vec3(.25,-.38,.9));vec3 dl=q-sc;float sd=length(dl*vec3(1.,1.9,1.))/.24;float a=atan(dl.y*1.9,dl.x);alb=mix(mix(vec3(.72,.22,.10),vec3(.95,.55,.35),f2(vec2(sd*7.+a*1.2,a*1.5))),alb,smoothstep(.75,1.05,sd));}
else if(k==5){float y=la+.015*f3l(q*6.);float b=f2(vec2(y*16.,1.));alb=mix(vec3(.72,.56,.36),vec3(.98,.90,.70),b*.8+.2*sin(y*30.)*.5+.1);}
else if(k==6){float w=f3l(q*vec3(2.,6.,2.)+tm*.02);alb=tint*(.65+.55*f3(vec3(q.x*2.,la*9.,q.z*2.)+w*2.));alb+=vec3(.5)*smoothstep(.62,.8,f3(vec3(q.x*3.,la*22.,q.z*3.)+4.))*.5;}
else if(k==7){vec3 w=vec3(q.x*2.,la*7.,q.z*2.);float a=f3(w+2.4*f3l(w*1.4+vec3(tm*.08,0.,0.)));alb=mix(vec3(.02,.10,.42),vec3(.35,.62,1.),smoothstep(.25,.75,a));alb+=vec3(.9)*smoothstep(.62,.85,a)*.6;em=vec3(.9,.22,.05)*.10*smoothstep(.6,.2,a);}
else if(k==8){float a=f3(q*5.+vec3(0.,tm*.05,0.)),b=f3(q*17.-tm*.08);float g=a*.62+b*.5;em=mix(tint*.22,tint*1.25+vec3(.22,.17,.06),smoothstep(.30,.86,g));em*=1.-.75*smoothstep(.70,.78,f3l(q*3.+7.));alb=vec3(0.);}
else if(k==9){float a=f3(q*8.+tm*.3);em=mix(vec3(.05,.16,.6),vec3(.6,.85,1.5),smoothstep(.25,.75,a));em+=vec3(.9,1.1,1.6)*pow(1.-abs(2.*f3l(q*6.)-1.),8.);alb=vec3(0.);}
else if(k==10){alb=vec3(.0);}}
vec3 atmc(int k,vec3 t){return k==0?vec3(.28,.55,1.):k==2?vec3(1.,.75,.4):k==3?vec3(.9,.5,.3):k==4?vec3(.9,.7,.5)*.5:k==5?vec3(.9,.8,.6)*.5:k==6?t:k==7?vec3(.3,.55,1.)*1.2:vec3(0.);}
void main(){vec3 rd=ray(gl_FragCoord.xy);vec4 B[4]=vec4[4](B0,B1,B2,B3);vec3 T[4]=vec3[4](T0,T1,T2,T3);float tb=1e9;int hi=-1;
for(int i=0;i<4;i++){if(B[i].w<=0.)continue;vec3 oc=ro-B[i].xyz;float b=dot(oc,rd),c=dot(oc,oc)-B[i].w*B[i].w,D=b*b-c;if(D>0.){float t=-b-sqrt(D);if(t>0.&&t<tb){tb=t;hi=i;}}}
vec3 col=vec3(0.);
if(hi<0)col=stars(rd,neb);
else{int k=int(K[hi]+.5);vec3 P=ro+rd*tb,N=(P-B[hi].xyz)/B[hi].w;float a=SP[hi],ca=cos(a),sa=sin(a),ct=cos(tilt),st=sin(tilt);vec3 q=vec3(N.x*ct-N.y*st,N.x*st+N.y*ct,N.z);q=vec3(q.x*ca+q.z*sa,q.y,-q.x*sa+q.z*ca);vec3 alb,em;float sp,cl;surf(k,q,T[hi],alb,em,sp,cl);
vec3 Lv=normalize(sunP-B[hi].xyz);vec3 n=N;if(k==1||k==3){vec3 t1=normalize(cross(q,vec3(.31,.9,.2))),t2=cross(q,t1);float e=.006,h0=hgt(k,q);float dx=(hgt(k,normalize(q+t1*e))-h0)/e,dy=(hgt(k,normalize(q+t2*e))-h0)/e;vec3 g=-(t1*dx+t2*dy)*.16;g=vec3(g.x*ca-g.z*sa,g.y,g.x*sa+g.z*ca);g=vec3(g.x*ct+g.y*st,-g.x*st+g.y*ct,g.z);n=normalize(N+g);}
float ld=dot(n,Lv),lg=dot(N,Lv);float lit=k==1?max(ld,0.)*smoothstep(-.02,.08,lg):smoothstep(-.10,.55,ld)*.95;
if(k==8||k==9){float mu=max(dot(N,-rd),0.);col=em*(.45+.75*pow(mu,.55));}
else{vec3 sunc=mix(vec3(1.25,.62,.32),vec3(1.12,1.05,.97),smoothstep(0.,.35,lg));col=alb*(lit*sunc*1.35+amb);if(k==0){col=mix(col,vec3(1.)*(lit*sunc*1.25+amb*.6),cl*.92);vec3 H=normalize(Lv-rd);col+=vec3(1.,.85,.65)*sp*(1.-cl)*(pow(max(dot(N,H),0.),90.)*1.2+pow(max(dot(N,H),0.),12.)*.18)*lit;col+=em*(burn>0.?1.:smoothstep(.12,-.12,lg))*(1.-cl*.6);}else col+=em;
if(ring.w>0.&&hi==int(ring.x)){float tt=-dot(P-B[hi].xyz,vec3(st*-1.,ct,0.))/dot(Lv,vec3(-st,ct,0.));if(tt>0.){float r=length(P+Lv*tt-B[hi].xyz)/B[hi].w;if(r>ring.y&&r<ring.z)col*=1.-.65*ring.w*(.4+.6*f2(vec2(r*22.,3.)));}}
vec3 ac=atmc(k,T[hi]);float fr=pow(1.-max(dot(N,-rd),0.),3.);col+=ac*fr*(smoothstep(-.25,.5,lg)*1.5+amb);}}
for(int i=0;i<4;i++){if(B[i].w<=0.)continue;int k=int(K[i]+.5);vec3 oc=B[i].xyz-ro;float tc=dot(oc,rd);if(tc<0.)continue;if(hi>=0&&hi!=i&&tb<tc-B[i].w)continue;float d=length(oc-rd*tc)/B[i].w;if(k==8||k==9){vec3 t=k==8?T[i]:vec3(.45,.7,1.6);if(hi!=i){vec3 pp=normalize(oc-rd*tc);float ry=.8+.4*f3l(pp*3.+tm*.12);col+=t*(.55*exp(-(d-1.)*2.6)*ry+.30/(1.+pow(d,2.)*1.6)+.9*exp(-(d-1.)*16.));}}
else if(hi!=i){vec3 ac=atmc(k,T[i]);vec3 pn=normalize(ro+rd*tc-B[i].xyz);col+=ac*exp(-max(d-1.,0.)*17.)*(smoothstep(-.35,.6,dot(pn,normalize(sunP-B[i].xyz)))*1.15+amb*.5);}
if(k==10&&hi!=i)col+=vec3(1.,.8,.55)*.35*exp(-pow((d-1.25)*9.,2.));}
if(ring.w>0.){int i=int(ring.x);float ct=cos(tilt),st=sin(tilt);vec3 rn=vec3(-st,ct,0.);float t=dot(B[i].xyz-ro,rn)/dot(rd,rn);if(t>0.&&t<tb){vec3 P=ro+rd*t;float r=length(P-B[i].xyz)/B[i].w;if(r>ring.y&&r<ring.z){float u=(r-ring.y)/(ring.z-ring.y);float dn=(.35+.75*f2(vec2(r*26.,3.)))*smoothstep(0.,.04,u)*smoothstep(1.,.95,u)*(1.-.85*smoothstep(.02,.0,abs(u-.62)-.02));vec3 Lv=normalize(sunP-P);vec3 oc=P-B[i].xyz;float b=dot(oc,Lv),c=dot(oc,oc)-B[i].w*B[i].w;float shd=(b<0.&&b*b-c>0.)?.06:1.;col=mix(col,mix(vec3(.75,.62,.45),vec3(1.,.93,.8),f2(vec2(r*11.,8.)))*shd*1.05,clamp(dn*ring.w,0.,1.));}}}
O=vec4(tone(col),1.);}`;
// чёрная дыра: свет идёт по искривлённой траектории
SHD.bh=COMMON+`uniform float disk,neb;
void main(){vec3 v=ray(gl_FragCoord.xy),p=ro;vec3 h=cross(p,v);float hh=dot(h,h);vec3 col=vec3(0.);float tr=1.;bool cap=false;float jit=h2(gl_FragCoord.xy)*.5+.6;
for(int i=0;i<150;i++){float r=length(p);if(r<1.02){cap=true;break;}if(r>40.&&dot(p,v)>0.)break;float dt=clamp((r-.6)*.13,.03,1.6)*(i==0?jit:1.);vec3 a=-1.5*hh*p/pow(r,5.);vec3 q=p+v*dt;v+=a*dt;
if(disk>0.&&p.y*q.y<0.){float f=p.y/(p.y-q.y);vec3 c=mix(p,q,f);float R=length(c.xz);if(R>2.5&&R<11.){float an=atan(c.z,c.x);float om=2.2/pow(R,1.5);float s1=f3(vec3(cos(an-om*tm*2.+R*.55)*3.,sin(an-om*tm*2.+R*.55)*3.,R*2.6));float s2=f2(vec2(R*9.,2.));float den=smoothstep(2.5,3.1,R)*smoothstep(11.,5.,R)*(.25+1.35*smoothstep(.25,.75,s1*.75+s2*.3));vec3 dir=normalize(vec3(-c.z,0.,c.x));float bt=.62/sqrt(R*.5);float dp=pow(1./(1.+bt*dot(dir,normalize(v))*1.15),3.2);vec3 tc=mix(vec3(1.,.90,.72),vec3(1.,.34,.07),smoothstep(2.6,8.,R));col+=tr*tc*den*dp*disk*1.35;tr*=1.-clamp(den*.72,0.,.95)*disk;}}
p=q;if(tr<.02)break;}
if(!cap)col+=tr*stars(normalize(v),neb);O=vec4(tone(col),1.);}`;
// астероид / ложка: raymarching
SHD.ast=COMMON+`uniform float heat,mode,crk;uniform vec3 L;
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float mat;
float map(vec3 p){if(mode<.5){float a=tm*.25;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;p.xy=mat2(.8,.6,-.6,.8)*p.xy;float d=length(p*vec3(1.,1.18,.92))-1.;d-=.42*(f3l(p*1.3+3.)-.45);if(d<.35){d-=.10*(f3(p*4.)-.5);vec3 q=p*2.1,i=floor(q);vec3 r=h33(i);d+=.10*smoothstep(.42,.1,length(fract(q)-.5-(r-.5)*.3))*step(.4,r.x);}return d*.62;}
mat=0.;vec3 b=p/vec3(.62,.26,.86);float e=(length(b)-1.)*.26;float sh=abs(e)-.018;sh=max(sh,p.y-.02);vec3 h=p-vec3(0.,.0,-2.05);h.y-=.12*sin((p.z+.8)*-1.3);float hd=length(max(abs(h)-vec3(.075+.07*smoothstep(-2.,-3.2,p.z),.018,1.25),0.))-.02;float sp=smin(sh,hd,.12);vec3 m=p-vec3(0.,.04,0.);float mm=length(m*vec3(1.,1.12,1.))-.34-.02*sin(p.x*20.+tm*6.)*sin(p.z*20.-tm*5.)*sin(p.y*17.);if(mm<sp){mat=1.;return mm*.8;}return sp*.75;}
vec3 env(vec3 d){float s=smoothstep(-.1,.9,d.y);vec3 c=mix(vec3(.02,.025,.05),vec3(.35,.45,.65),s*s);c+=vec3(1.6,1.3,1.)*pow(max(dot(d,normalize(vec3(.6,.7,.3))),0.),40.);c+=vec3(.35,.55,1.2)*pow(max(dot(d,normalize(vec3(-.8,.2,-.3))),0.),14.);float ln=smoothstep(.02,.0,abs(fract(d.x*1.7+d.y*.8)-.5)-.12);c+=vec3(.5,.55,.65)*ln*smoothstep(-.1,.4,d.y);return c;}
void main(){vec3 rd=ray(gl_FragCoord.xy);float t=0.,g=0.;bool hit=false;float b=dot(ro,rd);float far=length(ro)+4.;for(int i=0;i<90;i++){float d=map(ro+rd*t);g+=exp(-max(d,0.)*9.);if(d<.0015*t){hit=true;break;}t+=d;if(t>far)break;}
vec3 col=stars(rd,.8);float ht=heat;vec2 s=(2.*gl_FragCoord.xy-res)/res.y;
if(hit){vec3 p=ro+rd*t;float mm=mat;vec2 e=vec2(.004,0.);vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));vec3 l=normalize(L);
if(mode<.5){float a=f3(p*5.);vec3 al=mix(vec3(.13,.11,.10),vec3(.42,.36,.31),a);float dl=max(dot(n,l),0.);col=al*(dl*vec3(1.5,1.35,1.2)+vec3(.02,.03,.05))+vec3(.10,.16,.28)*pow(1.-max(dot(n,-rd),0.),3.)*.6;float fr=smoothstep(-.2,1.,dot(n,normalize(vec3(-.55,-.75,.35))));col+=ht*fr*vec3(2.3,.62,.10)*(.25+1.1*f3(p*3.+vec3(0.,tm*2.,0.)));float ck=pow(1.-abs(2.*f3(p*2.6)-1.),9.);col+=ht*ck*vec3(3.,.8,.15);}
else if(mm>.5){float a=f3(p*9.+tm);col=mix(vec3(.05,.22,1.),vec3(1.3,1.6,2.1),smoothstep(.3,.7,a))*(1.05+.2*sin(tm*9.));}
else{vec3 r=reflect(rd,n);float f=pow(1.-max(dot(n,-rd),0.),4.);col=env(r)*(.75+.5*f)+vec3(.35,.65,1.5)*.30/(.5+4.*dot(p,p));}}
if(mode<.5&&ht>0.){vec2 d=normalize(vec2(-.55,-.8));vec2 q=vec2(dot(s,vec2(d.y,-d.x)),dot(s,d));float up=-q.y;float w=.46+.33*max(up,0.);float n=f2(vec2(q.x*4.,q.y*2.2+tm*5.))+.6*f2(vec2(q.x*11.,q.y*5.+tm*9.));float pl=smoothstep(w,.0,abs(q.x)+(n-.8)*.28)*smoothstep(-.25,.35,up)*exp(-max(up-.2,0.)*.62);if(!hit||up>.5)col+=ht*pl*mix(vec3(1.2,.22,.03),vec3(2.4,1.3,.45),clamp(pl*n*1.1,0.,1.))*1.3;float bow=exp(-max(length(q)-.40,0.)*7.)*smoothstep(-.35,.5,q.y);if(!hit)col+=ht*bow*vec3(2.4,1.,.35)*.9;}
if(mode>.5)col+=vec3(.25,.55,1.5)*g*.016;O=vec4(tone(col),1.);}`;
// ландшафт / океан / дно
SHD.land=COMMON+`uniform vec3 g1,g2,s1,s2,sd,sc;uniform float amp,rough,fog,storm,sea,lamp,star,spark,emb,sunr,wave,cloudy;
float th(vec2 p,int o){float a=.5,s=0.;vec2 q=p*.22;for(int i=0;i<o;i++){float n=n2(q);n=mix(n,1.-abs(2.*n-1.),rough);s+=a*n;q=M2*q*2.05;a*=.47;}return s*amp-.35*amp;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(s1,s2,pow(y,.5));if(star>0.&&d.y>0.)c+=stars(d,1.2)*star*smoothstep(0.,.25,d.y);float m=dot(d,normalize(sd));c+=sc*(smoothstep(cos(sunr),cos(sunr*.86),m)*2.2+.55*pow(max(m,0.),260.)+.28*pow(max(m,0.),18.))*(spark>0.?.3:1.);
if(spark>0.){float a=acos(clamp(m,-1.,1.));vec3 u=normalize(cross(d,normalize(sd)));float ry=pow(abs(cos(atan(dot(cross(normalize(sd),vec3(0.,1.,0.)),d),d.y-normalize(sd).y)*2.)),60.);c+=spark*vec3(1.,.93,.86)*(exp(-a*a*2600.)*3.+.05/(a*9.+.06)+ry*.35*exp(-a*9.));}
if(cloudy>0.&&d.y>0.02){vec2 q=d.xz/(d.y+.12)*1.4+vec2(tm*.12,0.);float n=f2(q+f2(q*1.7+tm*.1));c=mix(c,mix(s1*.35,s1*1.5+sc*.15,n),cloudy*smoothstep(.32,.68,n)*smoothstep(.02,.2,d.y));}return c;}
float wv(vec2 p){float z=p.y-wave;return 7.5*exp(-z*z*(z>0.?.10:.018))*(.85+.3*n2(vec2(p.x*.25,tm*.2)))*step(-900.,wave);}
void main(){vec3 rd=ray(gl_FragCoord.xy);float t=.2;bool hit=false;vec3 p;float H=0.;for(int i=0;i<110;i++){p=ro+rd*t;H=sea>1.5?wv(p.xz)+.5*(f2(p.xz*.8+tm*.8)-.4):th(p.xz,4);if(sea>.5&&sea<1.5)H=max(H,0.);float d=p.y-H;if(d<.002*t){hit=true;break;}t+=max(d*.42,.004*t);if(t>90.)break;}
vec3 sk=sky(rd),col=sk;vec3 l=normalize(sd);
if(hit){float e=.004*t+.004;vec3 n;if(sea>1.5){float a=wv(p.xz)+.6*f2(p.xz*1.1+tm*.8);n=normalize(vec3(a-(wv(p.xz+vec2(.05,0.))+.6*f2((p.xz+vec2(.05,0.))*1.1+tm*.8)),.05,a-(wv(p.xz+vec2(0.,.05))+.6*f2((p.xz+vec2(0.,.05))*1.1+tm*.8))));float fr=pow(1.-max(dot(n,-rd),0.),4.);float ht=wv(p.xz)/7.5;vec3 w=mix(vec3(.02,.07,.10),vec3(.05,.42,.46),smoothstep(.3,1.,ht));col=w*(.6+.8*max(dot(n,l),0.))+sky(reflect(rd,n))*fr*.7;float fo=smoothstep(.62,.95,ht+.35*(f2(p.xz*2.+vec2(0.,tm*2.))-.5))+smoothstep(.62,.8,f2(p.xz*vec2(3.,.8)+tm))*.35*ht;col=mix(col,vec3(.85,.93,.97)*(.45+.6*max(dot(n,l),0.)),clamp(fo,0.,1.));}
else if(sea>.5&&p.y<.02&&th(p.xz,4)<.0){vec2 q=p.xz*vec2(2.,.7);float a=f2(q+tm*.3);n=normalize(vec3((a-f2(q+vec2(.05,0.)+tm*.3))*.9,1.,(a-f2(q+vec2(0.,.05)+tm*.3))*.9));vec3 r=reflect(rd,n);r.y=abs(r.y);col=sky(r)*.72+vec3(.0,.01,.02);}
else{float h0=th(p.xz,7);n=normalize(vec3(h0-th(p.xz+vec2(e,0.),7),e,h0-th(p.xz+vec2(0.,e),7)));float r=f2(p.xz*5.);vec3 al=mix(g1,g2,clamp(r*.8+n.y*.45-.2,0.,1.));float dl=max(dot(n,l),0.);float shd=1.;float q=.15;for(int i=0;i<12;i++){vec3 z=p+l*q;float d=z.y-th(z.xz,3);shd=min(shd,smoothstep(-.02,.12,d/q*2.));q*=1.45;}
if(lamp>0.){vec3 lp=ro+vec3(0.,.3,0.);float dd=length(p-lp);vec2 u=(2.*gl_FragCoord.xy-res)/res.y;float cone=exp(-dot(u-vec2(0.,-.12),u-vec2(0.,-.12))*2.2);col=al*(max(dot(n,normalize(lp-p)),0.)*1.2+.25)*lamp*cone*6./(1.+dd*dd*.10);}
else col=al*(dl*shd*sc*1.5+s1*.30*(.5+.5*n.y)+s2*.15);
if(emb>0.){float ck=pow(1.-abs(2.*f2(p.xz*1.6)-1.),12.);float fl=smoothstep(.55,.8,f2(p.xz*.8+3.));col+=vec3(3.,.75,.12)*(ck*1.4+fl*.7*n2(p.xz*9.+tm*3.))*emb;}}
float f=1.-exp(-t*fog*.05);vec3 fc=lamp>0.?s1:mix(s1,sky(normalize(vec3(rd.x,.03,rd.z))),.4);col=mix(col,fc,f);}
if(storm>0.){vec2 u=(2.*gl_FragCoord.xy-res)/res.y;for(int i=0;i<4;i++){float z=1.+float(i)*.8;vec2 q=vec2(u.x*1.1*z+tm*(9.-float(i)*1.6),u.y*z*30.+float(i)*17.+sin(u.x*2.+tm)*1.2);q.x+=h1(floor(q.y))*9.;vec2 id=floor(q);float r=h2(id);float s=smoothstep(.0,.35,fract(q.x))*smoothstep(1.,.5,fract(q.x))*smoothstep(.5,.1,abs(fract(q.y)-.5));col+=storm*step(.80,r)*s*(.25+.75*fract(r*37.))*mix(sc,vec3(.8,.95,1.),.6)*(.9/z);}float dz=f2(vec2(u.x*1.2+tm*2.6,u.y*2.5));col=mix(col,s1*1.25,storm*.42*smoothstep(.35,.75,dz));}
O=vec4(tone(col),1.);}`;
// взрыв
SHD.boom=COMMON+`uniform float e,blue,neb;uniform vec2 cc;
void main(){vec2 u=(2.*gl_FragCoord.xy-res)/res.y-cc;float r=length(u),a=atan(u.y,u.x);vec3 d=ray(gl_FragCoord.xy);vec3 col=stars(d,neb)*(1.-.6*exp(-e*2.));float R=.06+1.5*(1.-exp(-e*1.5));float n=f3(vec3(u*2.6/(.35+R),e*.7)*1.6),n5=f3(vec3(cos(a)*3.,sin(a)*3.,r/(R+.1)*2.6-e*1.2));float q=r/R;float sh=exp(-pow((q-.86+(n5-.5)*.5)*4.2,2.));float in_=smoothstep(1.05,.2,q+(n-.5)*.9);float fil=pow(1.-abs(2.*n5-1.),4.);vec3 hot=mix(vec3(1.,.42,.10),vec3(.35,.55,1.3),blue*(.4+.6*n));float dim=exp(-e*.32);
col+=(hot*sh*(.6+2.2*fil)+mix(vec3(1.4,.55,.2),vec3(.8,.4,1.),smoothstep(.2,.9,q))*in_*(.25+1.3*n*n)*1.1)*dim*1.25;col+=vec3(1.,.93,.85)*(.09/(r+.03))*exp(-e*1.1)*2.2;float ry=pow(.5+.5*sin(a*9.+h1(floor(a*3.))*4.),14.)+.6*pow(n2(vec2(a*14.,1.)),6.);col+=vec3(1.,.8,.6)*ry*exp(-r*1.3)*exp(-e*1.9)*1.7;float sw=exp(-pow((r-e*1.9)*7.,2.))*exp(-e*1.3);col+=vec3(.8,.85,1.)*sw*.8;col+=vec3(1.)*exp(-e*7.)*2.5;O=vec4(tone(col),1.);}`;
// галактика
SHD.gal=COMMON+`uniform float neb,core;uniform vec3 T0;
void main(){vec3 rd=ray(gl_FragCoord.xy);vec3 col=stars(rd,neb*.4);for(int k=0;k<5;k++){float y=(float(k)-2.)*.035;float t=(y-ro.y)/rd.y;if(t<0.)continue;vec3 p=ro+rd*t;float r=length(p.xz);if(r>4.2)continue;float a=atan(p.z,p.x);float w=a+2.3*log(r+.12)-tm*.05;float arm=pow(.5+.5*cos(w*2.),2.2);float n=f3(vec3(p.xz*2.6,2.)),m=f2(p.xz*9.);float dn=exp(-r*1.05)*(.18+1.15*arm*(.35+n));float du=smoothstep(.42,.75,f2(p.xz*4.+vec2(w*.4)))*smoothstep(.2,.7,r);vec3 c=mix(vec3(1.,.80,.52),mix(vec3(.45,.62,1.2),vec3(1.1,.45,.7),smoothstep(.62,.8,m)*arm),smoothstep(.15,1.2,r));vec2 id=floor(p.xz*62.);float st=step(.93,h2(id))*smoothstep(.5,.0,length(fract(p.xz*62.)-.5))*exp(-r*.7);col+=(c*dn*(1.-.75*du)+vec3(.8,.9,1.2)*st*(.3+arm))*.62*exp(-abs(float(k)-2.)*.6);}
float b=length(cross(rd,-ro));col+=vec3(1.3,1.,.65)*core*(.22*exp(-b*b*30.)+.10*exp(-b*3.6));O=vec4(tone(col*T0),1.);}`;
// полёт на световой скорости
SHD.warp=COMMON+`uniform float sp,blue;
void main(){vec2 u=(2.*gl_FragCoord.xy-res)/res.y;float r=length(u),a=atan(u.y,u.x);vec3 col=vec3(.004,.008,.02);for(int i=0;i<6;i++){float n=70.+float(i)*46.;float id=floor(a/6.2831853*n);float h=h1(id+float(i)*91.);float z=fract(h1(id*1.7+float(i)*13.)+tm*sp*(.35+.5*h));float R=.03+pow(z,2.6)*2.4;float len=.03+.55*z*z*sp;float da=(fract(a/6.2831853*n)-.5);float w=smoothstep(.5,.0,abs(da)*(1.2+.6/(r+.1)));float s=smoothstep(R-len,R,r)*smoothstep(R+.012,R,r);vec3 c=mix(vec3(.55,.75,1.4),vec3(1.4,1.1,.9),h1(id+3.)*(1.-blue));col+=c*s*w*(.3+1.6*z)*step(.35,h);}
float fg=f3(vec3(cos(a)*2.,sin(a)*2.,1.4/(r+.25)+tm*sp*1.6));col+=mix(vec3(.10,.20,.55),vec3(.35,.12,.45),fg)*fg*fg*.55*smoothstep(0.,1.1,r);col+=vec3(.8,.92,1.3)*.035/(r+.04);O=vec4(tone(col),1.);}`;
// толща воды
SHD.sea=COMMON+`uniform float dep,lamp;uniform vec2 cc;
void main(){vec2 u=(2.*gl_FragCoord.xy-res)/res.y;float k=exp(-dep*2.6);vec3 top=mix(vec3(.0,.006,.014),vec3(.05,.52,.68),k),bot=mix(vec3(.0,.002,.006),vec3(.0,.13,.26),k);vec3 col=mix(bot,top,smoothstep(-1.,1.1,u.y));vec2 s=u-vec2(.25,1.9);float a=atan(s.x,-s.y);float ry=f2(vec2(a*9.+tm*.12,tm*.15))*f2(vec2(a*23.-tm*.1,3.));col+=vec3(.35,.85,.95)*pow(ry,1.4)*2.2*k*smoothstep(-1.2,1.,u.y);float ca=pow(1.-abs(2.*f2(u*3.+vec2(tm*.2,tm*.6))-1.),6.);col+=vec3(.3,.8,.9)*ca*.12*k;
if(lamp>0.){vec2 q=u-cc;float d=length(q*vec2(1.,.85));float n=f3(vec3(u*2.,tm*.25));col+=vec3(.42,.72,.80)*lamp*(.42*exp(-d*d*2.6)*(.55+.7*n)+.12*exp(-d*1.6));}
for(int i=0;i<5;i++){float z=1.5+float(i)*1.7;float ra=float(i)*1.3+.5;vec2 q=mat2(cos(ra),-sin(ra),sin(ra),cos(ra))*u*z*2.3+vec2(sin(tm*.4+float(i)*2.)*.5+float(i)*7.,-tm*(1.5+float(i)*.35)*1.1);vec2 id=floor(q);vec2 r=vec2(h2(id),h2(id+5.3));float d=length(fract(q)-.12-.76*r);float b=smoothstep(.03+.09*r.x*r.x,.0,d)*step(.5,h2(id+9.1));float li=.25*k+.04+lamp*exp(-dot(u-cc,u-cc)*1.7)*.9;col+=vec3(.7,.9,1.)*b*li*(1.1-float(i)*.13);}O=vec4(tone(col),1.);}`;
