(async()=>{
const $=i=>document.getElementById(i),T3=THREE,PI=Math.PI;
// 番, 枠, 馬名, 単勝オッズ（JRA 2026-12-26 16:16）, 最近4走の最初のコーナー順位の平均（JRA 出馬表）, 毛色
const JK=['C.デムーロ','戸崎圭太','田口貫太','岩田康誠','菅原明良','横山典弘','丹内祐次','武豊','T.マーカンド','C.ルメール','岩田望来','A.プーシャン','松山弘平','今村聖奈','川田将雅','C.スミヨン'];const nj=h=>`${h.name}<small class="jk">${h.jk}</small>`;
const H=[[1,1,'クロワデュノール',4.2,5,'青鹿'],[2,1,'ダノンデサイル',5.2,10.5,'栗'],[3,2,'エコロディノス',78.8,3,'黒鹿'],[4,2,'アドマイヤテラ',71.5,8.7,'芦'],[5,3,'ファミリータイム',33.2,5.8,'鹿'],[6,3,'ヴェルテンベルク',87.0,16.7,'鹿'],[7,4,'コスモキュランダ',50.6,2.8,'黒鹿'],[8,4,'メイショウタバル',8.6,1.7,'鹿'],[9,5,'スティンガーグラス',81.4,10.8,'鹿'],[10,5,'マスカレードボール',6.9,10,'黒鹿'],[11,6,'レガレイラ',6.2,9.5,'鹿'],[12,6,'ヘデントール',81.4,11.8,'黒鹿'],[13,7,'ロブチェン',9.5,6.8,'黒鹿'],[14,7,'ジュウリョクピエロ',17.8,11.8,'栗'],[15,8,'バステール',19.5,16.8,'鹿'],[16,8,'ゴリアット',12.6,7,'鹿']].map(a=>({no:a[0],w:a[1],name:a[2],odds:a[3],pos:a[4],coat:a[5],jk:JK[a[0]-1]}));
const WK=[0,['#f4f4f0','#111'],['#1c1c1c','#fff'],['#c8202b','#fff'],['#2358c9','#fff'],['#f0cc1c','#111'],['#1c8a40','#fff'],['#ec7c18','#111'],['#ef93b5','#111']];
const chip=h=>`<span class="n" style="background:${WK[h.w][0]};color:${WK[h.w][1]}">${h.no}</span>`;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,R01=Math.random;
const IMG={};await Promise.all(Object.keys(TEX).map(k=>new Promise((ok,ng)=>{const i=new Image();i.onload=()=>{IMG[k]=i;ok()};i.onerror=ng;i.src=TEX[k]})));

/* ---------- コース（中山・内回り 1周1667.1m、直線310m、最後の坂2.2m） ---------- */
const S=400,L=1667.1,R=(L-2*S)/(2*PI),GOAL=310,D=2500,mod=(a,n)=>((a%n)+n)%n;
const HP=[[0,2.3],[330,5.3],[720,2.2],[960,1.8],[L-180,0],[L-70,2.2],[L,2.3]];
function hgt(s){const u=mod(s-GOAL,L);for(let i=1;i<HP.length;i++)if(u<=HP[i][0]){const a=HP[i-1],b=HP[i];return mix(a[1],b[1],ss((u-a[0])/(b[0]-a[0])))}return 2.3}
function at(s,d,o){s=mod(s,L);const r=R+d,Q=PI*R;let x,z,hx,hz;
 if(s<S){x=S/2-s;z=r;hx=-1;hz=0}
 else if(s<S+Q){const t=(s-S)/R;x=-S/2-r*Math.sin(t);z=r*Math.cos(t);hx=-Math.cos(t);hz=-Math.sin(t)}
 else if(s<2*S+Q){x=-S/2+(s-S-Q);z=-r;hx=1;hz=0}
 else{const t=(s-2*S-Q)/R;x=S/2+r*Math.sin(t);z=-r*Math.cos(t);hx=Math.cos(t);hz=Math.sin(t)}
 o.x=x;o.z=z;o.hx=hx;o.hz=hz;o.y=hgt(s);return o}
const P2S=p=>GOAL-D+p;
// 位置から、コースのどこか（s, d）を求める
function inv(x,z){if(x>-S/2&&x<S/2)return z>0?[S/2-x,z-R]:[S+PI*R+x+S/2,-z-R];if(x<=-S/2){const u=-S/2-x,r=Math.hypot(u,z);return[S+R*Math.atan2(u,z),r-R]}const u=x-S/2,r=Math.hypot(u,z);return[2*S+PI*R+R*Math.atan2(u,-z),r-R]}

/* ---------- 画面と光 ---------- */
const cv=$('c'),ren=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
ren.setPixelRatio(Math.min(devicePixelRatio||1,1.75));ren.outputEncoding=T3.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T3.PCFSoftShadowMap;
ren.toneMapping=T3.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
const sc=new T3.Scene(),cam=new T3.PerspectiveCamera(45,1,.3,2600);
sc.fog=new T3.Fog('#d3d8d6',180,1500);
sc.add(new T3.HemisphereLight('#cfe2f5','#6a7048',.38));
const sun=new T3.DirectionalLight('#ffe6c2',2.55);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:10,far:220});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sc.add(sun,sun.target);
const lin=c=>new T3.Color(c).convertSRGBToLinear();
const mat=(c,o)=>new T3.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.85,metalness:0},o));
function tx(img,rx,ry){const t=new T3.Texture(img);t.encoding=T3.sRGBEncoding;t.anisotropy=8;if(rx){t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(rx,ry)}t.needsUpdate=true;return t}
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return tx(c)}
const skyT=tx(IMG.sky),skyG=new T3.SphereGeometry(2200,48,32),skyM=new T3.MeshBasicMaterial({side:T3.BackSide,fog:false,map:skyT,toneMapped:false,depthWrite:false});
const sky=new T3.Mesh(skyG,skyM);sc.add(sky);
{const e=new T3.Scene();e.add(new T3.Mesh(skyG,skyM));const g=new T3.Mesh(new T3.CircleGeometry(900,32),new T3.MeshBasicMaterial({color:lin('#6f7a45')}));g.rotation.x=-PI/2;g.position.y=-4;e.add(g);const pm=new T3.PMREMGenerator(ren);sc.environment=pm.fromScene(e,.02,.1,4000).texture;pm.dispose()}

/* 帯（コースに沿った地面） */
const O={},hash=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(x-i),v=ss(y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
function band(d0,d1,m,o={}){const{nd=1,uv:us=5,hf,mow,seg=420}=o,v=[],uv=[],ix=[],co=[];for(let i=0;i<=seg;i++){const s=i/seg*L;for(let j=0;j<=nd;j++){const d=mix(d0,d1,j/nd);at(s,d,O);v.push(O.x,hf?hf(d,O.y):O.y,O.z);uv.push(s/us,d/us);let k=.86+.28*vn(s/23,d/7);if(mow)k*=Math.floor(s/24)%2?1.07:.93;if(mow&&d<9)k*=mix(.9,1,vn(s/6,d/1.5));co.push(k*(mow&&d<9?1.03:1),k,k*.98);if(i<seg&&j<nd){const a=i*(nd+1)+j,b=a+nd+1;ix.push(a,a+1,b,a+1,b+1,b)}}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(v,3));g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));g.setAttribute('color',new T3.Float32BufferAttribute(co,3));g.setIndex(ix);g.computeVertexNormals();const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)if(nn.getY(i)<0)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));
 const f=g.index.array;for(let i=0;i<f.length;i+=3){const[a,b,c]=[f[i],f[i+1],f[i+2]].map(q=>[v[q*3],v[q*3+2]]);if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0){const t=f[i+1];f[i+1]=f[i+2];f[i+2]=t}}
 const q=new T3.Mesh(g,m);q.receiveShadow=true;sc.add(q);return q}
