import{r as h,b as Q,d as K,D as X,V as z,e as G,j as p,C as Z,f as ee,a as P,h as te,S as ne,i as re,g as E,L as ie,N as oe,u as ae,M as se,c as ue}from"./app-DWD2QJ2S.js";var Y={exports:{}};(function(m,v){(function(l,f){m.exports=f(h)})(Q,function(y){return function(l){var f={};function o(r){if(f[r])return f[r].exports;var a=f[r]={i:r,l:!1,exports:{}};return l[r].call(a.exports,a,a.exports,o),a.l=!0,a.exports}return o.m=l,o.c=f,o.d=function(r,a,d){o.o(r,a)||Object.defineProperty(r,a,{enumerable:!0,get:d})},o.r=function(r){typeof Symbol<"u"&&Symbol.toStringTag&&Object.defineProperty(r,Symbol.toStringTag,{value:"Module"}),Object.defineProperty(r,"__esModule",{value:!0})},o.t=function(r,a){if(a&1&&(r=o(r)),a&8||a&4&&typeof r=="object"&&r&&r.__esModule)return r;var d=Object.create(null);if(o.r(d),Object.defineProperty(d,"default",{enumerable:!0,value:r}),a&2&&typeof r!="string")for(var C in r)o.d(d,C,(function(O){return r[O]}).bind(null,C));return d},o.n=function(r){var a=r&&r.__esModule?function(){return r.default}:function(){return r};return o.d(a,"a",a),a},o.o=function(r,a){return Object.prototype.hasOwnProperty.call(r,a)},o.p="",o(o.s="./src/react-webcam.tsx")}({"./src/react-webcam.tsx":function(l,f,o){o.r(f);var r=o("react"),a=function(){var x=function(u,e){return x=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,c){t.__proto__=c}||function(t,c){for(var s in c)c.hasOwnProperty(s)&&(t[s]=c[s])},x(u,e)};return function(u,e){x(u,e);function t(){this.constructor=u}u.prototype=e===null?Object.create(e):(t.prototype=e.prototype,new t)}}(),d=function(){return d=Object.assign||function(x){for(var u,e=1,t=arguments.length;e<t;e++){u=arguments[e];for(var c in u)Object.prototype.hasOwnProperty.call(u,c)&&(x[c]=u[c])}return x},d.apply(this,arguments)},C=function(x,u){var e={};for(var t in x)Object.prototype.hasOwnProperty.call(x,t)&&u.indexOf(t)<0&&(e[t]=x[t]);if(x!=null&&typeof Object.getOwnPropertySymbols=="function")for(var c=0,t=Object.getOwnPropertySymbols(x);c<t.length;c++)u.indexOf(t[c])<0&&Object.prototype.propertyIsEnumerable.call(x,t[c])&&(e[t[c]]=x[t[c]]);return e};(function(){typeof window>"u"||(navigator.mediaDevices===void 0&&(navigator.mediaDevices={}),navigator.mediaDevices.getUserMedia===void 0&&(navigator.mediaDevices.getUserMedia=function(u){var e=navigator.getUserMedia||navigator.webkitGetUserMedia||navigator.mozGetUserMedia||navigator.msGetUserMedia;return e?new Promise(function(t,c){e.call(navigator,u,t,c)}):Promise.reject(new Error("getUserMedia is not implemented in this browser"))}))})();function O(){return!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}var L=function(x){a(u,x);function u(e){var t=x.call(this,e)||this;return t.canvas=null,t.ctx=null,t.requestUserMediaId=0,t.unmounted=!1,t.state={hasUserMedia:!1},t}return u.prototype.componentDidMount=function(){var e=this,t=e.state,c=e.props;if(this.unmounted=!1,!O()){c.onUserMediaError("getUserMedia not supported");return}t.hasUserMedia||this.requestUserMedia(),c.children&&typeof c.children!="function"&&console.warn("children must be a function")},u.prototype.componentDidUpdate=function(e){var t=this.props;if(!O()){t.onUserMediaError("getUserMedia not supported");return}var c=JSON.stringify(e.audioConstraints)!==JSON.stringify(t.audioConstraints),s=JSON.stringify(e.videoConstraints)!==JSON.stringify(t.videoConstraints),M=e.minScreenshotWidth!==t.minScreenshotWidth,g=e.minScreenshotHeight!==t.minScreenshotHeight;(s||M||g)&&(this.canvas=null,this.ctx=null),(c||s)&&(this.stopAndCleanup(),this.requestUserMedia())},u.prototype.componentWillUnmount=function(){this.unmounted=!0,this.stopAndCleanup()},u.stopMediaStream=function(e){e&&(e.getVideoTracks&&e.getAudioTracks?(e.getVideoTracks().map(function(t){e.removeTrack(t),t.stop()}),e.getAudioTracks().map(function(t){e.removeTrack(t),t.stop()})):e.stop())},u.prototype.stopAndCleanup=function(){var e=this.state;e.hasUserMedia&&(u.stopMediaStream(this.stream),e.src&&window.URL.revokeObjectURL(e.src))},u.prototype.getScreenshot=function(e){var t=this,c=t.state,s=t.props;if(!c.hasUserMedia)return null;var M=this.getCanvas(e);return M&&M.toDataURL(s.screenshotFormat,s.screenshotQuality)},u.prototype.getCanvas=function(e){var t=this,c=t.state,s=t.props;if(!this.video||!c.hasUserMedia||!this.video.videoHeight)return null;if(!this.ctx){var M=this.video.videoWidth,g=this.video.videoHeight;if(!this.props.forceScreenshotSourceSize){var w=M/g;M=s.minScreenshotWidth||this.video.clientWidth,g=M/w,s.minScreenshotHeight&&g<s.minScreenshotHeight&&(g=s.minScreenshotHeight,M=g*w)}this.canvas=document.createElement("canvas"),this.canvas.width=(e==null?void 0:e.width)||M,this.canvas.height=(e==null?void 0:e.height)||g,this.ctx=this.canvas.getContext("2d")}var B=this,i=B.ctx,n=B.canvas;return i&&n&&(n.width=(e==null?void 0:e.width)||n.width,n.height=(e==null?void 0:e.height)||n.height,s.mirrored&&(i.translate(n.width,0),i.scale(-1,1)),i.imageSmoothingEnabled=s.imageSmoothing,i.drawImage(this.video,0,0,(e==null?void 0:e.width)||n.width,(e==null?void 0:e.height)||n.height),s.mirrored&&(i.scale(-1,1),i.translate(-n.width,0))),n},u.prototype.requestUserMedia=function(){var e=this,t=this.props,c=function(g,w){var B={video:typeof w<"u"?w:!0};t.audio&&(B.audio=typeof g<"u"?g:!0),e.requestUserMediaId++;var i=e.requestUserMediaId;navigator.mediaDevices.getUserMedia(B).then(function(n){e.unmounted||i!==e.requestUserMediaId?u.stopMediaStream(n):e.handleUserMedia(null,n)}).catch(function(n){e.handleUserMedia(n)})};if("mediaDevices"in navigator)c(t.audioConstraints,t.videoConstraints);else{var s=function(g){return{optional:[{sourceId:g}]}},M=function(g){var w=g.deviceId;return typeof w=="string"?w:Array.isArray(w)&&w.length>0?w[0]:typeof w=="object"&&w.ideal?w.ideal:null};MediaStreamTrack.getSources(function(g){var w=null,B=null;g.forEach(function(b){b.kind==="audio"?w=b.id:b.kind==="video"&&(B=b.id)});var i=M(t.audioConstraints);i&&(w=i);var n=M(t.videoConstraints);n&&(B=n),c(s(w),s(B))})}},u.prototype.handleUserMedia=function(e,t){var c=this.props;if(e||!t){this.setState({hasUserMedia:!1}),c.onUserMediaError(e);return}this.stream=t;try{this.video&&(this.video.srcObject=t),this.setState({hasUserMedia:!0})}catch{this.setState({hasUserMedia:!0,src:window.URL.createObjectURL(t)})}c.onUserMedia(t)},u.prototype.render=function(){var e=this,t=this,c=t.state,s=t.props,M=s.audio;s.forceScreenshotSourceSize;var g=s.disablePictureInPicture;s.onUserMedia,s.onUserMediaError,s.screenshotFormat,s.screenshotQuality,s.minScreenshotWidth,s.minScreenshotHeight,s.audioConstraints,s.videoConstraints,s.imageSmoothing;var w=s.mirrored,B=s.style,i=B===void 0?{}:B,n=s.children,b=C(s,["audio","forceScreenshotSourceSize","disablePictureInPicture","onUserMedia","onUserMediaError","screenshotFormat","screenshotQuality","minScreenshotWidth","minScreenshotHeight","audioConstraints","videoConstraints","imageSmoothing","mirrored","style","children"]),I=w?d(d({},i),{transform:(i.transform||"")+" scaleX(-1)"}):i,_={getScreenshot:this.getScreenshot.bind(this)};return r.createElement(r.Fragment,null,r.createElement("video",d({autoPlay:!0,disablePictureInPicture:g,src:c.src,muted:!M,playsInline:!0,ref:function(R){e.video=R},style:I},b)),n&&n(_))},u.defaultProps={audio:!1,disablePictureInPicture:!1,forceScreenshotSourceSize:!1,imageSmoothing:!0,mirrored:!1,onUserMedia:function(){},onUserMediaError:function(){},screenshotFormat:"image/webp",screenshotQuality:.92},u}(r.Component);f.default=L},react:function(l,f){l.exports=y}}).default})})(Y);var ce=Y.exports;const le=K(ce),S={video:null,reveal:0,frost:1,dissolve:0,live:0},de=`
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
`,fe=`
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
`;function ve({geometry:m}){const v=h.useMemo(()=>new X(new Uint8Array([200,200,200,255]),1,1),[]),y=h.useMemo(()=>{m.boundingBox||m.computeBoundingBox();const l=m.boundingBox;return{uVideo:{value:v},uLive:{value:0},uVideoAspect:{value:4/3},uBBMin:{value:l.min.clone()},uBBSize:{value:l.getSize(new z)},uReveal:{value:0},uFrost:{value:1},uDissolve:{value:0},uTime:{value:0}}},[m,v]);return G((l,f)=>{const o=y;o.uTime.value+=f;const r=S.video,a=r==null?void 0:r.image,d=r&&a&&a.videoWidth>0;o.uVideo.value=d?r:v,o.uLive.value=d?1:0,d&&(o.uVideoAspect.value=a.videoWidth/a.videoHeight),o.uReveal.value=S.reveal,o.uFrost.value=S.frost,o.uDissolve.value=S.dissolve}),p.jsx("mesh",{geometry:m,scale:[1.004,1.004,1.6],renderOrder:1,children:p.jsx("shaderMaterial",{vertexShader:de,fragmentShader:fe,uniforms:y,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1})})}const j={grantedIn:0,grantedOut:0,beginningIn:0,motion:1},he=new Z("#121316"),T=1600,k=2250,pe=.54,me=.28,A=["Identity is","only the","beginning."];function ge(m){const v=m.getContext("2d");v.clearRect(0,0,T,k),v.textAlign="center",v.textBaseline="middle",v.globalCompositeOperation="lighter";const y=(a,d)=>(v.font="400 100px Newsreader, Georgia, serif",100*d*T/v.measureText(a).width),l=y("Access granted.",pe);v.font=`400 ${l}px Newsreader, Georgia, serif`,v.fillStyle="rgb(255,0,0)",v.fillText("Access granted.",T/2,k/2);const f=A.reduce((a,d)=>d.length>a.length?d:a,""),o=y(f,me);v.font=`400 ${o}px Newsreader, Georgia, serif`,v.fillStyle="rgb(0,255,0)";const r=o*1.08;return A.forEach((a,d)=>v.fillText(a,T/2,k/2+(d-(A.length-1)/2)*r)),{grantedH:l*1.3/k,beginningH:(r*A.length+o*.3)/k}}const ye=`
  varying vec3 vLocal;
  varying vec3 vNormalLocal;
  void main() {
    vLocal = position;
    vNormalLocal = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,we=`
  uniform sampler2D uText;
  uniform vec3 uBBMin;
  uniform vec3 uBBSize;
  uniform vec3 uInk;
  uniform float uGrantedH, uBeginningH;
  uniform float uGrantedIn, uGrantedOut, uBeginningIn, uMotion;
  varying vec3 vLocal;
  varying vec3 vNormalLocal;

  // one line of type, rising in from below its mask and out above it
  float line(vec2 uv, float h, float tin, float tout, int channel) {
    float inside = step(abs(uv.y - 0.5), h * 0.5);
    float shift = uMotion > 0.5 ? (1.0 - tin) * h - tout * h : 0.0;
    vec4 s = texture2D(uText, uv + vec2(0.0, shift));
    float v = channel == 0 ? s.r : s.g;
    return v * inside * (uMotion > 0.5 ? 1.0 : tin * (1.0 - tout));
  }

  void main() {
    if (vNormalLocal.z < 0.5) discard;
    vec2 uv = (vLocal.xy - uBBMin.xy) / uBBSize.xy;
    float a = max(line(uv, uGrantedH, uGrantedIn, uGrantedOut, 0), line(uv, uBeginningH, uBeginningIn, 0.0, 1));
    if (a < 0.004) discard;
    gl_FragColor = vec4(uInk, a * 0.94);
  }
