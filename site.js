/* HexaMol shared script: colour theme switch (kept only in this browser) and the living reaction-diffusion background. No network requests, no data collected. */
(function(){
var root=document.documentElement,KEY='hexamol-theme';
function cur(){return root.dataset.theme==='light'?'light':'dark'}
var tb=document.getElementById('theme');
function label(){if(!tb)return;var l=cur()==='light';tb.textContent=l?'Dark mode':'Light mode';tb.setAttribute('aria-label',l?'Switch to the dark colour theme':'Switch to the light colour theme')}
label();
if(tb)tb.addEventListener('click',function(){var n=cur()==='light'?'dark':'light';root.dataset.theme=n;try{localStorage.setItem(KEY,n)}catch(e){}label();document.dispatchEvent(new Event('hexamol-theme'))});

/* ---- living background (WebGL2): a Gray-Scott reaction-diffusion simulation drawn as outlines. Falls back to the still picture set in CSS when WebGL2 is missing or the visitor prefers reduced motion. Our own code; nothing is loaded from elsewhere. ---- */
var bg=document.getElementById('bg');
if(bg&&!matchMedia('(prefers-reduced-motion: reduce)').matches){(function(){
 var c=document.createElement('canvas');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
 var gl=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});
 if(!gl||!gl.getExtension('EXT_color_buffer_float'))return;
 var SW=400,SH=Math.max(160,Math.round(SW*innerHeight/Math.max(innerWidth,1))),STEPS=18;
 var VS='#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 var SIM='#version 300 es\nprecision highp float;\n'+
 'uniform sampler2D u_tex;uniform vec2 u_texel;uniform float u_f,u_k,u_asp;\n'+
 'uniform vec2 u_p0,u_p1;uniform float u_pa;uniform vec3 u_q;out vec4 o;\n'+
 'void main(){vec2 uv=gl_FragCoord.xy*u_texel;vec2 c=texture(u_tex,uv).rg;vec2 L=-c;\n'+
 ' L+=(texture(u_tex,uv+vec2(-1,0)*u_texel).rg+texture(u_tex,uv+vec2(1,0)*u_texel).rg+texture(u_tex,uv+vec2(0,-1)*u_texel).rg+texture(u_tex,uv+vec2(0,1)*u_texel).rg)*.2;\n'+
 ' L+=(texture(u_tex,uv+vec2(-1,-1)*u_texel).rg+texture(u_tex,uv+vec2(1,-1)*u_texel).rg+texture(u_tex,uv+vec2(-1,1)*u_texel).rg+texture(u_tex,uv+vec2(1,1)*u_texel).rg)*.05;\n'+
 ' float A=c.r,B=c.g,R=A*B*B;float nA=A+(L.r-R+u_f*(1.-A));float nB=B+(.5*L.g+R-(u_k+u_f)*B);\n'+
 ' if(u_pa>.5){vec2 pa=(uv-u_p0)*vec2(u_asp,1.),ba=(u_p1-u_p0)*vec2(u_asp,1.);float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.);float d=length(pa-ba*h);float br=smoothstep(.03,0.,d);nB+=br*.6;nA-=br*.3;}\n'+
 ' if(u_q.z>.5){float d=length((uv-u_q.xy)*vec2(u_asp,1.));float br=smoothstep(.035,0.,d);nB+=br*.9;nA-=br*.4;}\n'+
 ' o=vec4(clamp(nA,0.,1.),clamp(nB,0.,1.),0.,1.);}';
 var DRAW='#version 300 es\nprecision highp float;\nuniform sampler2D u_tex;uniform vec2 u_res;uniform vec3 u_col;out vec4 o;\n'+
 'void main(){float b=texture(u_tex,gl_FragCoord.xy/u_res).g;float w=max(fwidth(b),1e-4);\n'+
 ' float l1=1.-smoothstep(.0,1.5,abs(b-.14)/w);float l2=1.-smoothstep(.0,1.5,abs(b-.27)/w);\n'+
 ' float a=max(l1*.85,l2*.45)+smoothstep(.1,.3,b)*.07;a=clamp(a,0.,1.);o=vec4(u_col*a,a);}';
 var COPY='#version 300 es\nprecision highp float;uniform sampler2D u_tex;out vec4 o;void main(){o=texelFetch(u_tex,ivec2(gl_FragCoord.xy),0);}';
 function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return gl.getShaderParameter(x,gl.COMPILE_STATUS)?x:null}
 function prog(fs){var v=sh(gl.VERTEX_SHADER,VS),f=sh(gl.FRAGMENT_SHADER,fs);if(!v||!f)return null;var p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);return gl.getProgramParameter(p,gl.LINK_STATUS)?p:null}
 var pS=prog(SIM),pD=prog(DRAW),pC=prog(COPY);if(!pS||!pD||!pC)return;
 gl.bindVertexArray(gl.createVertexArray());gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 function target(){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,SW,SH,0,gl.RGBA,gl.HALF_FLOAT,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  var fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t:t,fb:fb}}
 var A=target(),B=target();
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return;
 (function seed(){var n=SW*SH,d=new Float32Array(n*4),i,s;for(i=0;i<n;i++){d[i*4]=1;d[i*4+3]=1}
  for(s=0;s<34;s++){var cx=Math.random()*SW|0,cy=Math.random()*SH|0,r=4+(Math.random()*5|0);
   for(var y=-r;y<=r;y++)for(var x=-r;x<=r;x++){var id=(((cy+y+SH)%SH)*SW+((cx+x+SW)%SW))*4;d[id]=.5;d[id+1]=.25}}
  var tmp=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tmp);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,SW,SH,0,gl.RGBA,gl.FLOAT,d);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,A.fb);gl.viewport(0,0,SW,SH);gl.useProgram(pC);gl.uniform1i(gl.getUniformLocation(pC,'u_tex'),0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tmp);gl.drawArrays(gl.TRIANGLES,0,3);gl.deleteTexture(tmp)})();
 var U=function(p,n){return gl.getUniformLocation(p,n)};
 var sTex=U(pS,'u_tex'),sTexel=U(pS,'u_texel'),sF=U(pS,'u_f'),sK=U(pS,'u_k'),sAsp=U(pS,'u_asp'),sP0=U(pS,'u_p0'),sP1=U(pS,'u_p1'),sPa=U(pS,'u_pa'),sQ=U(pS,'u_q');
 var dTex=U(pD,'u_tex'),dRes=U(pD,'u_res'),dCol=U(pD,'u_col'),colv=[.25,.88,1];
 function colour(){var s=getComputedStyle(root).getPropertyValue('--cy').trim(),m=/^#([0-9a-f]{6})$/i.exec(s),n=m?parseInt(m[1],16):0x3fe0ff;colv=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
 function size(){c.width=Math.max(1,Math.floor(bg.clientWidth));c.height=Math.max(1,Math.floor(bg.clientHeight))}
 colour();size();addEventListener('resize',size);document.addEventListener('hexamol-theme',colour);
 var px=.5,py=.5,qx=.5,qy=.5,moved=0;
 addEventListener('pointermove',function(e){px=e.clientX/innerWidth;py=1-e.clientY/innerHeight;moved=1},{passive:true});
 var asp=SW/SH,t0=performance.now(),last=0,first=true,nextDrop=t0+1500,drop=[0,0,0];
 function frame(now){
  requestAnimationFrame(frame);
  if(now-last<33)return;last=now;
  var s=.5+.5*Math.sin((now-t0)/1000*.12),f=.029+(.0545-.029)*s,k=.057+(.062-.057)*s;
  if(now>nextDrop){drop=[.1+Math.random()*.8,.1+Math.random()*.8,1];nextDrop=now+2200+Math.random()*2200}
  gl.useProgram(pS);gl.viewport(0,0,SW,SH);
  gl.uniform1i(sTex,0);gl.uniform2f(sTexel,1/SW,1/SH);gl.uniform1f(sF,f);gl.uniform1f(sK,k);gl.uniform1f(sAsp,asp);
  gl.uniform2f(sP0,qx,qy);gl.uniform2f(sP1,px,py);gl.uniform1f(sPa,moved);gl.uniform3f(sQ,drop[0],drop[1],drop[2]);
  for(var i=0;i<STEPS;i++){
   gl.bindFramebuffer(gl.FRAMEBUFFER,B.fb);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.drawArrays(gl.TRIANGLES,0,3);
   var t=A;A=B;B=t;
   if(i===0){gl.uniform1f(sPa,0);gl.uniform3f(sQ,0,0,0)}
  }
  qx=px;qy=py;moved=0;drop[2]=0;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,c.width,c.height);gl.useProgram(pD);
  gl.uniform1i(dTex,0);gl.uniform2f(dRes,c.width,c.height);gl.uniform3f(dCol,colv[0],colv[1],colv[2]);
  gl.bindTexture(gl.TEXTURE_2D,A.t);gl.drawArrays(gl.TRIANGLES,0,3);
  if(first){first=false;bg.appendChild(c);bg.classList.add('live')}
 }
 requestAnimationFrame(frame);
})()}
})();

(function(){var b=document.createElement('button');b.type='button';b.id='totop';b.setAttribute('aria-label','Back to top');b.title='Back to top';b.textContent='\u2191';document.body.appendChild(b);
addEventListener('scroll',function(){b.className=window.scrollY>500?'on':''},{passive:true});
b.onclick=function(){window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}})();