// 同じ模様のくり返しが見えないよう、大きさの違う2枚を重ねる
const gm=(img,c,o)=>{const m=mat(c,Object.assign({map:tx(img,1,1),vertexColors:true,roughness:1,envMapIntensity:.55},o));m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 tA=mapTexelToLinear(texture2D(map,vUv));vec4 tB=mapTexelToLinear(texture2D(map,vUv.yx*.173+.31));vec4 tC=mapTexelToLinear(texture2D(map,vUv*.031));diffuseColor.rgb*=tA.rgb*(.45+.55*tB.rgb/vec3(.075,.135,.032)*CK)*(.6+.4*tC.rgb/vec3(.075,.135,.032)*CK);'.replace(/CK/g,o&&o.ck||'1.'))};delete m.ck;return m};
const dm2=(img,c)=>mat(c,{map:tx(img,1,1),vertexColors:true,roughness:1,envMapIntensity:.5});
band(0,27,gm(IMG.turf,'#b3b39c'),{nd:12,uv:3.2,mow:1,seg:560});
band(-34,-9,dm2(IMG.dirt,'#ffffff'),{nd:6,uv:4});
band(-9,0,gm(IMG.turf,'#b4ad8c'),{nd:3,uv:4});band(27,46,gm(IMG.turf,'#b4ad8c'),{nd:4,uv:4});
band(-R+.01,-34,gm(IMG.turf,'#bdae84'),{nd:6,uv:6,hf:(d,y)=>d<-60?2:y});
band(46,60,dm2(IMG.dirt,'#d9dce0'),{nd:2,uv:5});band(60,900,gm(IMG.turf,'#a8a07c'),{nd:5,uv:9,seg:200,hf:(d,y)=>d>100?1.6:y});

/* 柵、ハロン棒 */
const dm=new T3.Object3D();
function inst(g,m,n,f,sh){const q=new T3.InstancedMesh(g,m,n);for(let i=0;i<n;i++){dm.scale.set(1,1,1);dm.rotation.set(0,0,0);f(i,dm);dm.updateMatrix();q.setMatrixAt(i,dm.matrix)}q.castShadow=!!sh;q.frustumCulled=false;sc.add(q);return q}
const white=mat('#f3f3ee',{roughness:.38});
{const rg=new T3.CylinderGeometry(.062,.062,1,10);rg.rotateZ(PI/2);for(const d of[-.6,27.4]){const n=Math.floor(L/4);inst(new T3.CylinderGeometry(.035,.035,1.1,7),white,n,(i,o)=>{at(i/n*L,d,O);o.position.set(O.x,O.y+.55,O.z)});
 inst(rg,white,n,(i,o)=>{at((i+.5)/n*L,d,O);o.position.set(O.x,O.y+1.1,O.z);o.rotation.y=Math.atan2(-O.hz,O.hx);o.scale.x=L/n*(d>0&&Math.abs(O.x)>S/2-2?(R+d)/R:1)+.06},1)}}
const pole=(p,d,h,txt)=>{const g=new T3.Group();for(let i=0;i<6;i++){const m=new T3.Mesh(new T3.CylinderGeometry(.1,.1,h/6,14),i%2?white:mat('#c8202b',{roughness:.4}));m.position.y=h/6*(i+.5);m.castShadow=true;g.add(m)}
 const face=new T3.MeshBasicMaterial({map:tex(128,128,(c,w)=>{c.translate(64,64);c.rotate(-PI/2);c.translate(-64,-64);c.fillStyle='#f4f4f0';c.fillRect(0,0,w,w);c.fillStyle='#c8202f';c.font='800 78px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,64,68)})}),b=new T3.Mesh(new T3.CylinderGeometry(.6,.6,.1,28),[mat('#d2222c'),face,face]);b.rotation.set(PI/2,PI/2,0,'YXZ');b.position.y=h+.55;g.add(b);at(P2S(p),d,O);g.position.set(O.x,O.y,O.z);g.rotation.y=Math.atan2(-O.hz,O.hx);sc.add(g)};
for(let r=2;r<=8;r+=2)pole(D-r*100,-1.6,2.6,String(r));pole(D,-1.8,6.2,'G');
at(GOAL,13.5,O);const line=new T3.Mesh(new T3.PlaneGeometry(.3,27),mat('#f2f2ea',{roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));line.rotation.x=-PI/2;line.position.set(O.x,O.y+.03,O.z);line.receiveShadow=true;sc.add(line);

/* スタンド */
{const ct=tx(IMG.crowd,6.2,1.5),cm=mat('#ffffff',{map:ct,emissive:new T3.Color(.3,.3,.32),emissiveMap:ct,side:T3.DoubleSide,roughness:1,envMapIntensity:.6}),w=430,zz=R+62,y0=2;
 const add=(g,m,x,y,z)=>{const q=new T3.Mesh(g,m);q.position.set(x,y,z);sc.add(q);return q};
 const tilt=(z,y,dp,h)=>{const q=add(new T3.PlaneGeometry(w,Math.hypot(dp,h)),cm,0,y+h/2,z+dp/2);q.rotation.order='YXZ';q.rotation.y=PI;q.rotation.x=Math.atan2(dp,h)};
 tilt(zz,y0,16,6);tilt(zz+19,y0+10,15,8);tilt(zz+36,y0+21,13,8);
 const con=mat('#cfccc4',{roughness:.9}),gl=mat('#8fa9bb',{metalness:.85,roughness:.12,map:tex(256,256,(g,a)=>{g.fillStyle='#93a4b0';g.fillRect(0,0,a,a);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=['#5d7486','#6a8192','#506678','#768c9b'][(i*3+j*5+i*j)%4];g.fillRect(i*64+3,j*64+4,58,56)}})});gl.map.wrapS=gl.map.wrapT=T3.RepeatWrapping;gl.map.repeat.set(26,2);
 const cs=(m)=>{m.castShadow=m.receiveShadow=true;return m};
 cs(add(new T3.BoxGeometry(w+6,3.6,3),con,0,y0+8,zz+18));cs(add(new T3.BoxGeometry(w+6,3.2,3),con,0,y0+19.6,zz+35));
 add(new T3.BoxGeometry(w+6,40,16),gl,0,y0+18,zz+58);for(let i=0;i<7;i++)add(new T3.BoxGeometry(w+8,.8,17),con,0,y0+4+i*5.6,zz+58);
 const rf=add(new T3.BoxGeometry(w+20,.9,46),mat('#e6e5e0',{roughness:.6}),0,y0+39,zz+43);rf.rotation.x=.07;for(let i=-10;i<=10;i++){add(new T3.BoxGeometry(.7,40,.7),con,i*21,y0+18,zz+49);const t=add(new T3.BoxGeometry(.4,1.1,44),con,i*21,y0+38,zz+43);t.rotation.x=.07}}
/* ターフビジョン */
{const b=new T3.Group(),t=tex(1024,360,(g,w,h)=>{const a=g.createLinearGradient(0,0,w,0);a.addColorStop(0,'#0c3b22');a.addColorStop(1,'#1f7a43');g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#ffe9a8';g.textAlign='center';g.font='800 150px "M PLUS 1p",sans-serif';g.fillText('有馬記念',w/2,185);g.fillStyle='#fff';g.font='700 62px "M PLUS 1p",sans-serif';g.fillText('芝2500m　16頭　疑似レース',w/2,290)});
 const f=new T3.Mesh(new T3.BoxGeometry(56,20,2),mat('#22282e',{roughness:.5})),s=new T3.Mesh(new T3.PlaneGeometry(53,18),new T3.MeshBasicMaterial({map:t}));s.position.z=1.1;b.add(f,s);for(const x of[-18,18]){const l=new T3.Mesh(new T3.BoxGeometry(2,12,2),mat('#c9c9c4'));l.position.set(x,-15,-.3);b.add(l)}b.position.set(-80,20,40);sc.add(b)}
/* 木（絵を2枚、十字に立てる）と、柵ぎわの観客 */
const flat=(m,f)=>{m.onBeforeCompile=s=>{f&&f(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};return m};
const upN=g=>{const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,.94,.34);return g};
{const tt=tx(IMG.tree),sp=[[],[],[],[],[],[]],put=(x,z,k,v)=>sp[v].push([x,z,k,R01()]),pick=()=>{const a=R01();return a<.48?0:a<.84?1:2};let n=0;
 while(n<900){const s=R01()*L;let d;if(s<S+40||s>L-40){d=190+R01()*170}else d=66+R01()*R01()*230;at(s,d,O);if(O.z>R+30&&Math.abs(O.x)<235)continue;put(O.x,O.z,9+R01()*9,pick());n++}
 for(let i=0;i<0;i++){const s=R01()*L;at(s,-50-R01()*24,O);if(Math.abs(O.x+80)<60&&O.z>10)continue;put(O.x,O.z,2.4+R01()*2.4,R01()*2|0)}
 sp.forEach((q,v)=>{const a=new T3.PlaneGeometry(1,1),b=new T3.PlaneGeometry(1,1);b.rotateY(PI/2);const g=new T3.BufferGeometry();for(const k of['position','normal','uv']){const A=a.attributes[k],B=b.attributes[k];g.setAttribute(k,new T3.BufferAttribute(new Float32Array([...A.array,...B.array]),A.itemSize))}g.setIndex([...a.index.array,...[...b.index.array].map(i=>i+4)]);g.translate(0,.49,0);upN(g);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(v+mix(.015,.985,u.getX(i)))/6);
  const m=inst(g,flat(mat('#e6e8df',{map:tt,alphaTest:.42,side:T3.DoubleSide,roughness:1,envMapIntensity:.5})),q.length,(i,o)=>{const p=q[i];o.position.set(p[0],1.3,p[1]);o.scale.set(p[2],p[2]*(v<3?1.05:1.25),p[2]);o.rotation.y=p[3]*PI});q.forEach((p,i)=>m.setColorAt(i,new T3.Color().setScalar(.62+p[3]*.4)))})}
const yaw={value:0};
{const g=upN(new T3.PlaneGeometry(.75,1.75)),n=1500,vv=new Float32Array(n),m=mat('#ffffff',{map:tx(IMG.people),alphaTest:.5,side:T3.DoubleSide,roughness:1,envMapIntensity:.6});g.translate(0,.87,0);
 flat(m,s=>{s.uniforms.yaw=yaw;s.vertexShader='uniform float yaw;attribute float pv;\n'+s.vertexShader.replace('#include <uv_vertex>','vUv=vec2((uv.x+pv)/12.,uv.y);').replace('#include <begin_vertex>','vec3 transformed=vec3(position.x*cos(yaw),position.y,-position.x*sin(yaw));')});
 for(let i=0;i<n;i++)vv[i]=R01()*12|0;g.setAttribute('pv',new T3.InstancedBufferAttribute(vv,1));inst(g,m,n,(i,o)=>{const r=R01();o.position.set(-212+R01()*424,0,R+48.5+r*r*9);const q=inv(o.position.x,o.position.z);o.position.y=hgt(q[0]);const k=.9+R01()*.16;o.scale.set(k,k,k)});
 inst(new T3.CylinderGeometry(.03,.03,1.1,6),white,216,(i,o)=>{o.position.set(-215+i*2,hgt(S/2+215-i*2)+.55,R+47.6)});inst(new T3.BoxGeometry(2,.06,.06),white,216,(i,o)=>{o.position.set(-214+i*2,hgt(S/2+214-i*2)+1.1,R+47.6)})}
/* 芝の葉（カメラの近くだけ） */
const GW=30,GN=20000,gOff=new Float32Array(GN*4),gJ=new Float32Array(GN*2),gC=new Int32Array(GN*2).fill(1e9),gU={value:new T3.Vector3()};let grass;
{const v=[],c=[],nn=[];for(let k=0;k<5;k++){const a=R01()*6.3,x=(R01()-.5)*.26,z=(R01()-.5)*.26,h=.035+R01()*.045,w=.0055+R01()*.004,lx=(R01()-.5)*.06,lz=(R01()-.5)*.06,t=R01();v.push(x-Math.cos(a)*w,0,z-Math.sin(a)*w,x+Math.cos(a)*w,0,z+Math.sin(a)*w,x+lx,h,z+lz);const b=lin(t<.8?'#45662b':'#6c7038'),e=lin(t<.8?'#7f9a48':'#a29a5c');c.push(b.r,b.g,b.b,b.r,b.g,b.b,e.r,e.g,e.b);for(let q=0;q<3;q++)nn.push(0,1,0)}
 const g=new T3.InstancedBufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(v,3));g.setAttribute('color',new T3.Float32BufferAttribute(c,3));g.setAttribute('normal',new T3.Float32BufferAttribute(nn,3));g.setAttribute('off',new T3.InstancedBufferAttribute(gOff,4).setUsage(T3.DynamicDrawUsage));g.instanceCount=GN;
 for(let i=0;i<GN;i++){gJ[i*2]=R01()*GW;gJ[i*2+1]=R01()*GW}
 const m=mat('#ffffff',{vertexColors:true,side:T3.DoubleSide,roughness:1,envMapIntensity:.55});flat(m,s=>{s.uniforms.gc=gU;s.vertexShader='uniform vec3 gc;attribute vec4 off;\n'+s.vertexShader.replace('#include <begin_vertex>','float gk=off.w*(1.-smoothstep(9.5,14.5,distance(off.xz,gc.xz)));vec3 transformed=position*gk+off.xyz;')});
 grass=new T3.Mesh(g,m);grass.frustumCulled=false;grass.receiveShadow=true;sc.add(grass)}
const gd=new T3.Vector3();
function moveGrass(){cam.getWorldDirection(gd);const l=Math.hypot(gd.x,gd.z)||1,cx=cam.position.x+gd.x/l*11,cz=cam.position.z+gd.z/l*11;const q=inv(cam.position.x,cam.position.z);grass.visible=lowq<1&&cam.position.y-hgt(q[0])<8;if(!grass.visible)return;gU.value.set(cx,0,cz);let ch=0;
 for(let i=0;i<GN;i++){const a=Math.floor((cx-gJ[i*2])/GW+.5),b=Math.floor((cz-gJ[i*2+1])/GW+.5);if(a!==gC[i*2]||b!==gC[i*2+1]){gC[i*2]=a;gC[i*2+1]=b;const x=a*GW+gJ[i*2],z=b*GW+gJ[i*2+1],p=inv(x,z);gOff[i*4]=x;gOff[i*4+1]=hgt(p[0])-.012;gOff[i*4+2]=z;gOff[i*4+3]=p[1]>.1&&p[1]<27||p[1]>-8.8&&p[1]<0||p[1]>27&&p[1]<45?.7+hash(i,3)*.7:0;ch=1}}
 if(ch)grass.geometry.attributes.off.needsUpdate=true}
/* 発馬機 */
const gate=new T3.Group();{const gmt=mat('#2c6e47',{roughness:.45}),w=1.25;for(let i=0;i<=16;i++){for(const y of[.55,1.25,1.95]){const m=new T3.Mesh(new T3.BoxGeometry(3.2,.5,.09),y===1.25?white:gmt);m.position.set(-1.6,y,i*w);gate.add(m)}for(const x of[-3.1,0]){const c=new T3.Mesh(new T3.CylinderGeometry(.06,.06,2.8,8),gmt);c.position.set(x,1.4,i*w);gate.add(c)}}
 const top=new T3.Mesh(new T3.BoxGeometry(3.3,.42,16*w+.4),gmt);top.position.set(-1.55,2.95,8*w);gate.add(top);
 H.forEach((h,i)=>{const p=new T3.Mesh(new T3.PlaneGeometry(.8,.45),new T3.MeshBasicMaterial({map:numTex(h)}));p.rotation.y=PI/2;p.scale.x=-1;p.position.set(.12,2.95,(i+.5)*w);gate.add(p)});
 at(P2S(0),0,O);gate.position.set(O.x+O.hx*.35,O.y,O.z);gate.rotation.y=Math.atan2(-O.hz,O.hx);gate.scale.z=-1;gate.traverse(m=>{if(m.isMesh){m.castShadow=true;m.material.side=T3.DoubleSide}});sc.add(gate)}
function numTex(h){return h.tex||(h.tex=tex(128,72,(g,w,b)=>{g.fillStyle=WK[h.w][0];g.fillRect(0,0,w,b);g.strokeStyle='#0008';g.lineWidth=5;g.strokeRect(2,2,w-4,b-4);g.fillStyle=WK[h.w][1];g.font='800 58px "M PLUS 1p",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(h.no,w/2,b/2+4)}))}

/* ---------- 馬（1枚の皮に骨を入れて動かす。形は horse.js） ---------- */
const dec=(b,T)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)};
const geo=o=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(Float32Array.from(dec(o.p,Int16Array),x=>x/8000),3));g.setAttribute('normal',new T3.BufferAttribute(Float32Array.from(dec(o.n,Int8Array),x=>x/127),3));g.setIndex(new T3.BufferAttribute(dec(o.i,Uint16Array),1));return g};
const gH=geo(HORSE.h),gJk=geo(HORSE.j),gCl=geo(HORSE.c),hc=dec(HORSE.h.c,Uint8Array),ho=dec(HORSE.h.o,Uint8Array);
gH.setAttribute('skinIndex',new T3.BufferAttribute(dec(HORSE.h.j,Uint8Array),4));gH.setAttribute('skinWeight',new T3.BufferAttribute(dec(HORSE.h.w,Uint8Array),4,true));gCl.setAttribute('uv',new T3.BufferAttribute(dec(HORSE.c.u,Uint16Array),2,true));
const BI={};HORSE.bones.forEach((b,i)=>BI[b[0]]=i);
//          体        脚先       毛        体の下側
const COAT={'青鹿':['#2e1f18','#0d0a09','#0c0a09'],'黒鹿':['#4b2a1a','#120d0b','#100c0a'],'鹿':['#643520','#17100c','#130d0a'],'栗':['#7b4024','#683619','#875029'],'芦':['#a3a19d','#63605c','#85827d']};
const cloneG=(g,col)=>{const q=new T3.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);q.setAttribute('color',new T3.BufferAttribute(col,3));q.boundingSphere=new T3.Sphere(new T3.Vector3(.2,1.2,0),2.4);return q};
const coatM=new T3.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.5,metalness:0,envMapIntensity:.7,side:T3.DoubleSide});
// 皮のこまかい凹凸と、光の当たる角度でのつや
coatM.onBeforeCompile=s=>{s.vertexShader='varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;');s.fragmentShader='varying vec3 vR;\nfloat h3(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.55);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat nA=n3(vR*9.),nB=n3(vR*vec3(38.,60.,60.));diffuseColor.rgb*=.84+.2*nA+.12*nB;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(nB-.5)*.22+(nA-.5)*.16,.25,1.);')};
// 騎手：服・ズボン・ブーツの境目は、画面の1点ごとに近い部位を選んでくっきり分ける
const gUp=geo(HORSE.u),gFo=geo(HORSE.f);for(const[g,o]of[[gJk,HORSE.j],[gUp,HORSE.u],[gFo,HORSE.f]]){const a=new T3.InterleavedBuffer(dec(o.c,Uint8Array),8);g.setAttribute('kA',new T3.InterleavedBufferAttribute(a,4,0,true));g.setAttribute('kB',new T3.InterleavedBufferAttribute(a,4,4,true))}gJk.boundingSphere=new T3.Sphere(new T3.Vector3(.2,1.9,0),1.2);
const gRn=new T3.CylinderGeometry(.0065,.0065,1,5),mRn=mat('#21130d',{roughness:.6}),mJ=new T3.Matrix4();
// ムチ：柄、しなる軸、先の平たい部分
const gWh=(()=>{const a=new T3.CylinderGeometry(.0065,.012,.60,7),b=new T3.BoxGeometry(.034,.15,.010),c=new T3.CylinderGeometry(.016,.017,.13,8);a.translate(0,.27,0);b.translate(0,.62,0);c.translate(0,-.02,0);const P=[],N=[],I=[];let o=0;for(const g of[a,b,c]){P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);I.push(...[...g.index.array].map(i=>i+o));o+=g.attributes.position.count}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setIndex(I);return g})(),mWh=mat('#15110f',{roughness:.45});
const jMat=cs=>{const m=new T3.MeshStandardMaterial({roughness:.5,envMapIntensity:.8});m.onBeforeCompile=s=>{s.uniforms.kc={value:cs};s.vertexShader='attribute vec4 kA,kB;varying vec4 vA,vB;varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvA=kA;vB=kB;vR=position;');
 s.fragmentShader='uniform vec3 kc[7];varying vec4 vA,vB;varying vec3 vR;float kr;\n'+s.fragmentShader.replace('#include <color_fragment>',`float km=vA.x;vec3 k=kc[0];kr=.62;if(vA.y<km){km=vA.y;k=kc[1];kr=.6;}if(vA.z<km){km=vA.z;k=kc[2];kr=.32;}if(vA.w<km){km=vA.w;k=kc[3];kr=.6;}if(vB.x<km){km=vB.x;k=kc[4];kr=.3;}if(vB.y<km){km=vB.y;k=kc[5];kr=.12;}if(vB.z<km){km=vB.z;k=kc[6];kr=.6;}
 if(kr>.55){float w=sin(vR.x*46.+sin(vR.y*31.)*2.2+vR.z*24.)*sin(vR.y*38.+vR.x*17.+vR.z*9.);k*=.93+.11*w;}diffuseColor.rgb=k;`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=kr;')};return m};
H.forEach((h,i)=>{const c=COAT[h.coat].map(lin),P=gH.attributes.position.array,N=gH.attributes.normal.array,n=hc.length,col=new Float32Array(n*3),bay=h.coat!=='栗'&&h.coat!=='芦',tk=lin('#21130d'),wh=lin('#dedcd4'),hoof=lin('#2b2521'),q=new T3.Color(),dk=lin('#1b1412');
 for(let k=0;k<n;k++){const x=P[k*3],y=P[k*3+1],z=P[k*3+2];if(hc[k]===0){q.copy(c[0]);const leg=ss((.80-y)/.30);q.lerp(c[1],bay?leg:leg*.55);q.multiplyScalar(1-.50*ho[k]/255);if(x<.95)q.multiplyScalar(1+.18*N[k*3+1]*(1-leg));
   if(x>1.38)q.lerp(dk,ss((x-1.40)/.2)*(h.coat==='芦'?.5:.72));if(h.coat==='芦'){const m=vn(x*13+7,y*13+z*9);q.multiplyScalar(.72+.42*m)}if(y<.075)q.copy(hoof)}
  else if(hc[k]===1){q.copy(c[2]).multiplyScalar(.75+.6*hash(k>>3,i))}else if(hc[k]===2)q.setRGB(.004,.003,.003);else q.copy(hc[k]===3?tk:wh);col.set([q.r,q.g,q.b],k*3)}
 const g=new T3.Group(),B=HORSE.bones.map(b=>{const o=new T3.Bone();o.rotation.order='ZYX';return o});HORSE.bones.forEach((b,k)=>{const p=b[1];if(p>=0){const a=HORSE.bones[p];B[k].position.set(b[2]-a[2],b[3]-a[3],b[4]-a[4]);B[p].add(B[k])}else B[k].position.set(b[2],b[3],b[4])});
 const m=new T3.SkinnedMesh(cloneG(gH,col),coatM);m.add(B[0]);m.castShadow=m.receiveShadow=true;g.add(m);m.updateMatrixWorld(true);m.bind(new T3.Skeleton(B));
 const cs=[lin(WK[h.w][0]),lin('#ecebe4'),lin('#15110f'),lin('#c58e6b'),lin(WK[h.w][0]),lin('#0b0c0e'),lin('#1b1b1d')].map(c=>new T3.Vector3(c.r,c.g,c.b));
 const jm=jMat(cs),j=new T3.Mesh(gJk,jm),wp=new T3.Mesh(gWh,mWh),arm=[-1,1].map(()=>[gUp,gFo].map(g=>{const m=new T3.Mesh(g,jm);m.castShadow=m.receiveShadow=true;j.add(m);return m}));wp.castShadow=true;j.add(wp);const rn=[-1,1].map(()=>{const m=new T3.Mesh(gRn,mRn);j.add(m);return m});j.castShadow=j.receiveShadow=true;j.position.set(0,-1.3,0);B[0].add(j);
 const ct=tex(512,1024,(a,w,b)=>{a.fillStyle='#f1f0ea';a.fillRect(0,0,w,b);const f=()=>{a.fillStyle='#14181f';a.textAlign='center';a.textBaseline='middle';a.font='800 230px "M PLUS 1p",sans-serif';a.fillText(h.no,w/2,300);a.font='800 46px "M PLUS 1p",sans-serif';a.fillText(h.name,w/2,440,470);a.fillRect(0,496,w,9)};a.save();a.translate(0,b/2);f();a.restore();a.save();a.translate(w,b/2);a.rotate(PI);f();a.restore()});ct.flipY=false;ct.needsUpdate=true;
 const cl=new T3.Mesh(gCl,mat('#ffffff',{map:ct,side:T3.DoubleSide,roughness:.9}));cl.castShadow=cl.receiveShadow=true;cl.position.set(0,-1.3,0);B[0].add(cl);
 const sp=new T3.Sprite(new T3.SpriteMaterial({map:numTex(h),toneMapped:false}));g.add(sp);
 Object.assign(h,{arm,rn,hd:[new T3.Vector3(),new T3.Vector3()],wh:wp,we:0,dr:0,g,B,j,sp,i,ph:R01(),by:0});sc.add(g)});
/* 走る動き：関節の角度を1完歩ぶん決めて、なめらかにつなぐ */
const curve=k=>{const n=k.length,T=new Float32Array(65);for(let q=0;q<=64;q++){const t=q/64;let i=0;while(i<n-1&&k[i+1][0]<=t)i++;const g=a=>{const m=mod(a,n),f=Math.floor(a/n);return[k[m][0]+f,k[m][1]]};const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2),u=(t-p1[0])/(p2[0]-p1[0]),w=p2[0]-p1[0],m1=(p2[1]-p0[1])/(p2[0]-p0[0])*w,m2=(p3[1]-p1[1])/(p3[0]-p1[0])*w,a=u*u,b=a*u;T[q]=(2*b-3*a+1)*p1[1]+(b-2*a+u)*m1+(-2*b+3*a)*p2[1]+(b-a)*m2}return x=>{x=mod(x,1)*64;const i=x|0;return mix(T[i],T[i+1],x-i)}};
const KF=[[[0,.52],[.12,.02],[.24,-.52],[.40,-.42],[.60,.26],[.80,.74],[.92,.68]],[[0,.02],[.12,.0],[.24,-.10],[.42,.30],[.60,.62],[.80,.22],[.92,.03]],[[0,.02],[.12,.05],[.24,-.05],[.40,-1.15],[.56,-1.62],[.74,-1.0],[.88,-.12]],[[0,.0],[.11,.62],[.24,-.05],[.40,-.95],[.58,-1.05],[.78,-.5],[.92,.05]]].map(curve);
const KH=[[[0,.62],[.12,.10],[.25,-.42],[.40,-.30],[.60,.36],[.80,.74],[.92,.72]],[[0,-.12],[.12,-.10],[.25,-.12],[.42,-.62],[.60,-.78],[.80,-.48],[.92,-.20]],[[0,.10],[.12,.10],[.25,-.42],[.42,.62],[.60,.98],[.80,.40],[.92,.12]],[[0,.0],[.12,.60],[.25,-.15],[.42,-.95],[.60,-1.0],[.80,-.5],[.92,.0]]].map(curve);
const LEG=[['L',1,0],['R',1,.09],['L',0,.40],['R',0,.52]].map(([s,hind,o])=>({o,K:hind?KH:KF,b:(hind?['hu','ha','hc','hp']:['fu','fa','fc','fp']).map(n=>BI[n+s])}));
const G16=.18;
/* 騎手の腕：肩から手までをひじで折る。直線では手綱をしごき、ムチを入れる */
const X1=new T3.Vector3(1,0,0),Y1=new T3.Vector3(0,1,0),vS=new T3.Vector3(),vT=new T3.Vector3(),vE=new T3.Vector3(),vD=new T3.Vector3(),vP=new T3.Vector3(),vW=new T3.Vector3(),[LU,LF]=HORSE.arm;
const stroke=u=>u<.30?0:u<.44?ss((u-.30)/.14):u<.54?1:1-ss((u-.54)/.40);
function arms(h,ph,a){const on=mode==='run'&&h.p>h.wS&&h.p<D,n=Math.floor(ph-h.wO),u=mod(ph-h.wO,1),hit=on&&mod(n,h.wN+2)<h.wN;h.we=mix(h.we,hit?1:0,.13);const drv=mode==='run'?ss((h.p-2120)/90)*(h.p<D+8?1:.3):0,pu=-Math.sin(ph*2*PI+.9)*(.022+.098*drv)*a,q=stroke(u);h.dr=mix(h.dr,drv,.08);
 h.arm.forEach((m,k)=>{const z=k?1:-1,w=z===h.wZ?h.we:0;vS.set(.30,2.09,.155*z);vT.set(.655+pu,1.835-.03*drv+pu*.2,.09*z);if(w>0){vP.set(mix(.06,-.02,q),mix(2.33,1.80,q),mix(.43,.42,q)*z);vT.lerp(vP,w)}
  vD.copy(vT).sub(vS);const l=Math.min(vD.length(),LU+LF-.004);vD.normalize();vT.copy(vS).addScaledVector(vD,l);const c=(LU*LU+l*l-LF*LF)/(2*LU*l),s=Math.sqrt(Math.max(0,1-c*c));vP.set(-.25,-.75+.55*w,(.55+.3*w)*z);vP.addScaledVector(vD,-vP.dot(vD)).normalize();vE.copy(vS).addScaledVector(vD,LU*c).addScaledVector(vP,LU*s);
  m[0].position.copy(vS);m[0].quaternion.setFromUnitVectors(X1,vP.copy(vE).sub(vS).normalize());h.hd[k].copy(vT);m[1].position.copy(vE);m[1].quaternion.setFromUnitVectors(X1,vP.copy(vT).sub(vE).normalize());
  if(z===h.wZ){vW.set(-.45,-.80,.30*z);if(w>0){vP.set(mix(-.35,-.92,q),mix(.90,-.52,q),mix(.22,-.34,q)*z);vW.lerp(vP,w)}h.wh.position.copy(vT);h.wh.quaternion.setFromUnitVectors(Y1,vW.normalize())}});
 if(hit&&h.we>.6&&u>=.42&&h.wL!==n){h.wL=n;whipSnd(h)}
 h.j.rotation.x=h.we*.05*h.wZ;// 上体を沈め、ひざを支点に前へ押し込む
 const an=-.10*h.dr-pu*.95*h.dr,px=.05,py=1.42,c=Math.cos(an),s=Math.sin(an);h.j.rotation.z+=an;h.j.position.x+=px-(px*c-py*s);h.j.position.y+=py-(px*s+py*c)-.03*h.dr;
 // 手綱：馬の首の動く点と、手をつなぐ
 h.j.updateMatrix();mJ.copy(h.j.matrix).invert();const n1=h.B[1],n2=h.B[2];n1.updateMatrix();n2.updateMatrix();
 h.rn.forEach((m,k)=>{const z=k?1:-1;vP.set(.14,.04,.115*z).applyMatrix4(n2.matrix).applyMatrix4(n1.matrix);vW.set(.48,.28,.115*z).applyMatrix4(n1.matrix);vP.add(vW).multiplyScalar(.5).applyMatrix4(mJ);vT.copy(h.hd[k]);if(z===h.wZ)vT.lerp(h.hd[1-k],Math.min(1,h.we*1.6));vD.copy(vP).sub(vT);m.position.copy(vT).addScaledVector(vD,.5);m.scale.y=vD.length();m.quaternion.setFromUnitVectors(Y1,vD.normalize())})}
function gallop(h,ph,a){const B=h.B,w=2*PI,t=ph*w,rt=a*.055*Math.sin(t+3.6);let mn=9,st=0;
 for(const l of LEG){const u=ph-l.o;let r=rt,x=B[l.b[0]].position.x,y=B[l.b[0]].position.y,c=Math.cos(rt),s=Math.sin(rt);let px=x*c-y*s,py=x*s+y*c;for(let k=0;k<4;k++){const q=a*l.K[k](u);B[l.b[k]].rotation.z=q;r+=q;const n=k<3?B[l.b[k+1]].position:{x:.075,y:-.178};c=Math.cos(r);s=Math.sin(r);py+=n.x*s+n.y*c}if(py<mn)mn=py;if(mod(u,1)<.27)st=1}
 const tg=a?clamp(-1.3-mn,-.13,.10):0;h.by=st||!a?mix(h.by,tg,.55):mix(h.by,.05,.12);B[0].position.y=1.3+h.by*Math.min(1,a*1.5);B[0].rotation.z=rt;
 const nk=a*(-.27-.04*h.dr+(.10+.085*h.dr)*Math.sin(t+.9));B[1].rotation.z=nk*.65+(a?0:h.idle||0);B[2].rotation.z=nk*.5;B[3].rotation.z=-nk*.55+a*.12;B[4].rotation.z=-a*(.80+.10*Math.sin(t));B[5].rotation.z=-a*(.30+.16*Math.sin(t-1));B[4].rotation.y=a*.05*Math.sin(t*.5);
 h.j.rotation.z=-rt*.8;h.j.position.set(a*.02*Math.sin(t+1),-1.3-h.by*.55+a*.015*Math.sin(t+2),0);arms(h,ph,a)}
/* はね上がる芝 */
const CN=420,cP=new Float32Array(CN*3).fill(-99),cV=new Float32Array(CN*3),cL=new Float32Array(CN),cG=new T3.BufferGeometry();cG.setAttribute('position',new T3.BufferAttribute(cP,3).setUsage(T3.DynamicDrawUsage));{const c=new Float32Array(CN*3);for(let i=0;i<CN;i++){const q=lin(['#3a4a20','#4a3a26','#5b6b30','#33291c'][i%4]);c.set([q.r,q.g,q.b],i*3)}cG.setAttribute('color',new T3.BufferAttribute(c,3))}
const clod=new T3.Points(cG,new T3.PointsMaterial({size:.075,vertexColors:true}));clod.frustumCulled=false;sc.add(clod);let cI=0;
function clods(dt,sp){for(let i=0;i<CN;i++)if(cL[i]>0){cL[i]-=dt;cV[i*3+1]-=9.8*dt;for(let k=0;k<3;k++)cP[i*3+k]+=cV[i*3+k]*dt;if(cL[i]<=0)cP[i*3+1]=-99}
 if(sp>4)for(const h of H)if(h.g.position.distanceToSquared(cam.position)<1600&&R01()<dt*(r.B>2180?26:13))for(let k=0;k<2;k++){const i=cI=(cI+1)%CN,b=h.g.position,x=-.9+R01()*.4,z=(R01()-.5)*.4;cP.set([b.x+h.hx*x-h.hz*z,b.y+.05,b.z+h.hz*x+h.hx*z],i*3);const v=sp*(.25+R01()*.35);cV.set([h.hx*v+(R01()-.5)*1.4,1.4+R01()*2.4,h.hz*v+(R01()-.5)*1.4],i*3);cL[i]=.8}
 cG.attributes.position.needsUpdate=true}
let lowq=0,labels=true;

/* ---------- レースの中身 ---------- */
// 好走率ナビの直前好走率（%）馬番1〜16。2026-12-27 11:58 のオッズで計算したもの
const RATE=[41.0,42.7,4.3,4.5,11.6,4.2,8.4,27.0,3.3,34.3,36.2,4.2,26.6,16.6,14.8,20.4];
// 1着は、単勝オッズから出した勝率で引く（2022〜24年で決めた式を、2025年以降のレースで確かめたもの）
const mkWP=()=>{const q=H.map(h=>Math.pow(h.odds,-1.04)),s=q.reduce((a,b)=>a+b);return q.map(x=>x/s)};let WP=mkWP();
// 2着と3着は、「3着以内」の割合が好走率と同じになる強さを逆算して引く
const mkW=()=>{const n=16,k=3/RATE.reduce((a,b)=>a+b),g=RATE.map((x,i)=>Math.max(x*k-WP[i],.002));let w=g.slice(),T=w.reduce((a,b)=>a+b);w=w.map(x=>x/T);for(let t=0;t<120;t++){const q=Array(n).fill(0);for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(b!==a){const B=WP[a]*w[b]/(1-w[a]);q[b]+=B;for(let c=0;c<n;c++)if(c!==a&&c!==b)q[c]+=B*w[c]/(1-w[a]-w[b])}w=w.map((x,i)=>x*Math.pow(g[i]/q[i],.8));T=w.reduce((a,b)=>a+b);w=w.map(x=>x/T)}return w};let W=mkW(),str=W.map(w=>Math.log(w));const gum=()=>-Math.log(-Math.log(R01()||1e-9));
const draw=()=>{let u=R01(),k=0;while(k<15&&(u-=WP[k])>0)k++;const o=str.map((s,i)=>({i,v:s+gum()})).filter(x=>x.i!==k).sort((a,b)=>b.v-a.v);return[{i:k,v:o[0].v-Math.log(1-R01()*.999)},...o]};
let r=null,mode='idle',view='tv',spd='d',pick=1,shot='',tally={n:0,win:{}};
function setup(){const o=draw(),TT=151.2+R01()*2.4,tau=2.2,v=D/(TT-tau);r={t:0,B:0,TT,tau,v,o,sayN:0};
 let last=0;o.forEach((x,k)=>{const h=H[x.i];let g=k?(o[0].v-x.v)*.3:0;g=k?Math.min(Math.max(g,last+.012+R01()*.03),3.6+k*.03):0;last=g;h.gap=g;h.fin=g*v;h.rk=k+1});
 [...H].map(h=>({h,q:h.pos+(R01()-.5)*4.5})).sort((a,b)=>a.q-b.q).forEach((x,k)=>{const h=x.h;h.lagE=k*1.55+(k?1.2:0)+R01()*.8;h.a=mix(1700,1960,k/15)+R01()*160;h.fan=Math.min(11,Math.floor(R01()*5+k*.45));h.wv=R01()*6;h.p=0;h.slot=h.i;h.d=1.2+h.i*1.25;h.done=false;h.wZ=R01()<.72?1:-1;h.wS=2195+R01()*70+(R01()<.12?400:0);h.wO=R01();h.wN=3+(R01()*2|0);h.we=0;h.dr=0;h.wL=-1})}
const Bof=t=>{if(t<=0)return 0;const e=r.TT+4;if(t<e)return r.v*(t-r.tau*(1-Math.exp(-t/r.tau)));return D+r.v*4+r.v*5*(1-Math.exp(-(t-e)/5))};
function step(dt){r.t+=dt;const B=r.B=Bof(r.t);
 for(const h of H){const e=h.lagE*ss(B/420)+.5*Math.sin(B/70+h.wv)*ss(B/300),f=h.fin;h.p=Math.max(0,B-mix(e,f,ss((B-h.a)/(2470-h.a))))}
 const od=[...H].sort((a,b)=>b.p-a.p),used=[];
 for(const h of od){if(h.p<70){used.push(h);continue}const mn=B>2160&&B<2560?Math.round(h.fan*ss((B-2160)/140)):0;const free=s=>!used.some(q=>Math.abs(q.p-h.p)<3.3&&q.slot===s);let s=mn;while(!free(s))s++;if(s!==h.slot&&Math.abs(s-h.slot)<=1&&free(h.slot)&&h.slot>=mn&&R01()<.97)s=h.slot;h.slot=s;used.push(h)}
 for(const h of H){const g=1.2+h.slot*1.25,m=2.2*dt;h.d+=clamp(g-h.d,-m,m)}
 r.od=od}
const NOSE=1.66;
function place(h){at(P2S(h.p-NOSE),h.d,O);h.g.position.set(O.x,O.y,O.z);h.g.rotation.y=Math.atan2(-O.hz,O.hx);h.hx=O.hx;h.hz=O.hz}

/* ---------- カメラ ---------- */
const E1=new T3.Vector3(),L1=new T3.Vector3(),A={};
let sm=null;
function setCam(a,ref,cut){if(cut||!sm)sm=a.map((x,i)=>i===0||i===3?x-ref:x);else a.forEach((x,i)=>sm[i]=mix(sm[i],i===0||i===3?x-ref:x,.07));let[ep,ed,eh,lp,ld,lh,hw]=sm;ep+=ref;lp+=ref;at(P2S(ep),ed,A);E1.set(A.x,A.y+eh,A.z);at(P2S(lp),ld,A);L1.set(A.x,A.y+lh,A.z);const dist=E1.distanceTo(L1),as=cam.aspect;let f=2*Math.atan(hw/dist/as)*180/PI;f=clamp(f,12,66);
 cam.fov=f;cam.position.copy(E1);cam.lookAt(L1);cam.updateProjectionMatrix()}
function camera(){const foc=H[pick-1];let s,a;
 const od=r.od||H,lead=od[0].p,m=od.slice(0,8).reduce((x,h)=>x+h.p,0)/8,tall=cam.aspect<.9,B=lead,mid=(lead+od[15].p)/2;
 H.forEach(h=>{h.j.visible=true;h.sp.visible=labels});
 if(mode==='idle'){const t=performance.now()/9000;s='idle';H.forEach(h=>h.sp.visible=false);a=[13+2*Math.sin(t),10+5*Math.cos(t*.8),3,-1,10,1.4,tall?7:12]}
 else if(mode==='end'){const w=H[r.o[0].i];s='win';a=[w.p+9,w.d+5,2.7,w.p-.6,w.d+(tall?0:1),tall?-.6:1.4,tall?3.4:7]}
 else if(view==='chase'){s='chase'+pick;a=[foc.p-11,foc.d+.6,4.3,foc.p+9,foc.d*.8+1,1.2,tall?6.5:12]}
 else if(view==='jock'){s='jock'+pick;foc.j.visible=false;foc.sp.visible=false;a=[foc.p-3,foc.d+.1,3,foc.p+7,foc.d,1.35,tall?6:11]}
 else if(view==='sky'){s='sky';a=[mid-22,28,32,mid,5,0,tall?15:26]}
 else if(B<90){s='st';a=[B+13,17,3.4,B-3,9,1.3,tall?7:12]}
 else if(B<430){s='s1';a=[m+5,30,5.5,m+1,4,1.2,tall?8.5:18]}
 else if(B<800){s='s2';a=[lead+17,12,3.6,lead-6,3.5,1.3,tall?6.5:11]}
 else if(B<1150){s='s3';a=[mid-18,26,23,mid,5,0,tall?15:23]}
 else if(B<1560){s='s4';a=[m+4,28,4.5,m,4,1.2,tall?8.5:18]}
 else if(B<1900){s='s5';a=[lead+15,14,4,lead-7,4,1.3,tall?7:12]}
 else if(B<2180){s='s6';a=[lead+20,24,11,lead-7,5,.8,tall?9:15]}
// 最後の直線：①前を低く並走 ②内ラチ側から並走（後ろをスタンドが流れる） ③地面すれすれで待ち受け ④ゴール板
 else{const dd=(od[0].d+od[1].d+od[2].d)/3;
  if(B<2275){s='s7';a=[lead+7.5,dd+3.6,1.15,lead-4,dd-.6,1.45,tall?3.6:7.5]}
  else if(B<2372){s='s8';const q=lead-Math.min(1.6,(lead-od[2].p)*.4);a=[q+2.2,-3.6,1.75,q-.8,dd,1.5,tall?3.6:7]}
  else if(B<2438){s='s9';a=[2453,dd+3.2,1.9,lead-2,dd-.4,1.1,tall?3.4:6.5]}
  else{s='g';a=[D+4,25,2.6,clamp(m+2,D-60,D+38),4.5,1.3,tall?6:10.5]}}
 setCam(a,s==='g'||s==='s9'?D:view==='chase'||view==='jock'?foc.p:lead,s!==shot);shot=s;
 if(mode==='run'){const k=({s7:1,s8:.75,s9:.55*ss((B-2385)/45),jock:.9,chase:.5})[s.replace(/^(jock|chase)\d+$/,'$1')]||0;if(k){const t=r.t*(1+k);cam.position.y+=k*(.035*Math.sin(t*14.6)+.018*Math.sin(t*31.3));cam.rotation.z+=k*.0055*Math.sin(t*11.7+1);cam.rotation.x+=k*(.0045*Math.sin(t*23.1)+.003*Math.sin(t*41));cam.rotation.y+=k*.004*Math.sin(t*17.9)}}

 const c=view==='chase'||view==='jock'?foc.p+8:mode==='idle'?0:mode==='end'?H[r.o[0].i].p:s==='g'?D-6:lead-9;at(P2S(c),6,A);sun.target.position.set(A.x,A.y,A.z);sun.position.set(A.x-62,A.y+58,A.z+52);sky.position.set(cam.position.x,0,cam.position.z);yaw.value=Math.atan2(cam.position.x-A.x,cam.position.z-A.z-60);moveGrass();
 for(const h of H){const k=clamp(cam.position.distanceTo(h.g.position)/20,.3,1);h.sp.scale.set(.78*k,.44*k,1);h.sp.position.y=2.62+.3*k}}

/* ---------- 表示 ---------- */
const ord=$('order');ord.innerHTML=H.map(chip).join('');const chips=[...ord.children];
function hud(){const od=r.od||H,w=ord.clientWidth,st=Math.min(30,(w-20)/15);od.forEach((h,k)=>chips[h.i].style.transform=`translateX(${k*st}px)`);
 const rem=Math.max(0,Math.ceil(D-od[0].p));$('left').firstChild.data=rem?rem+'m':'ゴール';
 const B=od[0].p,a=od[0].name,b=od[1].name;const L=[[0,'スタートしました'],[160,()=>`先頭は${a}、2番手に${b}`],[620,()=>`1周目のスタンド前。先頭は${a}`],[1000,()=>`1コーナーから2コーナーへ。${a}が引っぱります`],[1420,()=>`向こう正面。後方には${od[15].name}`],[1800,()=>`3コーナーへ。${b}も差がありません`],[2060,()=>`4コーナー。先頭は${a}`],[2195,()=>`直線に入りました。${a}と${b}`],[2325,()=>`最後の坂。${a}が先頭`],[2440,()=>`${a}か、${b}か`],[2500,()=>`${H[r.o[0].i].name}が1着でゴール`]];
 let k=L.length-1;while(k&&B<L[k][0])k--;if(k!==r.sayN||!r.said){r.sayN=k;r.said=1;if(cast&&window.VOICE)return;const x=L[k][1];$('say').textContent=typeof x==='string'?x:x()}}
const mg=(g)=>g<.03?'ハナ':g<.06?'アタマ':g<.1?'クビ':g<.14?'半馬身':g<.21?'1馬身':(Math.round(g/.17*2)/2).toString().replace(/\.5$/,'馬身半').replace(/^(\d+)$/,'$1馬身');
const tm2=t=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')}`;
const NOTE='<p>着順は毎回くじ引きです。1着の割合は単勝オッズから、3着以内の割合は好走率から出しています（好走率は12月27日11時58分のオッズで計算。位置取りは最近の通過順から）。勝負服は枠の色にそろえました。本当の結果を当てるものではありません。</p>';
/* 持ち点で賭ける。FK＝複勝オッズの幅（馬番1〜16） */
let FK=[[1.8,2.3],[1.6,2.0],[11.4,16.2],[10.3,14.7],[7.7,10.9],[18.1,25.7],[7.3,10.3],[3.2,4.3],[12.1,17.2],[2.1,2.9],[2.1,2.8],[10.1,14.3],[2.9,4.0],[4.4,6.1],[3.4,4.7],[2.9,4.0]];let OT='12月27日11時58分';
let pts=10000,bets={},live=null;try{const v=JSON.parse(localStorage.getItem('arima_pts2'));if(Number.isFinite(v)&&v>=0)pts=v}catch(e){}
const keep=()=>{try{localStorage.setItem('arima_pts2',JSON.stringify(pts))}catch(e){}},sumB=b=>Object.values(b).reduce((x,y)=>x+y,0),fm=n=>n.toLocaleString('ja-JP')+'点';
const mark=()=>chips.forEach((c,i)=>c.classList.toggle('my',!!live&&!!(live['t'+(i+1)]||live['f'+(i+1)])));
const BN='<p>点数は遊び用で、お金は使いません。複勝の当たりは、オッズの幅の真ん中で計算します。</p>';
let byPop=false;const mkPop=()=>[...H].sort((a,b)=>a.odds-b.odds||FK[a.i][0]-FK[b.i][0]);let popL=mkPop();
function betUI(){allOpen=false;const left=pts-sumB(bets),b=(k,t,n)=>`<button data-b="${k}" aria-pressed="${!!bets[k]}" aria-label="${n} ${t} ${bets[k]?fm(bets[k]):''}">${t}${bets[k]?`<small>${fm(bets[k])}</small>`:''}</button>`;
 $('panel').innerHTML=`<h2>馬を選んで賭ける</h2><p class="pt">持ち点 <b>${fm(left)}</b></p><p>オッズを1回押すと1,000点。もう一度押すと、さらに1,000点増えます。</p><div class="seg tb"><button data-s="no" aria-pressed="${!byPop}">馬番順</button><button data-s="pop" aria-pressed="${byPop}">人気順</button></div><ol class="bt"><li class="hd"><span></span><span></span><span>単勝</span><span>複勝</span></li>${(byPop?popL:H).map(h=>`<li>${chip(h)}<span>${nj(h)}</span>${b('t'+h.no,h.odds.toFixed(1),h.name+' 単勝')}${b('f'+h.no,FK[h.i].map(x=>x.toFixed(1)).join('〜'),h.name+' 複勝')}</li>`).join('')}</ol><p>オッズは${OT}時点です。${LOG?'自動で新しくなります。':''}</p>${BN}<div class="acts stick">${sumB(bets)?`<button class="go" data-a="again">${fm(sumB(bets))}で発走</button><button data-a="clear">選び直す</button>`:pts<1000?'<button class="go" data-a="refill">10,000点に戻す</button>':'<button data-a="close">閉じる</button>'}</div>`;frame('bet');$('panel').hidden=false}
function settle(){if(!live)return'';const t=r.o.slice(0,3).map(x=>x.i+1);let got=0;const L=Object.entries(live).map(([k,v])=>{const n=+k.slice(1),w=k[0]==='t',hit=w?t[0]===n:t.includes(n),o=w?H[n-1].odds:(FK[n-1][0]+FK[n-1][1])/2,g=hit?Math.round(v*o):0;got+=g;return`<li>${chip(H[n-1])}<span>${H[n-1].name}　${w?'単勝':'複勝'} ${fm(v)}</span><span class="t">${hit?'当たり +'+fm(g):'はずれ'}</span></li>`}).join('');
 pts+=got;live=null;keep();mark();return`<div class="bres"><h3>${got?'当たり！ '+fm(got)+'もどり':'はずれ'}</h3><ol class="br">${L}</ol><p class="pt">持ち点 <b>${fm(pts)}</b></p></div>`}
function diag(){$('panel').insertAdjacentHTML('beforeend',`<p class="dg">${sound()}</p>`)}
function result(){$('betb').disabled=false;allOpen=false;if(LOG)send(r.o.map(x=>x.i+1));const lv=live,bs=settle();if(LOG)shareMake(lv);tally.n++;const w=H[r.o[0].i];tally.win[w.no]=(tally.win[w.no]||0)+1;let pv=0;if(!sim)runSim();const[x1,x2,x3]=r.o.map(x=>x.i+1),K=(...v)=>v.sort((p,q)=>p-q).join('-'),ln=(t,m,k,z)=>`<li><b>${t}</b><span class="ch">${cmb(k)}</span><span class="t">${z?xo(z,k):`<b class="xo">${H[k-1].odds.toFixed(1)}倍</b>`}</span><span class="t">${pc(m[k]||0)}</span></li>`;
 $('panel').innerHTML=`<h2>${w.name}が1着</h2>${bs}${LOG?'<button class="xb" data-a="share">結果をXに投稿（画像つき）</button>':''}<ol>${r.o.slice(0,8).map((x,k)=>{const h=H[x.i],d=h.gap-pv;pv=h.gap;return`<li><b>${k+1}着</b>${chip(h)}<b>${nj(h)}</b><span class="t">${k?mg(d):tm2(r.TT)}</span></li>`}).join('')}</ol><h3>この着順のオッズと推定的中率</h3><ol class="cb">${ln('単勝',Object.fromEntries(sim.a.map((n,i)=>[i+1,n])),String(x1))}${ln('馬連',sim.q.u,K(x1,x2),'u')}${[[x1,x2],[x1,x3],[x2,x3]].map(v=>ln('ワイド',sim.q.w,K(...v),'w')).join('')}${ln('3連複',sim.q.t,K(x1,x2,x3),'t')}</ol><p>ここまで${tally.n}回。1着は ${H.filter(h=>tally.win[h.no]).sort((a,b)=>tally.win[b.no]-tally.win[a.no]).slice(0,5).map(h=>`${h.name} ${tally.win[h.no]}回`).join('、')}</p><div class="acts"><button class="go" data-a="bet">馬を選んで賭ける</button><button data-a="again">そのまま走る</button><button data-a="many">10000回まとめて</button>${LOG?'<button data-a="all">みんなの結果</button>':''}</div>${NOTE}`;diag();lastRes=$('panel').innerHTML;frame('res');$('panel').hidden=false;$('panel').scrollTop=0}
// どの画面にも付ける上の帯：題名、閉じる、ほかの画面への移動
let lastRes='';
function frame(on){const P=$('panel'),h=P.querySelector('h2'),run=mode==='run',b=(a,t,x='')=>`<button data-a="${a}" ${a===on?'aria-current="true"':''} ${x}>${t}</button>`,T=document.createElement('div');T.className='bartop';T.innerHTML=`<div class="tl"><button data-a="close" class="x">✕ 閉じる</button></div><nav aria-label="画面の移動">${b('again','発走',run?'disabled':'')}${b('bet','賭ける',run?'disabled':'')}${b('many','10000回')}${LOG?b('all','みんな'):''}${lastRes&&!run?b('res','結果'):''}</nav>`;T.firstChild.prepend(h);P.prepend(T)}
// 結果の画像と投稿文
const SURL='https://kosoritsu-navi.higgsfield.app/arima2026/';let SH=null;
function shareMake(lv){const o=r.o.slice(0,3).map(x=>H[x.i]),t=o.map(h=>h.no),B=Object.entries(lv||{}).map(([k,v])=>{const n=+k.slice(1),w=k[0]==='t',hit=w?t[0]===n:t.includes(n),od=w?H[n-1].odds:(FK[n-1][0]+FK[n-1][1])/2;return{h:H[n-1],k:w?'単勝':'複勝',v,g:hit?Math.round(v*od):0}}).sort((a,b)=>b.g-a.g||b.v-a.v),got=B.reduce((a,b)=>a+b.g,0);
 const bl=b=>`${b.k} ${b.h.no} ${b.h.name} ${fm(b.v)}→${b.g?'当たり！'+fm(b.g):'はずれ'}`;
 const mk=n=>`有馬記念の3D疑似レースを走らせたら、こうなりました🏇\n\n${o.map((h,i)=>`${i+1}着 ${h.no} ${h.name}`).join('\n')}\n${n&&B.length?'\n'+B.slice(0,n).map(bl).join('\n')+'\n':''}\nみんなも走らせてみて！\n${SURL}\n#有馬記念`,len=t=>[...t.replace(SURL,'x'.repeat(23))].reduce((a,c)=>a+(c.codePointAt(0)<4352?1:2),0);
 SH={o,B,got,bl,pts,text:[2,1,0].map(mk).find(t=>len(t)<=276),blob:null,url:''};
 const me=SH;shareDraw(me).then(b=>{me.blob=b;me.url=URL.createObjectURL(b);const im=$('shim');if(im&&SH===me)im.src=me.url}).catch(e=>console.warn(e))}
async function shareDraw(S){const W0=1200,H0=675,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),pr=ren.getPixelRatio();
 // いまの場面を横長で1枚だけ描き、すぐ元の大きさに戻す
 try{ren.setPixelRatio(1);ren.setSize(W0,H0,false);cam.aspect=W0/H0;cam.setViewOffset(W0,H0,-250,-20,W0,H0);const vw=view;view='tv';shot='';camera();ren.render(sc,cam);g.drawImage(cv,0,0,W0,H0);view=vw}finally{ren.setPixelRatio(pr);size();camera();ren.render(sc,cam)}
 const F=(w,z)=>`${w} ${z}px "M PLUS 1p","Hiragino Sans","Noto Sans JP",sans-serif`,T=(x,X,Y,f,col='#fff',al='left',mx)=>{g.font=f;g.fillStyle=col;g.textAlign=al;g.fillText(x,X,Y,mx)};
 const G=g.createLinearGradient(0,0,900,0);G.addColorStop(0,'#07140cf5');G.addColorStop(.6,'#07140cc0');G.addColorStop(1,'#07140c00');g.fillStyle=G;g.fillRect(0,0,W0,H0);
 const hd=S.B.length?(S.got?`当たり！ ${fm(S.got)}`:'はずれ…'):'今回の結果';
 await Promise.race([Promise.all([800,700].map(w=>document.fonts.load(F(w,40),hd+S.o.map(h=>h.name+h.jk).join('')+S.B.map(S.bl).join('')+'有馬記念疑似レースの結果好走率ナビX@KosoNavi持ち点着ほか件本当のレース結果ではありませんD0123456789,'))),new Promise(q=>setTimeout(q,1500))]).catch(()=>{});
 T('有馬記念 3D疑似レースの結果',48,72,F(700,32));T(hd,46,160,F(800,74),'#ffd21f','left',700);
 S.o.forEach((h,i)=>{const y=250+i*74,z=i?40:50;T(`${i+1}着`,48,y,F(800,34));g.fillStyle=WK[h.w][0];g.beginPath();g.rect(130,y-40,50,52);g.fill();g.strokeStyle='#ffffffb0';g.lineWidth=2;g.stroke();T(String(h.no),155,y-3,F(800,32),WK[h.w][1],'center');T(h.name,200,y,F(800,z),'#fff','left',430);const nw=Math.min(g.measureText(h.name).width,430);T(h.jk,214+nw,y,F(700,24),'#fff','left',170)});
 let y=478;for(const b of S.B.slice(0,2)){T(S.bl(b),48,y,F(700,28),b.g?'#ffd21f':'#fff','left',800);y+=42}
 if(S.B.length)T(`持ち点 ${fm(S.pts)}${S.B.length>2?`（ほか${S.B.length-2}件）`:''}`,48,y,F(700,28));
 g.fillStyle='#07140ccc';g.fillRect(0,H0-70,W0,70);T('X @KosoNavi',48,H0-24,F(800,32));T('好走率ナビ',W0-40,H0-24,F(800,32),'#fff','right');T('本当のレース結果ではありません',W0-40,H0-88,F(700,20),'#fff','right');
 return new Promise((q,x)=>c.toBlob(b=>b?q(b):x(Error('blob')),'image/jpeg',.9))}
