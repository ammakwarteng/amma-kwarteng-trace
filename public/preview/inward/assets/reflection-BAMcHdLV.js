import{u as V,r as m,W as ie,H as ae,b as z,D as se,F as ce,d as ue,e as le,V as Q,f as Z,h as J,i as W,j as y,S as K,C as de,k as fe,G as ve,M as ee,l as he,m as pe,n as me,o as ge,p as ye,P as te,q as we,R as xe,s as re,a as D,t as be,v as Me,B as Se,w as Ue,g as A,x as Ce,L as _e,N as Re,c as je}from"./app-WchsUdj1.js";function Pe(h,v,i){const p=V(d=>d.size),u=V(d=>d.viewport),n=p.width*u.dpr,r=p.height*u.dpr,l={},{samples:g=0,depth:S,...U}=l,b=m.useMemo(()=>{const d=new ie(n,r,{minFilter:z,magFilter:z,type:ae,...U});return S&&(d.depthTexture=new se(n,r,ce)),d.samples=g,d},[]);return m.useLayoutEffect(()=>{b.setSize(n,r),g&&(b.samples=g)},[g,b,n,r]),m.useEffect(()=>()=>b.dispose(),[]),b}var ne={exports:{}};(function(h,v){(function(p,u){h.exports=u(m)})(ue,function(i){return function(p){var u={};function n(r){if(u[r])return u[r].exports;var l=u[r]={i:r,l:!1,exports:{}};return p[r].call(l.exports,l,l.exports,n),l.l=!0,l.exports}return n.m=p,n.c=u,n.d=function(r,l,g){n.o(r,l)||Object.defineProperty(r,l,{enumerable:!0,get:g})},n.r=function(r){typeof Symbol<"u"&&Symbol.toStringTag&&Object.defineProperty(r,Symbol.toStringTag,{value:"Module"}),Object.defineProperty(r,"__esModule",{value:!0})},n.t=function(r,l){if(l&1&&(r=n(r)),l&8||l&4&&typeof r=="object"&&r&&r.__esModule)return r;var g=Object.create(null);if(n.r(g),Object.defineProperty(g,"default",{enumerable:!0,value:r}),l&2&&typeof r!="string")for(var S in r)n.d(g,S,(function(U){return r[U]}).bind(null,S));return g},n.n=function(r){var l=r&&r.__esModule?function(){return r.default}:function(){return r};return n.d(l,"a",l),l},n.o=function(r,l){return Object.prototype.hasOwnProperty.call(r,l)},n.p="",n(n.s="./src/react-webcam.tsx")}({"./src/react-webcam.tsx":function(p,u,n){n.r(u);var r=n("react"),l=function(){var d=function(f,e){return d=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,c){t.__proto__=c}||function(t,c){for(var s in c)c.hasOwnProperty(s)&&(t[s]=c[s])},d(f,e)};return function(f,e){d(f,e);function t(){this.constructor=f}f.prototype=e===null?Object.create(e):(t.prototype=e.prototype,new t)}}(),g=function(){return g=Object.assign||function(d){for(var f,e=1,t=arguments.length;e<t;e++){f=arguments[e];for(var c in f)Object.prototype.hasOwnProperty.call(f,c)&&(d[c]=f[c])}return d},g.apply(this,arguments)},S=function(d,f){var e={};for(var t in d)Object.prototype.hasOwnProperty.call(d,t)&&f.indexOf(t)<0&&(e[t]=d[t]);if(d!=null&&typeof Object.getOwnPropertySymbols=="function")for(var c=0,t=Object.getOwnPropertySymbols(d);c<t.length;c++)f.indexOf(t[c])<0&&Object.prototype.propertyIsEnumerable.call(d,t[c])&&(e[t[c]]=d[t[c]]);return e};(function(){typeof window>"u"||(navigator.mediaDevices===void 0&&(navigator.mediaDevices={}),navigator.mediaDevices.getUserMedia===void 0&&(navigator.mediaDevices.getUserMedia=function(f){var e=navigator.getUserMedia||navigator.webkitGetUserMedia||navigator.mozGetUserMedia||navigator.msGetUserMedia;return e?new Promise(function(t,c){e.call(navigator,f,t,c)}):Promise.reject(new Error("getUserMedia is not implemented in this browser"))}))})();function U(){return!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}var b=function(d){l(f,d);function f(e){var t=d.call(this,e)||this;return t.canvas=null,t.ctx=null,t.requestUserMediaId=0,t.unmounted=!1,t.state={hasUserMedia:!1},t}return f.prototype.componentDidMount=function(){var e=this,t=e.state,c=e.props;if(this.unmounted=!1,!U()){c.onUserMediaError("getUserMedia not supported");return}t.hasUserMedia||this.requestUserMedia(),c.children&&typeof c.children!="function"&&console.warn("children must be a function")},f.prototype.componentDidUpdate=function(e){var t=this.props;if(!U()){t.onUserMediaError("getUserMedia not supported");return}var c=JSON.stringify(e.audioConstraints)!==JSON.stringify(t.audioConstraints),s=JSON.stringify(e.videoConstraints)!==JSON.stringify(t.videoConstraints),M=e.minScreenshotWidth!==t.minScreenshotWidth,x=e.minScreenshotHeight!==t.minScreenshotHeight;(s||M||x)&&(this.canvas=null,this.ctx=null),(c||s)&&(this.stopAndCleanup(),this.requestUserMedia())},f.prototype.componentWillUnmount=function(){this.unmounted=!0,this.stopAndCleanup()},f.stopMediaStream=function(e){e&&(e.getVideoTracks&&e.getAudioTracks?(e.getVideoTracks().map(function(t){e.removeTrack(t),t.stop()}),e.getAudioTracks().map(function(t){e.removeTrack(t),t.stop()})):e.stop())},f.prototype.stopAndCleanup=function(){var e=this.state;e.hasUserMedia&&(f.stopMediaStream(this.stream),e.src&&window.URL.revokeObjectURL(e.src))},f.prototype.getScreenshot=function(e){var t=this,c=t.state,s=t.props;if(!c.hasUserMedia)return null;var M=this.getCanvas(e);return M&&M.toDataURL(s.screenshotFormat,s.screenshotQuality)},f.prototype.getCanvas=function(e){var t=this,c=t.state,s=t.props;if(!this.video||!c.hasUserMedia||!this.video.videoHeight)return null;if(!this.ctx){var M=this.video.videoWidth,x=this.video.videoHeight;if(!this.props.forceScreenshotSourceSize){var w=M/x;M=s.minScreenshotWidth||this.video.clientWidth,x=M/w,s.minScreenshotHeight&&x<s.minScreenshotHeight&&(x=s.minScreenshotHeight,M=x*w)}this.canvas=document.createElement("canvas"),this.canvas.width=(e==null?void 0:e.width)||M,this.canvas.height=(e==null?void 0:e.height)||x,this.ctx=this.canvas.getContext("2d")}var j=this,o=j.ctx,a=j.canvas;return o&&a&&(a.width=(e==null?void 0:e.width)||a.width,a.height=(e==null?void 0:e.height)||a.height,s.mirrored&&(o.translate(a.width,0),o.scale(-1,1)),o.imageSmoothingEnabled=s.imageSmoothing,o.drawImage(this.video,0,0,(e==null?void 0:e.width)||a.width,(e==null?void 0:e.height)||a.height),s.mirrored&&(o.scale(-1,1),o.translate(-a.width,0))),a},f.prototype.requestUserMedia=function(){var e=this,t=this.props,c=function(x,w){var j={video:typeof w<"u"?w:!0};t.audio&&(j.audio=typeof x<"u"?x:!0),e.requestUserMediaId++;var o=e.requestUserMediaId;navigator.mediaDevices.getUserMedia(j).then(function(a){e.unmounted||o!==e.requestUserMediaId?f.stopMediaStream(a):e.handleUserMedia(null,a)}).catch(function(a){e.handleUserMedia(a)})};if("mediaDevices"in navigator)c(t.audioConstraints,t.videoConstraints);else{var s=function(x){return{optional:[{sourceId:x}]}},M=function(x){var w=x.deviceId;return typeof w=="string"?w:Array.isArray(w)&&w.length>0?w[0]:typeof w=="object"&&w.ideal?w.ideal:null};MediaStreamTrack.getSources(function(x){var w=null,j=null;x.forEach(function(C){C.kind==="audio"?w=C.id:C.kind==="video"&&(j=C.id)});var o=M(t.audioConstraints);o&&(w=o);var a=M(t.videoConstraints);a&&(j=a),c(s(w),s(j))})}},f.prototype.handleUserMedia=function(e,t){var c=this.props;if(e||!t){this.setState({hasUserMedia:!1}),c.onUserMediaError(e);return}this.stream=t;try{this.video&&(this.video.srcObject=t),this.setState({hasUserMedia:!0})}catch{this.setState({hasUserMedia:!0,src:window.URL.createObjectURL(t)})}c.onUserMedia(t)},f.prototype.render=function(){var e=this,t=this,c=t.state,s=t.props,M=s.audio;s.forceScreenshotSourceSize;var x=s.disablePictureInPicture;s.onUserMedia,s.onUserMediaError,s.screenshotFormat,s.screenshotQuality,s.minScreenshotWidth,s.minScreenshotHeight,s.audioConstraints,s.videoConstraints,s.imageSmoothing;var w=s.mirrored,j=s.style,o=j===void 0?{}:j,a=s.children,C=S(s,["audio","forceScreenshotSourceSize","disablePictureInPicture","onUserMedia","onUserMediaError","screenshotFormat","screenshotQuality","minScreenshotWidth","minScreenshotHeight","audioConstraints","videoConstraints","imageSmoothing","mirrored","style","children"]),O=w?g(g({},o),{transform:(o.transform||"")+" scaleX(-1)"}):o,k={getScreenshot:this.getScreenshot.bind(this)};return r.createElement(r.Fragment,null,r.createElement("video",g({autoPlay:!0,disablePictureInPicture:x,src:c.src,muted:!M,playsInline:!0,ref:function(E){e.video=E},style:O},C)),a&&a(k))},f.defaultProps={audio:!1,disablePictureInPicture:!1,forceScreenshotSourceSize:!1,imageSmoothing:!0,mirrored:!1,onUserMedia:function(){},onUserMediaError:function(){},screenshotFormat:"image/webp",screenshotQuality:.92},f}(r.Component);u.default=b},react:function(p,u){p.exports=i}}).default})})(ne);var Oe=ne.exports;const ke=le(Oe),P={show:!1,over:0,inside:!1,texture:null,res:new Q(1,1)},oe=`
  vec3 toDisplay(vec3 c) {
    #ifdef TONE_MAPPING
      c = toneMapping(c);
    #endif
    return linearToOutputTexel(vec4(c, 1.0)).rgb;
  }
`,R={video:null,reveal:0,frost:1,dissolve:0,approach:1,live:0},Ee=`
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
`,Te=`
  uniform sampler2D uVideo;
  uniform float uLive;        // 1 with the camera, 0 without
  uniform float uVideoAspect; // the camera image's width / height
  uniform vec3 uBBMin;
  uniform vec3 uBBSize;
  uniform float uReveal;
  uniform float uFrost;
  uniform float uDissolve;
  uniform float uApproach;
  uniform float uOver;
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
    g = g * (1.0 - 0.18 * edge);

    // dissolving: the image breaks up softly from the noise and the card shows through
    float n = fbm(uv * 5.0 + 3.1);
    float keep = smoothstep(uDissolve * 1.15 - 0.15, uDissolve * 1.15, n);
    float imageA = uReveal * uApproach * keep * 0.94;

    // the glass itself: sheen, grazing light and a thin bright bevel along the edge; where the image
    // has thinned, the edge's thickness casts a soft shadow into the opening behind it
    float m = max(abs(c.x) * aspect / (0.5 * aspect), abs(c.y) / 0.5);
    float bevel = smoothstep(0.955, 0.99, m) * (1.0 - smoothstep(0.99, 1.0, m)) * 0.16;
    vec3 film = vec3(sheen * 0.10 + fres * 0.25 + bevel) * (1.0 - uOver);
    float recess = smoothstep(0.78, 1.0, m) * 0.5 * (1.0 - imageA) * (1.0 - uOver);

    // premultiplied: the image covers what is behind it, the glass's light adds on top
    float alpha = imageA + recess * (1.0 - imageA);
    vec3 outCol = vec3(g) * imageA + film;
    if (alpha < 0.003 && film.r < 0.003) discard;
    gl_FragColor = vec4(outCol, alpha);
  }
`;function Ae({geometry:h}){const v=m.useMemo(()=>new Z(new Uint8Array([200,200,200,255]),1,1),[]),i=m.useMemo(()=>{h.boundingBox||h.computeBoundingBox();const p=h.boundingBox;return{uVideo:{value:v},uLive:{value:0},uVideoAspect:{value:4/3},uBBMin:{value:p.min.clone()},uBBSize:{value:p.getSize(new J)},uReveal:{value:0},uFrost:{value:1},uDissolve:{value:0},uApproach:{value:1},uOver:{value:0},uTime:{value:0}}},[h,v]);return W((p,u)=>{const n=i;n.uTime.value+=u;const r=R.video,l=r==null?void 0:r.image,g=r&&l&&l.videoWidth>0;n.uVideo.value=g?r:v,n.uLive.value=g?1:0,g&&(n.uVideoAspect.value=l.videoWidth/l.videoHeight),n.uReveal.value=R.reveal,n.uFrost.value=R.frost,n.uDissolve.value=R.dissolve,n.uApproach.value=R.approach,n.uOver.value=P.over}),y.jsx("mesh",{geometry:h,scale:[1.004,1.004,1.6],renderOrder:1.5,children:y.jsx("shaderMaterial",{vertexShader:Ee,fragmentShader:Te,uniforms:i,transparent:!0,premultipliedAlpha:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1})})}function Le({width:h=60,run:v=26,radius:i=6,height:p=20,floorY:u=-1,start:n=2}={}){const r=[];for(let b=0;b<=64;b++){const d=b/64,f=v+Math.PI/2*i+p,e=d*f;if(e<=v)r.push([u,n-e]);else if(e<=v+Math.PI/2*i){const t=(e-v)/i;r.push([u+i-Math.cos(t)*i,n-v-Math.sin(t)*i])}else r.push([u+i+(e-v-Math.PI/2*i),n-v-i])}const g=new te(h,1,1,64),S=g.attributes.position,U=g.attributes.uv;for(let b=0;b<S.count;b++){const d=Math.round((.5-S.getY(b))*64),[f,e]=r[d];S.setXYZ(b,S.getX(b),f,e),U.setY(b,1-d/64)}return g.computeVertexNormals(),g}function Ne(){const v=document.createElement("canvas");v.width=v.height=256;const i=v.getContext("2d"),p=i.createImageData(256,256);for(let n=0;n<256*256;n++){const r=214+Math.floor(Math.random()*42);p.data[n*4]=p.data[n*4+1]=p.data[n*4+2]=r,p.data[n*4+3]=255}i.putImageData(p,0,0);const u=new we(v);return u.wrapS=u.wrapT=xe,u.repeat.set(16,16),u.colorSpace=re,u.anisotropy=8,u}function Fe(){const h=new K,v=new de("#262628");h.background=v,h.fog=new fe(v,9,40);const i=new ve;h.add(i),i.add(new ee(Le(),new he({map:Ne(),color:"#9c9c9f",roughness:.9,metalness:0,side:pe})));const p=new me("#ffffff",140,0,.9,1,2);p.position.set(0,6,-9),p.target.position.set(0,-1,-11),i.add(p,p.target);const u=new ge("#ffffff",.55);return u.position.set(0,2,6),i.add(u,new ye("#ffffff","#3a3a3c",.45)),{scene:h,room:i}}const F=(h,v=0,i=1)=>Math.min(i,Math.max(v,h)),$=h=>h*h*(3-2*h),X=1.6,I=2.25,T=.55;function Be(){return m.useMemo(()=>{const h=new Me({uniforms:{uRoom:{value:null}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",fragmentShader:`
        uniform sampler2D uRoom;
        varying vec2 vUv;
        ${oe}
        void main() { gl_FragColor = vec4(toDisplay(texture2D(uRoom, vUv).rgb), 1.0); }
      `,depthTest:!1,depthWrite:!1}),v=new ee(new te(2,2),h);v.frustumCulled=!1;const i=new K;return i.add(v),{scene:i,mat:h}},[])}function De({phone:h,stage:v}){const{gl:i,size:p}=V(),u=Pe(),{scene:n,room:r}=m.useMemo(()=>Fe(),[]),{scene:l,mat:g}=Be(),S=m.useMemo(()=>new J,[]);return m.useEffect(()=>(P.texture=u.texture,()=>{P.texture=null}),[u]),W(({camera:U,scene:b})=>{if(D.cardReady){S.lerp(D.cardCenter,S.lengthSq()===0?1:.08);const d=Math.tan(be.degToRad(U.fov/2)),f=p.width/p.height,e=I/(2*d*(h?.44:.5)),t=Math.min(I/(2*d),X/(2*d*f))*.8,c=t*.5,s=F(v.p);let M;if(s<=T)M=e*Math.pow(c/e,s/T);else{const o=c*Math.log(e/c)/T;M=c-o*(s-T)}const x=.12*(1-F(s/T));U.position.set(S.x,S.y+x,S.z+M),U.lookAt(S.x,S.y+x-.05*F((s-T)/(1-T)),S.z+M-1),U.updateMatrixWorld();const w=Math.max(M,.001),j=Math.min(I/(2*d*w),X/(2*d*f*w));R.approach=M<=0?0:1-$(F((j-.5)/(1-.5))),P.over=$(F((t-M)/(t-c*1.2))),P.inside=P.show&&M<c*1.2,r.position.copy(S)}i.getDrawingBufferSize(P.res),P.show&&(i.setRenderTarget(u),i.render(n,U),i.setRenderTarget(null)),P.inside?(g.uniforms.uRoom.value=u.texture,i.render(l,U)):i.render(b,U)},1),null}function Ie(h){const v=h.index?h.toNonIndexed():h.clone(),i=v.attributes.position,p=v.attributes.normal,u=[];for(let r=0;r<i.count;r+=3)if(p.getZ(r)+p.getZ(r+1)+p.getZ(r+2)>1.5)for(let l=0;l<3;l++)u.push(i.getX(r+l),i.getY(r+l),i.getZ(r+l));const n=new Se;return n.setAttribute("position",new Ue(u,3)),n}function Ve({geometry:h}){const v=m.useMemo(()=>Ie(h),[h]),i=m.useRef(null),p=m.useMemo(()=>new Z(new Uint8Array([0,0,0,255]),1,1),[]),u=m.useMemo(()=>({uRoom:{value:p},uRes:{value:new Q(1,1)}}),[p]);return W(()=>{i.current&&(i.current.visible=P.show),u.uRoom.value=P.texture||p,u.uRes.value.copy(P.res)}),y.jsx("mesh",{ref:i,geometry:v,position:[0,0,.0015],renderOrder:1,visible:!1,children:y.jsx("shaderMaterial",{uniforms:u,vertexShader:"void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
          uniform sampler2D uRoom;
          uniform vec2 uRes;
          ${oe}
          void main() { gl_FragColor = vec4(toDisplay(texture2D(uRoom, gl_FragCoord.xy / uRes).rgb), 1.0); }
        `})})}const L={p:0};typeof window<"u"&&window.location.search.includes("debug")&&(window.__refl={stage:L,glass:R,portal:P,gsap:A});D.progress=.3;const B=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches,ze=(h,v=0,i=1)=>Math.min(i,Math.max(v,h));function We(){const[h]=m.useState(()=>window.innerWidth<768),[v,i]=m.useState("off"),[p,u]=m.useState(!1),n=m.useRef("prove"),r=m.useRef(null),l=m.useRef(null),g=m.useRef(null),S=m.useRef(null),U=m.useRef(null),b=m.useRef(!1),d=m.useRef(null),f=m.useRef(null);m.useEffect(()=>{R.video=null,R.reveal=1,R.frost=1,R.dissolve=0,P.show=!1,L.p=0,A.set(g.current,B()?{opacity:0}:{yPercent:112})},[]);const e=m.useCallback(()=>{var C,O,k;const o=!!((C=r.current)!=null&&C.stream),a=(O=r.current)==null?void 0:O.stream;a==null||a.getTracks().forEach(E=>E.stop()),(k=d.current)==null||k.dispose(),d.current=null,R.video=null,i("off"),o&&U.current&&(U.current.textContent="Your camera is off.")},[]),t=m.useCallback(()=>{var O;const o=(O=r.current)==null?void 0:O.video;if(!o)return;const a=new Ce(o);a.colorSpace=re,a.minFilter=z,a.generateMipmaps=!1,d.current=a,R.video=a,i("on");const C=B();A.fromTo(R,{reveal:.25},{reveal:1,duration:C?0:.9,ease:"sine.out"}),A.fromTo(R,{frost:1},{frost:0,duration:C?0:2.4,delay:C?0:.4,ease:"power2.inOut"}),U.current&&(U.current.textContent="Your camera is on. Its image is shown only on the card.")},[]),c=m.useCallback(()=>{i("off"),U.current&&(U.current.textContent="Continuing without the camera.")},[]),s=m.useCallback(()=>{e(),A.to(R,{frost:1,duration:B()?0:.8})},[e]),M=m.useCallback(()=>{b.current=!0,n.current="inside",u(!0),P.show=!0;const o=B(),a=A.timeline({onComplete:()=>{b.current=!1}});a.to(l.current,o?{opacity:0,duration:.3}:{yPercent:-112,duration:.7,ease:"power3.inOut"},o?0:.2),a.to(L,{p:1,duration:o?0:6.4,ease:"sine.inOut"},o?.3:0),a.fromTo(g.current,o?{opacity:0,yPercent:0}:{opacity:1,yPercent:112},o?{opacity:1,duration:.5}:{yPercent:0,duration:1,ease:"power3.out"},o?.4:5.4),a.add(()=>{U.current&&(U.current.textContent="Identity is only the beginning.")},o?.4:5.4)},[]),x=m.useCallback(()=>{b.current||n.current==="prove"&&M()},[M]),w=m.useCallback(()=>{if(b.current||n.current==="prove")return;b.current=!0;const o=B();R.reveal=1,R.frost=1;const a=A.timeline({onComplete:()=>{b.current=!1,n.current="prove",P.show=!1}});a.to(g.current,o?{opacity:0,duration:.3}:{yPercent:112,duration:.5,ease:"power3.in"},0),a.to(L,{p:0,duration:o?0:5.4,ease:"sine.inOut"},.3),a.add(()=>u(!1),o?.3:4.6),a.fromTo(l.current,o?{opacity:0,yPercent:0}:{yPercent:112},o?{opacity:1,duration:.3}:{yPercent:0,duration:.6,ease:"power3.out"},o?.3:4.8)},[]);m.useEffect(()=>{let o=null,a=null;const C=_=>{o={x:_.clientX,y:_.clientY,onCard:D.hovered}},O=_=>{o!=null&&o.onCard&&Math.hypot(_.clientX-o.x,_.clientY-o.y)<6&&x(),o=null},k=_=>{var N,Y;(Y=(N=_.target).closest)!=null&&Y.call(N,"button, a")||(["Enter"," ","ArrowDown","PageDown"].includes(_.key)&&(_.preventDefault(),x()),["ArrowUp","PageUp","Escape"].includes(_.key)&&(_.preventDefault(),w()))},E=_=>{_.preventDefault(),_.deltaY>12?x():_.deltaY<-12&&w()},q=_=>{a=_.touches[0].clientY},G=_=>{if(a===null)return;const N=a-_.touches[0].clientY;N>40?(a=null,x()):N<-40&&(a=null,w())},H=()=>{document.hidden&&e()};return window.addEventListener("pointerdown",C),window.addEventListener("pointerup",O),window.addEventListener("keydown",k),window.addEventListener("wheel",E,{passive:!1}),window.addEventListener("touchstart",q,{passive:!0}),window.addEventListener("touchmove",G,{passive:!0}),document.addEventListener("visibilitychange",H),()=>{window.removeEventListener("pointerdown",C),window.removeEventListener("pointerup",O),window.removeEventListener("keydown",k),window.removeEventListener("wheel",E),window.removeEventListener("touchstart",q),window.removeEventListener("touchmove",G),document.removeEventListener("visibilitychange",H),e()}},[x,w,e]),m.useEffect(()=>{let o=0,a=0;const C=()=>{var O,k;if(D.cardReady&&!a&&(a=performance.now()),a&&performance.now()-a>1200&&((O=f.current)==null||O.classList.add("is-ready")),n.current==="inside"&&R.approach<.01&&((k=r.current)!=null&&k.stream)&&e(),S.current){const E=n.current==="inside"?ze((L.p-.9)/.1):0;S.current.style.opacity=E.toFixed(3),S.current.style.visibility=E<.01?"hidden":"visible"}o=requestAnimationFrame(C)};return o=requestAnimationFrame(C),()=>cancelAnimationFrame(o)},[e]);const j=m.useMemo(()=>y.jsx(_e,{position:[0,0,13],gravity:[0,-40,0],frontImage:"/preview/inward/card-blank.png",backImage:"/preview/inward/card-blank.png",imageFit:"cover",lanyardImage:"/preview/inward/strap-18191e.png",cardOverlay:o=>y.jsxs(y.Fragment,{children:[y.jsx(Ve,{geometry:o}),y.jsx(Ae,{geometry:o})]}),children:y.jsx(De,{phone:h,stage:L})}),[h]);return y.jsxs("div",{ref:f,className:"stage",children:[y.jsx("div",{className:"scene","aria-hidden":"true",children:y.jsx("div",{className:"scene__dim",children:j})}),y.jsx("div",{className:"words",children:y.jsx("div",{className:"words__stack","aria-hidden":"true",children:y.jsx("div",{className:"mask",children:y.jsx("p",{ref:l,className:"line font-editorial",children:"Prove your identity."})})})}),y.jsx("div",{className:"inside","aria-hidden":"true",children:y.jsx("div",{className:"mask",children:y.jsx("p",{ref:g,className:"line font-editorial inside__line",children:"Identity is only the beginning."})})}),y.jsxs("div",{className:`cam${p?" is-gone":""}`,children:[v==="on"?y.jsx("button",{type:"button",className:"cam__btn",onClick:s,children:"Turn off camera"}):y.jsx("button",{type:"button",className:"cam__btn",onClick:()=>i("asking"),disabled:v==="asking",children:"Use camera"}),y.jsx("p",{className:"cam__note",children:"Optional. Never recorded or stored."})]}),(v==="asking"||v==="on")&&y.jsx(ke,{ref:r,className:"cam__video",audio:!1,mirrored:!1,videoConstraints:{facingMode:"user",width:{ideal:640},height:{ideal:480}},onUserMedia:t,onUserMediaError:c,"aria-hidden":"true",tabIndex:-1}),y.jsx("button",{ref:S,type:"button",className:"back",onClick:w,children:"Back"}),y.jsx("h1",{className:"visually-hidden",children:"Prove your identity"}),y.jsx("p",{className:"visually-hidden","aria-live":"polite",ref:U}),y.jsx(Re,{fixed:!0,opacity:.04,blendMode:"normal",zIndex:70})]})}je(document.getElementById("root")).render(y.jsx(We,{}));