`;function xe({geometry:m}){const{canvas:v,texture:y}=h.useMemo(()=>{const f=document.createElement("canvas");f.width=T,f.height=k;const o=new ee(f);return o.anisotropy=8,{canvas:f,texture:o}},[]),l=h.useMemo(()=>{m.boundingBox||m.computeBoundingBox();const f=m.boundingBox;return{uText:{value:y},uBBMin:{value:f.min.clone()},uBBSize:{value:f.getSize(new z)},uInk:{value:he},uGrantedH:{value:.06},uBeginningH:{value:.18},uGrantedIn:{value:0},uGrantedOut:{value:0},uBeginningIn:{value:0},uMotion:{value:1}}},[m,y]);return h.useEffect(()=>{var r;let f=!0;const o=()=>{if(!f)return;const a=ge(v);l.uGrantedH.value=a.grantedH,l.uBeginningH.value=a.beginningH,y.needsUpdate=!0};return o(),(r=document.fonts)==null||r.load("400 100px Newsreader").then(o,o),()=>{f=!1,y.dispose()}},[v,y,l]),G(()=>{l.uGrantedIn.value=j.grantedIn,l.uGrantedOut.value=j.grantedOut,l.uBeginningIn.value=j.beginningIn,l.uMotion.value=j.motion}),p.jsx("mesh",{geometry:m,scale:[1.004,1.004,1.8],renderOrder:1,children:p.jsx("shaderMaterial",{vertexShader:ye,fragmentShader:we,uniforms:l,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2})})}const V={p:0};P.progress=.3;const N=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches,J=(m,v=0,y=1)=>Math.min(y,Math.max(v,m)),be=m=>m*m*(3-2*m),Me=1.6,$=2.25;function Se({phone:m}){const{camera:v,size:y}=ae(),l=h.useMemo(()=>new z,[]);return G(()=>{if(!P.cardReady)return;l.lerp(P.cardCenter,l.lengthSq()===0?1:.08);const f=Math.tan(se.degToRad(v.fov/2)),o=y.width/y.height,r=$/(2*f*(m?.5:.56)),a=Math.min($/(2*f),Me/(2*f*o))*.8,d=be(J(V.p)),C=r+(a-r)*d,O=.3*(1-d);v.position.set(l.x,l.y+O,l.z+C),v.lookAt(l.x,l.y+O,l.z)}),null}function Ce(){const[m]=h.useState(()=>window.innerWidth<768),[v,y]=h.useState("off"),[l,f]=h.useState(!1),o=h.useRef("prove"),r=h.useRef(null),a=h.useRef(null),d=h.useRef(null),C=h.useRef(null),O=h.useRef(!1),L=h.useRef(null),x=h.useRef(null);h.useEffect(()=>{S.video=null,S.reveal=1,S.frost=1,S.dissolve=0,j.grantedIn=0,j.grantedOut=0,j.beginningIn=0,j.motion=N()?0:1},[]);const u=h.useCallback(()=>{var n,b;const i=(n=r.current)==null?void 0:n.stream;i==null||i.getTracks().forEach(I=>I.stop()),(b=L.current)==null||b.dispose(),L.current=null,S.video=null,y("off")},[]),e=h.useCallback(()=>{var I;const i=(I=r.current)==null?void 0:I.video;if(!i)return;const n=new te(i);n.colorSpace=ne,n.minFilter=re,n.generateMipmaps=!1,L.current=n,S.video=n,y("on");const b=N();E.fromTo(S,{reveal:.25},{reveal:1,duration:b?0:.9,ease:"sine.out"}),E.fromTo(S,{frost:1},{frost:0,duration:b?0:2.4,delay:b?0:.4,ease:"power2.inOut"}),C.current&&(C.current.textContent="Your camera is on. Its image is shown only on the card.")},[]),t=h.useCallback(()=>{y("off"),C.current&&(C.current.textContent="Continuing without the camera.")},[]),c=h.useCallback(()=>{u(),E.to(S,{frost:1,duration:N()?0:.8})},[u]),s=h.useCallback(()=>{O.current=!0,o.current="granted",f(!0);const i=N(),n=E.timeline({onComplete:()=>{O.current=!1}});n.to(S,{dissolve:1,duration:1.1,ease:"sine.inOut"},0),n.add(()=>u(),1.15),n.to(a.current,i?{opacity:0,duration:.4}:{yPercent:-112,duration:.6,ease:"power3.inOut"},.25),n.to(j,{grantedIn:1,duration:i?.4:.8,ease:"power3.inOut"},.9),C.current&&(C.current.textContent="Access granted.")},[u]),M=h.useCallback(()=>{O.current=!0,o.current="inside";const i=N(),n=E.timeline({onComplete:()=>{O.current=!1}});n.to(V,{p:1,duration:i?0:3.6,ease:"power1.inOut"},0),n.to(j,{grantedOut:1,duration:i?.4:.7,ease:"power3.inOut"},i?.1:3.1),n.to(j,{beginningIn:1,duration:i?.5:.9,ease:"power3.inOut"},i?.6:3.6),n.add(()=>{C.current&&(C.current.textContent="Identity is only the beginning.")},i?.6:3.6)},[]),g=h.useCallback(()=>{O.current||(o.current==="prove"?s():o.current==="granted"&&M())},[s,M]),w=h.useCallback(()=>{if(O.current)return;O.current=!0;const i=N(),n=E.timeline({onComplete:()=>{O.current=!1,o.current="prove",f(!1)}});n.to(j,{beginningIn:0,duration:.4},0),n.to(V,{p:0,duration:i?0:2.4,ease:"power1.inOut"},.2),n.add(()=>{j.grantedIn=0,j.grantedOut=0,S.dissolve=0,S.frost=1},.5),n.fromTo(S,{reveal:0},{reveal:1,duration:.8},i?.5:2.2),n.fromTo(a.current,i?{opacity:0,yPercent:0}:{yPercent:112},i?{opacity:1,duration:.3}:{yPercent:0,duration:.6,ease:"power3.inOut"},i?.5:2.2)},[]);h.useEffect(()=>{let i=null,n=null;const b=U=>{i={x:U.clientX,y:U.clientY,onCard:P.hovered}},I=U=>{i!=null&&i.onCard&&Math.hypot(U.clientX-i.x,U.clientY-i.y)<6&&g(),i=null},_=U=>{var D,q;(q=(D=U.target).closest)!=null&&q.call(D,"button, a")||["Enter"," ","ArrowDown","PageDown"].includes(U.key)&&(U.preventDefault(),g())},R=U=>{U.preventDefault(),U.deltaY>12&&g()},F=U=>{n=U.touches[0].clientY},H=U=>{n!==null&&n-U.touches[0].clientY>40&&(n=null,g())},W=()=>{document.hidden&&u()};return window.addEventListener("pointerdown",b),window.addEventListener("pointerup",I),window.addEventListener("keydown",_),window.addEventListener("wheel",R,{passive:!1}),window.addEventListener("touchstart",F,{passive:!0}),window.addEventListener("touchmove",H,{passive:!0}),document.addEventListener("visibilitychange",W),()=>{window.removeEventListener("pointerdown",b),window.removeEventListener("pointerup",I),window.removeEventListener("keydown",_),window.removeEventListener("wheel",R),window.removeEventListener("touchstart",F),window.removeEventListener("touchmove",H),document.removeEventListener("visibilitychange",W),u()}},[g,u]),h.useEffect(()=>{let i=0,n=0;const b=()=>{var I;if(P.cardReady&&!n&&(n=performance.now()),n&&performance.now()-n>1200&&((I=x.current)==null||I.classList.add("is-ready")),d.current){const _=o.current==="inside"?J((V.p-.9)/.1):0;d.current.style.opacity=_.toFixed(3),d.current.style.visibility=_<.01?"hidden":"visible"}i=requestAnimationFrame(b)};return i=requestAnimationFrame(b),()=>cancelAnimationFrame(i)},[]);const B=h.useMemo(()=>p.jsx(ie,{position:[0,0,13],gravity:[0,-40,0],frontImage:"/preview/inward/card-blank.png",backImage:"/preview/inward/card-blank.png",imageFit:"cover",lanyardImage:"/preview/inward/strap-18191e.png",cardOverlay:i=>p.jsxs(p.Fragment,{children:[p.jsx(ve,{geometry:i}),p.jsx(xe,{geometry:i})]}),children:p.jsx(Se,{phone:m})}),[m]);return p.jsxs("div",{ref:x,className:"stage",children:[p.jsx("div",{className:"scene","aria-hidden":"true",children:p.jsx("div",{className:"scene__dim",children:B})}),p.jsx("div",{className:"words",children:p.jsx("div",{className:"words__stack","aria-hidden":"true",children:p.jsx("div",{className:"mask",children:p.jsx("p",{ref:a,className:"line font-editorial",children:"Prove your identity."})})})}),p.jsxs("div",{className:`cam${l?" is-gone":""}`,children:[v==="on"?p.jsx("button",{type:"button",className:"cam__btn",onClick:c,children:"Turn off camera"}):p.jsx("button",{type:"button",className:"cam__btn",onClick:()=>y("asking"),disabled:v==="asking",children:"Use camera"}),p.jsx("p",{className:"cam__note",children:"Optional. Never recorded or stored."})]}),(v==="asking"||v==="on")&&p.jsx(le,{ref:r,className:"cam__video",audio:!1,mirrored:!1,videoConstraints:{facingMode:"user",width:{ideal:640},height:{ideal:480}},onUserMedia:e,onUserMediaError:t,"aria-hidden":"true",tabIndex:-1}),p.jsx("button",{ref:d,type:"button",className:"back back--on-card",onClick:w,children:"Back"}),p.jsx("h1",{className:"visually-hidden",children:"Prove your identity"}),p.jsx("p",{className:"visually-hidden","aria-live":"polite",ref:C}),p.jsx(oe,{fixed:!0,opacity:.04,blendMode:"normal",zIndex:70})]})}ue(document.getElementById("root")).render(p.jsx(Ce,{}));