const sfile=()=>new File([SH.blob],'arima3d.jpg',{type:'image/jpeg'}),canS=()=>{try{return!!(SH?.blob&&navigator.canShare&&navigator.canShare({files:[sfile()]}))}catch(e){return false}};
function shareUI(){if(!SH)return;allOpen=false;const ph='ontouchstart'in window&&!!navigator.share;
 $('panel').innerHTML=`<h2>結果を投稿</h2><img id="shim" class="shim" alt="結果の画像" ${SH.url?`src="${SH.url}"`:''}><div class="acts">${ph?'<button class="xb" data-a="simg">画像をつけて投稿</button>':''}<a class="xb${ph?' sub':''}" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${encodeURIComponent(SH.text)}">${ph?'文章だけXに投稿':'Xに投稿'}</a><button data-a="scopy">文章をコピー</button><button data-a="ssave">画像を保存</button></div><p id="smsg" role="status">${ph?'「画像をつけて投稿」を押して、出てきた一覧からXを選んでください。':'先に「画像を保存」を押して、投稿の画面でその画像を付けてください。'}</p><div class="stx"></div>`;$('panel').querySelector('.stx').textContent=SH.text;frame('share');$('panel').hidden=false;$('panel').scrollTop=0}
function shareAct(a){const m=t=>{$('smsg').textContent=t};if(a==='scopy'){const ng=()=>m('コピーできませんでした。下の文章を長押ししてコピーしてください。');navigator.clipboard?navigator.clipboard.writeText(SH.text).then(()=>m('文章をコピーしました。'),ng):ng();return}
 if(!SH.blob){m('画像を作っています。もう一度押してください。');return}
 if(a==='ssave'){const l=document.createElement('a');l.href=SH.url;l.download='arima3d.jpg';document.body.append(l);l.click();l.remove();m('保存できないときは、上の画像を長押しして保存してください。');return}
 if(!canS()){m('このブラウザでは画像をつけられません。画像を長押しで保存して、「文章だけXに投稿」から付けてください。');return}
 navigator.clipboard?.writeText(SH.text).catch(()=>{});navigator.share({files:[sfile()],text:SH.text}).then(()=>m('文章が入らなかったときは、貼り付けてください（コピー済みです）。'),e=>{if(e.name!=='AbortError')m('投稿の画面を開けませんでした。「文章だけXに投稿」を使ってください。')})}
