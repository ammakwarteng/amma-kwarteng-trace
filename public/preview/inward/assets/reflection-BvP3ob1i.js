import{O as ie,P as fe,M as oe,b as ae,S as D,U as ve,R as me,u as z,r as a,W as O,H as pe,d as H,D as ge,F as $,e as he,f as xe,h as ye,i as se,k as we,_ as le,l as G,m as be,n as Me,B as Se,o as X,p as Ue,q as T,V as ue,s as Re,t as _e,v as je,w as V,j as b,a as Y,x as Ce,y as Pe,g as A,z as Fe,A as Ee,L as Te,N as ke,c as Oe}from"./app-CwQWwY_X.js";var Be=Object.defineProperty,Ae=(s,l,o)=>l in s?Be(s,l,{enumerable:!0,configurable:!0,writable:!0,value:o}):s[l]=o,J=(s,l,o)=>(Ae(s,typeof l!="symbol"?l+"":l,o),o);class N{constructor(l){J(this,"camera",new ie(-1,1,1,-1,0,1)),J(this,"geometry",new fe(2,2)),J(this,"mesh"),this.mesh=new oe(this.geometry,l)}get material(){return this.mesh.material}set material(l){this.mesh.material=l}dispose(){this.mesh.geometry.dispose()}render(l){l.render(this.mesh,this.camera)}}function De(s,l,o,y){const p=class extends D{constructor(t={}){const c=Object.entries(s);super({uniforms:c.reduce((d,[u,U])=>{const g=ve.clone({[u]:{value:U}});return{...d,...g}},{}),vertexShader:l,fragmentShader:o}),this.key="",c.forEach(([d])=>Object.defineProperty(this,d,{get:()=>this.uniforms[d].value,set:u=>this.uniforms[d].value=u})),Object.assign(this,t)}};return p.key=ae.generateUUID(),p}const Le=()=>parseInt(me.replace(/\D+/g,"")),ce=Le();function Q(s,l,o){const y=z(m=>m.size),p=z(m=>m.viewport),n=typeof s=="number"?s:y.width*p.dpr,t=typeof l=="number"?l:y.height*p.dpr,c=(typeof s=="number"?o:s)||{},{samples:d=0,depth:u,...U}=c,g=a.useMemo(()=>{const m=new O(n,t,{minFilter:H,magFilter:H,type:pe,...U});return u&&(m.depthTexture=new ge(n,t,$)),m.samples=d,m},[]);return a.useLayoutEffect(()=>{g.setSize(n,t),d&&(g.samples=d)},[d,g,n,t]),a.useEffect(()=>()=>g.dispose(),[]),g}function ze(s){const l=a.useRef(null),o=a.useRef(!1),y=a.useRef(!1),p=a.useRef(s);return a.useLayoutEffect(()=>void(p.current=s),[s]),a.useEffect(()=>{const n=l.current;if(n){const t=he(()=>(o.current=!1,!0)),c=n.onBeforeRender;n.onBeforeRender=()=>o.current=!0;const d=xe(()=>(o.current!==y.current&&(p.current==null||p.current(y.current=o.current)),!0));return()=>{n.onBeforeRender=c,t(),d()}}},[]),l}const Ie=a.forwardRef(({children:s,compute:l,width:o,height:y,samples:p=8,renderPriority:n=0,eventPriority:t=0,frames:c=1/0,stencilBuffer:d=!1,depthBuffer:u=!0,generateMipmaps:U=!1,...g},m)=>{const{size:h,viewport:e}=z(),r=Q((o||h.width)*e.dpr,(y||h.height)*e.dpr,{samples:p,stencilBuffer:d,depthBuffer:u,generateMipmaps:U}),[x]=a.useState(()=>new ye),f=a.useCallback((R,M,w)=>{var j,S;let i=(j=r.texture)==null?void 0:j.__r3f.parent;for(;i&&!(i instanceof se);)i=i.__r3f.parent;if(!i)return!1;w.raycaster.camera||w.events.compute(R,w,(S=w.previousRoot)==null?void 0:S.getState());const[v]=w.raycaster.intersectObject(i);if(!v)return!1;const _=v.uv;if(!_)return!1;M.raycaster.setFromCamera(M.pointer.set(_.x*2-1,_.y*2-1),M.camera)},[]);return a.useImperativeHandle(m,()=>r.texture,[r]),a.createElement(a.Fragment,null,we(a.createElement(Ne,{renderPriority:n,frames:c,fbo:r},s,a.createElement("group",{onPointerOver:()=>null})),x,{events:{compute:l||f,priority:t}}),a.createElement("primitive",le({object:r.texture},g)))});function Ne({frames:s,renderPriority:l,children:o,fbo:y}){let p=0,n,t,c,d;return G(u=>{(s===1/0||p<s)&&(n=u.gl.autoClear,t=u.gl.xr.enabled,c=u.gl.getRenderTarget(),d=u.gl.xr.isPresenting,u.gl.autoClear=!0,u.gl.xr.enabled=!1,u.gl.xr.isPresenting=!1,u.gl.setRenderTarget(y),u.gl.render(u.scene,u.camera),u.gl.setRenderTarget(c),u.gl.autoClear=n,u.gl.xr.enabled=t,u.gl.xr.isPresenting=d,p++)},l),a.createElement(a.Fragment,null,o)}const Ve=De({blur:0,map:null,sdf:null,blend:0,size:0,resolution:new ue},`varying vec2 vUv;
   void main() {
     gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
     vUv = uv;
   }`,`uniform sampler2D sdf;
   uniform sampler2D map;
   uniform float blur;
   uniform float size;
   uniform float time;
   uniform vec2 resolution;
   varying vec2 vUv;
   #include <packing>
   void main() {
     vec2 uv = gl_FragCoord.xy / resolution.xy;
     vec4 t = texture2D(map, uv);
     float k = blur;
     float d = texture2D(sdf, vUv).r/size;
     float alpha = 1.0 - smoothstep(0.0, 1.0, clamp(d/k + 1.0, 0.0, 1.0));
     gl_FragColor = vec4(t.rgb, blur == 0.0 ? t.a : t.a * alpha);
     #include <tonemapping_fragment>
     #include <${ce>=154?"colorspace_fragment":"encodings_fragment"}>
   }`),Ge=a.forwardRef(({children:s,events:l=void 0,blur:o=0,eventPriority:y=0,renderPriority:p=0,worldUnits:n=!1,resolution:t=512,...c},d)=>{be({PortalMaterialImpl:Ve});const u=a.useRef(null),{scene:U,gl:g,size:m,viewport:h,setEvents:e}=z(),r=Q(t,t),[x,f]=a.useState(0);G(()=>{const S=u.current.blend>0?Math.max(1,p):0;x!==S&&f(S)}),a.useEffect(()=>{l!==void 0&&e({enabled:!l})},[l]);const[R,M]=a.useState(!0),w=ze(M);a.useLayoutEffect(()=>{var S;w.current=(S=u.current)==null?void 0:S.__r3f.parent},[]),a.useLayoutEffect(()=>{if(w.current&&o&&u.current.sdf===null){const S=new oe(w.current.geometry,new Me),i=new Se().setFromBufferAttribute(S.geometry.attributes.position),v=new ie(i.min.x*(1+2/t),i.max.x*(1+2/t),i.max.y*(1+2/t),i.min.y*(1+2/t),.1,1e3);v.position.set(0,0,1),v.lookAt(0,0,0),g.setRenderTarget(r),g.render(S,v);const C=We(t,t,g)(r.texture),F=new Float32Array(t*t);g.readRenderTargetPixels(C,0,0,t,t,F);let k=1/0;for(let B=0;B<F.length;B++)F[B]<k&&(k=F[B]);k=-k,u.current.size=k,u.current.sdf=C.texture,g.setRenderTarget(null)}},[t,o]),a.useImperativeHandle(d,()=>u.current);const j=a.useCallback((S,i,v)=>{var _;if(!w.current)return!1;if(i.pointer.set(S.offsetX/i.size.width*2-1,-(S.offsetY/i.size.height)*2+1),i.raycaster.setFromCamera(i.pointer,i.camera),((_=u.current)==null?void 0:_.blend)===0){const[C]=i.raycaster.intersectObject(w.current);if(!C)return i.raycaster.camera=void 0,!1}},[]);return a.createElement("portalMaterialImpl",le({ref:u,blur:o,blend:0,resolution:[m.width*h.dpr,m.height*h.dpr],attach:"material"},c),a.createElement(Ie,{attach:"map",frames:R?1/0:0,eventPriority:y,renderPriority:p,compute:j},s,a.createElement(qe,{events:l,rootScene:U,priority:x,material:u,worldUnits:n})))});function qe({events:s=void 0,rootScene:l,material:o,priority:y,worldUnits:p}){const n=z(g=>g.scene),t=z(g=>g.setEvents),c=Q(),d=Q();a.useLayoutEffect(()=>{n.matrixAutoUpdate=!1},[]),a.useEffect(()=>{s!==void 0&&t({enabled:s})},[s]);const[u,U]=a.useMemo(()=>{const g={value:0};return[new N(new D({uniforms:{a:{value:c.texture},b:{value:d.texture},blend:g},vertexShader:`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
          }`,fragmentShader:`
          uniform sampler2D a;
          uniform sampler2D b;
          uniform float blend;
          varying vec2 vUv;
          #include <packing>
          void main() {
            vec4 ta = texture2D(a, vUv);
            vec4 tb = texture2D(b, vUv);
            gl_FragColor = mix(tb, ta, blend);
            #include <tonemapping_fragment>
            #include <${ce>=154?"colorspace_fragment":"encodings_fragment"}>
          }`})),g]},[]);return G(g=>{var m;let h=o==null||(m=o.current)==null?void 0:m.__r3f.parent;if(h){if(p)n.matrixWorld.identity();else{var e;y&&((e=o.current)==null?void 0:e.blend)===1&&h.updateWorldMatrix(!0,!1),n.matrixWorld.copy(h.matrixWorld)}if(y){var r,x,f;((r=o.current)==null?void 0:r.blend)>0&&((x=o.current)==null?void 0:x.blend)<1?(U.value=o.current.blend,g.gl.setRenderTarget(c),g.gl.render(n,g.camera),g.gl.setRenderTarget(d),g.gl.render(l,g.camera),g.gl.setRenderTarget(null),u.render(g.gl)):((f=o.current)==null?void 0:f.blend)===1&&g.gl.render(n,g.camera)}}},y),a.createElement(a.Fragment,null)}const We=(s,l,o)=>{let y=new O(s,l,{minFilter:Ue,magFilter:H,type:$,format:X,generateMipmaps:!0}),p=new O(s,l,{minFilter:T,magFilter:T}),n=new O(s,l,{minFilter:T,magFilter:T}),t=new O(s,l,{minFilter:T,magFilter:T}),c=new O(s,l,{minFilter:T,magFilter:T}),d=new O(s,l,{minFilter:T,magFilter:T,type:$,format:X}),u=new O(s,l,{minFilter:T,magFilter:T,type:$,format:X});const U=new N(new D({uniforms:{tex:{value:null}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        uniform sampler2D tex;
        varying vec2 vUv;
        #include <packing>
        void main() {
          gl_FragColor = pack2HalfToRGBA(vUv * (round(texture2D(tex, vUv).x)));
        }`})),g=new N(new D({uniforms:{tex:{value:null}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        uniform sampler2D tex;
        varying vec2 vUv;
        #include <packing>
        void main() {
          gl_FragColor = pack2HalfToRGBA(vUv * (1.0 - round(texture2D(tex, vUv).x)));
        }`})),m=new N(new D({uniforms:{tex:{value:null},offset:{value:0},level:{value:0},maxSteps:{value:0}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        varying vec2 vUv;
        uniform sampler2D tex;
        uniform float offset;
        uniform float level;
        uniform float maxSteps;
        #include <packing>
        void main() {
          float closestDist = 9999999.9;
          vec2 closestPos = vec2(0.0);
          for (float x = -1.0; x <= 1.0; x += 1.0) {
            for (float y = -1.0; y <= 1.0; y += 1.0) {
              vec2 voffset = vUv;
              voffset += vec2(x, y) * vec2(${1/s}, ${1/l}) * offset;
              vec2 pos = unpackRGBATo2Half(texture2D(tex, voffset));
              float dist = distance(pos.xy, vUv);
              if(pos.x != 0.0 && pos.y != 0.0 && dist < closestDist) {
                closestDist = dist;
                closestPos = pos;
              }
            }
          }
          gl_FragColor = pack2HalfToRGBA(closestPos);
        }`})),h=new N(new D({uniforms:{tex:{value:null},size:{value:new ue(s,l)}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        varying vec2 vUv;
        uniform sampler2D tex;
        uniform vec2 size;
        #include <packing>
        void main() {
          gl_FragColor = vec4(distance(size * unpackRGBATo2Half(texture2D(tex, vUv)), size * vUv), 0.0, 0.0, 0.0);
        }`})),e=new N(new D({uniforms:{inside:{value:u.texture},outside:{value:d.texture},tex:{value:null}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        varying vec2 vUv;
        uniform sampler2D inside;
        uniform sampler2D outside;
        uniform sampler2D tex;
        #include <packing>
        void main() {
          float i = texture2D(inside, vUv).x;
          float o =texture2D(outside, vUv).x;
          if (texture2D(tex, vUv).x == 0.0) {
            gl_FragColor = vec4(o, 0.0, 0.0, 0.0);
          } else {
            gl_FragColor = vec4(-i, 0.0, 0.0, 0.0);
          }
        }`}));return r=>{let x=y;r.minFilter=T,r.magFilter=T,U.material.uniforms.tex.value=r,o.setRenderTarget(p),U.render(o);const f=Math.ceil(Math.log(Math.max(s,l))/Math.log(2));let R=p,M=null;for(let w=0;w<f;w++){const j=Math.pow(2,f-w-1);M=R===p?t:p,m.material.uniforms.level.value=w,m.material.uniforms.maxSteps.value=f,m.material.uniforms.offset.value=j,m.material.uniforms.tex.value=R.texture,o.setRenderTarget(M),m.render(o),R=M}o.setRenderTarget(d),h.material.uniforms.tex.value=M.texture,h.render(o),g.material.uniforms.tex.value=r,o.setRenderTarget(n),g.render(o),R=n;for(let w=0;w<f;w++){const j=Math.pow(2,f-w-1);M=R===n?c:n,m.material.uniforms.level.value=w,m.material.uniforms.maxSteps.value=f,m.material.uniforms.offset.value=j,m.material.uniforms.tex.value=R.texture,o.setRenderTarget(M),m.render(o),R=M}return o.setRenderTarget(u),h.material.uniforms.tex.value=M.texture,h.render(o),o.setRenderTarget(x),e.material.uniforms.tex.value=r,e.render(o),o.setRenderTarget(null),x}};var de={exports:{}};(function(s,l){(function(y,p){s.exports=p(a)})(Re,function(o){return function(y){var p={};function n(t){if(p[t])return p[t].exports;var c=p[t]={i:t,l:!1,exports:{}};return y[t].call(c.exports,c,c.exports,n),c.l=!0,c.exports}return n.m=y,n.c=p,n.d=function(t,c,d){n.o(t,c)||Object.defineProperty(t,c,{enumerable:!0,get:d})},n.r=function(t){typeof Symbol<"u"&&Symbol.toStringTag&&Object.defineProperty(t,Symbol.toStringTag,{value:"Module"}),Object.defineProperty(t,"__esModule",{value:!0})},n.t=function(t,c){if(c&1&&(t=n(t)),c&8||c&4&&typeof t=="object"&&t&&t.__esModule)return t;var d=Object.create(null);if(n.r(d),Object.defineProperty(d,"default",{enumerable:!0,value:t}),c&2&&typeof t!="string")for(var u in t)n.d(d,u,(function(U){return t[U]}).bind(null,u));return d},n.n=function(t){var c=t&&t.__esModule?function(){return t.default}:function(){return t};return n.d(c,"a",c),c},n.o=function(t,c){return Object.prototype.hasOwnProperty.call(t,c)},n.p="",n(n.s="./src/react-webcam.tsx")}({"./src/react-webcam.tsx":function(y,p,n){n.r(p);var t=n("react"),c=function(){var m=function(h,e){return m=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(r,x){r.__proto__=x}||function(r,x){for(var f in x)x.hasOwnProperty(f)&&(r[f]=x[f])},m(h,e)};return function(h,e){m(h,e);function r(){this.constructor=h}h.prototype=e===null?Object.create(e):(r.prototype=e.prototype,new r)}}(),d=function(){return d=Object.assign||function(m){for(var h,e=1,r=arguments.length;e<r;e++){h=arguments[e];for(var x in h)Object.prototype.hasOwnProperty.call(h,x)&&(m[x]=h[x])}return m},d.apply(this,arguments)},u=function(m,h){var e={};for(var r in m)Object.prototype.hasOwnProperty.call(m,r)&&h.indexOf(r)<0&&(e[r]=m[r]);if(m!=null&&typeof Object.getOwnPropertySymbols=="function")for(var x=0,r=Object.getOwnPropertySymbols(m);x<r.length;x++)h.indexOf(r[x])<0&&Object.prototype.propertyIsEnumerable.call(m,r[x])&&(e[r[x]]=m[r[x]]);return e};(function(){typeof window>"u"||(navigator.mediaDevices===void 0&&(navigator.mediaDevices={}),navigator.mediaDevices.getUserMedia===void 0&&(navigator.mediaDevices.getUserMedia=function(h){var e=navigator.getUserMedia||navigator.webkitGetUserMedia||navigator.mozGetUserMedia||navigator.msGetUserMedia;return e?new Promise(function(r,x){e.call(navigator,h,r,x)}):Promise.reject(new Error("getUserMedia is not implemented in this browser"))}))})();function U(){return!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}var g=function(m){c(h,m);function h(e){var r=m.call(this,e)||this;return r.canvas=null,r.ctx=null,r.requestUserMediaId=0,r.unmounted=!1,r.state={hasUserMedia:!1},r}return h.prototype.componentDidMount=function(){var e=this,r=e.state,x=e.props;if(this.unmounted=!1,!U()){x.onUserMediaError("getUserMedia not supported");return}r.hasUserMedia||this.requestUserMedia(),x.children&&typeof x.children!="function"&&console.warn("children must be a function")},h.prototype.componentDidUpdate=function(e){var r=this.props;if(!U()){r.onUserMediaError("getUserMedia not supported");return}var x=JSON.stringify(e.audioConstraints)!==JSON.stringify(r.audioConstraints),f=JSON.stringify(e.videoConstraints)!==JSON.stringify(r.videoConstraints),R=e.minScreenshotWidth!==r.minScreenshotWidth,M=e.minScreenshotHeight!==r.minScreenshotHeight;(f||R||M)&&(this.canvas=null,this.ctx=null),(x||f)&&(this.stopAndCleanup(),this.requestUserMedia())},h.prototype.componentWillUnmount=function(){this.unmounted=!0,this.stopAndCleanup()},h.stopMediaStream=function(e){e&&(e.getVideoTracks&&e.getAudioTracks?(e.getVideoTracks().map(function(r){e.removeTrack(r),r.stop()}),e.getAudioTracks().map(function(r){e.removeTrack(r),r.stop()})):e.stop())},h.prototype.stopAndCleanup=function(){var e=this.state;e.hasUserMedia&&(h.stopMediaStream(this.stream),e.src&&window.URL.revokeObjectURL(e.src))},h.prototype.getScreenshot=function(e){var r=this,x=r.state,f=r.props;if(!x.hasUserMedia)return null;var R=this.getCanvas(e);return R&&R.toDataURL(f.screenshotFormat,f.screenshotQuality)},h.prototype.getCanvas=function(e){var r=this,x=r.state,f=r.props;if(!this.video||!x.hasUserMedia||!this.video.videoHeight)return null;if(!this.ctx){var R=this.video.videoWidth,M=this.video.videoHeight;if(!this.props.forceScreenshotSourceSize){var w=R/M;R=f.minScreenshotWidth||this.video.clientWidth,M=R/w,f.minScreenshotHeight&&M<f.minScreenshotHeight&&(M=f.minScreenshotHeight,R=M*w)}this.canvas=document.createElement("canvas"),this.canvas.width=(e==null?void 0:e.width)||R,this.canvas.height=(e==null?void 0:e.height)||M,this.ctx=this.canvas.getContext("2d")}var j=this,S=j.ctx,i=j.canvas;return S&&i&&(i.width=(e==null?void 0:e.width)||i.width,i.height=(e==null?void 0:e.height)||i.height,f.mirrored&&(S.translate(i.width,0),S.scale(-1,1)),S.imageSmoothingEnabled=f.imageSmoothing,S.drawImage(this.video,0,0,(e==null?void 0:e.width)||i.width,(e==null?void 0:e.height)||i.height),f.mirrored&&(S.scale(-1,1),S.translate(-i.width,0))),i},h.prototype.requestUserMedia=function(){var e=this,r=this.props,x=function(M,w){var j={video:typeof w<"u"?w:!0};r.audio&&(j.audio=typeof M<"u"?M:!0),e.requestUserMediaId++;var S=e.requestUserMediaId;navigator.mediaDevices.getUserMedia(j).then(function(i){e.unmounted||S!==e.requestUserMediaId?h.stopMediaStream(i):e.handleUserMedia(null,i)}).catch(function(i){e.handleUserMedia(i)})};if("mediaDevices"in navigator)x(r.audioConstraints,r.videoConstraints);else{var f=function(M){return{optional:[{sourceId:M}]}},R=function(M){var w=M.deviceId;return typeof w=="string"?w:Array.isArray(w)&&w.length>0?w[0]:typeof w=="object"&&w.ideal?w.ideal:null};MediaStreamTrack.getSources(function(M){var w=null,j=null;M.forEach(function(v){v.kind==="audio"?w=v.id:v.kind==="video"&&(j=v.id)});var S=R(r.audioConstraints);S&&(w=S);var i=R(r.videoConstraints);i&&(j=i),x(f(w),f(j))})}},h.prototype.handleUserMedia=function(e,r){var x=this.props;if(e||!r){this.setState({hasUserMedia:!1}),x.onUserMediaError(e);return}this.stream=r;try{this.video&&(this.video.srcObject=r),this.setState({hasUserMedia:!0})}catch{this.setState({hasUserMedia:!0,src:window.URL.createObjectURL(r)})}x.onUserMedia(r)},h.prototype.render=function(){var e=this,r=this,x=r.state,f=r.props,R=f.audio;f.forceScreenshotSourceSize;var M=f.disablePictureInPicture;f.onUserMedia,f.onUserMediaError,f.screenshotFormat,f.screenshotQuality,f.minScreenshotWidth,f.minScreenshotHeight,f.audioConstraints,f.videoConstraints,f.imageSmoothing;var w=f.mirrored,j=f.style,S=j===void 0?{}:j,i=f.children,v=u(f,["audio","forceScreenshotSourceSize","disablePictureInPicture","onUserMedia","onUserMediaError","screenshotFormat","screenshotQuality","minScreenshotWidth","minScreenshotHeight","audioConstraints","videoConstraints","imageSmoothing","mirrored","style","children"]),_=w?d(d({},S),{transform:(S.transform||"")+" scaleX(-1)"}):S,C={getScreenshot:this.getScreenshot.bind(this)};return t.createElement(t.Fragment,null,t.createElement("video",d({autoPlay:!0,disablePictureInPicture:M,src:x.src,muted:!R,playsInline:!0,ref:function(F){e.video=F},style:_},v)),i&&i(C))},h.defaultProps={audio:!1,disablePictureInPicture:!1,forceScreenshotSourceSize:!1,imageSmoothing:!0,mirrored:!1,onUserMedia:function(){},onUserMediaError:function(){},screenshotFormat:"image/webp",screenshotQuality:.92},h}(t.Component);p.default=g},react:function(y,p){y.exports=o}}).default})})(de);var Ye=de.exports;const $e=_e(Ye),E={video:null,reveal:0,frost:1,dissolve:0,live:0},He=`
  varying vec3 vLocal;
  varying vec3 vNormalLocal;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vLocal = position;
    vNormalLocal = normal;
    vNormalView = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`,Qe=`
  uniform sampler2D uVideo;
  uniform float uLive;        // 1 with the camera, 0 without
  uniform float uVideoAspect; // the camera image's width / height
  uniform vec3 uBBMin;
  uniform vec3 uBBSize;
  uniform float uReveal;
  uniform float uFrost;
  uniform float uDissolve;
  uniform float uTime;
  varying vec3 vLocal;
  varying vec3 vNormalLocal;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  // the camera image, mirrored and cropped to fill the card's portrait face
  vec3 sampleVideo(vec2 uv) {
    uv.x = 1.0 - uv.x;
    float cardAspect = uBBSize.x / uBBSize.y;
    if (uVideoAspect > cardAspect) uv.x = (uv.x - 0.5) * cardAspect / uVideoAspect + 0.5;
    else uv.y = (uv.y - 0.5) * uVideoAspect / cardAspect + 0.5;
    return texture2D(uVideo, clamp(uv, 0.001, 0.999)).rgb;
  }

  // without a camera: soft studio light seen through the same glass, no figure
  vec3 sampleStill(vec2 uv) {
    float g = 0.62 + 0.22 * smoothstep(1.0, 0.0, uv.y) - 0.12 * smoothstep(0.2, 0.9, length(uv - vec2(0.5, 0.62)));
    g += 0.05 * (fbm(uv * 3.0 + uTime * 0.03) - 0.5);
    return vec3(g);
  }

  void main() {
    // only the face toward the visitor
    if (vNormalLocal.z < 0.5) discard;
    vec2 uv = (vLocal.xy - uBBMin.xy) / uBBSize.xy;
    vec2 c = uv - 0.5;
    float aspect = uBBSize.x / uBBSize.y;

    // optics of a thick clear plate: a gentle lens bulge, stronger bending toward the edges,
    // and a faint, slow unevenness in the surface
    float r2 = dot(c * vec2(aspect, 1.0), c * vec2(aspect, 1.0));
    float edge = smoothstep(0.34, 0.5, max(abs(c.x), abs(c.y)));
    vec2 d = c * (1.0 - 0.10 * r2) + c * edge * 0.07;
    d += 0.0035 * vec2(sin(uv.y * 16.0 + uTime * 0.5), cos(uv.x * 13.0 - uTime * 0.4));
    vec2 suv = d + 0.5;

    // frost: many soft samples across a radius that shrinks as the glass clears
    float radius = 0.0015 + uFrost * 0.055;
    vec3 col = vec3(0.0);
    float total = 0.0;
    for (int i = 0; i < 24; i++) {
      float fi = float(i);
      float r = sqrt((fi + 0.5) / 24.0) * radius;
      float a = fi * 2.39996;
      vec2 o = vec2(cos(a), sin(a)) * r * vec2(1.0, aspect);
      vec3 s = uLive > 0.5 ? sampleVideo(suv + o) : sampleStill(suv + o);
      col += s;
      total += 1.0;
    }
    col /= total;

    // monochrome, with a calm tonal range so it reads as an image in the material
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    lum = smoothstep(0.04, 0.96, lum);
    float g = mix(0.12, 0.9, lum);
    // frosted glass lifts and flattens what is behind it
    g = mix(g, 0.8, uFrost * 0.55);

    // light on the glass: a soft diagonal sheen that drifts, brighter at grazing angles
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(-vViewPos);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    float band = uv.x * 0.8 + uv.y * 0.6 - 0.95 - 0.06 * sin(uTime * 0.25);
    float sheen = exp(-band * band * 40.0);
    g = g * (1.0 - 0.18 * edge) + sheen * 0.10 + fres * 0.25;

    // dissolving: the image breaks up softly from the noise and the card shows through
    float n = fbm(uv * 5.0 + 3.1);
    float keep = smoothstep(uDissolve * 1.15 - 0.15, uDissolve * 1.15, n);
    float alpha = uReveal * keep * 0.94;
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(vec3(g), alpha);
  }
`;function Xe({geometry:s}){const l=a.useMemo(()=>new je(new Uint8Array([200,200,200,255]),1,1),[]),o=a.useMemo(()=>{s.boundingBox||s.computeBoundingBox();const y=s.boundingBox;return{uVideo:{value:l},uLive:{value:0},uVideoAspect:{value:4/3},uBBMin:{value:y.min.clone()},uBBSize:{value:y.getSize(new V)},uReveal:{value:0},uFrost:{value:1},uDissolve:{value:0},uTime:{value:0}}},[s,l]);return G((y,p)=>{const n=o;n.uTime.value+=p;const t=E.video,c=t==null?void 0:t.image,d=t&&c&&c.videoWidth>0;n.uVideo.value=d?t:l,n.uLive.value=d?1:0,d&&(n.uVideoAspect.value=c.videoWidth/c.videoHeight),n.uReveal.value=E.reveal,n.uFrost.value=E.frost,n.uDissolve.value=E.dissolve}),b.jsx("mesh",{geometry:s,scale:[1.004,1.004,1.6],renderOrder:1.5,children:b.jsx("shaderMaterial",{vertexShader:He,fragmentShader:Qe,uniforms:o,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1})})}const L={show:!1,blend:0},Z=(s,l=0,o=1)=>Math.min(o,Math.max(l,s)),re=s=>s*s*(3-2*s),Je=1.6,ne=2.25;function Ze({phone:s,stage:l}){const{size:o}=z(),y=a.useMemo(()=>new V,[]);return G(({camera:p})=>{if(!Y.cardReady)return;y.lerp(Y.cardCenter,y.lengthSq()===0?1:.08);const n=Math.tan(ae.degToRad(p.fov/2)),t=o.width/o.height,c=ne/(2*n*(s?.44:.5)),d=Math.min(ne/(2*n),Je/(2*n*t))*.8,u=re(Z(l.p)),U=c+(-2.8-c)*u,g=.12*(1-Z(u*2));p.position.set(y.x,y.y+g,y.z+U),p.lookAt(y.x,y.y+g-.035*u,y.z+U-1);const m=d*1.6;L.blend=re(Z((m-U)/(m-d)))}),null}const Ke=2.25;function et(s){const l=s.index?s.toNonIndexed():s.clone(),o=l.attributes.position,y=l.attributes.normal,p=[],n=new V,t=new V,c=new V;for(let u=0;u<o.count;u+=3)(y?y.getZ(u)+y.getZ(u+1)+y.getZ(u+2):0)>1.5&&(n.fromBufferAttribute(o,u),t.fromBufferAttribute(o,u+1),c.fromBufferAttribute(o,u+2),p.push(n.x,n.y,n.z,t.x,t.y,t.z,c.x,c.y,c.z));const d=new Ce;return d.setAttribute("position",new Pe(p,3)),d.computeVertexNormals(),d.computeBoundingBox(),d}function tt({geometry:s}){const l=a.useMemo(()=>et(s),[s]),o=a.useMemo(()=>l.boundingBox.getCenter(new V),[l]),y=a.useMemo(()=>new se,[]),p=a.useRef(null),n=a.useRef(null);return G(()=>{p.current&&(p.current.visible=L.show),n.current&&(n.current.blend=L.show?L.blend:0)}),b.jsx("mesh",{ref:p,geometry:l,position:[0,0,.0015],renderOrder:1,visible:!1,children:b.jsxs(Ge,{ref:n,resolution:1024,children:[b.jsx("color",{attach:"background",args:["#0b0b0c"]}),b.jsx("fog",{attach:"fog",args:["#0b0b0c",7,32]}),b.jsxs("group",{position:[o.x,o.y,o.z],scale:1/Ke,children:[b.jsxs("mesh",{rotation:[-Math.PI/2,0,0],position:[0,-1,-20],children:[b.jsx("planeGeometry",{args:[80,80]}),b.jsx("meshStandardMaterial",{color:"#7c7c7e",roughness:.92,metalness:0})]}),b.jsx("primitive",{object:y,position:[0,-1,-10]}),b.jsx("spotLight",{position:[0,3.2,-10],target:y,angle:.75,penumbra:1,intensity:60,decay:2}),b.jsx("hemisphereLight",{args:["#ffffff","#000000",.12]})]})]})})}const W={p:0};Y.progress=.3;const I=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches,rt=(s,l=0,o=1)=>Math.min(o,Math.max(l,s));function nt(){const[s]=a.useState(()=>window.innerWidth<768),[l,o]=a.useState("off"),[y,p]=a.useState(!1),n=a.useRef("prove"),t=a.useRef(null),c=a.useRef(null),d=a.useRef(null),u=a.useRef(null),U=a.useRef(null),g=a.useRef(!1),m=a.useRef(null),h=a.useRef(null);a.useEffect(()=>{E.video=null,E.reveal=1,E.frost=1,E.dissolve=0,L.show=!1,W.p=0,A.set(d.current,I()?{opacity:0}:{yPercent:112})},[]);const e=a.useCallback(()=>{var _,C,F;const i=!!((_=t.current)!=null&&_.stream),v=(C=t.current)==null?void 0:C.stream;v==null||v.getTracks().forEach(k=>k.stop()),(F=m.current)==null||F.dispose(),m.current=null,E.video=null,o("off"),i&&U.current&&(U.current.textContent="Your camera is off.")},[]),r=a.useCallback(()=>{var C;const i=(C=t.current)==null?void 0:C.video;if(!i)return;const v=new Fe(i);v.colorSpace=Ee,v.minFilter=H,v.generateMipmaps=!1,m.current=v,E.video=v,o("on");const _=I();A.fromTo(E,{reveal:.25},{reveal:1,duration:_?0:.9,ease:"sine.out"}),A.fromTo(E,{frost:1},{frost:0,duration:_?0:2.4,delay:_?0:.4,ease:"power2.inOut"}),U.current&&(U.current.textContent="Your camera is on. Its image is shown only on the card.")},[]),x=a.useCallback(()=>{o("off"),U.current&&(U.current.textContent="Continuing without the camera.")},[]),f=a.useCallback(()=>{e(),A.to(E,{frost:1,duration:I()?0:.8})},[e]),R=a.useCallback(()=>{g.current=!0,n.current="open",p(!0),L.show=!0;const i=I(),v=A.timeline({onComplete:()=>{g.current=!1}});v.to(E,{reveal:0,duration:i?.6:1.6,ease:"sine.inOut"},0),v.to(c.current,i?{opacity:0,duration:.4}:{yPercent:-112,duration:.6,ease:"power3.inOut"},i?0:.5),v.add(()=>e(),i?.65:1.65)},[e]),M=a.useCallback(()=>{g.current=!0,n.current="inside";const i=I(),v=A.timeline({onComplete:()=>{g.current=!1}});v.to(W,{p:1,duration:i?0:3.8,ease:"power2.inOut"},0),v.fromTo(d.current,i?{opacity:0,yPercent:0}:{opacity:1,yPercent:112},i?{opacity:1,duration:.5}:{yPercent:0,duration:.9,ease:"power3.out"},i?.1:3.4),v.add(()=>{U.current&&(U.current.textContent="Identity is only the beginning.")},i?.1:3.4)},[]),w=a.useCallback(()=>{g.current||(n.current==="prove"?R():n.current==="open"&&M())},[R,M]),j=a.useCallback((i=!1)=>{if(g.current||n.current==="prove")return;g.current=!0;const v=I(),_=A.timeline({onComplete:()=>{g.current=!1}});let C=0;n.current==="inside"&&(_.to(d.current,v?{opacity:0,duration:.3}:{yPercent:112,duration:.5,ease:"power3.in"},0),_.to(W,{p:0,duration:v?0:3.2,ease:"power2.inOut"},.3),_.add(()=>{n.current="open"},v?.3:3.5),C=v?.4:3.5,!i)||(_.add(()=>{n.current="prove",p(!1)},C),_.to(E,{reveal:1,frost:1,duration:v?.4:1.4,ease:"sine.inOut"},C),_.add(()=>{L.show=!1},C+(v?.4:1.4)),_.fromTo(c.current,v?{opacity:0,yPercent:0}:{yPercent:112},v?{opacity:1,duration:.3}:{yPercent:0,duration:.6,ease:"power3.out"},C+(v?.1:.4)))},[]);a.useEffect(()=>{let i=null,v=null;const _=P=>{i={x:P.clientX,y:P.clientY,onCard:Y.hovered}},C=P=>{i!=null&&i.onCard&&Math.hypot(P.clientX-i.x,P.clientY-i.y)<6&&w(),i=null},F=P=>{var q,te;(te=(q=P.target).closest)!=null&&te.call(q,"button, a")||(["Enter"," ","ArrowDown","PageDown"].includes(P.key)&&(P.preventDefault(),w()),["ArrowUp","PageUp","Escape"].includes(P.key)&&(P.preventDefault(),j()))},k=P=>{P.preventDefault(),P.deltaY>12?w():P.deltaY<-12&&j()},B=P=>{v=P.touches[0].clientY},K=P=>{if(v===null)return;const q=v-P.touches[0].clientY;q>40?(v=null,w()):q<-40&&(v=null,j())},ee=()=>{document.hidden&&e()};return window.addEventListener("pointerdown",_),window.addEventListener("pointerup",C),window.addEventListener("keydown",F),window.addEventListener("wheel",k,{passive:!1}),window.addEventListener("touchstart",B,{passive:!0}),window.addEventListener("touchmove",K,{passive:!0}),document.addEventListener("visibilitychange",ee),()=>{window.removeEventListener("pointerdown",_),window.removeEventListener("pointerup",C),window.removeEventListener("keydown",F),window.removeEventListener("wheel",k),window.removeEventListener("touchstart",B),window.removeEventListener("touchmove",K),document.removeEventListener("visibilitychange",ee),e()}},[w,j,e]),a.useEffect(()=>{let i=0,v=0;const _=()=>{var C;if(Y.cardReady&&!v&&(v=performance.now()),v&&performance.now()-v>1200&&((C=h.current)==null||C.classList.add("is-ready")),u.current){const F=n.current==="inside"?rt((W.p-.9)/.1):0;u.current.style.opacity=F.toFixed(3),u.current.style.visibility=F<.01?"hidden":"visible"}i=requestAnimationFrame(_)};return i=requestAnimationFrame(_),()=>cancelAnimationFrame(i)},[]);const S=a.useMemo(()=>b.jsx(Te,{position:[0,0,13],gravity:[0,-40,0],frontImage:"/preview/inward/card-blank.png",backImage:"/preview/inward/card-blank.png",imageFit:"cover",lanyardImage:"/preview/inward/strap-18191e.png",cardOverlay:i=>b.jsxs(b.Fragment,{children:[b.jsx(tt,{geometry:i}),b.jsx(Xe,{geometry:i})]}),children:b.jsx(Ze,{phone:s,stage:W})}),[s]);return b.jsxs("div",{ref:h,className:"stage",children:[b.jsx("div",{className:"scene","aria-hidden":"true",children:b.jsx("div",{className:"scene__dim",children:S})}),b.jsx("div",{className:"words",children:b.jsx("div",{className:"words__stack","aria-hidden":"true",children:b.jsx("div",{className:"mask",children:b.jsx("p",{ref:c,className:"line font-editorial",children:"Prove your identity."})})})}),b.jsx("div",{className:"inside","aria-hidden":"true",children:b.jsx("div",{className:"mask",children:b.jsx("p",{ref:d,className:"line font-editorial inside__line",children:"Identity is only the beginning."})})}),b.jsxs("div",{className:`cam${y?" is-gone":""}`,children:[l==="on"?b.jsx("button",{type:"button",className:"cam__btn",onClick:f,children:"Turn off camera"}):b.jsx("button",{type:"button",className:"cam__btn",onClick:()=>o("asking"),disabled:l==="asking",children:"Use camera"}),b.jsx("p",{className:"cam__note",children:"Optional. Never recorded or stored."})]}),(l==="asking"||l==="on")&&b.jsx($e,{ref:t,className:"cam__video",audio:!1,mirrored:!1,videoConstraints:{facingMode:"user",width:{ideal:640},height:{ideal:480}},onUserMedia:r,onUserMediaError:x,"aria-hidden":"true",tabIndex:-1}),b.jsx("button",{ref:u,type:"button",className:"back",onClick:()=>j(!0),children:"Back"}),b.jsx("h1",{className:"visually-hidden",children:"Prove your identity"}),b.jsx("p",{className:"visually-hidden","aria-live":"polite",ref:U}),b.jsx(ke,{fixed:!0,opacity:.04,blendMode:"normal",zIndex:70})]})}Oe(document.getElementById("root")).render(b.jsx(nt,{}));