// みんなのレース記録：記録場所がある新しいURLで開いたときだけ動く。送るのは着順だけ
const LOG=location.hostname==='kosoritsu-navi.higgsfield.app'||/[?]minna/.test(location.search);let ALL=null,allOpen=false,allT=0,bad=false;
const got=async q=>{if(!q.ok)throw Error(q.status);const j=await q.json();if(ALL&&j.total<ALL.total)return;ALL=j;$('cnt').textContent=`みんなで走らせたレース ${j.total.toLocaleString('ja-JP')}回`;$('cnt').hidden=false;$('big').innerHTML=`みんなで <b>${j.total.toLocaleString('ja-JP')}</b> 回レースしました`;$('big').hidden=false;$('rec').innerHTML=j.last.length?'<b>直近の1着</b>'+j.last.map(x=>chip(H[x.o[0]-1])).join(''):'';$('rec').hidden=!j.last.length;if(allOpen&&!$('panel').hidden){const y=$('panel').scrollTop;everyone();$('panel').scrollTop=y}};
const pull=()=>{allT=Date.now();return fetch('/api/races',{cache:'no-store'}).then(j=>{bad=false;return got(j)}).catch(e=>{console.warn(e);bad=true;if(allOpen&&!ALL)everyone()})};
const send=o=>fetch('/api/races',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({o}),keepalive:true}).then(got).catch(e=>console.warn(e));
function everyone(){allOpen=true;const J={timeZone:'Asia/Tokyo'},day=t=>new Date(t).toLocaleDateString('ja-JP',{...J,month:'numeric',day:'numeric'}),at=t=>(day(t)===day(Date.now())?'':day(t)+' ')+new Date(t).toLocaleTimeString('ja-JP',{...J,hour:'2-digit',minute:'2-digit'});let L=bad?'<p>記録を読み込めませんでした。少し待って、開き直してください。</p>':'<p>読み込んでいます。</p>';
 if(ALL&&!ALL.total)L='<p>まだ記録がありません。最初の1レースを走らせてみてください。</p>';
 else if(ALL){const w=h=>ALL.wins[h.no]||0,mx=Math.max(...H.map(w));L=`<p class="pt">みんなで走らせたレース <b>${ALL.total.toLocaleString('ja-JP')}回</b></p><h3>直近${ALL.last.length}回の1着</h3><div class="w10">${ALL.last.map(x=>chip(H[x.o[0]-1])).join('')}</div><p>左がいちばん新しいレースです。</p><h3>直近${ALL.last.length}レース（左から1着、2着、3着）</h3><ol class="cb al">${ALL.last.map(x=>`<li><b>${at(x.at)}</b><span class="ch">${cmb(x.o.slice(0,3).join('-'))}</span><span class="nm">${x.o.slice(0,3).map((n,i)=>`<span class="nb">${H[n-1].name}${i<2?'、':''}</span>`).join('')}</span></li>`).join('')}</ol><h3>これまでの1着の回数</h3><ol>${[...H].sort((x,y)=>w(y)-w(x)||x.no-y.no).map(h=>`<li class="r">${chip(h)}<span>${nj(h)}</span><span class="bar"><i style="width:${w(h)/mx*100}%"></i></span><span class="t">${w(h).toLocaleString('ja-JP')}回</span></li>`).join('')}</ol>`}
 $('panel').innerHTML=`<h2>みんなの結果</h2>${L}<div class="acts"><button class="go" data-a="again">1レース走らせる</button><button data-a="close">閉じる</button></div><p>最後まで走ったレースだけを数えています。残しているのは着順と時刻だけです。</p>`;frame('all');$('panel').hidden=false}
if(LOG){$('minna').hidden=false;$('minna').onclick=()=>{everyone();$('panel').scrollTop=0;pull()};pull();setInterval(()=>{if(!document.hidden)pull()},20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-allT>5000)pull()})}
// オッズの自動更新。レース中は待って、終わってから入れ替える
let newO=null;
const hm=t=>{const m=/(\d+)時(\d+)分/.exec(t);return m?m[1]*60+ +m[2]:9999};
function putOdds(){const o=newO;if(!o||mode==='run')return;newO=null;const D=t=>t==='最終'?'最終オッズの':'12月27日'+t;
 if(hm(o.tm.f)>=hm(OT)){OT=D(o.tm.f);o.f.forEach((x,i)=>{H[i].odds=x[0];FK[i]=[x[1],x[2]]});WP=mkWP();W=mkW();str=W.map(w=>Math.log(w));popL=mkPop()}
 for(const k of['u','w','t'])if(hm(o.tm[k])>=hm(OX[k])){OX[k]=o.tm[k]==='最終'?'最終オッズの':o.tm[k];XO[k]=o[k]}mkXK();sim=null;
 const P=$('panel');if(P.hidden)return;const on=P.querySelector('[aria-current]')?.dataset.a,y=P.scrollTop;if(on==='bet')betUI();else if(on==='many')many();else return;P.scrollTop=y}
const pullO=()=>fetch('/api/odds',{cache:'no-store'}).then(q=>q.ok?q.json():Promise.reject(Error(q.status))).then(o=>{const t=JSON.stringify(o.tm);if(t!==pullO.t){pullO.t=t;newO=o}putOdds()}).catch(e=>console.warn(e));
if(LOG){pullO();setInterval(()=>{if(!document.hidden)pullO()},30000);setInterval(putOdds,3000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)pullO()})}
// 10000回まとめて：単勝、3着以内、馬連・ワイド・3連複の回数
// 馬連、ワイド、3連複のオッズ。1-2、1-3…の順
const XO={"u":[9.0,214.2,162.0,186.6,349.0,108.1,29.6,207.0,12.9,14.5,194.6,21.1,82.3,36.6,26.6,277.0,197.9,174.4,406.4,122.2,32.2,222.9,14.5,13.9,234.5,20.6,80.6,39.5,36.2,1088.7,751.6,948.5,777.8,450.8,917.1,363.9,392.2,1331.8,489.2,1001.0,604.2,533.5,965.6,1219.3,819.4,351.4,1162.7,256.9,274.9,1163.0,422.8,712.5,597.6,524.6,1298.3,733.6,323.5,958.9,252.4,251.9,1367.4,352.5,548.9,483.9,487.3,1395.9,623.2,1328.8,567.0,690.9,1793.6,935.8,1378.2,1038.5,1014.0,216.6,1038.8,226.5,161.0,1049.4,293.3,598.1,448.0,298.6,591.8,44.4,54.9,581.2,72.0,157.6,147.1,118.9,202.2,339.2,991.9,404.4,842.3,586.7,478.0,20.1,263.5,30.5,98.2,46.8,38.0,243.9,30.5,79.9,45.9,40.8,386.6,778.2,452.2,334.8,93.9,60.7,62.1,161.7,140.2,79.0],"w":[[3.4,3.8],[41.8,45.5],[42.7,46.4],[52.6,57.2],[115.5,124.9],[26.8,29.2],[11.6,12.8],[51.4,55.9],[5.2,5.9],[5.4,6.2],[43.9,47.7],[9.0,10.1],[29.1,31.9],[11.9,13.2],[8.5,9.4],[47.5,51.7],[48.3,52.5],[38.6,42.0],[107.9,116.7],[25.1,27.4],[10.0,11.0],[50.7,55.0],[4.9,5.5],[4.4,5.0],[42.6,46.4],[7.5,8.3],[23.0,25.1],[10.0,11.0],[9.4,10.4],[275.4,278.2],[210.0,212.1],[344.5,346.7],[190.9,193.5],[133.4,137.2],[235.2,237.3],[66.8,70.7],[84.2,89.6],[258.0,260.6],[129.9,134.8],[245.8,249.3],[134.2,138.0],[91.2,94.3],[263.4,266.0],[373.6,375.8],[210.4,213.3],[105.5,108.5],[284.3,286.8],[69.0,72.9],[68.7,73.1],[215.5,217.6],[127.7,132.6],[208.6,211.5],[143.3,147.4],[124.9,129.1],[349.0,351.5],[164.0,166.4],[82.0,84.4],[235.0,237.3],[65.5,69.3],[59.6,63.5],[339.1,342.7],[104.0,108.1],[152.4,154.8],[107.2,110.4],[123.9,127.9],[426.0,430.4],[194.5,199.4],[356.1,358.0],[186.4,196.2],[201.0,213.0],[433.8,436.6],[317.7,328.4],[410.8,415.3],[287.7,294.9],[291.0,299.4],[55.7,57.6],[212.1,214.9],[50.5,53.7],[34.5,36.9],[242.3,245.7],[77.8,81.1],[139.2,141.8],[82.5,85.2],[64.8,67.2],[167.9,172.6],[15.5,16.7],[18.4,20.0],[174.8,179.9],[25.9,27.4],[48.4,50.0],[41.6,43.6],[35.2,37.0],[58.6,61.9],[78.7,83.7],[224.0,226.1],[111.6,115.7],[213.3,216.3],[131.6,135.3],[111.8,115.4],[7.2,8.0],[57.0,60.3],[12.7,13.8],[32.2,34.2],[13.7,14.7],[11.7,12.6],[63.4,67.5],[11.7,12.8],[25.4,27.1],[13.1,14.2],[12.4,13.4],[113.8,118.2],[188.8,191.6],[104.4,107.5],[76.5,79.1],[35.0,36.5],[21.3,22.5],[23.1,24.5],[45.3,46.9],[42.1,43.6],[21.9,22.9]],"t":[220.7,176.2,179.2,425.4,101.7,29.1,243.8,14.9,13.7,212.5,23.5,97.1,26.9,37.4,1850.8,1231.2,2130.6,1319.9,736.8,2209.0,406.2,486.4,2582.0,811.9,2273.0,891.5,681.6,1917.3,2566.3,1177.3,545.7,2136.8,325.0,383.7,1594.9,670.7,1601.3,723.5,781.3,3141.5,1220.2,526.5,2162.7,390.0,378.3,3445.4,674.6,1519.4,854.0,847.5,2981.6,1024.2,3149.9,1020.9,1131.7,4974.2,2008.5,4252.4,1922.6,1963.0,273.1,1763.7,239.3,194.7,2025.3,350.2,1142.3,553.2,431.1,965.5,59.9,63.6,1094.3,102.6,325.2,200.7,163.3,430.4,489.5,1769.0,798.1,2281.0,1040.3,711.1,29.4,355.6,49.7,185.7,72.6,60.7,447.3,50.0,164.3,73.7,67.4,732.3,2079.3,704.2,556.8,250.5,123.7,116.2,391.8,332.4,143.4,1865.0,1438.6,2985.0,1419.8,809.4,1973.6,447.2,432.5,2319.6,737.3,1869.8,863.0,878.8,1720.1,2481.1,1200.6,505.6,2096.3,301.5,320.0,2011.4,578.2,1567.3,743.5,839.5,2671.0,1021.6,420.3,1551.9,293.8,261.6,2468.5,461.9,1121.1,613.1,716.0,2531.3,1117.3,2712.6,855.8,821.2,3660.5,1508.2,3398.0,1736.9,2154.9,276.3,1433.8,211.1,152.7,1322.1,331.5,875.7,354.1,456.9,884.3,53.1,51.0,953.9,84.3,256.1,154.4,153.4,412.8,351.4,2213.6,563.6,1580.5,837.2,830.1,23.2,384.3,40.0,156.1,58.3,63.0,363.0,35.3,125.8,52.0,58.0,642.7,1727.0,529.7,696.3,182.0,87.2,98.5,245.9,296.5,137.8,5366.0,6867.3,4972.7,4487.1,7420.7,3210.4,4628.1,9279.9,7036.4,11536.9,7963.4,6538.8,7951.3,3650.0,2259.0,5336.8,2916.1,3070.1,10438.6,4230.7,7911.3,3990.4,5509.6,8605.8,6075.4,4232.6,6562.4,7077.6,6706.2,10817.0,14142.5,6916.7,10667.7,2519.8,6139.5,2694.8,2511.3,7569.6,4555.2,7651.9,5325.4,3919.8,5406.0,1484.5,1530.4,6978.1,2261.0,4222.3,3215.2,2568.0,4102.2,3789.9,6875.3,5418.4,7584.2,6797.0,6235.3,750.9,3789.6,1267.2,3207.1,1439.1,1188.7,4556.1,1268.0,2452.8,1357.9,1286.3,7441.8,12523.6,7021.7,6018.8,3456.8,2042.5,1936.4,4334.9,3983.7,2028.1,8394.4,5924.2,3826.6,6360.6,3467.0,3505.1,12301.4,6066.8,8712.3,7372.0,7166.9,8970.9,4675.8,7913.9,5514.7,4142.9,10503.7,9909.9,13003.6,11197.1,10886.9,2350.5,6938.1,2729.7,2087.9,8266.3,4305.6,6962.6,5110.7,4600.5,5144.7,940.5,1016.6,5555.0,1622.0,2816.1,2549.9,2097.1,3325.2,4111.9,8379.4,5380.1,9701.9,7823.3,3733.8,586.6,3150.7,1037.0,2343.8,1145.8,1221.2,4124.5,976.5,1938.3,1048.9,1185.6,6749.4,9632.5,5711.1,5800.3,3010.1,1836.3,2020.5,3772.7,3225.7,2059.3,7425.4,5998.9,10274.8,6473.2,6265.1,14543.9,11576.5,14401.7,11452.8,11301.8,2119.5,5314.0,2157.5,1795.0,7733.5,3703.6,4982.7,3876.6,3029.1,4421.9,822.7,769.8,6276.8,1213.2,2106.3,1988.7,1844.8,3073.3,3522.4,9895.3,4395.1,7649.4,6116.4,5650.2,540.0,5046.7,912.5,1821.5,1003.4,1191.2,4528.5,796.7,1469.1,988.9,1038.6,8190.2,11888.9,7564.7,6741.6,2293.5,1571.0,1646.9,2901.6,2424.2,1887.6,4692.6,10292.8,6358.9,5538.1,12900.5,9882.9,13694.8,10922.2,8257.6,6772.6,1706.7,2582.7,9241.7,3855.0,6018.8,5026.8,4858.9,6516.2,6971.9,4406.2,10965.4,14271.0,10340.2,11094.4,1694.6,8712.3,2854.7,5485.2,2973.5,2852.9,7990.4,2725.3,4966.9,2751.4,2914.1,14210.7,15088.4,10075.0,10821.9,7423.0,4320.6,4493.6,7619.8,7019.7,4426.9,3524.0,571.3,504.7,4384.5,798.3,1986.2,1390.8,953.4,3197.3,2422.1,8335.0,4599.2,8225.9,6454.6,4793.7,329.6,3804.3,713.7,1716.9,870.5,767.1,2431.7,520.2,1078.0,578.7,589.9,5332.6,9346.1,5122.9,4405.0,2184.9,1280.3,1226.0,2559.6,2139.9,1293.3,1357.6,1801.8,7280.9,2561.0,4812.8,3872.1,3045.1,98.2,1635.7,154.3,442.0,261.5,257.3,1835.5,158.9,416.3,297.5,275.4,2809.8,4767.5,3475.7,2689.4,562.3,400.1,398.5,936.4,848.9,614.4,670.2,2356.9,1146.0,2821.2,1426.1,1029.5,3821.6,1017.3,2234.3,1341.1,1266.1,5055.9,8991.4,4622.2,2664.2,2865.6,1790.0,1718.9,3849.7,3603.7,1940.8,567.1,71.5,218.2,99.2,94.5,1096.6,2605.7,1159.6,777.5,333.0,157.4,170.2,483.7,435.1,209.0,866.8,1904.5,914.5,877.7,268.1,144.6,151.7,371.3,335.8,185.1,2987.6,1512.2,1431.7,3006.7,2563.6,1248.0,358.3,507.1,275.2,541.3]};const OX={"u":"11時58分","w":"11時58分","t":"11時58分"};const XK={u:{},w:{},t:{}};const mkXK=()=>{let a=0,b=0;for(let i=1;i<17;i++)for(let j=i+1;j<17;j++){XK.u[i+'-'+j]=XO.u[a];XK.w[i+'-'+j]=XO.w[a++];for(let k=j+1;k<17;k++)XK.t[i+'-'+j+'-'+k]=XO.t[b++]}};mkXK();
const xo=(m,k)=>{const v=XK[m][k];return`<b class="xo">${(Array.isArray(v)?v:[v]).map(x=>x.toLocaleString('ja-JP',{minimumFractionDigits:1})).join('〜')}倍</b>`};
const N1=10000;let sim=null,tab='win';
function runSim(){const a=H.map(()=>0),b=H.map(()=>0),q={u:{},w:{},t:{}},ad=(m,...x)=>{const k=x.map(i=>i+1).sort((p,r)=>p-r).join('-');m[k]=(m[k]||0)+1};
 for(let k=0;k<N1;k++){const[x,y,z]=draw().map(o=>o.i);a[x]++;b[x]++;b[y]++;b[z]++;ad(q.u,x,y);ad(q.w,x,y);ad(q.w,x,z);ad(q.w,y,z);ad(q.t,x,y,z)}sim={a,b,q}}
const pc=n=>n?(n/N1*100).toFixed(n/N1<.01?2:1)+'%':'0.01%未満',cmb=k=>k.split('-').map(n=>chip(H[n-1])).join('');
const TB=[['win','単勝（1着）'],['top3','3着以内'],['u','馬連',10],['w','ワイド',15],['t','3連複',20]];
function many(){allOpen=false;if(!sim)runSim();const T=TB.find(x=>x[0]===tab),bt=x=>`<button data-t="${x[0]}" aria-pressed="${x===T}">${x[1]}</button>`;let L;
 if(T[2])L=`<h3>${T[1]} トップ${T[2]}</h3><ol class="cb">${Object.entries(sim.q[tab]).sort((x,y)=>y[1]-x[1]).slice(0,T[2]).map(([k,n],i)=>`<li><b>${i+1}位</b><span class="ch">${cmb(k)}</span><span class="nm">${k.split('-').map((n,i,z)=>`<span class="nb">${H[n-1].name}${i<z.length-1?'、':''}</span>`).join('')}</span><span class="t">${pc(n)}${xo(tab,k)}</span></li>`).join('')}</ol><p>右の上が推定的中率、下がオッズです。オッズは${OX[tab]}時点です。</p>`;
 else{const c=tab==='win'?sim.a:sim.b,o=tab==='win'?sim.b:sim.a,mx=Math.max(...c);L=`<ol>${[...H].sort((x,y)=>c[y.i]-c[x.i]||o[y.i]-o[x.i]).map(h=>`<li class="r">${chip(h)}<span>${nj(h)}</span><span class="bar"><i style="width:${c[h.i]/mx*100}%"></i></span><span class="t">${pc(c[h.i])}</span></li>`).join('')}</ol>`}
 $('panel').innerHTML=`<h2>推定的中率</h2><p>10000回走らせて、来た割合です。</p><div class="seg tb">${TB.slice(0,2).map(bt).join('')}</div><div class="seg tb">${TB.slice(2).map(bt).join('')}</div>${L}<div class="acts"><button class="go" data-a="again">この強さで発走</button><button data-a="more">もう10000回</button><button data-a="close">閉じる</button></div><p>くじ引きなので、数字は走らせるたびに少し変わります。</p>${NOTE}`;frame('many');$('panel').hidden=false}
function start(){if(mode!=='run'&&sumB(bets)){live=bets;pts-=sumB(bets);bets={};keep()}mark();$('betb').disabled=true;hush();cm={used:{},g0:{},said:[],k:0,busy:false,t:0,gap:0,goal:0,id:cm.id,played:cm.played};if(snd)try{audio()}catch(e){console.warn(e)}if(cast)talk(['st','st2']);setup();gate.visible=true;mode='run';document.body.classList.add('run');shot='';$('panel').hidden=true;$('go').textContent='最初から'}
$('go').onclick=start;$('betb').onclick=()=>{betUI();$('panel').scrollTop=0};$('panel').onclick=e=>{const k=e.target.closest('[data-b]')?.dataset.b;if(k){if(pts-sumB(bets)>=1000){bets[k]=(bets[k]||0)+1000;$('betb').classList.add('used');const y=$('panel').scrollTop;betUI();$('panel').scrollTop=y;$('panel').querySelector(`[data-b=${k}]`).focus({preventScroll:true})}return}const so=e.target.dataset.s;if(so){byPop=so==='pop';const y=$('panel').scrollTop;betUI();$('panel').scrollTop=y;return}const a=e.target.dataset.a;if(a==='bet'||a==='clear'||a==='refill'){if(a!=='bet')bets={};if(a==='refill'){pts=10000;keep()}const y=a==='clear'?$('panel').scrollTop:0;betUI();$('panel').scrollTop=y}if(a==='again')start();if(a==='many'||a==='more'){if(a==='more')sim=null;many();$('panel').scrollTop=0}if(a==='share')shareUI();if(a==='simg'||a==='scopy'||a==='ssave')shareAct(a);if(a==='all')$('minna').click();if(a==='res'){allOpen=false;$('panel').innerHTML=lastRes;frame('res');$('panel').scrollTop=0}if(a==='close')$('panel').hidden=true;if(e.target.dataset.t){const y=$('panel').scrollTop;tab=e.target.dataset.t;many();$('panel').scrollTop=y}};$('m1000').onclick=()=>{many();$('panel').scrollTop=0};
const seg=(id,f)=>$(id).onclick=e=>{const v=e.target.dataset.v;if(!v)return;f(v);[...$(id).children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));shot=''};
seg('cam',v=>{view=v;who()});const who=()=>{document.body.classList.toggle('fol',view==='chase'||view==='jock');size()};seg('spd',v=>spd=v);
$('who').innerHTML=H.map(h=>`<option value="${h.no}">${h.no} ${h.name}（${h.jk}）</option>`).join('');$('who').onchange=e=>{pick=+e.target.value;if(view==='tv'||view==='sky')$('cam').children[1].click();shot=''};
function size(){const w=innerWidth,h=innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;const f=$('ctl').offsetHeight,t=70;cam.setViewOffset(w,h,0,Math.round((f-t)/2*.8),w,h);cam.updateProjectionMatrix();shot=''}
addEventListener('resize',size);
// 要約：出だしと直線はゆっくり、道中は早送り
const rate=B=>spd==='r'?1:spd==='s'?(B<110?1.6:B<2230?2:1.75):B<110?1.3:B<2050?mix(1.3,8.6,ss((B-110)/160))*mix(1,.32,ss((B-1800)/250)):B<2230?mix(2.75,1.4,ss((B-2050)/140)):1.4;
/* 音：足音と歓声（その場で作る） */
let ax=null,snd=true,sil=null,silOK='未';
// iPhoneの消音スイッチでも鳴るように、無音の音声を流し続けて「動画や音楽と同じ扱い」にする
function unmute(){if(!sil){const n=4000,b=new Uint8Array(44+n),d=new DataView(b.buffer),w=(o,t)=>{for(let i=0;i<4;i++)b[o+i]=t.charCodeAt(i)};w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);b.fill(128,44);let t='';for(const x of b)t+=String.fromCharCode(x);sil=document.createElement('audio');sil.setAttribute('playsinline','');sil.loop=true;sil.preload='auto';sil.src='data:audio/wav;base64,'+btoa(t)}
 const p=sil.play();if(p)p.then(()=>silOK='可',e=>silOK='不可 '+e.name)}
// 触るたびに、止まっている音を起こす
for(const ev of['touchend','click'])document.addEventListener(ev,()=>{if(ax&&snd&&ax.c.state!=='running')ax.c.resume();if(ax&&snd&&sil&&sil.paused)unmute()},{passive:true});
const sound=()=>`音の状態：${ax?ax.c.state==='running'?'動いています':'止められています（'+ax.c.state+'）':snd?'まだ始まっていません':'消しています'}／消音対策：${silOK}`;
function audio(){unmute();if(ax){ax.c.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}const c=new C(),sr=22050,mk=(n,f)=>{const b=c.createBuffer(1,n,sr);f(b.getChannelData(0),n);return b};
 const T=.44,hn=Math.round(sr*T*5),hoof=mk(hn,(d,n)=>{for(let h=0;h<16;h++){const o=R01()*T,g=.35+.65*R01()*R01(),f0=62+R01()*36;for(let k=0;k<5;k++)[0,.09,.40,.52].forEach(q=>{const st=Math.round((o+(k+q)*T+(R01()-.5)*.008)*sr);let lp=0;for(let i=0;i<2400;i++){const t=i/sr;lp+=.16*((R01()*2-1)-lp);d[(st+i)%n]+=g*(Math.sin(2*PI*(f0*t+1.6*(1-Math.exp(-t*60))))*Math.exp(-t*42)*.8+lp*Math.exp(-t*70)*1.5)}})}let m=0;for(const x of d)m=Math.max(m,Math.abs(x));for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]/m*2.2)*.8});
 const cn=sr*5,crowd=mk(cn,(d,n)=>{let a=0,b=0;for(let i=0;i<n;i++){const w=R01()*2-1;a+=.22*(w-a);b+=.03*(a-b);d[i]=(a-b)*.9}for(let v=0;v<70;v++){const f=170+R01()*330,s0=R01()*n|0,l=(.5+R01()*1.3)*sr|0,g=.02+.05*R01(),vb=4+R01()*3,up=(R01()-.35)*.25;let p=0;for(let i=0;i<l;i++){const t=i/l;p+=2*PI*f*(1+up*t+.02*Math.sin(i/sr*2*PI*vb))/sr;d[(s0+i)%n]+=g*Math.sin(PI*t)*(Math.sin(p)+.7*Math.sin(2*p)+.55*Math.sin(3*p)+.25*Math.sin(4*p))}}const F=2000;for(let i=0;i<F;i++){const t=i/F;d[i]*=ss(t);d[n-1-i]*=ss(t)}});
 const play=(b,q)=>{const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=q;g.gain.value=0;s.connect(f);f.connect(g);g.connect(ms);s.start();return{s,g,f}};
 const ms=c.createDynamicsCompressor();ms.connect(c.destination);const vg=c.createGain();vg.gain.value=1.5;vg.connect(ms);ax={c,v:vg,o:ms,n:mk(sr>>1,d=>{for(let i=0;i<d.length;i++)d[i]=R01()*2-1}),h:play(hoof,1400),w:play(crowd,2600)};c.resume()}
/* 実況：今の並びを見て、録音した部品（voice.js）をつないでしゃべる。同じ文を字幕にも出す */
let cast=false,cm={};const FAV=H.reduce((a,b)=>b.odds<a.odds?b:a),BUF={};
const VT=k=>{const[a,n]=k.split('|');return VOICE.t[a].replace('{n}',n?H[n-1].name:'')};
function clip(k){return BUF[k]||(BUF[k]=new Promise((ok,ng)=>{const s=atob(VOICE.c[k][1]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);ax.c.decodeAudioData(u.buffer,ok,ng)}))}
function hush(){cm.id=(cm.id||0)+1;(cm.src||[]).forEach(x=>{try{x.stop()}catch(e){}});cm.src=[]}
function talk(ks,o={}){if(!window.VOICE)return;cm.id=(cm.id||0)+1;const id=cm.id,G=.03,rt=o.rate||1;cm.t=0;cm.busy=true;cm.gap=o.gap||0;cm.last=ks.join();cm.est=ks.reduce((a,k)=>a+VOICE.c[k][0]/rt+G,0)+.05;$('say').textContent=ks.map((k,i)=>VT(k)+(i<ks.length-1&&!/[、。！]$/.test(VT(k))?'、':'')).join('');
 if(!ax||!snd||document.hidden)return;Promise.all(ks.map(clip)).then(bs=>{if(cm.id!==id||!snd)return;let t=ax.c.currentTime+.01;cm.src=bs.map((b,i)=>{const s=ax.c.createBufferSource();s.buffer=b;s.playbackRate.value=rt;s.connect(ax.v);s.start(t);t+=VOICE.c[ks[i]][0]/rt+G;return s});cm.played=(cm.played||0)+1}).catch(e=>console.error('実況',e))}
const K=(t,h)=>t+'|'+h.no,bs=m=>{const k=Math.round(m/2.4);return'b'+Math.min(10,k)},pos=o=>'p'+(o.indexOf(FAV)+1);
const STEP=[[25,330,o=>['fight',K('nx',o[0]),K('go',o[1])]],[200,620,o=>[K('lead',o[0]),K('sec',o[1]),K('thr',o[2])]],[560,960,o=>['stand']],[640,1250,o=>['fav',K('nx',FAV),pos(o)]],[950,1500,o=>[K('pull',o[0]),'c2']],[1350,1800,o=>['back',K('last',o[15])]],[1700,2010,o=>['c3']],[1960,2170,o=>['c4',K('Slead',o[0])]],[2150,2290,o=>['str',K('Slead',o[0])]],[2290,2400,o=>['hill']]];
const MID=[o=>[K('lead',o[0]),bs(o[0].p-o[1].p)],o=>[K('thr',o[2]),K('nx',o[3])],o=>[K('mid',o[6]),K('nx',o[7])],o=>['fav',K('nx',FAV),pos(o)],o=>[K('bk',o[13]),K('nx',o[14])],o=>[K('nx',o[4]),K('too',o[5])]];
function lineOf(){const o=r.od||H,B=o[0].p;for(let i=0;i<STEP.length;i++)if(!cm.used[i]&&B>=STEP[i][0]&&B<=STEP[i][1]){cm.used[i]=1;return STEP[i][2](o)}
 if(B<2150)return B<120?null:MID[cm.k++%MID.length](o);
 const a=o[0],b=o[1],g=(a.p-b.p)/2.4,hot=o.slice(1,8).map(h=>({h,v:(cm.g0[h.no]??0)-(a.p-h.p)})).sort((x,y)=>y.v-x.v)[0];o.forEach(h=>cm.g0[h.no]=a.p-h.p);
 const c=[];if(cm.led&&cm.led!==a)c.push([K('Spass',a)]);cm.led=a;if(B>2410)c.push(g<.6?[K('Ska',a),K('S',b)]:[K('Slead',a)]);if(hot&&hot.v>.25)c.push([K(hot.h.d>a.d?'Sout':'Sin',hot.h)]);c.push(g<.6?[K('S',a),K('S',b),'par']:[K('Slead',a)],[K('Ssec',b)],[K('Scome',o[2])],[K('Shold',a)]);
 return c.find(t=>!cm.said.includes(t.join()))||c[0]}
function caster(dt){if(!cast||mode==='idle'||!cm.used||!window.VOICE)return;cm.t+=dt;if(cm.busy&&cm.t>cm.est)cm.busy=false;
 const w=H[r.o[0].i];if(r.B>=D&&!cm.goal){cm.goal=1;hush();const g=r.od[0].p-r.od[1].p;talk(g<.5?['pg',K('Gw',w)]:[K('G',w)]);return}
 if(cm.busy)return;if((cm.gap-=dt)>0)return;
 if(cm.goal){if(cm.goal===1){cm.goal=2;talk([K('r2',H[r.o[1].i]),K('r3',H[r.o[2].i])],{gap:.25})}else if(cm.goal===2){cm.goal=3;talk(['race',K('win',w)])}return}
 const t=lineOf();if(!t)return;cm.said.push(t.join());if(cm.said.length>5)cm.said.shift();talk(t,{rate:spd==='r'||r.B<120?1:r.B<1950?1.1:1.05,gap:spd==='r'&&r.B<1900?1.4:.06})}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
function whipSnd(h){if(!ax||!snd||document.hidden)return;const d=cam.position.distanceTo(h.g.position);if(d>22)return;const c=ax.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=ax.n;f.type='bandpass';f.frequency.value=1900+R01()*900;f.Q.value=.8;g.gain.setValueAtTime(.55*clamp(6/d,.12,1),t);g.gain.exponentialRampToValueAtTime(.001,t+.09);s.connect(f);f.connect(g);g.connect(ax.o);s.start(t,R01()*.3,.1)}
function mixer(){if(!ax)return;const n=ax.c.currentTime,B=r.B,run=mode==='run',near=run?clamp(9/cam.position.distanceTo(H[(r.od||H)[0].i].g.position),.18,1):mode==='end'?.25*Math.exp(-(r.t-r.TT)/6):0;
 const cr=run?Math.max(.05,.30*ss((B-380)/120)*(1-ss((B-880)/140)),.95*ss((B-2030)/330)):mode==='end'?.55:0,k=(snd&&!document.hidden?1:0)*(cm.busy&&cast&&window.VOICE?.5:1);
 ax.h.g.gain.setTargetAtTime(k*near*1.1*Math.min(1,r.t/1.5),n,.12);ax.h.s.playbackRate.setTargetAtTime(clamp(Math.min(rate(B),1.6)*.92,.8,1.5),n,.2);ax.w.g.gain.setTargetAtTime(k*cr*.75,n,.35);ax.w.f.frequency.setTargetAtTime(1500+2200*cr,n,.4)}
$('snd').onclick=e=>{snd=!snd;if(!snd&&sil)sil.pause();e.target.setAttribute('aria-pressed',snd);if(!snd)hush();if(snd&&mode!=='idle')audio();mixer()};document.addEventListener('visibilitychange',mixer);
let last=0,hk=0,ended=0;
function tick(dt){if(mode==='run'){if(spd==='s'&&!r.cut&&r.B>=85){r.cut=1;for(let i=0;i<6000&&r.B<2030;i++)step(.05)}let k=rate(r.B)*dt;const v=r.v*Math.min(1,r.t/3)*Math.min(rate(r.B),1.9);while(k>0){const q=Math.min(k,.05);step(q);k-=q}
  for(const h of H){place(h);h.ph+=dt*(r.t>r.TT+6?.9*r.v/7:v/7)*(1+.02*Math.sin(h.i));gallop(h,h.ph,Math.min(1,r.t/1.2))}
  gate.visible=r.B<220;if((hk+=dt)>.12){hk=0;hud()}
  if(r.t>r.TT+4.6){mode='end';document.body.classList.remove('run');result()}}
 else if(mode==='end'){if(r.t<r.TT+16){step(dt);const a=Math.exp(-(r.t-r.TT-4)/6);for(const h of H){place(h);h.ph+=dt*2.3*a;gallop(h,h.ph,.25+.75*a)}}}
 else for(const h of H){place(h);h.idle=.05*Math.sin(performance.now()/900+h.i*2);gallop(h,h.i*.1,0)}
 mixer();caster(dt);clods(dt,mode==='run'?Math.min(18,r.t*6):0);camera();if(!tick.skip)ren.render(sc,cam)}
function loop(n){const dt=Math.min(.05,(n-last)/1000||0);slow(n-last);last=n;tick(dt);requestAnimationFrame(loop)}
// 重い機種では、葉と細かさを自動で減らす
let ac=0,an=0;function slow(d){if(d>250||d<=0)return;ac+=d;if(++an<50)return;const m=ac/an;ac=an=0;if(m>30&&lowq<3){lowq++;ren.setPixelRatio(Math.min(devicePixelRatio||1,[0,1.4,1.1,.9][lowq]));if(lowq===2){sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}size()}}
$('lab').onclick=e=>{labels=!labels;e.target.setAttribute('aria-pressed',labels)};
setup();size();$('say').textContent='16頭がゲートに入りました。「賭ける」で馬を選んで、レースを楽しめます';hudChips();
function hudChips(){const st=Math.min(30,(ord.clientWidth-20)/15);chips.forEach((c,k)=>c.style.transform=`translateX(${k*st}px)`)}
// 続けて押したときに画面が拡大しないようにする（iPhoneのダブルタップ拡大）。2回目からは拡大を止めて、押した動きだけを自分で起こす
{let lt=0,mv=false,sx=0,sy=0;document.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;mv=e.touches.length>1},{passive:true});document.addEventListener('touchmove',e=>{const t=e.touches[0];if(e.touches.length>1||Math.hypot(t.clientX-sx,t.clientY-sy)>10)mv=true},{passive:true});
document.addEventListener('touchend',e=>{const n=e.timeStamp,q=n-lt<500;if(mv||e.touches.length){lt=0;return}lt=n;if(!q||!e.cancelable||e.target.closest('select'))return;e.preventDefault();const b=e.target.closest('button');if(b&&!b.disabled)b.click()},{passive:false});document.addEventListener('dblclick',e=>e.preventDefault())}
window.__sim={get WP(){return WP},get cm(){return cm},audio,get ax(){return ax},draw,get W(){return W},RATE,tick,get r(){return r},H,start,set view(v){view=v;shot=''},draw};
if(!/[?]still/.test(location.search))requestAnimationFrame(loop);else tick(0);
})().catch(e=>{document.getElementById('say').textContent='3Dを表示できませんでした。別のブラウザか、別の端末で開いてください';console.error(e)});
