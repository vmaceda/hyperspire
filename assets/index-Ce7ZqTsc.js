(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=.06,t=.25,n=[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],r=[0,-4,3,-2],i=[0,1,2,3,2,1,0,1,2,3,2,1,0,2,1,3],a={0:2,3:1,6:2,10:0,12:1,14:2},o=e=>2**(e/12),s=class{audio;level=0;hype=0;offset=NaN;nextStep=-1;lastBeatLen=0;constructor(e){this.audio=e}reset(){this.offset=NaN,this.nextStep=-1}update(n,r){let i=this.audio.ctx;if(!i||i.state!==`running`)return;let a=i.currentTime,o=a-n;!Number.isFinite(this.offset)||Math.abs(o-this.offset)>.08||r!==this.lastBeatLen?(this.offset=o,this.nextStep=-1,this.lastBeatLen=r):this.offset+=(o-this.offset)*.05;let s=r/4;for(this.nextStep<0&&(this.nextStep=Math.ceil((a-this.offset-e)/s));;){let n=this.nextStep*s+this.offset+e;if(n>a+t)break;n>=a-.01&&this.play(this.nextStep,n),this.nextStep++}}play(e,t){let s=this.audio,c=this.level,l=(e%16+16)%16,u=Math.floor(e/16),d=n[(u%4+4)%4],f=r[(u%4+4)%4],p=l%4==0;if(l===0){let e=c>=4?.25:c>=2?.45:.7;for(let n of d)s.playAt(`mPad`,t,e,o(n));this.hype>=85&&c<4&&s.playAt(`mRiser`,t,.6)}if(c>=1&&(p&&(c>=2||l===0||l===8)&&s.playAt(c>=4?`mKickDrop`:`mKick`,t,1),l%2==0&&s.playAt(`mHat`,t,l%4==2?.9:.5),c>=4&&l%4==2&&s.playAt(`mOpenHat`,t,.7)),c>=2&&((l===4||l===12)&&s.playAt(`mClap`,t,.9),c>=4?s.playAt(`mBassDrop`,t,.8,o(f+(l%2?12:0))):l%4==2&&s.playAt(`mBass`,t,.9,o(f))),c>=3){let e=i[l],n=e===3?d[0]+12:d[e];s.playAt(`mArp`,t,c>=4?.35:.5,o(n))}c>=4&&a[l]!==void 0&&s.playAt(`mLead`,t,.55,o(d[a[l]]))}},c=1e3,l=1001,u=1002,d=1003,f=1004,p=1005,m=1006,h=1007,g=1008,_=1009,v=1010,y=1011,b=1012,x=1013,S=1014,C=1015,w=1016,T=1017,E=1018,D=1020,O=35902,k=35899,A=1021,j=1022,ee=1023,M=1026,te=1027,ne=1028,re=1029,ie=1030,ae=1031,oe=1033,se=33776,ce=33777,le=33778,ue=33779,N=35840,de=35841,fe=35842,pe=35843,me=36196,he=37492,ge=37496,_e=37488,ve=37489,ye=37490,be=37491,xe=37808,Se=37809,Ce=37810,we=37811,Te=37812,Ee=37813,De=37814,Oe=37815,ke=37816,Ae=37817,je=37818,Me=37819,Ne=37820,Pe=37821,Fe=36492,P=36494,Ie=36495,Le=36283,Re=36284,F=36285,ze=36286,I=2300,Be=2301,Ve=2302,He=2303,Ue=2400,We=2401,Ge=2402,Ke=3200,qe=`srgb`,Je=`srgb-linear`,Ye=`linear`,Xe=`srgb`,Ze=7680,Qe=35044,$e=35048,et=2e3;function tt(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function nt(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function rt(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function it(){let e=rt(`canvas`);return e.style.display=`block`,e}var at={};function ot(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function st(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function L(...e){e=st(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function ct(...e){e=st(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function lt(...e){let t=e.join(` `);t in at||(at[t]=!0,L(...e))}function ut(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var dt={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},ft=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},pt=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),mt=Math.PI/180,ht=180/Math.PI;function gt(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(pt[e&255]+pt[e>>8&255]+pt[e>>16&255]+pt[e>>24&255]+`-`+pt[t&255]+pt[t>>8&255]+`-`+pt[t>>16&15|64]+pt[t>>24&255]+`-`+pt[n&63|128]+pt[n>>8&255]+`-`+pt[n>>16&255]+pt[n>>24&255]+pt[r&255]+pt[r>>8&255]+pt[r>>16&255]+pt[r>>24&255]).toLowerCase()}function _t(e,t,n){return Math.max(t,Math.min(n,e))}function vt(e,t){return(e%t+t)%t}function yt(e,t,n){return(1-n)*e+n*t}function bt(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function xt(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function St(e,t){if(t.constructor===Float32Array)return e;let n=xt(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Ct(e,t){if(t.constructor===Float32Array)return e;let n=xt(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var R=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=_t(this.x,e.x,t.x),this.y=_t(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=_t(this.x,e,t),this.y=_t(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(_t(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(_t(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},wt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:L(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(_t(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},z=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Et.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Et.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=_t(this.x,e.x,t.x),this.y=_t(this.y,e.y,t.y),this.z=_t(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=_t(this.x,e,t),this.y=_t(this.y,e,t),this.z=_t(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(_t(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Tt.copy(this).projectOnVector(e),this.sub(Tt)}reflect(e){return this.sub(Tt.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(_t(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Tt=new z,Et=new wt,Dt=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return lt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Ot.makeScale(e,t)),this}rotate(e){return lt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Ot.makeRotation(-e)),this}translate(e,t){return lt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Ot.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ot=new Dt,kt=new Dt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),At=new Dt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function jt(){let e={enabled:!0,workingColorSpace:Je,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Nt(e.r),e.g=Nt(e.g),e.b=Nt(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Pt(e.r),e.g=Pt(e.g),e.b=Pt(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Ye:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[Je]:{primaries:t,whitePoint:r,transfer:Ye,toXYZ:kt,fromXYZ:At,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:qe},outputColorSpaceConfig:{drawingBufferColorSpace:qe}},[qe]:{primaries:t,whitePoint:r,transfer:Xe,toXYZ:kt,fromXYZ:At,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:qe}}}),e}var Mt=jt();function Nt(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Pt(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Ft,It=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ft===void 0&&(Ft=rt(`canvas`)),Ft.width=e.width,Ft.height=e.height;let t=Ft.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Ft}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=rt(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Nt(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Nt(t[e]/255)*255):t[e]=Nt(t[e]);return{data:t,width:e.width,height:e.height}}return L(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Lt=0,Rt=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Lt++}),this.uuid=gt(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(zt(r[t].image)):e.push(zt(r[t]))}else e=zt(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function zt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?It.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(L(`Texture: Unable to serialize Texture.`),{})}var Bt=0,Vt=new z,Ht=class e extends ft{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=l,i=l,a=m,o=g,s=ee,c=_,u=e.DEFAULT_ANISOTROPY,d=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Bt++}),this.uuid=gt(),this.name=``,this.source=new Rt(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=u,this.format=s,this.internalFormat=null,this.type=c,this.offset=new R(0,0),this.repeat=new R(1,1),this.center=new R(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Dt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Vt).x}get height(){return this.source.getSize(Vt).y}get depth(){return this.source.getSize(Vt).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){L(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?L(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case c:e.x-=Math.floor(e.x);break;case l:e.x=e.x<0?0:1;break;case u:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case c:e.y-=Math.floor(e.y);break;case l:e.y=e.y<0?0:1;break;case u:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ht.DEFAULT_IMAGE=null,Ht.DEFAULT_MAPPING=300,Ht.DEFAULT_ANISOTROPY=1;var Ut=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=_t(this.x,e.x,t.x),this.y=_t(this.y,e.y,t.y),this.z=_t(this.z,e.z,t.z),this.w=_t(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=_t(this.x,e,t),this.y=_t(this.y,e,t),this.z=_t(this.z,e,t),this.w=_t(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(_t(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Wt=class extends ft{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:m,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Ut(0,0,e,t),this.scissorTest=!1,this.viewport=new Ut(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Ht({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:m,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Rt(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Gt=class extends Wt{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Kt=class extends Ht{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=d,this.minFilter=d,this.wrapR=l,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},qt=class extends Ht{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=d,this.minFilter=d,this.wrapR=l,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Jt=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Yt.setFromMatrixColumn(e,0).length(),i=1/Yt.setFromMatrixColumn(e,1).length(),a=1/Yt.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Zt,e,Qt)}lookAt(e,t,n){let r=this.elements;return tn.subVectors(e,t),tn.lengthSq()===0&&(tn.z=1),tn.normalize(),$t.crossVectors(n,tn),$t.lengthSq()===0&&(Math.abs(n.z)===1?tn.x+=1e-4:tn.z+=1e-4,tn.normalize(),$t.crossVectors(n,tn)),$t.normalize(),en.crossVectors(tn,$t),r[0]=$t.x,r[4]=en.x,r[8]=tn.x,r[1]=$t.y,r[5]=en.y,r[9]=tn.y,r[2]=$t.z,r[6]=en.z,r[10]=tn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],te=r[7],ne=r[11],re=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*te,i[8]=a*C+o*D+s*j+c*ne,i[12]=a*w+o*O+s*ee+c*re,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*te,i[9]=l*C+u*D+d*j+f*ne,i[13]=l*w+u*O+d*ee+f*re,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*te,i[10]=p*C+m*D+h*j+g*ne,i[14]=p*w+m*O+h*ee+g*re,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*te,i[11]=_*C+v*D+y*j+b*ne,i[15]=_*w+v*O+y*ee+b*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Yt.set(r[0],r[1],r[2]).length(),o=Yt.set(r[4],r[5],r[6]).length(),s=Yt.set(r[8],r[9],r[10]).length();i<0&&(a=-a),Xt.copy(this);let c=1/a,l=1/o,u=1/s;return Xt.elements[0]*=c,Xt.elements[1]*=c,Xt.elements[2]*=c,Xt.elements[4]*=l,Xt.elements[5]*=l,Xt.elements[6]*=l,Xt.elements[8]*=u,Xt.elements[9]*=u,Xt.elements[10]*=u,t.setFromRotationMatrix(Xt),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=et,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=et,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Yt=new z,Xt=new Jt,Zt=new z(0,0,0),Qt=new z(1,1,1),$t=new z,en=new z,tn=new z,nn=new Jt,rn=new wt,an=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(_t(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-_t(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(_t(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-_t(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(_t(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-_t(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:L(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return nn.makeRotationFromQuaternion(e),this.setFromRotationMatrix(nn,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return rn.setFromEuler(this),this.setFromQuaternion(rn,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};an.DEFAULT_ORDER=`XYZ`;var on=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},sn=0,cn=new z,ln=new wt,un=new Jt,dn=new z,fn=new z,pn=new z,mn=new wt,hn=new z(1,0,0),gn=new z(0,1,0),_n=new z(0,0,1),vn={type:`added`},yn={type:`removed`},bn={type:`childadded`,child:null},xn={type:`childremoved`,child:null},Sn=class e extends ft{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:sn++}),this.uuid=gt(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new z,n=new an,r=new wt,i=new z(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Jt},normalMatrix:{value:new Dt}}),this.matrix=new Jt,this.matrixWorld=new Jt,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new on,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ln.setFromAxisAngle(e,t),this.quaternion.multiply(ln),this}rotateOnWorldAxis(e,t){return ln.setFromAxisAngle(e,t),this.quaternion.premultiply(ln),this}rotateX(e){return this.rotateOnAxis(hn,e)}rotateY(e){return this.rotateOnAxis(gn,e)}rotateZ(e){return this.rotateOnAxis(_n,e)}translateOnAxis(e,t){return cn.copy(e).applyQuaternion(this.quaternion),this.position.add(cn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(hn,e)}translateY(e){return this.translateOnAxis(gn,e)}translateZ(e){return this.translateOnAxis(_n,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(un.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?dn.copy(e):dn.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),fn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?un.lookAt(fn,dn,this.up):un.lookAt(dn,fn,this.up),this.quaternion.setFromRotationMatrix(un),r&&(un.extractRotation(r.matrixWorld),ln.setFromRotationMatrix(un),this.quaternion.premultiply(ln.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(ct(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(vn),bn.child=e,this.dispatchEvent(bn),bn.child=null):ct(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(yn),xn.child=e,this.dispatchEvent(xn),xn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),un.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),un.multiply(e.parent.matrixWorld)),e.applyMatrix4(un),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(vn),bn.child=e,this.dispatchEvent(bn),bn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fn,e,pn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fn,mn,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};Sn.DEFAULT_UP=new z(0,1,0),Sn.DEFAULT_MATRIX_AUTO_UPDATE=!0,Sn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Cn=class extends Sn{constructor(){super(),this.isGroup=!0,this.type=`Group`}},wn={type:`move`},Tn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Cn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Cn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Cn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(wn)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Cn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},En={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Dn={h:0,s:0,l:0},On={h:0,s:0,l:0};function kn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var B=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=qe){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Mt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Mt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Mt.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Mt.workingColorSpace){if(e=vt(e,1),t=_t(t,0,1),n=_t(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=kn(i,r,e+1/3),this.g=kn(i,r,e),this.b=kn(i,r,e-1/3)}return Mt.colorSpaceToWorking(this,r),this}setStyle(e,t=qe){function n(t){t!==void 0&&parseFloat(t)<1&&L(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:L(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);L(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=qe){let n=En[e.toLowerCase()];return n===void 0?L(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Nt(e.r),this.g=Nt(e.g),this.b=Nt(e.b),this}copyLinearToSRGB(e){return this.r=Pt(e.r),this.g=Pt(e.g),this.b=Pt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=qe){return Mt.workingToColorSpace(An.copy(this),e),Math.round(_t(An.r*255,0,255))*65536+Math.round(_t(An.g*255,0,255))*256+Math.round(_t(An.b*255,0,255))}getHexString(e=qe){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Mt.workingColorSpace){Mt.workingToColorSpace(An.copy(this),t);let n=An.r,r=An.g,i=An.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Mt.workingColorSpace){return Mt.workingToColorSpace(An.copy(this),t),e.r=An.r,e.g=An.g,e.b=An.b,e}getStyle(e=qe){Mt.workingToColorSpace(An.copy(this),e);let t=An.r,n=An.g,r=An.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Dn),this.setHSL(Dn.h+e,Dn.s+t,Dn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Dn),e.getHSL(On);let n=yt(Dn.h,On.h,t),r=yt(Dn.s,On.s,t),i=yt(Dn.l,On.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},An=new B;B.NAMES=En;var jn=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new B(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},Mn=class extends Sn{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new an,this.environmentIntensity=1,this.environmentRotation=new an,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Nn=new z,Pn=new z,Fn=new z,In=new z,Ln=new z,Rn=new z,zn=new z,Bn=new z,Vn=new z,Hn=new z,Un=new Ut,Wn=new Ut,Gn=new Ut,Kn=class e{constructor(e=new z,t=new z,n=new z){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Nn.subVectors(e,t),r.cross(Nn);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Nn.subVectors(r,t),Pn.subVectors(n,t),Fn.subVectors(e,t);let a=Nn.dot(Nn),o=Nn.dot(Pn),s=Nn.dot(Fn),c=Pn.dot(Pn),l=Pn.dot(Fn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,In)!==null&&In.x>=0&&In.y>=0&&In.x+In.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,In)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,In.x),s.addScaledVector(a,In.y),s.addScaledVector(o,In.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Un.setScalar(0),Wn.setScalar(0),Gn.setScalar(0),Un.fromBufferAttribute(e,t),Wn.fromBufferAttribute(e,n),Gn.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Un,i.x),a.addScaledVector(Wn,i.y),a.addScaledVector(Gn,i.z),a}static isFrontFacing(e,t,n,r){return Nn.subVectors(n,t),Pn.subVectors(e,t),Nn.cross(Pn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Nn.subVectors(this.c,this.b),Pn.subVectors(this.a,this.b),Nn.cross(Pn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Ln.subVectors(r,n),Rn.subVectors(i,n),Bn.subVectors(e,n);let s=Ln.dot(Bn),c=Rn.dot(Bn);if(s<=0&&c<=0)return t.copy(n);Vn.subVectors(e,r);let l=Ln.dot(Vn),u=Rn.dot(Vn);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Ln,a);Hn.subVectors(e,i);let f=Ln.dot(Hn),p=Rn.dot(Hn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Rn,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return zn.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(zn,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Ln,a).addScaledVector(Rn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},qn=class{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Yn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Yn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Yn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Yn):Yn.fromBufferAttribute(r,t),Yn.applyMatrix4(e.matrixWorld),this.expandByPoint(Yn);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Xn.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Xn.copy(e.boundingBox)),Xn.applyMatrix4(e.matrixWorld),this.union(Xn)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Yn),Yn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(rr),ir.subVectors(this.max,rr),Zn.subVectors(e.a,rr),Qn.subVectors(e.b,rr),$n.subVectors(e.c,rr),er.subVectors(Qn,Zn),tr.subVectors($n,Qn),nr.subVectors(Zn,$n);let t=[0,-er.z,er.y,0,-tr.z,tr.y,0,-nr.z,nr.y,er.z,0,-er.x,tr.z,0,-tr.x,nr.z,0,-nr.x,-er.y,er.x,0,-tr.y,tr.x,0,-nr.y,nr.x,0];return!sr(t,Zn,Qn,$n,ir)||(t=[1,0,0,0,1,0,0,0,1],!sr(t,Zn,Qn,$n,ir))?!1:(ar.crossVectors(er,tr),t=[ar.x,ar.y,ar.z],sr(t,Zn,Qn,$n,ir))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Yn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Yn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Jn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Jn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Jn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Jn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Jn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Jn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Jn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Jn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Jn)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Jn=[new z,new z,new z,new z,new z,new z,new z,new z],Yn=new z,Xn=new qn,Zn=new z,Qn=new z,$n=new z,er=new z,tr=new z,nr=new z,rr=new z,ir=new z,ar=new z,or=new z;function sr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){or.fromArray(e,a);let o=i.x*Math.abs(or.x)+i.y*Math.abs(or.y)+i.z*Math.abs(or.z),s=t.dot(or),c=n.dot(or),l=r.dot(or);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var cr=new z,lr=new R,ur=0,dr=class extends ft{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ur++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Qe,this.updateRanges=[],this.gpuType=C,this.version=0,this._normalizationScale=e===void 0?void 0:xt(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)lr.fromBufferAttribute(this,t),lr.applyMatrix3(e),this.setXY(t,lr.x,lr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)cr.fromBufferAttribute(this,t),cr.applyMatrix3(e),this.setXYZ(t,cr.x,cr.y,cr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)cr.fromBufferAttribute(this,t),cr.applyMatrix4(e),this.setXYZ(t,cr.x,cr.y,cr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)cr.fromBufferAttribute(this,t),cr.applyNormalMatrix(e),this.setXYZ(t,cr.x,cr.y,cr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)cr.fromBufferAttribute(this,t),cr.transformDirection(e),this.setXYZ(t,cr.x,cr.y,cr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?St(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Ct(e,this.array):Math.round(e*t)}},fr=class extends dr{constructor(e,t,n){super(new Uint16Array(e),t,n)}},pr=class extends dr{constructor(e,t,n){super(new Uint32Array(e),t,n)}},mr=class extends dr{constructor(e,t,n){super(new Float32Array(e),t,n)}},hr=new qn,gr=new z,_r=new z,vr=class{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?hr.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;gr.subVectors(e,this.center);let t=gr.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(gr,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(_r.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(gr.copy(e.center).add(_r)),this.expandByPoint(gr.copy(e.center).sub(_r))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},yr=0,br=new Jt,xr=new Sn,Sr=new z,Cr=new qn,wr=new qn,Tr=new z,Er=class e extends ft{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:yr++}),this.uuid=gt(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(tt(e)?pr:fr)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Dt().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return br.makeRotationFromQuaternion(e),this.applyMatrix4(br),this}rotateX(e){return br.makeRotationX(e),this.applyMatrix4(br),this}rotateY(e){return br.makeRotationY(e),this.applyMatrix4(br),this}rotateZ(e){return br.makeRotationZ(e),this.applyMatrix4(br),this}translate(e,t,n){return br.makeTranslation(e,t,n),this.applyMatrix4(br),this}scale(e,t,n){return br.makeScale(e,t,n),this.applyMatrix4(br),this}lookAt(e){return xr.lookAt(e),xr.updateMatrix(),this.applyMatrix4(xr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Sr).negate(),this.translate(Sr.x,Sr.y,Sr.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new mr(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&L(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new qn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)ct(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Cr.setFromBufferAttribute(n),this.morphTargetsRelative?(Tr.addVectors(this.boundingBox.min,Cr.min),this.boundingBox.expandByPoint(Tr),Tr.addVectors(this.boundingBox.max,Cr.max),this.boundingBox.expandByPoint(Tr)):(this.boundingBox.expandByPoint(Cr.min),this.boundingBox.expandByPoint(Cr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ct(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new vr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)ct(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new z,1/0);else if(e){let n=this.boundingSphere.center;if(Cr.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];wr.setFromBufferAttribute(n),this.morphTargetsRelative?(Tr.addVectors(Cr.min,wr.min),Cr.expandByPoint(Tr),Tr.addVectors(Cr.max,wr.max),Cr.expandByPoint(Tr)):(Cr.expandByPoint(wr.min),Cr.expandByPoint(wr.max))}Cr.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Tr.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Tr));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Tr.fromBufferAttribute(a,t),o&&(Sr.fromBufferAttribute(e,t),Tr.add(Sr)),r=Math.max(r,n.distanceToSquared(Tr))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&ct(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ct(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new dr(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new z,s[e]=new z;let l=new z,u=new z,d=new z,f=new R,p=new R,m=new R,h=new z,g=new z;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new z,b=new z,x=new z,S=new z;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new dr(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new z,i=new z,a=new z,o=new z,s=new z,c=new z,l=new z,u=new z;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Tr.fromBufferAttribute(e,t),Tr.normalize(),e.setXYZ(t,Tr.x,Tr.y,Tr.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new dr(a,r,i)}if(this.index===null)return L(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Dr=new z,Or=new z,kr=new Dt,Ar=class{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Dr.subVectors(n,t).cross(Or.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Dr),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||kr.getNormalMatrix(e),r=this.coplanarPoint(Dr).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},jr=0,Mr=class extends ft{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:jr++}),this.uuid=gt(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new B(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ze,this.stencilZFail=Ze,this.stencilZPass=Ze,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){L(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?L(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new B().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Ar().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new R().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new R().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Nr=new z,Pr=new z,Fr=new z,Ir=new z,Lr=class{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Nr)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Nr.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Nr.copy(this.origin).addScaledVector(this.direction,t),Nr.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Pr.copy(e).add(t).multiplyScalar(.5),Fr.copy(t).sub(e).normalize(),Ir.copy(this.origin).sub(Pr);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Fr),o=Ir.dot(this.direction),s=-Ir.dot(Fr),c=Ir.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Pr).addScaledVector(Fr,d),f}intersectSphere(e,t){if(e.radius<0)return null;Nr.subVectors(e.center,this.origin);let n=Nr.dot(this.direction),r=Nr.dot(Nr)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Nr)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let te=S/w,ne=C/w,re=1/w,ie=T-te*D,ae=E-ne*D,oe=O-te*A,se=k-ne*A,ce=j-te*M,le=ee-ne*M,ue=ce*se-le*oe,N=ie*le-ae*ce,de=oe*ae-se*ie;if(r){if(ue<0||N<0||de<0)return null}else if((ue<0||N<0||de<0)&&(ue>0||N>0||de>0))return null;let fe=ue+N+de;if(fe===0)return null;let pe=re*(ue*D+N*A+de*M);return(fe>0?pe<0:pe>0)?null:this.at(pe/fe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Rr=class extends Mr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new B(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new an,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},zr=new Jt,Br=new Lr,Vr=new vr,Hr=new z,Ur=new z,Wr=new z,Gr=new z,Kr=new z,qr=new z,Jr=new z,Yr=new z,Xr=class extends Sn{constructor(e=new Er,t=new Rr){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){qr.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Kr.fromBufferAttribute(s,e),a?qr.addScaledVector(Kr,r):qr.addScaledVector(Kr.sub(t),r))}t.add(qr)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Vr.copy(n.boundingSphere),Vr.applyMatrix4(i),Br.copy(e.ray).recast(e.near),Vr.containsPoint(Br.origin)===!1&&(Br.intersectSphere(Vr,Hr)===null||Br.origin.distanceToSquared(Hr)>(e.far-e.near)**2)||(zr.copy(i).invert(),Br.copy(e.ray).applyMatrix4(zr),(n.boundingBox===null||Br.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Br)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Qr(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Qr(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Qr(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Qr(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Zr(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Yr.copy(s),Yr.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Yr);return l<n.near||l>n.far?null:{distance:l,point:Yr.clone(),object:e}}function Qr(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Ur),e.getVertexPosition(c,Wr),e.getVertexPosition(l,Gr);let u=Zr(e,t,n,r,Ur,Wr,Gr,Jr);if(u){let e=new z;Kn.getBarycoord(Jr,Ur,Wr,Gr,e),i&&(u.uv=Kn.getInterpolatedAttribute(i,s,c,l,e,new R)),a&&(u.uv1=Kn.getInterpolatedAttribute(a,s,c,l,e,new R)),o&&(u.normal=Kn.getInterpolatedAttribute(o,s,c,l,e,new z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new z,materialIndex:0};Kn.getNormal(Ur,Wr,Gr,t.normal),u.face=t,u.barycoord=e}return u}var $r=class extends Ht{constructor(e=null,t=1,n=1,r,i,a,o,s,c=d,l=d,u,f){super(null,a,o,s,c,l,r,i,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ei=class extends dr{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ti=new Jt,ni=new Jt,ri=[],ii=new qn,ai=new Jt,oi=new Xr,si=new vr,ci=class extends Xr{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ei(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,ai)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new qn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ti),ii.copy(e.boundingBox).applyMatrix4(ti),this.boundingBox.union(ii)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new vr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ti),si.copy(e.boundingSphere).applyMatrix4(ti),this.boundingSphere.union(si)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(oi.geometry=this.geometry,oi.material=this.material,oi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),si.copy(this.boundingSphere),si.applyMatrix4(n),e.ray.intersectsSphere(si)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ti),ni.multiplyMatrices(n,ti),oi.matrixWorld=ni,oi.raycast(e,ri);for(let e=0,n=ri.length;e<n;e++){let n=ri[e];n.instanceId=i,n.object=this,t.push(n)}ri.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ei(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new $r(new Float32Array(r*this.count),r,this.count,ne,C));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},li=new vr,ui=new R(.5,.5),di=new z,fi=class{constructor(e=new Ar,t=new Ar,n=new Ar,r=new Ar,i=new Ar,a=new Ar){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=et,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),li.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),li.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(li)}intersectsSprite(e){return li.center.set(0,0,0),li.radius=.7071067811865476+ui.distanceTo(e.center),li.applyMatrix4(e.matrixWorld),this.intersectsSphere(li)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(di.x=r.normal.x>0?e.max.x:e.min.x,di.y=r.normal.y>0?e.max.y:e.min.y,di.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(di)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},pi=new Jt,mi=class e{constructor(){this.coordinateSystem=et,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];pi.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new fi),n[e].setFromProjectionMatrix(pi,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new fi),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},hi=class extends Mr{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new B(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},gi=new z,_i=new z,vi=new Jt,yi=new Lr,bi=new vr,xi=new z,Si=new z,Ci=class extends Sn{constructor(e=new Er,t=new hi){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)gi.fromBufferAttribute(t,e-1),_i.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=gi.distanceTo(_i);e.setAttribute(`lineDistance`,new mr(n,1))}else L(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),bi.copy(n.boundingSphere),bi.applyMatrix4(r),bi.radius+=i,e.ray.intersectsSphere(bi)===!1)return;vi.copy(r).invert(),yi.copy(e.ray).applyMatrix4(vi);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=wi(this,e,yi,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=wi(this,e,yi,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=wi(this,e,yi,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=wi(this,e,yi,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function wi(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(gi.fromBufferAttribute(s,i),_i.fromBufferAttribute(s,a),n.distanceSqToSegment(gi,_i,xi,Si)>r)return;xi.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(xi);if(!(c<t.near||c>t.far))return{distance:c,point:Si.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Ti=new z,Ei=new z,Di=class extends Ci{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)Ti.fromBufferAttribute(t,e),Ei.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+Ti.distanceTo(Ei);e.setAttribute(`lineDistance`,new mr(n,1))}else L(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},Oi=class extends Mr{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new B(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ki=new Jt,Ai=new Lr,ji=new vr,Mi=new z,Ni=class extends Sn{constructor(e=new Er,t=new Oi){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ji.copy(n.boundingSphere),ji.applyMatrix4(r),ji.radius+=i,e.ray.intersectsSphere(ji)===!1)return;ki.copy(r).invert(),Ai.copy(e.ray).applyMatrix4(ki);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Mi.fromBufferAttribute(l,n),Pi(Mi,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Mi.fromBufferAttribute(l,a),Pi(Mi,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Pi(e,t,n,r,i,a,o){let s=Ai.distanceSqToPoint(e);if(s<n){let n=new z;Ai.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Fi=class extends Ht{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ii=class extends Ht{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Li=class extends Ht{constructor(e,t,n=S,r,i,a,o=d,s=d,c,l=M,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Rt(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ri=class extends Li{constructor(e,t=S,n=301,r,i,a=d,o=d,s,c=M){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},zi=class extends Ht{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Bi=class e extends Er{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new mr(c,3)),this.setAttribute(`normal`,new mr(l,3)),this.setAttribute(`uv`,new mr(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new z;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Vi=class e extends Er{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new z,l=new R;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new mr(a,3)),this.setAttribute(`normal`,new mr(o,3)),this.setAttribute(`uv`,new mr(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Hi=class e extends Er{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new mr(u,3)),this.setAttribute(`normal`,new mr(d,3)),this.setAttribute(`uv`,new mr(f,2));function _(){let a=new z,_=new z,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new R,m=new z,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ui=class e extends Hi{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Wi=class e extends Er{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new mr(i,3)),this.setAttribute(`normal`,new mr(i.slice(),3)),this.setAttribute(`uv`,new mr(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new z,r=new z,i=new z;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new z;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new z;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new z,t=new z,n=new z,r=new z,o=new R,s=new R,c=new R;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},Gi=class e extends Wi{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Ki=class e extends Wi{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},qi=class e extends Wi{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Ji=class e extends Er{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new mr(p,3)),this.setAttribute(`normal`,new mr(m,3)),this.setAttribute(`uv`,new mr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Yi=class e extends Er{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new z,p=new R;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new mr(s,3)),this.setAttribute(`normal`,new mr(c,3)),this.setAttribute(`uv`,new mr(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Xi=class e extends Er{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new z,d=new z,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new mr(p,3)),this.setAttribute(`normal`,new mr(m,3)),this.setAttribute(`uv`,new mr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Zi=class e extends Er{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new z,f=new z,p=new z;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new mr(c,3)),this.setAttribute(`normal`,new mr(l,3)),this.setAttribute(`uv`,new mr(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},Qi=class e extends Er{constructor(e=1,t=.4,n=64,r=8,i=2,a=3){super(),this.type=`TorusKnotGeometry`,this.parameters={radius:e,tube:t,tubularSegments:n,radialSegments:r,p:i,q:a},n=Math.floor(n),r=Math.floor(r);let o=[],s=[],c=[],l=[],u=new z,d=new z,f=new z,p=new z,m=new z,h=new z,g=new z;for(let o=0;o<=n;++o){let v=o/n*i*Math.PI*2;_(v,i,a,e,f),_(v+.01,i,a,e,p),h.subVectors(p,f),g.addVectors(p,f),m.crossVectors(h,g),g.crossVectors(m,h),m.normalize(),g.normalize();for(let e=0;e<=r;++e){let i=e/r*Math.PI*2,a=-t*Math.cos(i),p=t*Math.sin(i);u.x=f.x+(a*g.x+p*m.x),u.y=f.y+(a*g.y+p*m.y),u.z=f.z+(a*g.z+p*m.z),s.push(u.x,u.y,u.z),d.subVectors(u,f).normalize(),c.push(d.x,d.y,d.z),l.push(o/n),l.push(e/r)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,s=(r+1)*(e-1)+t;o.push(n,i,s),o.push(i,a,s)}this.setIndex(o),this.setAttribute(`position`,new mr(s,3)),this.setAttribute(`normal`,new mr(c,3)),this.setAttribute(`uv`,new mr(l,2));function _(e,t,n,r,i){let a=Math.cos(e),o=Math.sin(e),s=n/t*e,c=Math.cos(s);i.x=r*(2+c)*.5*a,i.y=r*(2+c)*o*.5,i.z=r*Math.sin(s)*.5}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.tubularSegments,t.radialSegments,t.p,t.q)}};function $i(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(ta(i))i.isRenderTargetTexture?(L(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(ta(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ea(e){let t={};for(let n=0;n<e.length;n++){let r=$i(e[n]);for(let e in r)t[e]=r[e]}return t}function ta(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function na(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function ra(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Mt.workingColorSpace}var ia={clone:$i,merge:ea},aa=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,oa=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,sa=class extends Mr{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=aa,this.fragmentShader=oa,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=$i(e.uniforms),this.uniformsGroups=na(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new B().setHex(r.value);break;case`v2`:this.uniforms[n].value=new R().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new z().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Ut().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Dt().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Jt().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ca=class extends sa{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},la=class extends Mr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new B(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new B(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new R(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new an,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ua=class extends Mr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=Ke,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},da=class extends Mr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},fa=class extends hi{constructor(e){super(),this.isLineDashedMaterial=!0,this.type=`LineDashedMaterial`,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function pa(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function ma(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var ha=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},ga=class extends ha{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ue,endingEnd:Ue}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case We:i=e,o=2*t-n;break;case Ge:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case We:a=e,s=2*n-t;break;case Ge:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},_a=class extends ha{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},va=class extends ha{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},ya=class extends ha{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Sa(n,t,g,y,r);i[p]=ba(x,o,_,b,m)}return i}};function ba(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function xa(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Sa(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=ba(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=xa(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Ca=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=pa(t,this.TimeBufferType),this.values=pa(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:pa(e.times,Array),values:pa(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),ma(e.settings)&&(n.settings={inTangents:pa(e.settings.inTangents,Array),outTangents:pa(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new va(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new _a(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ga(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ya(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case I:t=this.InterpolantFactoryMethodDiscrete;break;case Be:t=this.InterpolantFactoryMethodLinear;break;case Ve:t=this.InterpolantFactoryMethodSmooth;break;case He:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return L(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return I;case this.InterpolantFactoryMethodLinear:return Be;case this.InterpolantFactoryMethodSmooth:return Ve;case this.InterpolantFactoryMethodBezier:return He}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;ma(this.settings)&&(wa(this.settings.inTangents,e),wa(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;ma(this.settings)&&(Ta(this.settings.inTangents,e),Ta(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ct(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(ct(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){ct(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){ct(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&nt(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){ct(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Ve,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,ma(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function wa(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Ta(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Ca.prototype.ValueTypeName=``,Ca.prototype.TimeBufferType=Float32Array,Ca.prototype.ValueBufferType=Float32Array,Ca.prototype.DefaultInterpolation=Be;var Ea=class extends Ca{constructor(e,t,n){super(e,t,n)}};Ea.prototype.ValueTypeName=`bool`,Ea.prototype.ValueBufferType=Array,Ea.prototype.DefaultInterpolation=I,Ea.prototype.InterpolantFactoryMethodLinear=void 0,Ea.prototype.InterpolantFactoryMethodSmooth=void 0;var Da=class extends Ca{constructor(e,t,n,r){super(e,t,n,r)}};Da.prototype.ValueTypeName=`color`;var Oa=class extends Ca{constructor(e,t,n,r){super(e,t,n,r)}};Oa.prototype.ValueTypeName=`number`;var ka=class extends ha{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)wt.slerpFlat(i,0,a,c-o,a,c,s);return i}},Aa=class extends Ca{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new ka(this.times,this.values,this.getValueSize(),e)}};Aa.prototype.ValueTypeName=`quaternion`,Aa.prototype.InterpolantFactoryMethodSmooth=void 0;var ja=class extends Ca{constructor(e,t,n){super(e,t,n)}};ja.prototype.ValueTypeName=`string`,ja.prototype.ValueBufferType=Array,ja.prototype.DefaultInterpolation=I,ja.prototype.InterpolantFactoryMethodLinear=void 0,ja.prototype.InterpolantFactoryMethodSmooth=void 0;var Ma=class extends Ca{constructor(e,t,n,r){super(e,t,n,r)}};Ma.prototype.ValueTypeName=`vector`;var Na=class extends Sn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new B(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Pa=class extends Na{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Sn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new B(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Fa=new Jt,Ia=new z,La=new z,Ra=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new R(512,512),this.mapType=_,this.map=null,this.mapPass=null,this.matrix=new Jt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new fi,this._frameExtents=new R(1,1),this._viewportCount=1,this._viewports=[new Ut(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Ia.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ia),La.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(La),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Fa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Fa,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Fa)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},za=new z,Ba=new wt,Va=new z,Ha=class extends Sn{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Jt,this.projectionMatrix=new Jt,this.projectionMatrixInverse=new Jt,this.coordinateSystem=et,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(za,Ba,Va),Va.x===1&&Va.y===1&&Va.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(za,Ba,Va.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(za,Ba,Va),Va.x===1&&Va.y===1&&Va.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(za,Ba,Va.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ua=new z,Wa=new R,Ga=new R,Ka=class extends Ha{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ht*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(mt*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ht*2*Math.atan(Math.tan(mt*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ua.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ua.x,Ua.y).multiplyScalar(-e/Ua.z),Ua.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ua.x,Ua.y).multiplyScalar(-e/Ua.z)}getViewSize(e,t){return this.getViewBounds(e,Wa,Ga),t.subVectors(Ga,Wa)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(mt*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},qa=class extends Ra{constructor(){super(new Ka(90,1,.5,500)),this.isPointLightShadow=!0}},Ja=class extends Na{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new qa}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Ya=class extends Ha{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Xa=class extends Ra{constructor(){super(new Ya(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Za=class extends Na{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Sn.DEFAULT_UP),this.updateMatrix(),this.target=new Sn,this.shadow=new Xa}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Qa=-90,$a=1,eo=class extends Sn{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Ka(Qa,$a,e,t);r.layers=this.layers,this.add(r);let i=new Ka(Qa,$a,e,t);i.layers=this.layers,this.add(i);let a=new Ka(Qa,$a,e,t);a.layers=this.layers,this.add(a);let o=new Ka(Qa,$a,e,t);o.layers=this.layers,this.add(o);let s=new Ka(Qa,$a,e,t);s.layers=this.layers,this.add(s);let c=new Ka(Qa,$a,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},to=class extends Ka{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},no=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=ro.bind(this),e.addEventListener(`visibilitychange`,this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener(`visibilitychange`,this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e===void 0?performance.now():e)-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function ro(){this._document.hidden===!1&&this.reset()}var io=`\\[\\]\\.:\\/`,ao=RegExp(`[\\[\\]\\.:\\/]`,`g`),oo=`[^\\[\\]\\.:\\/]`,so=`[^`+io.replace(`\\.`,``)+`]`,co=`((?:WC+[\\/:])*)`.replace(`WC`,oo),lo=`(WCOD+)?`.replace(`WCOD`,so),uo=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,oo),fo=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,oo),po=RegExp(`^`+co+lo+uo+fo+`$`),mo=[`material`,`materials`,`bones`,`map`],ho=class{constructor(e,t,n){let r=n||go.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},go=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(ao,``)}static parseTrackName(e){let t=po.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);mo.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){L(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){ct(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){ct(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){ct(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){ct(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){ct(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){ct(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){ct(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){ct(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){ct(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){ct(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};go.Composite=ho,go.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},go.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},go.prototype.GetterByBindingType=[go.prototype._getValue_direct,go.prototype._getValue_array,go.prototype._getValue_arrayElement,go.prototype._getValue_toArray],go.prototype.SetterByBindingTypeAndVersioning=[[go.prototype._setValue_direct,go.prototype._setValue_direct_setNeedsUpdate,go.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[go.prototype._setValue_array,go.prototype._setValue_array_setNeedsUpdate,go.prototype._setValue_array_setMatrixWorldNeedsUpdate],[go.prototype._setValue_arrayElement,go.prototype._setValue_arrayElement_setNeedsUpdate,go.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[go.prototype._setValue_fromArray,go.prototype._setValue_fromArray_setNeedsUpdate,go.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};var _o=new z,vo=new z,yo=new z,bo=new z,xo=new z,So=new z,Co=new z,wo=class{constructor(e=new z,t=new z){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){_o.subVectors(e,this.start),vo.subVectors(this.end,this.start);let n=vo.dot(vo);if(n===0)return 0;let r=vo.dot(_o)/n;return t&&(r=_t(r,0,1)),r}closestPointToPoint(e,t,n){let r=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(r).add(this.start)}distanceSqToLine3(e,t=So,n=Co){let r=1e-8*1e-8,i,a,o=this.start,s=e.start,c=this.end,l=e.end;yo.subVectors(c,o),bo.subVectors(l,s),xo.subVectors(o,s);let u=yo.dot(yo),d=bo.dot(bo),f=bo.dot(xo);if(u<=r&&d<=r)return t.copy(o),n.copy(s),t.distanceToSquared(n);if(u<=r)i=0,a=f/d,a=_t(a,0,1);else{let e=yo.dot(xo);if(d<=r)a=0,i=_t(-e/u,0,1);else{let t=yo.dot(bo),n=u*d-t*t;i=n===0?0:_t((t*f-e*d)/n,0,1),a=(t*i+f)/d,a<0?(a=0,i=_t(-e/u,0,1)):a>1&&(a=1,i=_t((t-e)/u,0,1))}}return t.copy(o).addScaledVector(yo,i),n.copy(s).addScaledVector(bo,a),t.distanceToSquared(n)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};function To(e,t,n,r){let i=Eo(r);switch(n){case A:return e*t;case ne:case re:return e*t/i.components*i.byteLength;case ie:case ae:return e*t*2/i.components*i.byteLength;case j:return e*t*3/i.components*i.byteLength;case ee:case oe:return e*t*4/i.components*i.byteLength;case se:case ce:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case le:case ue:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case de:case pe:return Math.max(e,16)*Math.max(t,8)/4;case N:case fe:return Math.max(e,8)*Math.max(t,8)/2;case me:case he:case _e:case ve:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ge:case ye:case be:case xe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Se:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case Ce:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case we:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Te:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Ee:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case De:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Oe:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case ke:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Ae:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case je:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Me:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Ne:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Pe:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Fe:case P:case Ie:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Le:case Re:return Math.ceil(e/4)*Math.ceil(t/4)*8;case F:case ze:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Eo(e){switch(e){case _:case v:return{byteLength:1,components:1};case b:case y:case w:return{byteLength:2,components:1};case T:case E:return{byteLength:2,components:4};case S:case x:case C:return{byteLength:4,components:1};case O:case k:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?L(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function Do(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Oo(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var ko={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},V={common:{diffuse:{value:new B(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new Dt},alphaMap:{value:null},alphaMapTransform:{value:new Dt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Dt}},envmap:{envMap:{value:null},envMapRotation:{value:new Dt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Dt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Dt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Dt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Dt},normalScale:{value:new R(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Dt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Dt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Dt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Dt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new B(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new B(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Dt},alphaTest:{value:0},uvTransform:{value:new Dt}},sprite:{diffuse:{value:new B(0xffffff)},opacity:{value:1},center:{value:new R(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Dt},alphaMap:{value:null},alphaMapTransform:{value:new Dt},alphaTest:{value:0}}},Ao={basic:{uniforms:ea([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.fog]),vertexShader:ko.meshbasic_vert,fragmentShader:ko.meshbasic_frag},lambert:{uniforms:ea([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.fog,V.lights,{emissive:{value:new B(0)},envMapIntensity:{value:1}}]),vertexShader:ko.meshlambert_vert,fragmentShader:ko.meshlambert_frag},phong:{uniforms:ea([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.fog,V.lights,{emissive:{value:new B(0)},specular:{value:new B(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ko.meshphong_vert,fragmentShader:ko.meshphong_frag},standard:{uniforms:ea([V.common,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.roughnessmap,V.metalnessmap,V.fog,V.lights,{emissive:{value:new B(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ko.meshphysical_vert,fragmentShader:ko.meshphysical_frag},toon:{uniforms:ea([V.common,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.gradientmap,V.fog,V.lights,{emissive:{value:new B(0)}}]),vertexShader:ko.meshtoon_vert,fragmentShader:ko.meshtoon_frag},matcap:{uniforms:ea([V.common,V.bumpmap,V.normalmap,V.displacementmap,V.fog,{matcap:{value:null}}]),vertexShader:ko.meshmatcap_vert,fragmentShader:ko.meshmatcap_frag},points:{uniforms:ea([V.points,V.fog]),vertexShader:ko.points_vert,fragmentShader:ko.points_frag},dashed:{uniforms:ea([V.common,V.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ko.linedashed_vert,fragmentShader:ko.linedashed_frag},depth:{uniforms:ea([V.common,V.displacementmap]),vertexShader:ko.depth_vert,fragmentShader:ko.depth_frag},normal:{uniforms:ea([V.common,V.bumpmap,V.normalmap,V.displacementmap,{opacity:{value:1}}]),vertexShader:ko.meshnormal_vert,fragmentShader:ko.meshnormal_frag},sprite:{uniforms:ea([V.sprite,V.fog]),vertexShader:ko.sprite_vert,fragmentShader:ko.sprite_frag},background:{uniforms:{uvTransform:{value:new Dt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ko.background_vert,fragmentShader:ko.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Dt}},vertexShader:ko.backgroundCube_vert,fragmentShader:ko.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ko.cube_vert,fragmentShader:ko.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ko.equirect_vert,fragmentShader:ko.equirect_frag},distance:{uniforms:ea([V.common,V.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ko.distance_vert,fragmentShader:ko.distance_frag},shadow:{uniforms:ea([V.lights,V.fog,{color:{value:new B(0)},opacity:{value:1}}]),vertexShader:ko.shadow_vert,fragmentShader:ko.shadow_frag}};Ao.physical={uniforms:ea([Ao.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Dt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Dt},clearcoatNormalScale:{value:new R(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Dt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Dt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Dt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Dt},sheen:{value:0},sheenColor:{value:new B(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Dt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Dt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Dt},transmissionSamplerSize:{value:new R},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Dt},attenuationDistance:{value:0},attenuationColor:{value:new B(0)},specularColor:{value:new B(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Dt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Dt},anisotropyVector:{value:new R},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Dt}}]),vertexShader:ko.meshphysical_vert,fragmentShader:ko.meshphysical_frag};var jo={r:0,b:0,g:0},Mo=new Jt,No=new Dt;No.set(-1,0,0,0,1,0,0,0,1);function Po(e,t,n,r,i,a){let o=new B(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new Xr(new Bi(1,1,1),new sa({name:`BackgroundCubeMaterial`,uniforms:$i(Ao.backgroundCube.uniforms),vertexShader:Ao.backgroundCube.vertexShader,fragmentShader:Ao.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Mo.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(No),l.material.toneMapped=Mt.getTransfer(i.colorSpace)!==Xe,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Xr(new Ji(2,2),new sa({name:`BackgroundMaterial`,uniforms:$i(Ao.background.uniforms),vertexShader:Ao.background.vertexShader,fragmentShader:Ao.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Mt.getTransfer(i.colorSpace)!==Xe,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(jo,ra(e)),n.buffers.color.setClear(jo.r,jo.g,jo.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Fo(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Io(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function Lo(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(L(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&L(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&L(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Ro(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Ar,s=new Dt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var zo=class extends Gt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Fi(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Bi(5,5,5),i=new sa({name:`CubemapFromEquirect`,uniforms:$i(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Xr(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=m),new eo(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},Bo=256,Vo=3,Ho=20,Uo=256,Wo=16,Go=3,Ko=new z,qo=new B,Jo=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new eo(1,10,null),this._boxMesh=new Xr(new Bi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Ko}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(qo));let h=new eo(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ts(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=es(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Bo,bt(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Bo:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Yo(e,!1,!1),n=Math.log2(e)-Vo;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Yo(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=ts()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=es()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Zo(),this._integrationMaterial=Qo());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Wo);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Go)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Uo*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=$o());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Yo(e,t,n){return new zo(e,{minFilter:g,generateMipmaps:t,type:w,colorSpace:Je,depthBuffer:n})}function Xo(e,t,n){return new sa({name:e,uniforms:t,vertexShader:ko.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Zo(){return Xo(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Uo}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Qo(){return Xo(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Wo}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function $o(){return Xo(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Ho}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function es(){return Xo(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function ts(){return Xo(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function ns(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new zo(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Jo(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Jo(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function rs(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&lt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function is(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?pr:fr)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function as(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function os(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:ct(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function ss(e,t,n){let r=new WeakMap,i=new Ut;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Kt(h,p,m,u);g.type=C,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new R(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function cs(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var ls={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function us(e,t,n,r,i,a){let o=new Gt(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Er;u.setAttribute(`position`,new mr([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new mr([0,2,0,0,2,0],2));let d=new ca({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Xr(u,d),p=new Ya(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new Gt(t,n,{type:w,depthBuffer:!1,stencilBuffer:!1}),c=new Gt(t,n,{type:w,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Li(t,n),a===!0&&(l.format=te,l.type=D)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Mt.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=ls[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var ds=new Ht,fs=new Li(1,1),ps=new Ri(1),ms=new Kt,hs=new qt,gs=new Fi,_s=[],vs=[],ys=new Float32Array(16),bs=new Float32Array(9),xs=new Float32Array(4);function Ss(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=_s[i];if(a===void 0&&(a=new Float32Array(i),_s[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Cs(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ws(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Ts(e,t){let n=vs[t];n===void 0&&(n=new Int32Array(t),vs[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Es(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Ds(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Cs(n,t))return;e.uniform2fv(this.addr,t),ws(n,t)}}function Os(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Cs(n,t))return;e.uniform3fv(this.addr,t),ws(n,t)}}function ks(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Cs(n,t))return;e.uniform4fv(this.addr,t),ws(n,t)}}function As(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Cs(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ws(n,t)}else{if(Cs(n,r))return;xs.set(r),e.uniformMatrix2fv(this.addr,!1,xs),ws(n,r)}}function js(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Cs(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ws(n,t)}else{if(Cs(n,r))return;bs.set(r),e.uniformMatrix3fv(this.addr,!1,bs),ws(n,r)}}function Ms(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Cs(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ws(n,t)}else{if(Cs(n,r))return;ys.set(r),e.uniformMatrix4fv(this.addr,!1,ys),ws(n,r)}}function Ns(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Ps(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Cs(n,t))return;e.uniform2iv(this.addr,t),ws(n,t)}}function Fs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Cs(n,t))return;e.uniform3iv(this.addr,t),ws(n,t)}}function Is(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Cs(n,t))return;e.uniform4iv(this.addr,t),ws(n,t)}}function Ls(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Rs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Cs(n,t))return;e.uniform2uiv(this.addr,t),ws(n,t)}}function zs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Cs(n,t))return;e.uniform3uiv(this.addr,t),ws(n,t)}}function Bs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Cs(n,t))return;e.uniform4uiv(this.addr,t),ws(n,t)}}function Vs(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Hs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Vs(fs):ds,n.setTexture2D(t||a,i)}function Us(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||hs,i)}function Ws(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Vs(ps):gs,n.setTextureCube(t||a,i)}function Gs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||ms,i)}function Ks(e){switch(e){case 5126:return Es;case 35664:return Ds;case 35665:return Os;case 35666:return ks;case 35674:return As;case 35675:return js;case 35676:return Ms;case 5124:case 35670:return Ns;case 35667:case 35671:return Ps;case 35668:case 35672:return Fs;case 35669:case 35673:return Is;case 5125:return Ls;case 36294:return Rs;case 36295:return zs;case 36296:return Bs;case 35678:case 36198:case 36298:case 36306:case 35682:return Hs;case 35679:case 36299:case 36307:return Us;case 35680:case 36300:case 36308:case 36293:return Ws;case 36289:case 36303:case 36311:case 36292:return Gs}}function qs(e,t){e.uniform1fv(this.addr,t)}function Js(e,t){let n=Ss(t,this.size,2);e.uniform2fv(this.addr,n)}function Ys(e,t){let n=Ss(t,this.size,3);e.uniform3fv(this.addr,n)}function Xs(e,t){let n=Ss(t,this.size,4);e.uniform4fv(this.addr,n)}function Zs(e,t){let n=Ss(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Qs(e,t){let n=Ss(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function $s(e,t){let n=Ss(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function ec(e,t){e.uniform1iv(this.addr,t)}function tc(e,t){e.uniform2iv(this.addr,t)}function nc(e,t){e.uniform3iv(this.addr,t)}function rc(e,t){e.uniform4iv(this.addr,t)}function ic(e,t){e.uniform1uiv(this.addr,t)}function ac(e,t){e.uniform2uiv(this.addr,t)}function oc(e,t){e.uniform3uiv(this.addr,t)}function sc(e,t){e.uniform4uiv(this.addr,t)}function cc(e,t,n){let r=this.cache,i=t.length,a=Ts(n,i);Cs(r,a)||(e.uniform1iv(this.addr,a),ws(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Vs(fs):ds;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function lc(e,t,n){let r=this.cache,i=t.length,a=Ts(n,i);Cs(r,a)||(e.uniform1iv(this.addr,a),ws(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||hs,a[e])}function uc(e,t,n){let r=this.cache,i=t.length,a=Ts(n,i);Cs(r,a)||(e.uniform1iv(this.addr,a),ws(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Vs(ps):gs;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function dc(e,t,n){let r=this.cache,i=t.length,a=Ts(n,i);Cs(r,a)||(e.uniform1iv(this.addr,a),ws(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||ms,a[e])}function fc(e){switch(e){case 5126:return qs;case 35664:return Js;case 35665:return Ys;case 35666:return Xs;case 35674:return Zs;case 35675:return Qs;case 35676:return $s;case 5124:case 35670:return ec;case 35667:case 35671:return tc;case 35668:case 35672:return nc;case 35669:case 35673:return rc;case 5125:return ic;case 36294:return ac;case 36295:return oc;case 36296:return sc;case 35678:case 36198:case 36298:case 36306:case 35682:return cc;case 35679:case 36299:case 36307:return lc;case 35680:case 36300:case 36308:case 36293:return uc;case 36289:case 36303:case 36311:case 36292:return dc}}var pc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Ks(t.type)}},mc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=fc(t.type)}},hc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},gc=/(\w+)(\])?(\[|\.)?/g;function _c(e,t){e.seq.push(t),e.map[t.id]=t}function vc(e,t,n){let r=e.name,i=r.length;for(gc.lastIndex=0;;){let a=gc.exec(r),o=gc.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){_c(n,l===void 0?new pc(s,e,t):new mc(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new hc(s),_c(n,e)),n=e}}}var yc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);vc(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function bc(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var xc=37297,Sc=0;function Cc(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var wc=new Dt;function Tc(e){Mt._getMatrix(wc,Mt.workingColorSpace,e);let t=`mat3( ${wc.elements.map(e=>e.toFixed(4))} )`;switch(Mt.getTransfer(e)){case Ye:return[t,`LinearTransferOETF`];case Xe:return[t,`sRGBTransferOETF`];default:return L(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Ec(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Cc(e.getShaderSource(t),r)}return i}function Dc(e,t){let n=Tc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Oc={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function kc(e,t){let n=Oc[t];return n===void 0?(L(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Ac=new z;function jc(){return Mt.getLuminanceCoefficients(Ac),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Ac.x.toFixed(4)}, ${Ac.y.toFixed(4)}, ${Ac.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Mc(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Fc).join(`
`)}function Nc(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Pc(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Fc(e){return e!==``}function Ic(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Lc(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Rc=/^[ \t]*#include +<([\w\d./]+)>/gm;function zc(e){return e.replace(Rc,Bc)}function Bc(e,t){let n=ko[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return zc(n)}var Vc=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hc(e){return e.replace(Vc,Uc)}function Uc(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Wc(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Gc={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Kc(e){return Gc[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var qc={302:`ENVMAP_MODE_REFRACTION`};function Jc(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:qc[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Yc={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Xc(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Yc[e.combine]||`ENVMAP_BLENDING_NONE`}function Zc(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Kc(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Jc(n),d=Xc(n),f=Mc(n),p=Nc(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Fc).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Fc).join(`
`),g.length>0&&(g+=`
`)):(h=[Wc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Fc).join(`
`),g=[Wc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:ko.tonemapping_pars_fragment,n.toneMapping===0?``:kc(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,ko.colorspace_pars_fragment,Dc(`linearToOutputTexel`,n.outputColorSpace),jc(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Fc).join(`
`)),o=zc(o),o=Ic(o,n),o=Lc(o,n),s=zc(s),s=Ic(s,n),s=Lc(s,n),o=Hc(o),s=Hc(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=bc(i,i.VERTEX_SHADER,v),x=bc(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=Ec(i,b,`vertex`),n=Ec(i,x,`fragment`);ct(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):L(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new yc(i,m),w=Pc(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,xc)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Sc++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Qc=0,$c=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new el(e),t.set(e,n)),n}},el=class{constructor(e){this.id=Qc++,this.code=e,this.usedTimes=0}};function tl(e){return e===1030||e===37490||e===36285}function nl(e,t,n,r,i,a){let o=new on,s=new $c,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&L(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Ao[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),ee=m.isInstancedMesh===!0,M=m.isBatchedMesh===!0,te=!!i.map,ne=!!i.matcap,re=!!b,ie=re&&b.isPMREMTexture===!0,ae=!!i.aoMap,oe=!!i.lightMap,se=!!i.bumpMap&&i.wireframe===!1,ce=!!i.normalMap,le=!!i.displacementMap,ue=!!i.emissiveMap,N=!!i.metalnessMap,de=!!i.roughnessMap,fe=i.anisotropy>0,pe=i.clearcoat>0,me=i.diffuseRoughness>0,he=i.dispersion>0,ge=i.retroreflectivity>0,_e=i.iridescence>0,ve=i.sheen>0,ye=i.transmission>0,be=fe&&!!i.anisotropyMap,xe=pe&&!!i.clearcoatMap,Se=pe&&!!i.clearcoatNormalMap,Ce=pe&&!!i.clearcoatRoughnessMap,we=me&&!!i.diffuseRoughnessMap,Te=_e&&!!i.iridescenceMap,Ee=_e&&!!i.iridescenceThicknessMap,De=ve&&!!i.sheenColorMap,Oe=ve&&!!i.sheenRoughnessMap,ke=!!i.specularMap,Ae=!!i.specularColorMap,je=!!i.specularIntensityMap,Me=ye&&!!i.transmissionMap,Ne=ye&&!!i.thicknessMap,Pe=!!i.gradientMap,Fe=!!i.alphaMap,P=i.alphaTest>0,Ie=!!i.alphaHash,Le=!!i.extensions,Re=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Re=e.toneMapping);let F=ie?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,ze={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:M,batchingColor:M&&m._colorsTexture!==null,instancing:ee,instancingColor:ee&&m.instanceColor!==null,instancingMorph:ee&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Mt.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:te,matcap:ne,envMap:re,envMapMode:re&&b.mapping,envMapPMREM:ie,envMapMaxLod:ie?F.length-1:null,envMapSize:ie?F[0].width:null,aoMap:ae,lightMap:oe,bumpMap:se,normalMap:ce,displacementMap:le,emissiveMap:ue,normalMapObjectSpace:ce&&i.normalMapType===1,normalMapTangentSpace:ce&&i.normalMapType===0,packedNormalMap:ce&&i.normalMapType===0&&tl(i.normalMap.format),metalnessMap:N,roughnessMap:de,anisotropy:fe,anisotropyMap:be,clearcoat:pe,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,diffuseRoughness:me,diffuseRoughnessMap:we,dispersion:he,retroreflection:ge,iridescence:_e,iridescenceMap:Te,iridescenceThicknessMap:Ee,sheen:ve,sheenColorMap:De,sheenRoughnessMap:Oe,specularMap:ke,specularColorMap:Ae,specularIntensityMap:je,transmission:ye,transmissionMap:Me,thicknessMap:Ne,gradientMap:Pe,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Fe,alphaTest:P,alphaHash:Ie,combine:i.combine,mapUv:te&&p(i.map.channel),aoMapUv:ae&&p(i.aoMap.channel),lightMapUv:oe&&p(i.lightMap.channel),bumpMapUv:se&&p(i.bumpMap.channel),normalMapUv:ce&&p(i.normalMap.channel),displacementMapUv:le&&p(i.displacementMap.channel),emissiveMapUv:ue&&p(i.emissiveMap.channel),metalnessMapUv:N&&p(i.metalnessMap.channel),roughnessMapUv:de&&p(i.roughnessMap.channel),anisotropyMapUv:be&&p(i.anisotropyMap.channel),clearcoatMapUv:xe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:we&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Te&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ee&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:De&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Oe&&p(i.sheenRoughnessMap.channel),specularMapUv:ke&&p(i.specularMap.channel),specularColorMapUv:Ae&&p(i.specularColorMap.channel),specularIntensityMapUv:je&&p(i.specularIntensityMap.channel),transmissionMapUv:Me&&p(i.transmissionMap.channel),thicknessMapUv:Ne&&p(i.thicknessMap.channel),alphaMapUv:Fe&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ce||fe),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(te||Fe),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ce===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Re,decodeVideoTexture:te&&i.map.isVideoTexture===!0&&Mt.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ue&&i.emissiveMap.isVideoTexture===!0&&Mt.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Le&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Le&&i.extensions.multiDraw===!0||M)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ze.vertexUv1s=c.has(1),ze.vertexUv2s=c.has(2),ze.vertexUv3s=c.has(3),c.clear(),ze}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Ao[t];n=ia.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Zc(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function rl(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function il(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function al(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function ol(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||il),r.length>1&&r.sort(t||al),i.length>1&&i.sort(t||al)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function sl(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new ol,e.set(t,[i])):n>=r.length?(i=new ol,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function cl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new z,color:new B};break;case`SpotLight`:n={position:new z,direction:new z,color:new B,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new z,color:new B,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new z,skyColor:new B,groundColor:new B};break;case`RectAreaLight`:n={color:new B,position:new z,halfWidth:new z,halfHeight:new z}}return e[t.id]=n,n}}}function ll(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new R};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new R,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var ul=0;function dl(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function fl(e){let t=new cl,n=ll(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new z);let i=new z,a=new Jt,o=new Jt;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(dl);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=V.LTC_FLOAT_1,r.rectAreaLTC2=V.LTC_FLOAT_2):(r.rectAreaLTC1=V.LTC_HALF_1,r.rectAreaLTC2=V.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=ul++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function pl(e){let t=new fl(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function ml(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new pl(e),t.set(n,[a])):r>=i.length?(a=new pl(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var hl=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,gl=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,_l=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],vl=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],yl=new Jt,bl=new z,xl=new z;function Sl(e,t,n){let r=new fi,i=new R,a=new R,o=new Ut,s=new ua,c=new da,l={},u=n.maxTextureSize,f={0:1,1:0,2:2},p=new sa({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new R},radius:{value:4}},vertexShader:hl,fragmentShader:gl}),h=p.clone();h.defines.HORIZONTAL_PASS=1;let g=new Er;g.setAttribute(`position`,new dr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Xr(g,p),v=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let y=this.type;this.render=function(t,n,s){if(v.enabled===!1||v.autoUpdate===!1&&v.needsUpdate===!1||t.length===0)return;this.type===2&&(L(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.state;p.setBlending(0),p.buffers.depth.getReversed()===!0?p.buffers.color.setClear(0,0,0,0):p.buffers.color.setClear(1,1,1,1),p.buffers.depth.setTest(!0),p.setScissorTest(!1);let h=y!==this.type;h&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],f=l.shadow;if(f===void 0){L(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(f.autoUpdate===!1&&f.needsUpdate===!1)continue;i.copy(f.mapSize);let g=f.getFrameExtents();i.multiply(g),a.copy(f.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/g.x),i.x=a.x*g.x,f.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/g.y),i.y=a.y*g.y,f.mapSize.y=a.y));let _=e.state.buffers.depth.getReversed();if(f.camera._reversedDepth=_,f.map===null||h===!0){if(f.map!==null&&(f.map.depthTexture!==null&&(f.map.depthTexture.dispose(),f.map.depthTexture=null),f.map.dispose()),this.type===3){if(l.isPointLight){L(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}f.map=new Gt(i.x,i.y,{format:ie,type:w,minFilter:m,magFilter:m,generateMipmaps:!1}),f.map.texture.name=l.name+`.shadowMap`,f.map.depthTexture=new Li(i.x,i.y,C),f.map.depthTexture.name=l.name+`.shadowMapDepth`,f.map.depthTexture.format=M,f.map.depthTexture.compareFunction=null,f.map.depthTexture.minFilter=d,f.map.depthTexture.magFilter=d}else l.isPointLight?(f.map=new zo(i.x),f.map.depthTexture=new Ri(i.x,S)):(f.map=new Gt(i.x,i.y),f.map.depthTexture=new Li(i.x,i.y,S)),f.map.depthTexture.name=l.name+`.shadowMap`,f.map.depthTexture.format=M,this.type===1?(f.map.depthTexture.compareFunction=_?518:515,f.map.depthTexture.minFilter=m,f.map.depthTexture.magFilter=m):(f.map.depthTexture.compareFunction=null,f.map.depthTexture.minFilter=d,f.map.depthTexture.magFilter=d);f.camera.updateProjectionMatrix()}f.map.isWebGLCubeRenderTarget!==!0&&(f.map.width!==i.x||f.map.height!==i.y)&&f.map.setSize(i.x,i.y);let v=f.map.isWebGLCubeRenderTarget?6:f.getViewportCount();l.isPointLight!==!0&&f.updateMatrices(l,s);let y=f.camera.layers.mask&0xfffffffe?f.camera.layers:s.layers;for(let t=0;t<v;t++){let i=f.getCamera(t);if(l.isPointLight){let e=f.camera,n=f.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),bl.setFromMatrixPosition(l.matrixWorld),e.position.copy(bl),xl.copy(e.position),xl.add(_l[t]),e.up.copy(vl[t]),e.lookAt(xl),e.updateMatrixWorld(),n.makeTranslation(-bl.x,-bl.y,-bl.z),yl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),f._frustum.setFromProjectionMatrix(yl,e.coordinateSystem,e.reversedDepth)}if(f.map.isWebGLCubeRenderTarget)e.setRenderTarget(f.map,t),e.clear();else{t===0&&(e.setRenderTarget(f.map),e.clear());let n=f.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),p.viewport(o)}r=f.getFrustum(t),T(n,s,i,l,y,this.type)}f.isPointLightShadow!==!0&&this.type===3&&b(f,s),f.needsUpdate=!1}y=this.type,v.needsUpdate=!1,e.setRenderTarget(c,l,f)};function b(n,r){let a=t.update(_);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,h.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,h.needsUpdate=!0),n.mapPass===null?n.mapPass=new Gt(i.x,i.y,{format:ie,type:w}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),p.uniforms.shadow_pass.value=n.map.depthTexture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,_,null),h.uniforms.shadow_pass.value=n.mapPass.texture,h.uniforms.resolution.value.set(n.map.width,n.map.height),h.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,h,_,null)}function x(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,E)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?f[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=x(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=x(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)T(l[e],i,a,o,s,c)}function E(e){e.target.removeEventListener(`dispose`,E);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Cl(e,t){function n(){let t=!1,n=new Ut,r=null,i=new Ut(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?N(e.DEPTH_TEST):de(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=dt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?N(e.STENCIL_TEST):de(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new B(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ee=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),M=!1,te=0,ne=e.getParameter(e.VERSION);ne.indexOf(`WebGL`)===-1?ne.indexOf(`OpenGL ES`)!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(ne)[1]),M=te>=2):(te=parseFloat(/^WebGL (\d)/.exec(ne)[1]),M=te>=1);let re=null,ie={},ae=e.getParameter(e.SCISSOR_BOX),oe=e.getParameter(e.VIEWPORT),se=new Ut().fromArray(ae),ce=new Ut().fromArray(oe);function le(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ue={};ue[e.TEXTURE_2D]=le(e.TEXTURE_2D,e.TEXTURE_2D,1),ue[e.TEXTURE_CUBE_MAP]=le(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[e.TEXTURE_2D_ARRAY]=le(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ue[e.TEXTURE_3D]=le(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),N(e.DEPTH_TEST),o.setFunc(3),ye(!1),be(1),N(e.CULL_FACE),_e(0);function N(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function de(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function fe(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function pe(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function me(t){return h!==t&&(e.useProgram(t),h=t,!0)}let he={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};he[103]=e.MIN,he[104]=e.MAX;let ge={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function _e(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(de(e.BLEND),g=!1);else if(g===!1&&(N(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:ct(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:ct(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:ct(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:ct(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(he[n],he[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(ge[r],ge[i],ge[o],ge[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ve(t,n){t.side===2?de(e.CULL_FACE):N(e.CULL_FACE);let r=t.side===1;n&&(r=!r),ye(r),t.blending===1&&t.transparent===!1?_e(0):_e(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),Se(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?N(e.SAMPLE_ALPHA_TO_COVERAGE):de(e.SAMPLE_ALPHA_TO_COVERAGE)}function ye(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function be(t){t===0?de(e.CULL_FACE):(N(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function xe(t){t!==k&&(M&&e.lineWidth(t),k=t)}function Se(t,n,r){t?(N(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):de(e.POLYGON_OFFSET_FILL)}function Ce(t){t?N(e.SCISSOR_TEST):de(e.SCISSOR_TEST)}function we(t){t===void 0&&(t=e.TEXTURE0+ee-1),re!==t&&(e.activeTexture(t),re=t)}function Te(t,n,r){r===void 0&&(r=re===null?e.TEXTURE0+ee-1:re);let i=ie[r];i===void 0&&(i={type:void 0,texture:void 0},ie[r]=i),(i.type!==t||i.texture!==n)&&(re!==r&&(e.activeTexture(r),re=r),e.bindTexture(t,n||ue[t]),i.type=t,i.texture=n)}function Ee(){let t=ie[re];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function De(){try{e.compressedTexImage2D(...arguments)}catch(e){ct(`WebGLState:`,e)}}function Oe(){try{e.compressedTexImage3D(...arguments)}catch(e){ct(`WebGLState:`,e)}}function ke(){try{e.texSubImage2D(...arguments)}catch(e){ct(`WebGLState:`,e)}}function Ae(){try{e.texSubImage3D(...arguments)}catch(e){ct(`WebGLState:`,e)}}function je(){try{e.compressedTexSubImage2D(...arguments)}catch(e){ct(`WebGLState:`,e)}}function Me(){try{e.compressedTexSubImage3D(...arguments)}catch(e){ct(`WebGLState:`,e)}}function Ne(){try{e.texStorage2D(...arguments)}catch(e){ct(`WebGLState:`,e)}}function Pe(){try{e.texStorage3D(...arguments)}catch(e){ct(`WebGLState:`,e)}}function Fe(){try{e.texImage2D(...arguments)}catch(e){ct(`WebGLState:`,e)}}function P(){try{e.texImage3D(...arguments)}catch(e){ct(`WebGLState:`,e)}}function Ie(t){return d[t]===void 0?e.getParameter(t):d[t]}function Le(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Re(t){se.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),se.copy(t))}function F(t){ce.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ce.copy(t))}function ze(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function I(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Be(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},re=null,ie={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new B(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,se.set(0,0,e.canvas.width,e.canvas.height),ce.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:N,disable:de,bindFramebuffer:fe,drawBuffers:pe,useProgram:me,setBlending:_e,setMaterial:ve,setFlipSided:ye,setCullFace:be,setLineWidth:xe,setPolygonOffset:Se,setScissorTest:Ce,activeTexture:we,bindTexture:Te,unbindTexture:Ee,compressedTexImage2D:De,compressedTexImage3D:Oe,texImage2D:Fe,texImage3D:P,pixelStorei:Le,getParameter:Ie,updateUBOMapping:ze,uniformBlockBinding:I,texStorage2D:Ne,texStorage3D:Pe,texSubImage2D:ke,texSubImage3D:Ae,compressedTexSubImage2D:je,compressedTexSubImage3D:Me,scissor:Re,viewport:F,reset:Be}}function wl(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,_=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new R,y=new WeakMap,b=new Set,x,S=new WeakMap,C=new Set,w=new FinalizationRegistry(e=>C.delete(e)),T=!1;try{T=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function E(e,t){return T?new OffscreenCanvas(e,t):rt(`canvas`)}function D(e,t,n){let r=1,i=Me(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=E(n,a));let o=t?E(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),L(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&L(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function O(e){return e.generateMipmaps}function k(t){e.generateMipmap(t)}function A(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function j(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];L(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||L(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Ye:Mt.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function ee(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,L(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function M(e,t){return O(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function ne(e){let t=new WeakRef(e);r.get(e).__ref=t,C.add(t),w.register(e,t,t)}function re(e){let t=r.get(e).__ref;t!==void 0&&(C.delete(t),w.unregister(t))}function ie(e){oe(e.target)}function ae(e){se(e.target)}function oe(e){e.removeEventListener(`dispose`,ie),re(e),ce(e),e.isVideoTexture&&y.delete(e),e.isHTMLTexture&&b.delete(e)}function se(e){e.removeEventListener(`dispose`,ae),re(e),ue(e)}function ce(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=S.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&le(e),Object.keys(i).length===0&&S.delete(n)}r.remove(e)}function le(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=S.get(i);delete a[n.__cacheKey],o.memory.textures--}function ue(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&oe(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let N=0;function de(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function fe(t,i){let a=r.get(t);if(t.isVideoTexture&&Ae(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)L(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)L(`WebGLRenderer: Texture marked for update but image is incomplete`);else{xe(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function pe(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?Se(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let me={[c]:e.REPEAT,[l]:e.CLAMP_TO_EDGE,[u]:e.MIRRORED_REPEAT},he={[d]:e.NEAREST,[f]:e.NEAREST_MIPMAP_NEAREST,[p]:e.NEAREST_MIPMAP_LINEAR,[m]:e.LINEAR,[h]:e.LINEAR_MIPMAP_NEAREST,[g]:e.LINEAR_MIPMAP_LINEAR},ge={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function _e(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&L(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,me[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,me[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,me[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,he[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,he[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ge[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ve(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ie),ne(n));let i=n.source,a=S.get(i);a===void 0&&(a={},S.set(i,a));let s=de(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&le(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ye(e,t,n){return Math.floor(Math.floor(e/n)/t)}function be(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ye(n.start,r.width,4),c=ye(t.start,r.width,4);n.start<=i+1&&a===c&&ye(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function xe(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ve(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Mt.getPrimaries(Mt.workingColorSpace),r=o.colorSpace===``?null:Mt.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=D(o.image,!1,i.maxTextureSize);t=je(o,t);let r=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=j(o.internalFormat,r,f,o.normalized,o.colorSpace,o.isVideoTexture);_e(c,o);let m,h=o.mipmaps,g=o.isVideoTexture!==!0,_=d.__version===void 0||l===!0,v=u.dataReady,y=M(o,t);if(o.isDepthTexture)p=ee(o.format===te,o.type),_&&(g?n.texStorage2D(e.TEXTURE_2D,1,p,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,p,t.width,t.height,0,r,f,null));else if(o.isDataTexture){if(h.length>0){g&&_&&n.texStorage2D(e.TEXTURE_2D,y,p,h[0].width,h[0].height);for(let t=0,i=h.length;t<i;t++)m=h[t],g?v&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m.width,m.height,r,f,m.data):n.texImage2D(e.TEXTURE_2D,t,p,m.width,m.height,0,r,f,m.data);o.generateMipmaps=!1}else g?(_&&n.texStorage2D(e.TEXTURE_2D,y,p,t.width,t.height),v&&be(o,t,r,f)):n.texImage2D(e.TEXTURE_2D,0,p,t.width,t.height,0,r,f,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){g&&_&&n.texStorage3D(e.TEXTURE_2D_ARRAY,y,p,h[0].width,h[0].height,t.depth);for(let i=0,a=h.length;i<a;i++)if(m=h[i],o.format!==1023){if(r!==null){if(g){if(v){if(o.layerUpdates.size>0){let t=To(m.width,m.height,o.format,o.type);for(let a of o.layerUpdates){let o=m.data.subarray(a*t/m.data.BYTES_PER_ELEMENT,(a+1)*t/m.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,m.width,m.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,m.width,m.height,t.depth,r,m.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,p,m.width,m.height,t.depth,0,m.data,0,0)}else L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else g?v&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,m.width,m.height,t.depth,r,f,m.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,p,m.width,m.height,t.depth,0,r,f,m.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{g&&_&&n.texStorage2D(e.TEXTURE_2D,y,p,h[0].width,h[0].height);for(let t=0,i=h.length;t<i;t++)m=h[t],o.format===1023?g?v&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m.width,m.height,r,f,m.data):n.texImage2D(e.TEXTURE_2D,t,p,m.width,m.height,0,r,f,m.data):r===null?L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):g?v&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,m.width,m.height,r,m.data):n.compressedTexImage2D(e.TEXTURE_2D,t,p,m.width,m.height,0,m.data)}}else if(o.isDataArrayTexture){if(g){if(_&&n.texStorage3D(e.TEXTURE_2D_ARRAY,y,p,t.width,t.height,t.depth),v){if(o.layerUpdates.size>0){let i=To(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,f,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,f,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,p,t.width,t.height,t.depth,0,r,f,t.data)}else if(o.isData3DTexture)g?(_&&n.texStorage3D(e.TEXTURE_3D,y,p,t.width,t.height,t.depth),v&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,f,t.data)):n.texImage3D(e.TEXTURE_3D,0,p,t.width,t.height,t.depth,0,r,f,t.data);else if(o.isFramebufferTexture){if(_){if(g)n.texStorage2D(e.TEXTURE_2D,y,p,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<y;t++)n.texImage2D(e.TEXTURE_2D,t,p,i,a,0,r,f,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),b.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(h.length>0){if(g&&_){let t=Me(h[0]);n.texStorage2D(e.TEXTURE_2D,y,p,t.width,t.height)}for(let t=0,i=h.length;t<i;t++)m=h[t],g?v&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,f,m):n.texImage2D(e.TEXTURE_2D,t,p,r,f,m);o.generateMipmaps=!1}else if(g){if(_){let r=Me(t);n.texStorage2D(e.TEXTURE_2D,y,p,r.width,r.height)}v&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,f,t)}else n.texImage2D(e.TEXTURE_2D,0,p,r,f,t);O(o)&&o.mipmapsAutoUpdate===!0&&k(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function Se(t,o,s){if(o.image.length!==6)return;let c=ve(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Mt.getPrimaries(Mt.workingColorSpace),r=o.colorSpace===``?null:Mt.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=D(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=je(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),v=j(o.internalFormat,g,_,o.normalized,o.colorSpace),y=o.isVideoTexture!==!0,b=u.__version===void 0||c===!0,x=l.dataReady,S=M(o,h);_e(e.TEXTURE_CUBE_MAP,o);let C;if(o.isDepthTexture){if(v=ee(o.format===te,o.type),b){if(y)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=m[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];o.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=o.mipmaps,y&&b){C.length>0&&S++;let t=Me(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<C.length;r++){let i=C[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<C.length;r++){let i=C[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}O(o)&&o.mipmapsAutoUpdate===!0&&k(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function Ce(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=j(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ke(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,Oe(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function we(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=ee(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ke(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Oe(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Oe(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=j(o.internalFormat,c,l,o.normalized,o.colorSpace);ke(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Oe(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Oe(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Te(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?pe(i.depthTexture,0):fe(i.depthTexture,0);let u=c.__webglTexture,d=Oe(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ke(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)ke(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Ee(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)Te(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?Te(i.__webglFramebuffer[0],t,0):Te(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),we(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),we(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let De=[];function Oe(e){return Math.min(i.maxSamples,e.samples)}function ke(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Ae(e){let t=o.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}function je(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Mt.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&L(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):ct(`WebGLTextures: Unsupported texture color space:`,n)),t}function Me(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=function(){let e=N;return e>=i.maxTextures&&L(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),N+=1,e},this.resetTextureUnits=function(){N=0},this.getTextureUnits=function(){return N},this.setTextureUnits=function(e){N=e},this.setTexture2D=fe,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?xe(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?xe(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=pe,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&Ce(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&Ee(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,ae),ne(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&ke(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=j(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=Oe(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),we(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),_e(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)Ce(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else Ce(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);O(i)?k(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),_e(c,a),Ce(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),O(a)&&k(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),_e(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)Ce(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else Ce(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);O(i)?k(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&Ee(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(O(a)&&a.mipmapsAutoUpdate===!0){let t=A(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),k(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ke(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=r.get(t),u=i.length>1;if(u)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),u){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,l.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),_===!0&&(De.length=0,De.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&De.push(c),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,De))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),u)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,l.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&_){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=Ee,this.setupFrameBufferTexture=Ce,this.useMultisampledRTT=ke,this.dispose=function(){for(let e of C){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?se(t):oe(t))}C.clear(),b.clear()}}function Tl(e,t){function n(n,r=``){let i,a=Mt.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var El=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Dl=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Ol=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new zi(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new sa({vertexShader:El,fragmentShader:Dl,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Xr(new Ji(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},kl=class extends ft{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Ol,g={},v=t.getContextAttributes(),y=null,b=null,x=[],C=[],w=new R,T=null,E=null,O=new Ka;O.viewport=new Ut;let k=new Ka;k.viewport=new Ut;let A=[O,k],j=new to,ne=null,re=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=x[e];return t===void 0&&(t=new Tn,x[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=x[e];return t===void 0&&(t=new Tn,x[e]=t),t.getGripSpace()},this.getHand=function(e){let t=x[e];return t===void 0&&(t=new Tn,x[e]=t),t.getHandSpace()};function ie(e){let t=C.indexOf(e.inputSource);if(t===-1)return;let n=x[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ae(){r.removeEventListener(`select`,ie),r.removeEventListener(`selectstart`,ie),r.removeEventListener(`selectend`,ie),r.removeEventListener(`squeeze`,ie),r.removeEventListener(`squeezestart`,ie),r.removeEventListener(`squeezeend`,ie),r.removeEventListener(`end`,ae),r.removeEventListener(`inputsourceschange`,oe);for(let e=0;e<x.length;e++){let t=C[e];t!==null&&(C[e]=null,x[e].disconnect(t))}ne=null,re=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(y),f=null,d=null,u=null,r=null,b=null,N.stop(),n.isPresenting=!1,e.setPixelRatio(T),e.setSize(w.width,w.height,!1),E!==null){let e=E.camera;e.fov=E.fov,e.zoom=E.zoom,e.updateProjectionMatrix(),E=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&L(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&L(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(y=e.getRenderTarget(),r.addEventListener(`select`,ie),r.addEventListener(`selectstart`,ie),r.addEventListener(`selectend`,ie),r.addEventListener(`squeeze`,ie),r.addEventListener(`squeezestart`,ie),r.addEventListener(`squeezeend`,ie),r.addEventListener(`end`,ae),r.addEventListener(`inputsourceschange`,oe),v.xrCompatible!==!0&&await t.makeXRCompatible(),T=e.getPixelRatio(),e.getSize(w),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;v.depth&&(o=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=v.stencil?te:M,a=v.stencil?D:S);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new Gt(d.textureWidth,d.textureHeight,{format:ee,type:_,depthTexture:new Li(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new Gt(f.framebufferWidth,f.framebufferHeight,{format:ee,type:_,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),N.setContext(r),N.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function oe(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=C.indexOf(n);r>=0&&(C[r]=null,x[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=C.indexOf(n);if(r===-1){for(let e=0;e<x.length;e++)if(e>=C.length){C.push(n),r=e;break}else if(C[e]===null){C[e]=n,r=e;break}if(r===-1)break}let i=x[r];i&&i.connect(n)}}function se(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),j.near=k.near=O.near=t,j.far=k.far=O.far=n,(ne!==j.near||re!==j.far)&&(r.updateRenderState({depthNear:j.near,depthFar:j.far}),ne=j.near,re=j.far),j.layers.mask=e.layers.mask|6,O.layers.mask=j.layers.mask&-5,k.layers.mask=j.layers.mask&-3;let i=e.parent,a=j.cameras;se(j,i);for(let e=0;e<a.length;e++)se(a[e],i);j.projectionMatrix.copy(O.projectionMatrix),j.projectionMatrixInverse.copy(O.projectionMatrixInverse),E===null&&e.isPerspectiveCamera&&(E={camera:e,fov:e.fov,zoom:e.zoom}),ce(e,j,i)};function ce(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ht*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return j},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(j)},this.getCameraTexture=function(e){return g[e]};let le=null;function ue(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let i=!1;t.length!==j.cameras.length&&(j.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(b,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(b))}let o=A[n];o===void 0&&(o=new Ka,o.layers.enable(n),o.viewport=new Ut,A[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(j.matrix.copy(o.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale)),i===!0&&j.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new zi,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<x.length;e++){let t=C[e],n=x[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}le&&le(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let N=new Do;N.setAnimationLoop(ue),this.setAnimationLoop=function(e){le=e},this.dispose=function(){}}},Al=new Jt,jl=new Dt;jl.set(-1,0,0,0,1,0,0,0,1);function Ml(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,ra(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Al.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(jl),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Nl(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?L(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):L(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Pl=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Fl=null;function Il(){return Fl===null&&(Fl=new $r(Pl,16,16,ie,w),Fl.name=`DFG_LUT`,Fl.minFilter=m,Fl.magFilter=m,Fl.wrapS=l,Fl.wrapT=l,Fl.generateMipmaps=!1,Fl.needsUpdate=!0),Fl}var Ll=class{constructor(e={}){let{canvas:t=it(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=_}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([oe,ae,re]),v=new Set([_,S,b,D,T,E]),y=new Uint32Array(4),x=new Int32Array(4),C={textures:[],min:[],max:[],resolution:[]},O=null,k=null,A=[],j=[],ee=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let M=this,te=!1,ne=null,ie=null,se=null,ce=null;this._outputColorSpace=qe;let le=0,ue=0,N=null,de=-1,fe=null,pe=new Ut,me=new Ut,he=null,ge=new B(0),_e=0,ve=t.width,ye=t.height,be=1,xe=null,Se=null,Ce=new Ut(0,0,ve,ye),we=new Ut(0,0,ve,ye),Te=!1,Ee=new fi,De=new mi,Oe=!1,ke=!1,Ae=new Jt,je=new z,Me=new Ut,Ne={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Pe=!1;function Fe(){return N===null?be:1}let P=n;function Ie(e,n){return t.getContext(e,n)}let Le,Re,F,ze,I,Be,Ve,He,Ue,We,Ge,Ke,Je,Ye,Xe,Ze,Qe,$e,tt,nt,rt,at,st;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,ft,!1),t.addEventListener(`webglcontextrestored`,pt,!1),t.addEventListener(`webglcontextcreationerror`,mt,!1),P===null){let t=`webgl2`;if(P=Ie(t,e),P===null)throw Ie(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}lt()}catch(e){throw t.removeEventListener(`webglcontextlost`,ft,!1),t.removeEventListener(`webglcontextrestored`,pt,!1),t.removeEventListener(`webglcontextcreationerror`,mt,!1),ct(`WebGLRenderer: `+e.message),e}function lt(){Le=new rs(P),Le.init(),rt=new Tl(P,Le),Re=new Lo(P,Le,e,rt),F=new Cl(P,Le),Re.reversedDepthBuffer&&d&&F.buffers.depth.setReversed(!0),ie=P.createFramebuffer(),se=P.createFramebuffer(),ce=P.createFramebuffer(),ze=new os(P),I=new rl,Be=new wl(P,Le,F,I,Re,rt,ze),Ve=new ns(M),He=new Oo(P),at=new Fo(P,He),Ue=new is(P,He,ze,at),We=new cs(P,Ue,He,at,ze),$e=new ss(P,Re,Be),Xe=new Ro(I),Ge=new nl(M,Ve,Le,Re,at,Xe),Ke=new Ml(M,I),Je=new sl,Ye=new ml(Le),Qe=new Po(M,Ve,F,We,p,s),Ze=new Sl(M,We,Re),st=new Nl(P,ze,Re,F),tt=new Io(P,Le,ze),nt=new as(P,Le,ze),ze.programs=Ge.programs,M.capabilities=Re,M.extensions=Le,M.properties=I,M.renderLists=Je,M.shadowMap=Ze,M.state=F,M.info=ze}m!==1009&&(ee=new us(m,t.width,t.height,o,r,i));let dt=new kl(M,P);this.xr=dt,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let e=Le.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Le.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return be},this.setPixelRatio=function(e){e!==void 0&&(be=e,this.setSize(ve,ye,!1))},this.getSize=function(e){return e.set(ve,ye)},this.setSize=function(e,n,r=!0){dt.isPresenting?L(`WebGLRenderer: Can't change size while VR device is presenting.`):(ve=e,ye=n,t.width=Math.floor(e*be),t.height=Math.floor(n*be),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),ee!==null&&ee.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ve*be,ye*be).floor()},this.setDrawingBufferSize=function(e,n,r){ve=e,ye=n,be=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)ct(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){L(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}ee.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(pe)},this.getViewport=function(e){return e.copy(Ce)},this.setViewport=function(e,t,n,r){e.isVector4?Ce.set(e.x,e.y,e.z,e.w):Ce.set(e,t,n,r),F.viewport(pe.copy(Ce).multiplyScalar(Fe()).round())},this.getScissor=function(e){return e.copy(we)},this.setScissor=function(e,t,n,r){e.isVector4?we.set(e.x,e.y,e.z,e.w):we.set(e,t,n,r),F.scissor(me.copy(we).multiplyScalar(Fe()).round())},this.getScissorTest=function(){return Te},this.setScissorTest=function(e){F.setScissorTest(Te=e)},this.setOpaqueSort=function(e){xe=e},this.setTransparentSort=function(e){Se=e},this.getClearColor=function(e){return e.copy(Qe.getClearColor())},this.setClearColor=function(){Qe.setClearColor(...arguments)},this.getClearAlpha=function(){return Qe.getClearAlpha()},this.setClearAlpha=function(){Qe.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=v.has(e),n=Qe.getClearColor(),r=Qe.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(y[0]=i,y[1]=a,y[2]=o,y[3]=r,P.clearBufferuiv(P.COLOR,0,y)):(x[0]=i,x[1]=a,x[2]=o,x[3]=r,P.clearBufferiv(P.COLOR,0,x))}else r|=P.COLOR_BUFFER_BIT}t&&(r|=P.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&P.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),ne=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ft,!1),t.removeEventListener(`webglcontextrestored`,pt,!1),t.removeEventListener(`webglcontextcreationerror`,mt,!1),Qe.dispose(),Je.dispose(),Ye.dispose(),Be.dispose(),I.dispose(),Ve.dispose(),We.dispose(),Ue.dispose(),at.dispose(),st.dispose(),Ge.dispose(),dt.dispose(),dt.removeEventListener(`sessionstart`,xt),dt.removeEventListener(`sessionend`,St),Ct.stop()};function ft(e){e.preventDefault(),ot(`WebGLRenderer: Context Lost.`),te=!0}function pt(){ot(`WebGLRenderer: Context Restored.`),te=!1;let e=ze.autoReset,t=Ze.enabled,n=Ze.autoUpdate,r=Ze.needsUpdate,i=Ze.type;lt(),ze.autoReset=e,Ze.enabled=t,Ze.autoUpdate=n,Ze.needsUpdate=r,Ze.type=i}function mt(e){ct(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ht(e){let t=e.target;t.removeEventListener(`dispose`,ht),gt(t)}function gt(e){_t(e),I.remove(e)}function _t(e){let t=I.get(e).programs;t!==void 0&&(t.forEach(function(e){Ge.releaseProgram(e)}),e.isShaderMaterial&&Ge.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Ne);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Pt(e,t,n,r,i);F.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ue.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;at.setup(i,r,s,n,c);let h,g=tt;if(c!==null&&(h=He.get(c),g=nt,g.setIndex(h)),i.isMesh)r.wireframe===!0?(F.setLineWidth(r.wireframeLinewidth*Fe()),g.setMode(P.LINES)):g.setMode(P.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),F.setLineWidth(e*Fe()),i.isLineSegments?g.setMode(P.LINES):i.isLineLoop?g.setMode(P.LINE_LOOP):g.setMode(P.LINE_STRIP)}else i.isPoints?g.setMode(P.POINTS):i.isSprite&&g.setMode(P.TRIANGLES);if(i.isBatchedMesh){if(Le.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?He.get(c).bytesPerElement:1,o=I.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(P,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function vt(e,t,n,r){ne!==null&&e.isNodeMaterial&&ne.setObject(r,e),Oe===!0&&Xe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,kt(e,t,r),e.side=0,e.needsUpdate=!0,kt(e,t,r),e.side=2):kt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),ne!==null&&ne.renderStart(e,t,n),k=Ye.get(n),k.init(t),j.push(k),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),k.setupLights(),ne!==null&&ne.updateLights(k.state.lightsArray),ke=this.localClippingEnabled,Oe=Xe.init(this.clippingPlanes,ke),Oe===!0&&Xe.setGlobalState(this.clippingPlanes,t),ne!==null&&Ze.render(k.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];vt(o,n,t,e),r.add(o)}else vt(i,n,t,e),r.add(i)}}),k=j.pop(),ne!==null&&ne.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=I.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Le.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let yt=null;function bt(e){yt&&yt(e)}function xt(){Ct.stop()}function St(){Ct.start()}let Ct=new Do;Ct.setAnimationLoop(bt),typeof self<`u`&&Ct.setContext(self),this.setAnimationLoop=function(e){yt=e,dt.setAnimationLoop(e),e===null?Ct.stop():Ct.start()},dt.addEventListener(`sessionstart`,xt),dt.addEventListener(`sessionend`,St),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){ct(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(te===!0)return;ne!==null&&ne.renderStart(e,t);let n=dt.enabled===!0&&dt.isPresenting===!0,r=ee!==null&&(N===null||n)&&ee.begin(M,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),dt.enabled===!0&&dt.isPresenting===!0&&(ee===null||ee.isCompositing()===!1)&&(dt.cameraAutoUpdate===!0&&dt.updateCamera(t),t=dt.getCamera()),e.isScene===!0&&e.onBeforeRender(M,e,t,N),k=Ye.get(e,j.length),k.init(t),k.state.textureUnits=Be.getTextureUnits(),j.push(k),Ae.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?De.setFromArrayCamera(t):Ee.setFromProjectionMatrix(Ae,et,t.reversedDepth),ke=this.localClippingEnabled,Oe=Xe.init(this.clippingPlanes,ke),O=Je.get(e,A.length),O.init(),A.push(O),this.info.render.frame++,dt.enabled===!0&&dt.isPresenting===!0){let e=M.xr.getDepthSensingMesh();e!==null&&R(e,t,-1/0,M.sortObjects)}R(e,t,0,M.sortObjects),O.finish(),ne!==null&&ne.updateLights(k.state.lightsArray),M.sortObjects===!0&&O.sort(xe,Se),Pe=dt.enabled===!1||dt.isPresenting===!1||dt.hasDepthSensing()===!1,Pe&&Qe.addToRenderList(O,e),this.info.autoReset===!0&&this.info.reset(),Oe===!0&&Xe.beginShadows();let i=k.state.shadowsArray;if(Ze.render(i,e,t),Oe===!0&&Xe.endShadows(),(r&&ee.hasRenderPass())===!1){let n=O.opaque,r=O.transmissive;if(k.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)Tt(n,r,e,i[t]);Pe&&Qe.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];wt(O,e,n,n.viewport)}}else r.length>0&&Tt(n,r,e,t),Pe&&Qe.render(e),wt(O,e,t)}N!==null&&ue===0&&(Be.updateMultisampleRenderTarget(N),Be.updateRenderTargetMipmap(N)),r&&ee.end(M),e.isScene===!0&&e.onAfterRender(M,e,t),at.resetDefaultState(),de=-1,fe=null,j.pop(),j.length>0?(k=j[j.length-1],Be.setTextureUnits(k.state.textureUnits),Oe===!0&&Xe.setGlobalState(M.clippingPlanes,k.state.camera)):k=null,A.pop(),O=A.length>0?A[A.length-1]:null,ne!==null&&ne.renderEnd()};function R(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)k.pushLight(e),e.castShadow&&k.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?De:Ee;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Me.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ae);let i=We.update(e),a=e.material;a.visible&&O.push(e,i,a,n,Me.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?De:Ee;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=We.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Me.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Me.copy(e.boundingSphere.center)),Me.applyMatrix4(e.matrixWorld).applyMatrix4(Ae)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&O.push(e,i,c,n,Me.z,s,t)}}else a.visible&&O.push(e,i,a,n,Me.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)R(i[e],t,n,r)}function wt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;k.setupLightsView(n),Oe===!0&&Xe.setGlobalState(M.clippingPlanes,n),r&&F.viewport(pe.copy(r)),i.length>0&&Et(i,t,n),a.length>0&&Et(a,t,n),o.length>0&&Et(o,t,n),F.buffers.depth.setTest(!0),F.buffers.depth.setMask(!0),F.buffers.color.setMask(!0),F.setPolygonOffset(!1)}function Tt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(k.state.transmissionRenderTarget[r.id]===void 0){let e=Le.has(`EXT_color_buffer_half_float`)||Le.has(`EXT_color_buffer_float`);k.state.transmissionRenderTarget[r.id]=new Gt(1,1,{generateMipmaps:!0,type:e?w:_,minFilter:g,samples:Math.max(4,Re.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Mt.workingColorSpace})}let a=k.state.transmissionRenderTarget[r.id],o=r.viewport||pe;a.setSize(o.z*M.transmissionResolutionScale,o.w*M.transmissionResolutionScale);let s=M.getRenderTarget(),c=M.getActiveCubeFace(),l=M.getActiveMipmapLevel();M.setRenderTarget(a),M.getClearColor(ge),_e=M.getClearAlpha(),_e<1&&M.setClearColor(0xffffff,.5),M.clear(),Pe&&Qe.render(n);let u=M.toneMapping;M.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),k.setupLightsView(r),Oe===!0&&Xe.setGlobalState(M.clippingPlanes,r),Et(e,n,r),Be.updateMultisampleRenderTarget(a),Be.updateRenderTargetMipmap(a),Le.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Dt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Be.updateMultisampleRenderTarget(a),Be.updateRenderTargetMipmap(a))}M.setRenderTarget(s,c,l),M.setClearColor(ge,_e),d!==void 0&&(r.viewport=d),M.toneMapping=u}function Et(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Dt(o,t,n,s,l,c)}}function Dt(e,t,n,r,i,a){ne!==null&&i.isNodeMaterial&&ne.setObject(e,i),e.onBeforeRender(M,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(M,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,M.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,M.renderBufferDirect(n,t,r,i,e,a),i.side=2):M.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(M,t,n,r,i,a)}function Ot(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function kt(e,t,n){t.isScene!==!0&&(t=Ne);let r=I.get(e),i=k.state.lights,a=k.state.shadowsArray,o=i.state.version,s=Ge.getParameters(e,i.state,a,t,n,k.state.lightProbeGridArray),c=Ge.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ve.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ht),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Nt(e,s),d}else s.uniforms=Ge.getUniforms(e),ne!==null&&e.isNodeMaterial&&ne.build(e,n,s),e.onBeforeCompile(s,M),d=Ge.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Xe.uniform),Nt(e,s),r.needsLights=It(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=Ot(k.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function At(e,t,n,r,i){let a=I.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=kt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function jt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=yc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Nt(e,t){let n=I.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Pt(e,t,n,r,i){t.isScene!==!0&&(t=Ne),Be.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?M.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:Mt.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ve.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=M.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=I.get(r),y=k.state.lights;if(Oe===!0&&(ke===!0||e!==fe)){let t=e===fe&&r.id===de;Xe.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Xe.numPlanes||v.numIntersection!==Xe.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===Ot(k.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?At(r,t,i,s,h):kt(r,t,i),ne&&r.isNodeMaterial&&ne.onUpdateProgram(r,S,v));let w=!1,T=!1,E=!1,D=S.getUniforms(),O=v.uniforms;if(F.useProgram(S.program)&&(w=!0,T=!0,E=!0),r.id!==de&&(de=r.id,T=!0),w||fe!==e){F.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),D.setValue(P,`projectionMatrix`,e.projectionMatrix),D.setValue(P,`viewMatrix`,e.matrixWorldInverse);let t=D.map.cameraPosition;t!==void 0&&t.setValue(P,je.setFromMatrixPosition(e.matrixWorld)),Re.logarithmicDepthBuffer&&D.setValue(P,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&D.setValue(P,`isOrthographic`,e.isOrthographicCamera===!0),fe!==e&&(fe=e,T=!0,E=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&D.setValue(P,`sunShadowMap`,y.state.sunShadowMap,Be),y.state.directionalShadowMap.length>0&&D.setValue(P,`directionalShadowMap`,y.state.directionalShadowMap,Be),y.state.spotShadowMap.length>0&&D.setValue(P,`spotShadowMap`,y.state.spotShadowMap,Be),y.state.pointShadowMap.length>0&&D.setValue(P,`pointShadowMap`,y.state.pointShadowMap,Be)),i.isSkinnedMesh){D.setOptional(P,i,`bindMatrix`),D.setOptional(P,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),D.setValue(P,`boneTexture`,e.boneTexture,Be))}i.isBatchedMesh&&(D.setOptional(P,i,`batchingTexture`),D.setValue(P,`batchingTexture`,i._matricesTexture,Be),D.setOptional(P,i,`batchingIdTexture`),D.setValue(P,`batchingIdTexture`,i._indirectTexture,Be),D.setOptional(P,i,`batchingColorTexture`),i._colorsTexture!==null&&D.setValue(P,`batchingColorTexture`,i._colorsTexture,Be));let A=n.morphAttributes;if((A.position!==void 0||A.normal!==void 0||A.color!==void 0)&&$e.update(i,n,S),(T||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,D.setValue(P,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(O.envMapIntensity.value=t.environmentIntensity),O.dfgLUT!==void 0&&(O.dfgLUT.value=Il()),T){if(D.setValue(P,`toneMappingExposure`,M.toneMappingExposure),v.needsLights&&Ft(O,E),a&&r.fog===!0&&Ke.refreshFogUniforms(O,a),Ke.refreshMaterialUniforms(O,r,be,ye,k.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=C,t=0;for(let n of k.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;O.probesSH.value=e.textures,O.probesMin.value=e.min,O.probesMax.value=e.max,O.probesResolution.value=e.resolution}yc.upload(P,jt(v),O,Be)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(yc.upload(P,jt(v),O,Be),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&D.setValue(P,`center`,i.center),D.setValue(P,`modelViewMatrix`,i.modelViewMatrix),D.setValue(P,`normalMatrix`,i.normalMatrix),D.setValue(P,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];st.update(n,S),st.bind(n,S)}}return S}function Ft(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function It(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return le},this.getActiveMipmapLevel=function(){return ue},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=I.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),I.get(e.texture).__webglTexture=t,I.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=I.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,le=t,ue=n;let r=null,i=!1,a=!1;if(e){let o=I.get(e);if(o.__useDefaultFramebuffer!==void 0){F.bindFramebuffer(P.FRAMEBUFFER,o.__webglFramebuffer),pe.copy(e.viewport),me.copy(e.scissor),he=e.scissorTest,F.viewport(pe),F.scissor(me),F.setScissorTest(he),de=-1;return}if(o.__webglFramebuffer===void 0)Be.setupRenderTarget(e);else if(o.__hasExternalTextures)Be.rebindTextures(e,I.get(e.texture).__webglTexture,I.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&I.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Be.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=I.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Be.useMultisampledRTT(e)===!1?I.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,pe.copy(e.viewport),me.copy(e.scissor),he=e.scissorTest}else pe.copy(Ce).multiplyScalar(be).floor(),me.copy(we).multiplyScalar(be).floor(),he=Te;if(n!==0&&(r=ie),F.bindFramebuffer(P.FRAMEBUFFER,r)&&F.drawBuffers(e,r),F.viewport(pe),F.scissor(me),F.setScissorTest(he),i){let r=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=I.get(e.textures[t]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,t.__webglTexture,n)}de=-1};function Lt(e){let t=I.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Re.textureFormatReadable(e.format),t.__typeReadable=Re.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){ct(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){F.bindFramebuffer(P.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let u=Lt(o);if(u.__formatReadable===!1){ct(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){ct(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&P.readPixels(t,n,r,i,rt.convert(c),rt.convert(l),a)}finally{let e=N===null?null:I.get(N).__webglFramebuffer;F.bindFramebuffer(P.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){F.bindFramebuffer(P.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let d=Lt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,f),P.bufferData(P.PIXEL_PACK_BUFFER,a.byteLength,P.STREAM_READ),P.readPixels(t,n,r,i,rt.convert(l),rt.convert(u),0),P.bindBuffer(P.PIXEL_PACK_BUFFER,null);let p=N===null?null:I.get(N).__webglFramebuffer;F.bindFramebuffer(P.FRAMEBUFFER,p);let m=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await ut(P,m,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,f),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,a),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),P.deleteBuffer(f),P.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Be.setTexture2D(e,0),P.copyTexSubImage2D(P.TEXTURE_2D,n,0,0,o,s,i,a),F.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=rt.convert(t.format),_=rt.convert(t.type),v;t.isData3DTexture?(Be.setTexture3D(t,0),v=P.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Be.setTexture2DArray(t,0),v=P.TEXTURE_2D_ARRAY):(Be.setTexture2D(t,0),v=P.TEXTURE_2D),F.activeTexture(P.TEXTURE0),F.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,t.flipY),F.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),F.pixelStorei(P.UNPACK_ALIGNMENT,t.unpackAlignment);let y=F.getParameter(P.UNPACK_ROW_LENGTH),b=F.getParameter(P.UNPACK_IMAGE_HEIGHT),x=F.getParameter(P.UNPACK_SKIP_PIXELS),S=F.getParameter(P.UNPACK_SKIP_ROWS),C=F.getParameter(P.UNPACK_SKIP_IMAGES);F.pixelStorei(P.UNPACK_ROW_LENGTH,h.width),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,h.height),F.pixelStorei(P.UNPACK_SKIP_PIXELS,l),F.pixelStorei(P.UNPACK_SKIP_ROWS,u),F.pixelStorei(P.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=I.get(e),r=I.get(t),h=I.get(n.__renderTarget),g=I.get(r.__renderTarget);F.bindFramebuffer(P.READ_FRAMEBUFFER,h.__webglFramebuffer),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(e).__webglTexture,i,d+n),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(t).__webglTexture,a,m+n)),P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.DEPTH_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||I.has(e)){let n=I.get(e),r=I.get(t);F.bindFramebuffer(P.READ_FRAMEBUFFER,se),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,ce);for(let e=0;e<c;e++)w?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,n.__webglTexture,i),T?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,r.__webglTexture,a),i===0?T?P.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):P.copyTexSubImage2D(v,a,f,p,l,u,o,s):P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.COLOR_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?P.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h);F.pixelStorei(P.UNPACK_ROW_LENGTH,y),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,b),F.pixelStorei(P.UNPACK_SKIP_PIXELS,x),F.pixelStorei(P.UNPACK_SKIP_ROWS,S),F.pixelStorei(P.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&P.generateMipmap(v),F.unbindTexture()},this.initRenderTarget=function(e){I.get(e).__webglFramebuffer===void 0&&Be.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Be.setTextureCube(e,0):e.isData3DTexture?Be.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Be.setTexture2DArray(e,0):Be.setTexture2D(e,0),F.unbindTexture()},this.resetState=function(){le=0,ue=0,N=null,F.reset(),at.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return et}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Mt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Mt._getUnpackColorSpace()}},Rl={Floor:0,Wall:1,Block:2,Platform:3,Tower:4,Ramp:5,Trim:6,Hazard:7,Ice:8,Conveyor:9,Accent:10},zl=1.3,Bl=1.1,Vl=2.4;function Hl(e){let t=[],n=[],r=[],i=[],a=(e,a,o,s,c)=>{let l=Ul(e,a,o),u=t.length/3;for(let i of[e,a,o,s])t.push(i[0],i[1],i[2]),n.push(l[0],l[1],l[2]),r.push(c);i.push(u,u+1,u+2,u,u+2,u+3)},o=(e,a,o,s)=>{let c=Ul(e,a,o),l=t.length/3;for(let i of[e,a,o])t.push(i[0],i[1],i[2]),n.push(c[0],c[1],c[2]),r.push(s);i.push(l,l+1,l+2)};for(let t of e.boxes){let[e,n,r]=t.min,[i,o,s]=t.max,c=t.kind??Rl.Block;a([e,o,r],[e,o,s],[i,o,s],[i,o,r],c),a([e,n,r],[i,n,r],[i,n,s],[e,n,s],c),a([e,n,s],[i,n,s],[i,o,s],[e,o,s],c),a([i,n,r],[e,n,r],[e,o,r],[i,o,r],c),a([i,n,s],[i,n,r],[i,o,r],[i,o,s],c),a([e,n,r],[e,n,s],[e,o,s],[e,o,r],c)}for(let t of e.ramps){let[e,n,r]=t.min,[i,s,c]=t.max,l=(n,a,o)=>{switch(t.rise){case`+x`:return[e+(i-e)*n,a,r+(c-r)*o];case`-x`:return[i-(i-e)*n,a,c-(c-r)*o];case`+z`:return[i-(i-e)*o,a,r+(c-r)*n];case`-z`:return[e+(i-e)*o,a,c-(c-r)*n]}},u=Rl.Ramp,d=l(0,n,0),f=l(0,n,1),p=l(1,n,0),m=l(1,n,1),h=l(1,s,0),g=l(1,s,1);a(d,f,g,h,u),a(d,p,m,f,u),a(p,h,g,m,u),o(d,h,p,u),o(f,m,g,u)}let s=new Er;return s.setAttribute(`position`,new mr(t,3)),s.setAttribute(`normal`,new mr(n,3)),s.setAttribute(`kind`,new mr(r,1)),s.setIndex(i),s.computeBoundingBox(),s.computeBoundingSphere(),s}function Ul(e,t,n){let r=t[0]-e[0],i=t[1]-e[1],a=t[2]-e[2],o=n[0]-e[0],s=n[1]-e[1],c=n[2]-e[2],l=i*c-a*s,u=a*o-r*c,d=r*s-i*o,f=Math.hypot(l,u,d)||1;return l/=f,u/=f,d/=f,[l,u,d]}var Wl={Gate:0,Riser:1,Bridge:2},H={None:0,Gauntlet:1,Tally:2,Doorbreaker:3,Buzzhound:4,ArcLance:5,GravityKnot:6,SwarmHive:7,ChronoMortar:8,PrismRail:9,MagnetHarpoon:10,EchoRepeater:11,DropCannon:12,LastLight:13},Gl=[1,2,3,4,5,6,7,8,9,10,11,12],Kl={[H.Gauntlet]:{name:`Kinetic Gauntlet`,icon:`GNT`,color:0xffb03a,crosshair:`ring`,pickupAmmo:0,maxAmmo:0,packAmmo:0,power:!1},[H.Tally]:{name:`Tally Pistol`,icon:`TLY`,color:5963760,crosshair:`dot`,pickupAmmo:0,maxAmmo:0,packAmmo:0,power:!1},[H.Doorbreaker]:{name:`Doorbreaker`,icon:`DBK`,color:0xffe25a,crosshair:`wide`,pickupAmmo:16,maxAmmo:40,packAmmo:10,power:!1},[H.Buzzhound]:{name:`Buzzhound`,icon:`BZH`,color:0xff6a2a,crosshair:`saw`,pickupAmmo:25,maxAmmo:60,packAmmo:15,power:!1},[H.ArcLance]:{name:`Arc Lance`,icon:`ARC`,color:8031487,crosshair:`arc`,pickupAmmo:80,maxAmmo:200,packAmmo:50,power:!1},[H.GravityKnot]:{name:`Gravity Knot`,icon:`KNOT`,color:0xa06bff,crosshair:`knot`,pickupAmmo:8,maxAmmo:20,packAmmo:4,power:!1},[H.SwarmHive]:{name:`Swarm Hive`,icon:`SWRM`,color:0xff8a3a,crosshair:`swarm`,pickupAmmo:24,maxAmmo:60,packAmmo:12,power:!1},[H.ChronoMortar]:{name:`Chrono Mortar`,icon:`CHRN`,color:3866544,crosshair:`mortar`,pickupAmmo:6,maxAmmo:15,packAmmo:3,power:!1},[H.PrismRail]:{name:`Prism Rail`,icon:`RAIL`,color:0xff4ad8,crosshair:`rail`,pickupAmmo:8,maxAmmo:20,packAmmo:5,power:!0},[H.MagnetHarpoon]:{name:`Magnet Harpoon`,icon:`HOOK`,color:0x9aa8c8,crosshair:`hook`,pickupAmmo:0,maxAmmo:0,packAmmo:0,power:!1},[H.EchoRepeater]:{name:`Echo Repeater`,icon:`ECHO`,color:7000319,crosshair:`smg`,pickupAmmo:90,maxAmmo:220,packAmmo:50,power:!1},[H.DropCannon]:{name:`Drop Cannon`,icon:`DROP`,color:0xff3a6a,crosshair:`beat`,pickupAmmo:14,maxAmmo:36,packAmmo:8,power:!1},[H.LastLight]:{name:`Last Light`,icon:`LAST`,color:0xffffff,crosshair:`super`,pickupAmmo:1,maxAmmo:1,packAmmo:0,power:!0}},ql={Ricochet:0,SplitShot:1,Vampiric:2,Freeze:3,Giant:4,Homing:5,ChainReaction:6,Rubber:7},Jl=[`Ricochet`,`Split Shot`,`Vampiric`,`Freeze`,`Giant Projectiles`,`Homing`,`Chain Reaction`,`Rubber`],Yl={maxHealth:100,overchargeMax:199,overchargeDecay:1,maxArmor:150,armorAbsorb:2/3,selfDamageScale:.5,friendlyFire:0,headshotHeight:.38,hitRadius:.5,weaponSwitchTime:.2,respawnDelay:1.2,respawnForce:4,spawnProtection:1.5,multiKillWindow:3,pickupRadius:1.2,respawn:{weapon:15,health:20,mega:55,armor:25,ammo:20,powerup:60},pickups:{health:25,mega:100,armor:50,overshield:100},powerups:{furyTime:30,furyScale:2,cloakTime:20,jetTime:30,jetJumps:4},aimAssist:{enabled:!0,slowdown:.5,coneDeg:5,range:45,pull:2},gauntlet:{tapDamage:26,chargedDamage:70,chargeTime:.8,refire:.45,range:2.4,knockback:6,chargedLaunch:13,armorBreak:2,floorLaunch:13,floorCooldown:1,parryRange:3,parryConeDeg:50,parrySpeedScale:2},tally:{damage:12,refire:.2,speed:110,burstDamage:10,burstGap:.07,burstCooldown:.7,markTime:3,twinRefireScale:.5,twinDamageScale:.75},doorbreaker:{pellets:12,pelletDamage:3.5,spreadDeg:5,range:40,refire:.7,pelletKnockback:.9,slugDamage:40,slugBounceBonus:.5,slugAmmo:2,slugRefire:.9,jumpHeight:4,jumpReach:2.6},buzzhound:{damage:28,speed:34,refire:.5,bounces:5,bounceSpeedup:1.12,bounceDamage:4,homeAfter:3,homeRange:8,homeTurn:9,life:4,shieldDps:60,shieldRange:1.8,shieldAmmoPerSec:2},arc:{dps:70,range:30,ammoPerSec:10,chainCount:3,chainRange:6,chainScale:.6,orbSpeed:11,orbLife:3,orbDamage:45,orbRadius:3.5,orbAmmo:8,orbRefire:.7,overloadRadius:5,overloadTime:2.5,overloadDps:55,overloadBurst:40},knot:{speed:24,gravity:.6,directDamage:20,fuse:.9,life:3,radius:7,pull:22,coreRadius:1.6,coreDps:45,collapseDamage:35,collapseRadius:4,repulseDamage:30,repulseRadius:6,repulseKnock:16,projectileBend:4,itemPull:5,orbitRadius:2.2,orbitSpeed:9,refire:.9},swarm:{paintTime:.15,paintConeDeg:8,paintRange:70,maxLocks:6,rocketSpeed:36,rocketTurn:9,proxRadius:1.2,rocketDamage:22,splashRadius:2.5,splashDamage:10,knock:9,refire:.45,salvoGap:.06,orbitRadius:1.4,orbitSpeed:6,orbitMax:6,boost:11},mortar:{speed:24,directDamage:20,fuse:2.5,domeRadius:5,domeTime:6,slowProjectiles:.25,slowFighters:.6,haste:1.3,exitBoost:3,refire:1,maxDomes:2},harpoon:{range:45,yankDamage:15,yankSpeed:16,reelRange:40,reelConeDeg:8,reelCooldown:5,refire:.5},echo:{damage:7,refire:.1,spreadDeg:1.2,range:80,replay:2,cooldown:8,ammo:10},drop:{damage:24,range:14,coneDeg:22,refire:.38,onBeat:1.3,window:.08,chargeBeats:4,chargeMax:2.5,knock:9,dropRange:60,dropDamage:60},lastLight:{speed:26,life:8,radius:18,damage:300,timer:240},overclock:{time:30,vampiric:.3,freezeTime:1.5,freezeScale:.6,giantScale:2.5,homingRange:12,chainRadius:4,chainDamage:50,rubberBounces:3,splitDeg:6,respawn:30},bpm:150,themes:{prismRadius:.8,strikeEvery:9,strikeWarn:1.2,strikeDamage:50,strikeRadius:4,conductShare:.5,conductRange:14},rail:{minDamage:45,maxDamage:100,chargeTime:.6,refire:1.3,range:200,pierceThickness:.7,shardSpeed:45,shardLife:20,shardHitRadius:.7,splitBeams:5,splitSpreadDeg:9,splitDamageScale:.8,shardAmmo:1}},Xl={Fury:0,Cloak:1,Jet:2,Overshield:3},Zl=[`Fury Core`,`Phase Cloak`,`Jet Boots`,`Overshield`],Ql={Bullet:0,Orb:1,Beam:2};function $l(e,t,n,r,i){return{id:e,name:t,team:n,bot:r,heavy:!1,s:i,prev:{...i},alive:!0,deadT:0,armor:0,owned:0,ammo:new Float32Array(14),weapon:0,switchTo:0,switchT:0,lastWeapon:0,refireT:0,altRefireT:0,charge:-1,burstLeft:0,burstT:0,twin:!1,twinSide:1,beam:!1,beamX:0,beamY:0,beamZ:0,chain:new Int16Array(4),chainCount:0,shield:!1,shieldBrokenT:0,floorCdT:0,fury:0,cloak:0,jet:0,markT:0,markBy:-1,protectT:0,frags:0,deaths:0,streak:0,lastStreak:0,multi:0,multiT:0,lastAttacker:-1,lastAttackT:0,hurtX:0,hurtZ:0,hurtT:0,airT:0,locks:new Int16Array(8),lockCount:0,lockT:0,salvoLeft:0,salvoT:0,timeScale:1,freezeT:0,reelCdT:0,shots:new Float32Array(1024),shotHead:0,echoCdT:0,echo:{active:!1,t:0,tick0:0,span:0,x:0,y:0,z:0,yaw:0,buf:new Float32Array(1024),count:0,next:0},warhead:-1,modMask:0,modWeapon:0,modT:0,perm:new Uint8Array(8),enemy:-1,hitScale:1,anchored:!1,flyer:!1,noRespawn:!1,frontShield:0,dmgScale:1}}var U={Bolt:1,Saw:2,Orb:3,Shard:4,Knot:5,Rocket:6,Grenade:7,Warhead:8,Bullet:9},eu={Storm:0,Singularity:1,SlowDome:2,HasteDome:3},W={Shot:1,Tracer:2,Hit:3,Frag:4,Pickup:5,Respawn:6,Impact:7,Parry:8,Split:9,Overload:10,Mark:11,ShotgunJump:12,FloorLaunch:13,Bounce:14,Block:15,Dry:16,Switch:17,ShieldBreak:18,Taunt:19,Spectacle:20,MatchPhase:21,Knot:22,Lock:23,Dome:24,Hook:25,Echo:26,Beat:27,Super:28,Mod:29,Remix:30,Mutator:31,Gauntlet:32,Lightning:33},tu={Head:1,Air:2,Telefrag:4,First:8,Suicide:16,Power:32,Env:64},G={Weapon:1,Health:2,Mega:3,Armor:4,Ammo:5,Powerup:6,Crate:7,Super:8},nu={every:60,warn:10,moveTime:1.2},ru=class{plan;world;sys;tun;ext;target;movers=[];state=0;prevMask=0;t=0;warned=!1;moving=0;blocked;version=0;count=0;constructor(e,t,n,r,i){this.plan=e,this.world=t,this.sys=n,this.tun=r;let a=e.elements.length;this.ext=new Float64Array(a),this.target=new Float64Array(a),this.blocked=new Uint8Array(i);for(let n of e.elements){let e={active:!1,min:[n.min[0],n.min[1],n.min[2]],max:[n.max[0],n.max[1],n.max[2]]};this.movers.push(e),t.movers.push(e)}this.apply(e.states[0]);for(let e=0;e<a;e++)this.place(e,this.target[e]);this.rebuildBlocked(e.states[0])}get untilNext(){return Math.max(0,this.tun.every-this.t)}get mask(){return this.plan.states[this.state]}step(e){if(this.t+=e,!this.warned&&this.t>=this.tun.every-this.tun.warn&&(this.warned=!0,this.sys.emit(W.Remix,-1,-1,0,0,0,this.tun.warn,0,0)),this.t>=this.tun.every&&(this.t-=this.tun.every,this.warned=!1,this.next()),this.moving>0){this.moving=Math.max(0,this.moving-e);let t=e/this.tun.moveTime;for(let e=0;e<this.ext.length;e++){let n=this.ext[e],r=this.target[e];n!==r&&this.place(e,n<r?Math.min(r,n+t):Math.max(r,n-t))}this.moving===0&&this.rebuildBlocked(this.mask)}}soon(){this.t=this.tun.every,this.warned=!0}next(){this.prevMask=this.mask,this.state=(this.state+1)%this.plan.states.length,this.apply(this.mask),this.moving=this.tun.moveTime+.05,this.count++,this.rebuildBlocked(this.mask|this.prevMask),this.sys.emit(W.Remix,-1,-1,0,1,0,this.state,0,0)}apply(e){for(let t=0;t<this.target.length;t++)this.target[t]=e&1<<t?1:0}rebuildBlocked(e){this.blocked.fill(0),this.plan.elements.forEach((t,n)=>{if(e&1<<n)for(let e of t.edges)this.blocked[e]=1}),this.version++}place(e,t){let n=this.plan.elements[e],r=this.movers[e],i=this.ext[e];if(this.ext[e]=t,n.kind===Wl.Bridge){r.min[0]=n.min[0],r.max[0]=n.min[0]+(n.max[0]-n.min[0])*t,r.active=t>.001;return}let a=-(1-t)*n.travel,o=n.max[1]-(1-i)*n.travel;r.min[1]=n.min[1]+a,r.max[1]=n.max[1]+a,r.active=t>.001;let s=r.max[1]-o,c=.45;for(let e of this.sys.fighters){if(!e.alive)continue;let t=e.s,i=t.x>n.min[0]-c&&t.x<n.max[0]+c,a=t.z>n.min[2]-c&&t.z<n.max[2]+c;if(i&&a){if(n.kind===Wl.Riser)Math.abs(t.y-o)<.2&&t.vy<=.5&&(t.y+=s,e.prev.y+=s);else if(!(t.y>r.max[1]||t.y+t.height<r.min[1]||s<=0)){if(n.max[0]-n.min[0]<n.max[2]-n.min[2]){let r=(n.min[0]+n.max[0])/2;t.x=t.x<r?n.min[0]-c-.05:n.max[0]+c+.05,e.prev.x=t.x}else{let r=(n.min[2]+n.max[2])/2;t.z=t.z<r?n.min[2]-c-.05:n.max[2]+c+.05,e.prev.z=t.z}}}}}dispose(){for(let e of this.movers){let t=this.world.movers.indexOf(e);t>=0&&this.world.movers.splice(t,1)}}},iu={Walk:0,Climb:1,Drop:2,Pad:3,Gap:4,Teleport:5},K={Fire:0,AltFire:1,Jump:2,Crouch:3,Dodge:4,Blink:5,NextWeapon:6,PrevWeapon:7,WeaponWheel:8,Melee:9,Scores:10,Pause:11};K.Fire,K.AltFire,K.Jump,K.Crouch,K.Dodge,K.Blink,K.NextWeapon,K.PrevWeapon,K.WeaponWheel,K.Melee,K.Scores,K.Pause;function au(){return{moveX:0,moveY:0,lookYaw:0,lookPitch:0,held:0,pressed:0,released:0,dodgeX:0,dodgeY:0,weapon:0,device:`kbm`}}function ou(e,t){return t.moveX=e.moveX,t.moveY=e.moveY,t.lookYaw=e.lookYaw,t.lookPitch=e.lookPitch,t.held=e.held,t.pressed=e.pressed,t.released=e.released,t.dodgeX=e.dodgeX,t.dodgeY=e.dodgeY,t.weapon=e.weapon??0,t.device=e.device,t}var su=e=>1<<e,cu=(e,t)=>(e.held&su(t))!==0,lu=(e,t)=>(e.pressed&su(t))!==0,uu=1.25,du=65535,fu=2**-24,pu=Symbol(`SKIP_GENERATION`),mu={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[pu]:!1};function hu(e,t,n){return n.min.x=t[e],n.min.y=t[e+1],n.min.z=t[e+2],n.max.x=t[e+3],n.max.y=t[e+4],n.max.z=t[e+5],n}function gu(e){let t=-1,n=-1/0;for(let r=0;r<3;r++){let i=e[r+3]-e[r];i>n&&(n=i,t=r)}return t}function _u(e,t,n){for(let r=0;r<3;r++){let i=t[e+2*r],a=t[e+2*r+1],o=i-a,s=i+a;o<n[r]&&(n[r]=o),s>n[r+3]&&(n[r+3]=s)}}function vu(e){let t=e[3]-e[0],n=e[4]-e[1],r=e[5]-e[2];return 2*(t*n+n*r+r*t)}function yu(e,t){return t[e+15]===du}function bu(e,t){return t[e+6]}function xu(e,t){return t[e+14]}function Su(e){return e+8}function Cu(e,t){return e+t[e+6]*8}function wu(e,t){return t[e+7]}function Tu(e){return e}function Eu(e,t,n,r,i){let a=1/0,o=1/0,s=1/0,c=-1/0,l=-1/0,u=-1/0,d=1/0,f=1/0,p=1/0,m=-1/0,h=-1/0,g=-1/0,_=e.offset||0;for(let r=(t-_)*6,i=(t+n-_)*6;r<i;r+=6){let t=e[r+0],n=e[r+1],i=t-n,_=t+n;i<a&&(a=i),_>c&&(c=_),t<d&&(d=t),t>m&&(m=t);let v=e[r+2],y=e[r+3],b=v-y,x=v+y;b<o&&(o=b),x>l&&(l=x),v<f&&(f=v),v>h&&(h=v);let S=e[r+4],C=e[r+5],w=S-C,T=S+C;w<s&&(s=w),T>u&&(u=T),S<p&&(p=S),S>g&&(g=S)}r[0]=a,r[1]=o,r[2]=s,r[3]=c,r[4]=l,r[5]=u,i[0]=d,i[1]=f,i[2]=p,i[3]=m,i[4]=h,i[5]=g}var Du=8,Ou=8,ku=new Int32Array(Du),Au=new Float32Array(48),ju=new Float32Array(48),Mu=new Float32Array(6),Nu=new Float32Array(6),Pu=new Int32Array(Ou),Fu=new Float32Array(48);function Iu(e,t,n,r){for(let i=0;i<3;i++){let a=t[e+2*i],o=t[e+2*i+1],s=a-o,c=a+o;s<n[r+i]&&(n[r+i]=s),c>n[r+i+3]&&(n[r+i+3]=c)}}function Lu(e,t){let n=e[t+3]-e[t],r=e[t+4]-e[t+1],i=e[t+5]-e[t+2];return 2*(n*r+r*i+i*n)}function Ru(e,t,n,r,i,a){let o=-1,s=0;if(a===0)o=gu(t),o!==-1&&(s=(t[o]+t[o+3])/2);else if(a===1)o=gu(e),o!==-1&&(s=zu(n,r,i,o));else if(a===2){let a=vu(e),c=uu*i,l=n.offset||0,u=(r-l)*6,d=(r+i-l)*6;for(let e=0;e<3;e++){let r=t[e],l=(t[e+3]-r)/Du;if(i<Ou){for(let t=0;t<i;t++){let r=u+t*6,i=n[r+2*e],a=t;for(;a>0&&n[Pu[a-1]+2*e]>i;)Pu[a]=Pu[a-1],a--;Pu[a]=r}for(let e=0;e<3;e++)Mu[e]=1/0,Mu[e+3]=-1/0,Nu[e]=1/0,Nu[e+3]=-1/0;for(let e=i-1;e>=0;e--)_u(Pu[e],n,Nu),Fu.set(Nu,e*6);for(let t=0;t<i-1;t++){_u(Pu[t],n,Mu);let r=n[Pu[t+1]+2*e];if(n[Pu[t]+2*e]===r)continue;let l=t+1,u=i-l,d=vu(Mu)/a,f=Lu(Fu,l*6)/a,p=1+uu*(d*l+f*u);p<c&&(o=e,c=p,s=r)}}else{for(let e=0;e<Du;e++){ku[e]=0;for(let t=0;t<3;t++)Au[e*6+t]=1/0,Au[e*6+t+3]=-1/0}for(let t=u;t<d;t+=6){let i=~~((n[t+2*e]-r)/l);i>=Du&&(i=7),ku[i]++,Iu(t,n,Au,i*6)}for(let e=0;e<6;e++)ju[42+e]=Au[42+e];for(let e=6;e>=0;e--){let t=e*6,n=t+6;for(let e=0;e<3;e++)ju[t+e]=Math.min(Au[t+e],ju[n+e]),ju[t+e+3]=Math.max(Au[t+e+3],ju[n+e+3])}let t=0;for(let n=0;n<7;n++){let u=n*6,d=ku[n];if(d!==0)for(let e=0;e<3;e++)t===0?(Mu[e]=Au[u+e],Mu[e+3]=Au[u+e+3]):(Mu[e]=Math.min(Mu[e],Au[u+e]),Mu[e+3]=Math.max(Mu[e+3],Au[u+e+3]));t+=d;let f=0,p=0;t!==0&&(f=vu(Mu)/a);let m=i-t;m!==0&&(p=Lu(ju,u+6)/a);let h=1+uu*(f*t+p*m);h<c&&(o=e,c=h,s=r+l+n*l)}}}}else typeof a==`function`?{axis:o,pos:s}=a(e,t,n,r,i,n.offset):console.warn(`BVH: Invalid build strategy value ${a} used.`);return{axis:o,pos:s}}function zu(e,t,n,r){let i=0,a=e.offset;for(let o=t,s=t+n;o<s;o++)i+=e[(o-a)*6+r*2];return i/n}function Bu(e,t,n,r,i,a){let o=r,s=r+i-1,c=a.pos,l=a.axis*2,u=n.offset||0;for(;;){for(;o<=s&&n[(o-u)*6+l]<c;)o++;for(;o<=s&&n[(s-u)*6+l]>=c;)s--;if(o<s){for(let n=0;n<t;n++){let r=e[o*t+n];e[o*t+n]=e[s*t+n],e[s*t+n]=r}for(let e=0;e<6;e++){let t=o-u,r=s-u,i=n[t*6+e];n[t*6+e]=n[r*6+e],n[r*6+e]=i}o++,s--}else return o}}var Vu=2**32,Hu=new Float32Array(6),Uu=new Float32Array(6);function Wu(e,t,n,r,i,a){let{maxDepth:o,verbose:s,targetLeafSize:c,_strictLeafSize:l=1/0,strategy:u,onProgress:d,useSharedArrayBuffer:f=!1}=i,p=e.primitiveBuffer,m=e.primitiveBufferStride,h=new(f?SharedArrayBuffer:ArrayBuffer)(32*Math.max(1,2*Math.ceil(r)-1)),g=new Float32Array(h),_=new Uint32Array(h),v=new Uint16Array(h),y=0,b=!1;return Eu(t,n,r,Hu,Uu),C(n,r,0),h.slice(0,y*32);function x(e){d&&d((e-a.offset)/a.count)}function S(e,t,n){let r=e*2;_[e+6]=t,v[r+14]=n,v[r+15]=du,x(t+n)}function C(e,n,r){let i=y++,a=i*8;g.set(Hu,a),!b&&r>=o&&(b=!0,s&&console.warn(`BVH: Max depth of ${o} reached when generating BVH. Consider increasing maxDepth.`));let d=n>l;if(n<=c&&!d||r>=o){S(a,e,n);return}let f=Ru(Hu,Uu,t,e,n,u),h=f.axis===-1?-1:Bu(p,m,t,e,n,f);if(f.axis===-1||h===e||h===e+n){if(!d){S(a,e,n);return}f.axis=Math.max(0,gu(Hu)),h=e+Math.max(1,Math.floor(n/2))}_[a+7]=f.axis;let v=h-e;Eu(t,e,v,Hu,Uu),C(e,v,r+1);let x=y-i;if(x>Vu)throw Error(`MeshBVH: Cannot store relative child node offset greater than 32 bits.`);_[a+6]=x;let w=n-v;Eu(t,h,w,Hu,Uu),C(h,w,r+1)}}function Gu(e,t){let n=e.getRootRanges(t.range),r=n[0],i=n[n.length-1],a={offset:r.offset,count:i.offset+i.count-r.offset},o=new Float32Array(6*a.count);o.offset=a.offset,e.computePrimitiveBounds(a.offset,a.count,o),e._roots=n.map(n=>Wu(e,o,n.offset,n.count,t,a))}var Ku=class{constructor(e){this._getNewPrimitive=e,this._primitives=[]}getPrimitive(){let e=this._primitives;return e.length===0?this._getNewPrimitive():e.pop()}releasePrimitive(e){this._primitives.push(e)}},qu=new class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let e=[],t=null;this.setBuffer=n=>{t&&e.push(t),t=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{t=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,e.length!==0&&this.setBuffer(e.pop())}}},Ju,Yu,Xu=[],Zu=new Ku(()=>new qn);function Qu(e,t,n,r,i,a){Ju=Zu.getPrimitive(),Yu=Zu.getPrimitive(),Xu.push(Ju,Yu),qu.setBuffer(e._roots[t]);let o=$u(0,e.geometry,n,r,i,a);qu.clearBuffer(),Zu.releasePrimitive(Ju),Zu.releasePrimitive(Yu),Xu.pop(),Xu.pop();let s=Xu.length;return s>0&&(Yu=Xu[s-1],Ju=Xu[s-2]),o}function $u(e,t,n,r,i=null,a=0,o=0){let{float32Array:s,uint16Array:c,uint32Array:l}=qu,u=e*2;if(yu(u,c)){let t=bu(e,l),n=xu(u,c);return hu(Tu(e),s,Ju),r(t,n,!1,o,a+e/8,Ju)}{let u=Su(e),d=Cu(e,l),f=u,p=d,m,h,g,_;if(i&&(g=Ju,_=Yu,hu(Tu(f),s,g),hu(Tu(p),s,_),m=i(g),h=i(_),h<m)){f=d,p=u;let e=m;m=h,h=e,g=_}g||(g=Ju,hu(Tu(f),s,g));let v=yu(f*2,c),y=n(g,v,m,o+1,a+f/8),b;if(y===2){let e=w(f);b=r(e,T(f)-e,!0,o+1,a+f/8,g)}else b=y&&$u(f,t,n,r,i,a,o+1);if(b)return!0;_=Yu,hu(Tu(p),s,_);let x=yu(p*2,c),S=n(_,x,h,o+1,a+p/8),C;if(S===2){let e=w(p);C=r(e,T(p)-e,!0,o+1,a+p/8,_)}else C=S&&$u(p,t,n,r,i,a,o+1);return!!C;function w(e){let{uint16Array:t,uint32Array:n}=qu,r=e*2;for(;!yu(r,t);)e=Su(e),r=e*2;return bu(e,n)}function T(e){let{uint16Array:t,uint32Array:n}=qu,r=e*2;for(;!yu(r,t);)e=Cu(e,n),r=e*2;return bu(e,n)+xu(r,t)}}}var ed=new qu.constructor,td=new qu.constructor,nd=new Ku(()=>new qn),rd=new qn,id=new qn,ad=new qn,od=new qn,sd=!1;function cd(e,t,n,r){if(sd)throw Error(`MeshBVH: Recursive calls to bvhcast not supported.`);sd=!0;let i=e._roots,a=t._roots,o,s=0,c=0,l=new Jt().copy(n).invert();for(let e=0,t=i.length;e<t;e++){ed.setBuffer(i[e]),c=0;let t=nd.getPrimitive();hu(Tu(0),ed.float32Array,t),t.applyMatrix4(l);for(let e=0,i=a.length;e<i&&(td.setBuffer(a[e]),o=ld(0,0,n,l,r,s,c,0,0,t),td.clearBuffer(),c+=a[e].byteLength/32,!o);e++);if(nd.releasePrimitive(t),ed.clearBuffer(),s+=i[e].byteLength/32,o)break}return sd=!1,o}function ld(e,t,n,r,i,a=0,o=0,s=0,c=0,l=null,u=!1){let d,f;u?(d=td,f=ed):(d=ed,f=td);let p=d.float32Array,m=d.uint32Array,h=d.uint16Array,g=f.float32Array,_=f.uint32Array,v=f.uint16Array,y=e*2,b=t*2,x=yu(y,h),S=yu(b,v),C=!1;if(S&&x)C=u?i(bu(t,_),xu(t*2,v),bu(e,m),xu(e*2,h),c,o+t/8,s,a+e/8):i(bu(e,m),xu(e*2,h),bu(t,_),xu(t*2,v),s,a+e/8,c,o+t/8);else if(S){let l=nd.getPrimitive();hu(Tu(t),g,l),l.applyMatrix4(n);let d=Su(e),f=Cu(e,m);hu(Tu(d),p,rd),hu(Tu(f),p,id);let h=l.intersectsBox(rd),_=l.intersectsBox(id);C=h&&ld(t,d,r,n,i,o,a,c,s+1,l,!u)||_&&ld(t,f,r,n,i,o,a,c,s+1,l,!u),nd.releasePrimitive(l)}else{let d=Su(t),f=Cu(t,_);hu(Tu(d),g,ad),hu(Tu(f),g,od);let h=l.intersectsBox(ad),v=l.intersectsBox(od);if(h&&v)C=ld(e,d,n,r,i,a,o,s,c+1,l,u)||ld(e,f,n,r,i,a,o,s,c+1,l,u);else if(h){if(x)C=ld(e,d,n,r,i,a,o,s,c+1,l,u);else{let t=nd.getPrimitive();t.copy(ad).applyMatrix4(n);let l=Su(e),f=Cu(e,m);hu(Tu(l),p,rd),hu(Tu(f),p,id);let h=t.intersectsBox(rd),g=t.intersectsBox(id);C=h&&ld(d,l,r,n,i,o,a,c,s+1,t,!u)||g&&ld(d,f,r,n,i,o,a,c,s+1,t,!u),nd.releasePrimitive(t)}}else if(v){if(x)C=ld(e,f,n,r,i,a,o,s,c+1,l,u);else{let t=nd.getPrimitive();t.copy(od).applyMatrix4(n);let l=Su(e),d=Cu(e,m);hu(Tu(l),p,rd),hu(Tu(d),p,id);let h=t.intersectsBox(rd),g=t.intersectsBox(id);C=h&&ld(f,l,r,n,i,o,a,c,s+1,t,!u)||g&&ld(f,d,r,n,i,o,a,c,s+1,t,!u),nd.releasePrimitive(t)}}}return C}var ud=new class{constructor(){let e=null,t=null,n=null,r=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(i,a)=>{if(r)throw Error(`BVHTraversalHelper: cannot call setBVH during an active traversal.`);this.root=a,this.buffer=e=i._roots[a],this.uint16Array=n=new Uint16Array(e),this.uint32Array=t=new Uint32Array(e)},this.reset=()=>{this.root=null,this.buffer=e=null,this.uint16Array=n=null,this.uint32Array=t=null},this.getRangeStart=e=>{let r=e*2;for(;!yu(r,n);)e=Su(e),r=e*2;return bu(e,t)},this.getRangeEnd=e=>{let r=e*2;for(;!yu(r,n);)e=Cu(e,t),r=e*2;return bu(e,t)+xu(r,n)};let i=(e,r,a)=>{let o=yu(r*2,n);if(!e(a,o,r)&&!o){let n=Su(r),o=Cu(r,t);i(e,n,a+1),i(e,o,a+1)}};this.traverseBuffer=e=>{if(r)throw Error(`BVHTraversalHelper: cannot start a traversal during an active traversal.`);r=!0;try{i(e,0,0)}finally{r=!1}},this.traverse=r=>{this.traverseBuffer((i,a,o)=>{if(a){let s=o*2,c=t[o+6],l=n[s+14];return r(i,a,new Float32Array(e,o*4,6),c,l)}{let n=wu(o,t);return r(i,a,new Float32Array(e,o*4,6),n)}})}}},dd=`0.10.0`,fd=new qn,pd=new Float32Array(6);typeof window<`u`&&(window.__THREE_MESH_BVH__?console.warn(`three-mesh-bvh: Multiple instances of three-mesh-bvh being imported.`):window.__THREE_MESH_BVH__=dd);var md=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(e){e={...mu,...e},Gu(this,e)}getRootRanges(){throw Error(`BVH: getRootRanges() not implemented`)}writePrimitiveBounds(){throw Error(`BVH: writePrimitiveBounds() not implemented`)}writePrimitiveRangeBounds(e,t,n,r){let i=1/0,a=1/0,o=1/0,s=-1/0,c=-1/0,l=-1/0;for(let n=e,r=e+t;n<r;n++){this.writePrimitiveBounds(n,pd,0);let[e,t,r,u,d,f]=pd;e<i&&(i=e),u>s&&(s=u),t<a&&(a=t),d>c&&(c=d),r<o&&(o=r),f>l&&(l=f)}return n[r+0]=i,n[r+1]=a,n[r+2]=o,n[r+3]=s,n[r+4]=c,n[r+5]=l,n}computePrimitiveBounds(e,t,n){let r=n.offset||0;for(let i=e,a=e+t;i<a;i++){this.writePrimitiveBounds(i,pd,0);let[e,t,a,o,s,c]=pd,l=(e+o)/2,u=(t+s)/2,d=(a+c)/2,f=(o-e)/2,p=(s-t)/2,m=(c-a)/2,h=(i-r)*6;n[h+0]=l,n[h+1]=f+(Math.abs(l)+f)*fu,n[h+2]=u,n[h+3]=p+(Math.abs(u)+p)*fu,n[h+4]=d,n[h+5]=m+(Math.abs(d)+m)*fu}return n}shiftPrimitiveOffsets(e){let t=this._indirectBuffer;if(t){if(t.BYTES_PER_ELEMENT===2&&t.some(t=>t+e>=2**16)){let e=t.buffer.constructor;t=new Uint32Array(new e(4*t.length)),t.set(this._indirectBuffer),this._indirectBuffer=t}for(let n=0,r=t.length;n<r;n++)t[n]+=e}else{let t=this._roots;for(let n=0;n<t.length;n++){let r=t[n],i=new Uint32Array(r),a=new Uint16Array(r),o=r.byteLength/32;for(let t=0;t<o;t++){let n=8*t;yu(2*n,a)&&(i[n+6]+=e)}}}}traverse(e,t=0){ud.setBVH(this,t),ud.traverse(e),ud.reset()}refit(){let e=this._roots;for(let t=0,n=e.length;t<n;t++){let n=e[t],r=new Uint32Array(n),i=new Uint16Array(n),a=new Float32Array(n),o=n.byteLength/32;for(let e=o-1;e>=0;e--){let t=e*8,n=t*2;if(yu(n,i)){let e=bu(t,r),o=xu(n,i);this.writePrimitiveRangeBounds(e,o,pd,0),a.set(pd,t)}else{let e=Su(t),n=Cu(t,r);for(let r=0;r<3;r++){let i=a[e+r],o=a[e+r+3],s=a[n+r],c=a[n+r+3];a[t+r]=i<s?i:s,a[t+r+3]=o>c?o:c}}}}}getBoundingBox(e){return e.makeEmpty(),this._roots.forEach(t=>{hu(0,new Float32Array(t),fd),e.union(fd)}),e}shapecast(e){let{boundsTraverseOrder:t,intersectsBounds:n,intersectsRange:r,intersectsPrimitive:i,scratchPrimitive:a,iterate:o}=e;if(r&&i){let e=r;r=(t,n,r,s,c)=>e(t,n,r,s,c)?!0:o(t,n,this,i,r,s,a)}else r||=i?(e,t,n,r)=>o(e,t,this,i,n,r,a):(e,t,n)=>n;let s=!1,c=0,l=this._roots;for(let e=0,i=l.length;e<i;e++){let i=l[e];if(s=Qu(this,e,n,r,t,c))break;c+=i.byteLength/32}return s}bvhcast(e,t,n){let{intersectsRanges:r}=n;return cd(this,e,t,r)}};function hd(){return typeof SharedArrayBuffer<`u`}function gd(e){return e.index?e.index.count:e.attributes.position.count}function _d(e){return gd(e)/3}function vd(e,t=ArrayBuffer){return e>65535?new Uint32Array(new t(4*e)):new Uint16Array(new t(2*e))}function yd(e,t){if(!e.index){let n=e.attributes.position.count,r=vd(n,t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer);e.setIndex(new dr(r,1));for(let e=0;e<n;e++)r[e]=e}}function bd(e,t,n){let r=gd(e)/n,i=t||e.drawRange,a=i.start/n,o=(i.start+i.count)/n,s=Math.max(0,a),c=Math.min(r,o)-s;return{offset:Math.floor(s),count:Math.floor(c)}}function xd(e,t){return e.groups.map(e=>({offset:e.start/t,count:e.count/t}))}function Sd(e,t,n){let r=bd(e,t,n),i=xd(e,n);if(!i.length)return[r];let a=[],o=r.offset,s=r.offset+r.count,c=gd(e)/n,l=[];for(let e of i){let{offset:t,count:n}=e,r=t,i=t+(isFinite(n)?n:c-t);r<s&&i>o&&(l.push({pos:Math.max(o,r),isStart:!0}),l.push({pos:Math.min(s,i),isStart:!1}))}l.sort((e,t)=>e.pos===t.pos?e.type===`end`?-1:1:e.pos-t.pos);let u=0,d=null;for(let e of l){let t=e.pos;u!==0&&t!==d&&a.push({offset:d,count:t-d}),u+=e.isStart?1:-1,d=t}return a}function Cd(e,t){let n=e[e.length-1],r=n.offset+n.count>2**16,i=e.reduce((e,t)=>e+t.count,0),a=r?4:2,o=t?new SharedArrayBuffer(i*a):new ArrayBuffer(i*a),s=r?new Uint32Array(o):new Uint16Array(o),c=0;for(let t=0;t<e.length;t++){let{offset:n,count:r}=e[t];for(let e=0;e<r;e++)s[c+e]=n+e;c+=r}return s}var wd=class extends md{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(e){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(e){}constructor(e,t={}){if(!e.isBufferGeometry)throw Error(`BVH: Only BufferGeometries are supported.`);if(e.index&&e.index.isInterleavedBufferAttribute)throw Error(`BVH: InterleavedBufferAttribute is not supported for the index attribute.`);if(t.useSharedArrayBuffer&&!hd())throw Error(`BVH: SharedArrayBuffer is not available.`);super(),this.geometry=e,this.resolvePrimitiveIndex=t.indirect?e=>this._indirectBuffer[e]:e=>e,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,t={...mu,...t},t[pu]||this.init(t)}init(e){let{geometry:t,primitiveStride:n}=this;if(e.indirect){let r=Cd(Sd(t,e.range,n),e.useSharedArrayBuffer);this._indirectBuffer=r}else yd(t,e);super.init(e),!t.boundingBox&&e.setBoundingBox&&(t.boundingBox=this.getBoundingBox(new qn))}getRootRanges(e){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:Sd(this.geometry,e,this.primitiveStride)}raycastObject3D(){throw Error(`BVH: raycastObject3D() not implemented`)}},Td=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(e,t){let n=1/0,r=-1/0;for(let i=0,a=e.length;i<a;i++){let a=e[i][t];n=a<n?a:n,r=a>r?a:r}this.min=n,this.max=r}setFromPoints(e,t){let n=1/0,r=-1/0;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=e.dot(a);n=o<n?o:n,r=o>r?o:r}this.min=n,this.max=r}isSeparated(e){return this.min>e.max||e.min>this.max}};Td.prototype.setFromBox=(function(){let e=new z;return function(t,n){let r=n.min,i=n.max,a=1/0,o=-1/0;for(let n=0;n<=1;n++)for(let s=0;s<=1;s++)for(let c=0;c<=1;c++){e.x=r.x*n+i.x*(1-n),e.y=r.y*s+i.y*(1-s),e.z=r.z*c+i.z*(1-c);let l=t.dot(e);a=Math.min(l,a),o=Math.max(l,o)}this.min=a,this.max=o}})();var Ed=(function(){let e=new z,t=new z,n=new z;return function(r,i,a){let o=r.start,s=e,c=i.start,l=t;n.subVectors(o,c),e.subVectors(r.end,r.start),t.subVectors(i.end,i.start);let u=n.dot(l),d=l.dot(s),f=l.dot(l),p=n.dot(s),m=s.dot(s)*f-d*d,h,g;h=m===0?0:(u*d-p*f)/m,g=(u+h*d)/f,a.x=h,a.y=g}})(),Dd=(function(){let e=new R,t=new z,n=new z;return function(r,i,a,o){Ed(r,i,e);let s=e.x,c=e.y;if(s>=0&&s<=1&&c>=0&&c<=1)r.at(s,a),i.at(c,o);else if(s>=0&&s<=1)c<0?i.at(0,o):i.at(1,o),r.closestPointToPoint(o,!0,a);else if(c>=0&&c<=1)s<0?r.at(0,a):r.at(1,a),i.closestPointToPoint(a,!0,o);else{let e;e=s<0?r.start:r.end;let l;l=c<0?i.start:i.end;let u=t,d=n;if(r.closestPointToPoint(l,!0,t),i.closestPointToPoint(e,!0,n),u.distanceToSquared(l)<=d.distanceToSquared(e)){a.copy(u),o.copy(l);return}a.copy(e),o.copy(d);return}}})(),Od=(function(){let e=new z,t=new z,n=new Ar,r=new wo;return function(i,a){let{radius:o,center:s}=i,{a:c,b:l,c:u}=a;if(r.start=c,r.end=l,r.closestPointToPoint(s,!0,e).distanceTo(s)<=o||(r.start=c,r.end=u,r.closestPointToPoint(s,!0,e).distanceTo(s)<=o)||(r.start=l,r.end=u,r.closestPointToPoint(s,!0,e).distanceTo(s)<=o))return!0;let d=a.getPlane(n);if(Math.abs(d.distanceToPoint(s))<=o){let e=d.projectPoint(s,t);if(a.containsPoint(e))return!0}return!1}})(),kd=[`x`,`y`,`z`],Ad=1e-15,jd=Ad*Ad;function Md(e){return Math.abs(e)<Ad}var Nd=class extends Kn{constructor(...e){super(...e),this.isExtendedTriangle=!0,this.satAxes=[,,,,].fill().map(()=>new z),this.satBounds=[,,,,].fill().map(()=>new Td),this.points=[this.a,this.b,this.c],this.plane=new Ar,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new wo,this.needsUpdate=!0}intersectsSphere(e){return Od(e,this)}update(){let e=this.a,t=this.b,n=this.c,r=this.points,i=this.satAxes,a=this.satBounds,o=i[0],s=a[0];this.getNormal(o),s.setFromPoints(o,r);let c=i[1],l=a[1];c.subVectors(e,t),l.setFromPoints(c,r);let u=i[2],d=a[2];u.subVectors(t,n),d.setFromPoints(u,r);let f=i[3],p=a[3];f.subVectors(n,e),p.setFromPoints(f,r);let m=c.length(),h=u.length(),g=f.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,m<Ad?h<Ad||g<Ad?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(n)):h<Ad?g<Ad?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(e)):g<Ad&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(n),this.degenerateSegment.end.copy(t)),this.plane.setFromNormalAndCoplanarPoint(o,e),this.needsUpdate=!1}};Nd.prototype.closestPointToSegment=(function(){let e=new z,t=new z,n=new wo;return function(r,i=null,a=null){this.needsUpdate&&this.update();let{start:o,end:s}=r,c=this.points,l,u=1/0;if(this.plane.distanceToPoint(o)*this.plane.distanceToPoint(s)<0&&this.plane.intersectLine(r,e)!==null&&this.containsPoint(e))return i&&i.copy(e),a&&a.copy(e),0;for(let o=0;o<3;o++){let s=(o+1)%3;n.start.copy(c[o]),n.end.copy(c[s]),Dd(n,r,e,t),l=e.distanceToSquared(t),l<u&&(u=l,i&&i.copy(e),a&&a.copy(t))}return this.closestPointToPoint(o,e),l=o.distanceToSquared(e),l<u&&(u=l,i&&i.copy(e),a&&a.copy(o)),this.closestPointToPoint(s,e),l=s.distanceToSquared(e),l<u&&(u=l,i&&i.copy(e),a&&a.copy(s)),Math.sqrt(u)}})(),Nd.prototype.intersectsTriangle=(function(){let e=new Nd,t=new Td,n=new Td,r=new z,i=new z,a=new z,o=new z,s=new wo,c=new wo,l=new z,u=new R,d=new R;function f(e,i,a,s){let c=r;!e.isDegenerateIntoPoint&&!e.isDegenerateIntoSegment?c.copy(e.plane.normal):c.copy(i.plane.normal);let l=e.satBounds,u=e.satAxes;for(let r=1;r<4;r++){let a=l[r],s=u[r];if(t.setFromPoints(s,i.points),a.isSeparated(t)||(o.copy(c).cross(s),t.setFromPoints(o,e.points),n.setFromPoints(o,i.points),t.isSeparated(n)))return!1}let d=i.satBounds,f=i.satAxes;for(let r=1;r<4;r++){let a=d[r],s=f[r];if(t.setFromPoints(s,e.points),a.isSeparated(t)||(o.crossVectors(c,s),t.setFromPoints(o,e.points),n.setFromPoints(o,i.points),t.isSeparated(n)))return!1}return a&&(s||console.warn(`ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0.`),a.start.set(0,0,0),a.end.set(0,0,0)),!0}function p(e,t,n,r,i,a,o,s,c,l,u){let d=o/(o-s);l.x=r+(i-r)*d,u.start.subVectors(t,e).multiplyScalar(d).add(e),d=o/(o-c),l.y=r+(a-r)*d,u.end.subVectors(n,e).multiplyScalar(d).add(e)}function m(e,t,n,r,i,a,o,s,c,l,u){if(i>0)p(e.c,e.a,e.b,r,t,n,c,o,s,l,u);else if(a>0)p(e.b,e.a,e.c,n,t,r,s,o,c,l,u);else if(s*c>0||o!=0)p(e.a,e.b,e.c,t,n,r,o,s,c,l,u);else if(s!=0)p(e.b,e.a,e.c,n,t,r,s,o,c,l,u);else if(c!=0)p(e.c,e.a,e.b,r,t,n,c,o,s,l,u);else return!0;return!1}function h(e,t,n,i){let a=t.degenerateSegment,o=e.plane.distanceToPoint(a.start),s=e.plane.distanceToPoint(a.end);return Md(o)?Md(s)?f(e,t,n,i):(n&&(n.start.copy(a.start),n.end.copy(a.start)),e.containsPoint(a.start)):Md(s)?(n&&(n.start.copy(a.end),n.end.copy(a.end)),e.containsPoint(a.end)):e.plane.intersectLine(a,r)!=null&&(n&&(n.start.copy(r),n.end.copy(r)),e.containsPoint(r))}function g(e,t,n){let r=t.a;return Md(e.plane.distanceToPoint(r))&&e.containsPoint(r)?(n&&(n.start.copy(r),n.end.copy(r)),!0):!1}function _(e,t,n){let i=e.degenerateSegment,a=t.a;return i.closestPointToPoint(a,!0,r),a.distanceToSquared(r)<jd&&(n&&(n.start.copy(a),n.end.copy(a)),!0)}function v(e,t,n,o){if(e.isDegenerateIntoSegment){if(t.isDegenerateIntoSegment){let o=e.degenerateSegment,s=t.degenerateSegment,c=i,l=a;o.delta(c),s.delta(l);let u=r.subVectors(s.start,o.start),d=c.x*l.y-c.y*l.x;if(Md(d))return!1;let f=(u.x*l.y-u.y*l.x)/d,p=-(c.x*u.y-c.y*u.x)/d;return f<0||f>1||p<0||p>1?!1:Md(o.start.z+c.z*f-(s.start.z+l.z*p))?(n&&(n.start.copy(o.start).addScaledVector(c,f),n.end.copy(o.start).addScaledVector(c,f)),!0):!1}return t.isDegenerateIntoPoint?_(e,t,n):h(t,e,n,o)}if(e.isDegenerateIntoPoint)return t.isDegenerateIntoPoint?t.a.distanceToSquared(e.a)<jd&&(n&&(n.start.copy(e.a),n.end.copy(e.a)),!0):t.isDegenerateIntoSegment?_(t,e,n):g(t,e,n);if(t.isDegenerateIntoPoint)return g(e,t,n);if(t.isDegenerateIntoSegment)return h(e,t,n,o)}return function(t,n=null,r=!1){this.needsUpdate&&this.update(),t.isExtendedTriangle?t.needsUpdate&&t.update():(e.copy(t),e.update(),t=e);let o=v(this,t,n,r);if(o!==void 0)return o;let p=this.plane,h=t.plane,g=h.distanceToPoint(this.a),_=h.distanceToPoint(this.b),y=h.distanceToPoint(this.c);Md(g)&&(g=0),Md(_)&&(_=0),Md(y)&&(y=0);let b=g*_,x=g*y;if(b>0&&x>0)return!1;let S=p.distanceToPoint(t.a),C=p.distanceToPoint(t.b),w=p.distanceToPoint(t.c);Md(S)&&(S=0),Md(C)&&(C=0),Md(w)&&(w=0);let T=S*C,E=S*w;if(T>0&&E>0)return!1;i.copy(p.normal),a.copy(h.normal);let D=i.cross(a),O=0,k=Math.abs(D.x),A=Math.abs(D.y);A>k&&(k=A,O=1),Math.abs(D.z)>k&&(O=2);let j=kd[O],ee=this.a[j],M=this.b[j],te=this.c[j],ne=t.a[j],re=t.b[j],ie=t.c[j];if(m(this,ee,M,te,b,x,g,_,y,u,s)||m(t,ne,re,ie,T,E,S,C,w,d,c))return f(this,t,n,r);if(u.y<u.x){let e=u.y;u.y=u.x,u.x=e,l.copy(s.start),s.start.copy(s.end),s.end.copy(l)}if(d.y<d.x){let e=d.y;d.y=d.x,d.x=e,l.copy(c.start),c.start.copy(c.end),c.end.copy(l)}return u.y<d.x||d.y<u.x?!1:(n&&(d.x>u.x?n.start.copy(c.start):n.start.copy(s.start),d.y<u.y?n.end.copy(c.end):n.end.copy(s.end)),!0)}})(),Nd.prototype.distanceToPoint=(function(){let e=new z;return function(t){return this.closestPointToPoint(t,e),t.distanceTo(e)}})(),Nd.prototype.distanceToTriangle=(function(){let e=new z,t=new z,n=[`a`,`b`,`c`],r=new wo,i=new wo;return function(a,o=null,s=null){let c=o||s?r:null;if(this.intersectsTriangle(a,c,!0))return(o||s)&&(o&&c.getCenter(o),s&&c.getCenter(s)),0;let l=1/0;for(let t=0;t<3;t++){let r,i=n[t],c=a[i];this.closestPointToPoint(c,e),r=c.distanceToSquared(e),r<l&&(l=r,o&&o.copy(e),s&&s.copy(c));let u=this[i];a.closestPointToPoint(u,e),r=u.distanceToSquared(e),r<l&&(l=r,o&&o.copy(u),s&&s.copy(e))}for(let c=0;c<3;c++){let u=n[c],d=n[(c+1)%3];r.set(this[u],this[d]);for(let c=0;c<3;c++){let u=n[c],d=n[(c+1)%3];i.set(a[u],a[d]),Dd(r,i,e,t);let f=e.distanceToSquared(t);f<l&&(l=f,o&&o.copy(e),s&&s.copy(t))}}return Math.sqrt(l)}})();var Pd=class{constructor(e,t,n){this.isOrientedBox=!0,this.min=new z,this.max=new z,this.matrix=new Jt,this.invMatrix=new Jt,this.points=Array(8).fill().map(()=>new z),this.satAxes=[,,,].fill().map(()=>new z),this.satBounds=[,,,].fill().map(()=>new Td),this.alignedSatBounds=[,,,].fill().map(()=>new Td),this.needsUpdate=!1,e&&this.min.copy(e),t&&this.max.copy(t),n&&this.matrix.copy(n)}set(e,t,n){this.min.copy(e),this.max.copy(t),this.matrix.copy(n),this.needsUpdate=!0}copy(e){this.min.copy(e.min),this.max.copy(e.max),this.matrix.copy(e.matrix),this.needsUpdate=!0}};Pd.prototype.update=(function(){return function(){let e=this.matrix,t=this.min,n=this.max,r=this.points;for(let i=0;i<=1;i++)for(let a=0;a<=1;a++)for(let o=0;o<=1;o++){let s=r[+i|2*a|4*o];s.x=i?n.x:t.x,s.y=a?n.y:t.y,s.z=o?n.z:t.z,s.applyMatrix4(e)}let i=this.satBounds,a=this.satAxes,o=r[0];for(let e=0;e<3;e++){let t=a[e],n=i[e],s=r[1<<e];t.subVectors(o,s),n.setFromPoints(t,r)}let s=this.alignedSatBounds;s[0].setFromPointsField(r,`x`),s[1].setFromPointsField(r,`y`),s[2].setFromPointsField(r,`z`),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})(),Pd.prototype.intersectsBox=(function(){let e=new Td;return function(t){this.needsUpdate&&this.update();let n=t.min,r=t.max,i=this.satBounds,a=this.satAxes,o=this.alignedSatBounds;if(e.min=n.x,e.max=r.x,o[0].isSeparated(e)||(e.min=n.y,e.max=r.y,o[1].isSeparated(e))||(e.min=n.z,e.max=r.z,o[2].isSeparated(e)))return!1;for(let n=0;n<3;n++){let r=a[n],o=i[n];if(e.setFromBox(r,t),o.isSeparated(e))return!1}return!0}})(),Pd.prototype.intersectsTriangle=(function(){let e=new Nd,t=[,,,],n=new Td,r=new Td,i=new z;return function(a){this.needsUpdate&&this.update(),a.isExtendedTriangle?a.needsUpdate&&a.update():(e.copy(a),e.update(),a=e);let o=this.satBounds,s=this.satAxes;t[0]=a.a,t[1]=a.b,t[2]=a.c;for(let e=0;e<3;e++){let r=o[e],i=s[e];if(n.setFromPoints(i,t),r.isSeparated(n))return!1}let c=a.satBounds,l=a.satAxes,u=this.points;for(let e=0;e<3;e++){let t=c[e],r=l[e];if(n.setFromPoints(r,u),t.isSeparated(n))return!1}for(let e=0;e<3;e++){let a=s[e];for(let e=0;e<4;e++){let o=l[e];if(i.crossVectors(a,o),n.setFromPoints(i,t),r.setFromPoints(i,u),n.isSeparated(r))return!1}}return!0}})(),Pd.prototype.closestPointToPoint=(function(){return function(e,t){return this.needsUpdate&&this.update(),t.copy(e).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),t}})(),Pd.prototype.distanceToPoint=(function(){let e=new z;return function(t){return this.closestPointToPoint(t,e),t.distanceTo(e)}})(),Pd.prototype.distanceToBox=(function(){let e=[`x`,`y`,`z`],t=Array(12).fill().map(()=>new wo),n=Array(12).fill().map(()=>new wo),r=new z,i=new z;return function(a,o=0,s=null,c=null){if(this.needsUpdate&&this.update(),this.intersectsBox(a))return(s||c)&&(a.getCenter(i),this.closestPointToPoint(i,r),a.clampPoint(r,i),s&&s.copy(r),c&&c.copy(i)),0;let l=o*o,u=a.min,d=a.max,f=this.points,p=1/0;for(let e=0;e<8;e++){let t=f[e];i.copy(t).clamp(u,d);let n=t.distanceToSquared(i);if(n<p&&(p=n,s&&s.copy(t),c&&c.copy(i),n<l))return Math.sqrt(n)}let m=0;for(let r=0;r<3;r++)for(let i=0;i<=1;i++)for(let a=0;a<=1;a++){let o=(r+1)%3,s=(r+2)%3,c=i<<o|a<<s,l=1<<r|i<<o|a<<s,p=f[c],h=f[l];t[m].set(p,h);let g=e[r],_=e[o],v=e[s],y=n[m],b=y.start,x=y.end;b[g]=u[g],b[_]=i?u[_]:d[_],b[v]=a?u[v]:d[v],x[g]=d[g],x[_]=i?u[_]:d[_],x[v]=a?u[v]:d[v],m++}for(let e=0;e<=1;e++)for(let t=0;t<=1;t++)for(let n=0;n<=1;n++){i.x=e?d.x:u.x,i.y=t?d.y:u.y,i.z=n?d.z:u.z,this.closestPointToPoint(i,r);let a=i.distanceToSquared(r);if(a<p&&(p=a,s&&s.copy(r),c&&c.copy(i),a<l))return Math.sqrt(a)}for(let e=0;e<12;e++){let a=t[e];for(let e=0;e<12;e++){Dd(a,n[e],r,i);let t=r.distanceToSquared(i);if(t<p&&(p=t,s&&s.copy(r),c&&c.copy(i),t<l))return Math.sqrt(t)}}return Math.sqrt(p)}})();var Fd=new class extends Ku{constructor(){super(()=>new Nd)}},Id=new z,Ld=new z;function Rd(e,t,n={},r=0,i=1/0){let a=r*r,o=i*i,s=1/0,c=null;if(e.shapecast({boundsTraverseOrder:e=>(Id.copy(t).clamp(e.min,e.max),Id.distanceToSquared(t)),intersectsBounds:(e,t,n)=>n<s&&n<o,intersectsTriangle:(e,n)=>{e.closestPointToPoint(t,Id);let r=t.distanceToSquared(Id);return r<s&&(Ld.copy(Id),s=r,c=n),r<a}}),s===1/0)return null;let l=Math.sqrt(s);return n.point?n.point.copy(Ld):n.point=Ld.clone(),n.distance=l,n.faceIndex=c,n}var zd=!0,Bd=new z,Vd=new z,Hd=new z,Ud=new R,Wd=new R,Gd=new R,Kd=new z,qd=new z,Jd=new z,Yd=new z;function Xd(e,t,n,r,i,a,o,s){let c;if(c=a===1?e.intersectTriangle(r,n,t,!0,i):e.intersectTriangle(t,n,r,a!==2,i),c===null)return null;let l=e.origin.distanceTo(i);return l<o||l>s?null:{distance:l,point:i.clone()}}function Zd(e,t,n,r,i,a,o,s,c,l,u){Bd.fromBufferAttribute(t,a),Vd.fromBufferAttribute(t,o),Hd.fromBufferAttribute(t,s);let d=Xd(e,Bd,Vd,Hd,Yd,c,l,u);if(d){if(r){Ud.fromBufferAttribute(r,a),Wd.fromBufferAttribute(r,o),Gd.fromBufferAttribute(r,s),d.uv=new R;let e=Kn.getInterpolation(Yd,Bd,Vd,Hd,Ud,Wd,Gd,d.uv);zd||(d.uv=e)}if(i){Ud.fromBufferAttribute(i,a),Wd.fromBufferAttribute(i,o),Gd.fromBufferAttribute(i,s),d.uv1=new R;let e=Kn.getInterpolation(Yd,Bd,Vd,Hd,Ud,Wd,Gd,d.uv1);zd||(d.uv1=e)}if(n){Kd.fromBufferAttribute(n,a),qd.fromBufferAttribute(n,o),Jd.fromBufferAttribute(n,s),d.normal=new z;let t=Kn.getInterpolation(Yd,Bd,Vd,Hd,Kd,qd,Jd,d.normal);d.normal.dot(e.direction)>0&&d.normal.multiplyScalar(-1),zd||(d.normal=t)}let t={a,b:o,c:s,normal:new z,materialIndex:0};if(Kn.getNormal(Bd,Vd,Hd,t.normal),d.face=t,d.faceIndex=a,zd){let e=new z;Kn.getBarycoord(Yd,Bd,Vd,Hd,e),d.barycoord=e}}return d}function Qd(e){return e&&e.isMaterial?e.side:e}function $d(e,t,n,r,i,a,o){let s=r*3,c=s+0,l=s+1,u=s+2,{index:d,groups:f}=e;e.index&&(c=d.getX(c),l=d.getX(l),u=d.getX(u));let{position:p,normal:m,uv:h,uv1:g}=e.attributes;if(Array.isArray(t)){let e=r*3;for(let s=0,d=f.length;s<d;s++){let{start:d,count:_,materialIndex:v}=f[s];if(e>=d&&e<d+_){let e=Qd(t[v]),s=Zd(n,p,m,h,g,c,l,u,e,a,o);if(s){if(s.faceIndex=r,s.face.materialIndex=v,i)i.push(s);else return s}}}}else{let e=Qd(t),s=Zd(n,p,m,h,g,c,l,u,e,a,o);if(s){if(s.faceIndex=r,s.face.materialIndex=0,i)i.push(s);else return s}}return null}function ef(e,t,n,r){let i=e.a,a=e.b,o=e.c,s=t,c=t+1,l=t+2;n&&(s=n.getX(s),c=n.getX(c),l=n.getX(l)),i.x=r.getX(s),i.y=r.getY(s),i.z=r.getZ(s),a.x=r.getX(c),a.y=r.getY(c),a.z=r.getZ(c),o.x=r.getX(l),o.y=r.getY(l),o.z=r.getZ(l)}function tf(e,t,n,r,i,a,o,s){let{geometry:c,_indirectBuffer:l}=e;for(let e=r,l=r+i;e<l;e++)$d(c,t,n,e,a,o,s)}function nf(e,t,n,r,i,a,o){let{geometry:s,_indirectBuffer:c}=e,l=1/0,u=null;for(let e=r,c=r+i;e<c;e++){let r;r=$d(s,t,n,e,null,a,o),r&&r.distance<l&&(u=r,l=r.distance)}return u}function rf(e,t,n,r,i,a,o){let{geometry:s}=n,{index:c}=s,l=s.attributes.position;for(let n=e,s=t+e;n<s;n++){let e;if(e=n,ef(o,e*3,c,l),o.needsUpdate=!0,r(o,e,i,a))return!0}return!1}function af(e,t=null){t&&Array.isArray(t)&&(t=new Set(t));let n=e.geometry,r=n.index?n.index.array:null,i=n.attributes.position,a,o,s,c,l=0,u=e._roots;for(let e=0,t=u.length;e<t;e++)a=u[e],o=new Uint32Array(a),s=new Uint16Array(a),c=new Float32Array(a),d(0,l),l+=a.byteLength;function d(e,n,a=!1){let l=e*2;if(yu(l,s)){let t=bu(e,o),n=xu(l,s),a=1/0,u=1/0,d=1/0,f=-1/0,p=-1/0,m=-1/0;for(let e=3*t,o=3*(t+n);e<o;e++){let t=r[e],n=i.getX(t),o=i.getY(t),s=i.getZ(t);n<a&&(a=n),n>f&&(f=n),o<u&&(u=o),o>p&&(p=o),s<d&&(d=s),s>m&&(m=s)}return c[e+0]!==a||c[e+1]!==u||c[e+2]!==d||c[e+3]!==f||c[e+4]!==p||c[e+5]!==m?(c[e+0]=a,c[e+1]=u,c[e+2]=d,c[e+3]=f,c[e+4]=p,c[e+5]=m,!0):!1}{let r=Su(e),i=Cu(e,o),s=a,l=!1,u=!1;if(t){if(!s){let e=r/8+n/32,a=i/8+n/32;l=t.has(e),u=t.has(a),s=!l&&!u}}else l=!0,u=!0;let f=s||l,p=s||u,m=!1;f&&(m=d(r,n,s));let h=!1;p&&(h=d(i,n,s));let g=m||h;if(g)for(let t=0;t<3;t++){let n=r+t,a=i+t,o=c[n],s=c[n+3],l=c[a],u=c[a+3];c[e+t]=o<l?o:l,c[e+t+3]=s>u?s:u}return g}}}function of(e,t,n,r,i){let a,o,s,c,l,u,d=1/n.direction.x,f=1/n.direction.y,p=1/n.direction.z,m=n.origin.x,h=n.origin.y,g=n.origin.z,_=t[e],v=t[e+3],y=t[e+1],b=t[e+3+1],x=t[e+2],S=t[e+3+2];return d>=0?(a=(_-m)*d,o=(v-m)*d):(a=(v-m)*d,o=(_-m)*d),f>=0?(s=(y-h)*f,c=(b-h)*f):(s=(b-h)*f,c=(y-h)*f),a>c||s>o||((s>a||isNaN(a))&&(a=s),(c<o||isNaN(o))&&(o=c),p>=0?(l=(x-g)*p,u=(S-g)*p):(l=(S-g)*p,u=(x-g)*p),a>u||l>o)?!1:((l>a||a!==a)&&(a=l),(u<o||o!==o)&&(o=u),a<=i&&o>=r)}function sf(e,t,n,r,i,a,o,s){let{geometry:c,_indirectBuffer:l}=e;for(let e=r,u=r+i;e<u;e++)$d(c,t,n,l?l[e]:e,a,o,s)}function cf(e,t,n,r,i,a,o){let{geometry:s,_indirectBuffer:c}=e,l=1/0,u=null;for(let e=r,d=r+i;e<d;e++){let r;r=$d(s,t,n,c?c[e]:e,null,a,o),r&&r.distance<l&&(u=r,l=r.distance)}return u}function lf(e,t,n,r,i,a,o){let{geometry:s}=n,{index:c}=s,l=s.attributes.position;for(let s=e,u=t+e;s<u;s++){let e;if(e=n.resolveTriangleIndex(s),ef(o,e*3,c,l),o.needsUpdate=!0,r(o,e,i,a))return!0}return!1}function uf(e,t,n,r,i,a,o){qu.setBuffer(e._roots[t]),of(0,qu.float32Array,r,a,o)&&df(0,e,n,r,i,a,o),qu.clearBuffer()}function df(e,t,n,r,i,a,o){let{float32Array:s,uint16Array:c,uint32Array:l}=qu,u=e*2;if(yu(u,c))tf(t,n,r,bu(e,l),xu(u,c),i,a,o);else{let c=Su(e);of(c,s,r,a,o)&&df(c,t,n,r,i,a,o);let u=Cu(e,l);of(u,s,r,a,o)&&df(u,t,n,r,i,a,o)}}var ff=[`x`,`y`,`z`];function pf(e,t,n,r,i,a){qu.setBuffer(e._roots[t]);let o=null;return of(0,qu.float32Array,r,i,a)&&(o=mf(0,e,n,r,i,a)),qu.clearBuffer(),o}function mf(e,t,n,r,i,a){let{float32Array:o,uint16Array:s,uint32Array:c}=qu,l=e*2;if(yu(l,s))return nf(t,n,r,bu(e,c),xu(l,s),i,a);{let s=wu(e,c),l=ff[s],u=r.direction[l]>=0,d,f;u?(d=Su(e),f=Cu(e,c)):(d=Cu(e,c),f=Su(e));let p=of(d,o,r,i,a)?mf(d,t,n,r,i,a):null;if(p){let e=p.point[l];if(u?e<=o[f+s]:e>=o[f+s+3])return p}let m=of(f,o,r,i,a)?mf(f,t,n,r,i,a):null;return p&&m?p.distance<=m.distance?p:m:p||m||null}}var hf=new qn,gf=new Nd,_f=new Nd,vf=new Jt,yf=new Pd,bf=new Pd;function xf(e,t,n,r){qu.setBuffer(e._roots[t]);let i=Sf(0,e,n,r);return qu.clearBuffer(),i}function Sf(e,t,n,r,i=null){let{float32Array:a,uint16Array:o,uint32Array:s}=qu,c=e*2;if(i===null&&(n.boundingBox||n.computeBoundingBox(),yf.set(n.boundingBox.min,n.boundingBox.max,r),i=yf),yu(c,o)){let i=t.geometry,l=i.index,u=i.attributes.position,d=n.index,f=n.attributes.position,p=bu(e,s),m=xu(c,o);if(vf.copy(r).invert(),n.boundsTree)return hu(Tu(e),a,bf),bf.matrix.copy(vf),bf.needsUpdate=!0,n.boundsTree.shapecast({intersectsBounds:e=>bf.intersectsBox(e),intersectsTriangle:e=>{e.a.applyMatrix4(r),e.b.applyMatrix4(r),e.c.applyMatrix4(r),e.needsUpdate=!0;for(let t=p*3,n=(m+p)*3;t<n;t+=3)if(ef(_f,t,l,u),_f.needsUpdate=!0,e.intersectsTriangle(_f))return!0;return!1}});{let e=_d(n);for(let t=p*3,n=(m+p)*3;t<n;t+=3){ef(gf,t,l,u),gf.a.applyMatrix4(vf),gf.b.applyMatrix4(vf),gf.c.applyMatrix4(vf),gf.needsUpdate=!0;for(let t=0,n=e*3;t<n;t+=3)if(ef(_f,t,d,f),_f.needsUpdate=!0,gf.intersectsTriangle(_f))return!0}}}else{let o=Su(e),c=Cu(e,s);return hu(Tu(o),a,hf),!!(i.intersectsBox(hf)&&Sf(o,t,n,r,i)||(hu(Tu(c),a,hf),i.intersectsBox(hf)&&Sf(c,t,n,r,i)))}}var Cf=new Jt,wf=new Pd,Tf=new Pd,Ef=new z,Df=new z,Of=new z,kf=new z;function Af(e,t,n,r={},i={},a=0,o=1/0){t.boundingBox||t.computeBoundingBox(),wf.set(t.boundingBox.min,t.boundingBox.max,n),wf.needsUpdate=!0;let s=e.geometry,c=s.attributes.position,l=s.index,u=t.attributes.position,d=t.index,f=Fd.getPrimitive(),p=Fd.getPrimitive(),m=Ef,h=Df,g=null,_=null;i&&(g=Of,_=kf);let v=1/0,y=null,b=null;return Cf.copy(n).invert(),Tf.matrix.copy(Cf),e.shapecast({boundsTraverseOrder:e=>wf.distanceToBox(e),intersectsBounds:(e,t,n)=>n<v&&n<o&&(t&&(Tf.min.copy(e.min),Tf.max.copy(e.max),Tf.needsUpdate=!0),!0),intersectsRange:(e,r)=>{if(t.boundsTree)return t.boundsTree.shapecast({boundsTraverseOrder:e=>Tf.distanceToBox(e),intersectsBounds:(e,t,n)=>n<v&&n<o,intersectsRange:(t,i)=>{for(let o=t,s=t+i;o<s;o++){ef(p,3*o,d,u),p.a.applyMatrix4(n),p.b.applyMatrix4(n),p.c.applyMatrix4(n),p.needsUpdate=!0;for(let t=e,n=e+r;t<n;t++){ef(f,3*t,l,c),f.needsUpdate=!0;let e=f.distanceToTriangle(p,m,g);if(e<v&&(h.copy(m),_&&_.copy(g),v=e,y=t,b=o),e<a)return!0}}}});{let i=_d(t);for(let t=0,o=i;t<o;t++){ef(p,3*t,d,u),p.a.applyMatrix4(n),p.b.applyMatrix4(n),p.c.applyMatrix4(n),p.needsUpdate=!0;for(let n=e,i=e+r;n<i;n++){ef(f,3*n,l,c),f.needsUpdate=!0;let e=f.distanceToTriangle(p,m,g);if(e<v&&(h.copy(m),_&&_.copy(g),v=e,y=n,b=t),e<a)return!0}}}}}),Fd.releasePrimitive(f),Fd.releasePrimitive(p),v===1/0?null:(r.point?r.point.copy(h):r.point=h.clone(),r.distance=v,r.faceIndex=y,i&&(i.point?i.point.copy(_):i.point=_.clone(),i.point.applyMatrix4(Cf),h.applyMatrix4(Cf),i.distance=h.sub(i.point).length(),i.faceIndex=b),r)}function jf(e,t=null){t&&Array.isArray(t)&&(t=new Set(t));let n=e.geometry,r=n.index?n.index.array:null,i=n.attributes.position,a,o,s,c,l=0,u=e._roots;for(let e=0,t=u.length;e<t;e++)a=u[e],o=new Uint32Array(a),s=new Uint16Array(a),c=new Float32Array(a),d(0,l),l+=a.byteLength;function d(n,a,l=!1){let u=n*2;if(yu(u,s)){let t=bu(n,o),a=xu(u,s),l=1/0,d=1/0,f=1/0,p=-1/0,m=-1/0,h=-1/0;for(let n=t,o=t+a;n<o;n++){let t=3*e.resolveTriangleIndex(n);for(let e=0;e<3;e++){let n=t+e;n=r?r[n]:n;let a=i.getX(n),o=i.getY(n),s=i.getZ(n);a<l&&(l=a),a>p&&(p=a),o<d&&(d=o),o>m&&(m=o),s<f&&(f=s),s>h&&(h=s)}}return c[n+0]!==l||c[n+1]!==d||c[n+2]!==f||c[n+3]!==p||c[n+4]!==m||c[n+5]!==h?(c[n+0]=l,c[n+1]=d,c[n+2]=f,c[n+3]=p,c[n+4]=m,c[n+5]=h,!0):!1}{let e=Su(n),r=Cu(n,o),i=l,s=!1,u=!1;if(t){if(!i){let n=e/8+a/32,o=r/8+a/32;s=t.has(n),u=t.has(o),i=!s&&!u}}else s=!0,u=!0;let f=i||s,p=i||u,m=!1;f&&(m=d(e,a,i));let h=!1;p&&(h=d(r,a,i));let g=m||h;if(g)for(let t=0;t<3;t++){let i=e+t,a=r+t,o=c[i],s=c[i+3],l=c[a],u=c[a+3];c[n+t]=o<l?o:l,c[n+t+3]=s>u?s:u}return g}}}function Mf(e,t,n,r,i,a,o){qu.setBuffer(e._roots[t]),of(0,qu.float32Array,r,a,o)&&Nf(0,e,n,r,i,a,o),qu.clearBuffer()}function Nf(e,t,n,r,i,a,o){let{float32Array:s,uint16Array:c,uint32Array:l}=qu,u=e*2;if(yu(u,c))sf(t,n,r,bu(e,l),xu(u,c),i,a,o);else{let c=Su(e);of(c,s,r,a,o)&&Nf(c,t,n,r,i,a,o);let u=Cu(e,l);of(u,s,r,a,o)&&Nf(u,t,n,r,i,a,o)}}var Pf=[`x`,`y`,`z`];function Ff(e,t,n,r,i,a){qu.setBuffer(e._roots[t]);let o=null;return of(0,qu.float32Array,r,i,a)&&(o=If(0,e,n,r,i,a)),qu.clearBuffer(),o}function If(e,t,n,r,i,a){let{float32Array:o,uint16Array:s,uint32Array:c}=qu,l=e*2;if(yu(l,s))return cf(t,n,r,bu(e,c),xu(l,s),i,a);{let s=wu(e,c),l=Pf[s],u=r.direction[l]>=0,d,f;u?(d=Su(e),f=Cu(e,c)):(d=Cu(e,c),f=Su(e));let p=of(d,o,r,i,a)?If(d,t,n,r,i,a):null;if(p){let e=p.point[l];if(u?e<=o[f+s]:e>=o[f+s+3])return p}let m=of(f,o,r,i,a)?If(f,t,n,r,i,a):null;return p&&m?p.distance<=m.distance?p:m:p||m||null}}var Lf=new qn,Rf=new Nd,zf=new Nd,Bf=new Jt,Vf=new Pd,Hf=new Pd;function Uf(e,t,n,r){qu.setBuffer(e._roots[t]);let i=Wf(0,e,n,r);return qu.clearBuffer(),i}function Wf(e,t,n,r,i=null){let{float32Array:a,uint16Array:o,uint32Array:s}=qu,c=e*2;if(i===null&&(n.boundingBox||n.computeBoundingBox(),Vf.set(n.boundingBox.min,n.boundingBox.max,r),i=Vf),yu(c,o)){let i=t.geometry,l=i.index,u=i.attributes.position,d=n.index,f=n.attributes.position,p=bu(e,s),m=xu(c,o);if(Bf.copy(r).invert(),n.boundsTree)return hu(Tu(e),a,Hf),Hf.matrix.copy(Bf),Hf.needsUpdate=!0,n.boundsTree.shapecast({intersectsBounds:e=>Hf.intersectsBox(e),intersectsTriangle:e=>{e.a.applyMatrix4(r),e.b.applyMatrix4(r),e.c.applyMatrix4(r),e.needsUpdate=!0;for(let n=p,r=m+p;n<r;n++)if(ef(zf,3*t.resolveTriangleIndex(n),l,u),zf.needsUpdate=!0,e.intersectsTriangle(zf))return!0;return!1}});{let e=_d(n);for(let n=p,r=m+p;n<r;n++){ef(Rf,3*t.resolveTriangleIndex(n),l,u),Rf.a.applyMatrix4(Bf),Rf.b.applyMatrix4(Bf),Rf.c.applyMatrix4(Bf),Rf.needsUpdate=!0;for(let t=0,n=e*3;t<n;t+=3)if(ef(zf,t,d,f),zf.needsUpdate=!0,Rf.intersectsTriangle(zf))return!0}}}else{let o=Su(e),c=Cu(e,s);return hu(Tu(o),a,Lf),!!(i.intersectsBox(Lf)&&Wf(o,t,n,r,i)||(hu(Tu(c),a,Lf),i.intersectsBox(Lf)&&Wf(c,t,n,r,i)))}}var Gf=new Jt,Kf=new Pd,qf=new Pd,Jf=new z,Yf=new z,Xf=new z,Zf=new z;function Qf(e,t,n,r={},i={},a=0,o=1/0){t.boundingBox||t.computeBoundingBox(),Kf.set(t.boundingBox.min,t.boundingBox.max,n),Kf.needsUpdate=!0;let s=e.geometry,c=s.attributes.position,l=s.index,u=t.attributes.position,d=t.index,f=Fd.getPrimitive(),p=Fd.getPrimitive(),m=Jf,h=Yf,g=null,_=null;i&&(g=Xf,_=Zf);let v=1/0,y=null,b=null;return Gf.copy(n).invert(),qf.matrix.copy(Gf),e.shapecast({boundsTraverseOrder:e=>Kf.distanceToBox(e),intersectsBounds:(e,t,n)=>n<v&&n<o&&(t&&(qf.min.copy(e.min),qf.max.copy(e.max),qf.needsUpdate=!0),!0),intersectsRange:(r,i)=>{if(t.boundsTree){let s=t.boundsTree;return s.shapecast({boundsTraverseOrder:e=>qf.distanceToBox(e),intersectsBounds:(e,t,n)=>n<v&&n<o,intersectsRange:(t,o)=>{for(let x=t,S=t+o;x<S;x++){let t=s.resolveTriangleIndex(x);ef(p,3*t,d,u),p.a.applyMatrix4(n),p.b.applyMatrix4(n),p.c.applyMatrix4(n),p.needsUpdate=!0;for(let t=r,n=r+i;t<n;t++){let n=e.resolveTriangleIndex(t);ef(f,3*n,l,c),f.needsUpdate=!0;let r=f.distanceToTriangle(p,m,g);if(r<v&&(h.copy(m),_&&_.copy(g),v=r,y=t,b=x),r<a)return!0}}}})}{let o=_d(t);for(let t=0,s=o;t<s;t++){ef(p,3*t,d,u),p.a.applyMatrix4(n),p.b.applyMatrix4(n),p.c.applyMatrix4(n),p.needsUpdate=!0;for(let n=r,o=r+i;n<o;n++){let r=e.resolveTriangleIndex(n);ef(f,3*r,l,c),f.needsUpdate=!0;let i=f.distanceToTriangle(p,m,g);if(i<v&&(h.copy(m),_&&_.copy(g),v=i,y=n,b=t),i<a)return!0}}}}}),Fd.releasePrimitive(f),Fd.releasePrimitive(p),v===1/0?null:(r.point?r.point.copy(h):r.point=h.clone(),r.distance=v,r.faceIndex=y,i&&(i.point?i.point.copy(_):i.point=_.clone(),i.point.applyMatrix4(Gf),h.applyMatrix4(Gf),i.distance=h.sub(i.point).length(),i.faceIndex=b),r)}function $f(e,t,n){return e===null?null:(e.point.applyMatrix4(t.matrixWorld),e.distance=e.point.distanceTo(n.ray.origin),e.object=t,e)}var ep=new Pd,tp=new Lr,np=new z,rp=new Jt,ip=new z,ap=[`getX`,`getY`,`getZ`],op=class e extends wd{static serialize(e,t={}){t={cloneBuffers:!0,...t};let n=e.geometry,r=e._roots,i=e._indirectBuffer,a=n.getIndex(),o={version:1,roots:null,index:null,indirectBuffer:null};return t.cloneBuffers?(o.roots=r.map(e=>e.slice()),o.index=a?a.array.slice():null,o.indirectBuffer=i?i.slice():null):(o.roots=r,o.index=a?a.array:null,o.indirectBuffer=i),o}static deserialize(t,n,r={}){r={setIndex:!0,indirect:!!t.indirectBuffer,...r};let{index:i,roots:a,indirectBuffer:o}=t;t.version||(console.warn(`MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data.`),c(a));let s=new e(n,{...r,[pu]:!0});if(s._roots=a,s._indirectBuffer=o||null,r.setIndex){let e=n.getIndex();if(e===null){let e=new dr(t.index,1,!1);n.setIndex(e)}else e.array!==i&&(e.array.set(i),e.needsUpdate=!0)}return s;function c(e){for(let t=0;t<e.length;t++){let n=e[t],r=new Uint32Array(n),i=new Uint16Array(n);for(let e=0,t=n.byteLength/32;e<t;e++){let t=8*e;yu(2*t,i)||(r[t+6]=r[t+6]/8-e)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}shiftTriangleOffsets(e){return super.shiftPrimitiveOffsets(e)}writePrimitiveBounds(e,t,n){let r=this.geometry,i=this._indirectBuffer,a=r.attributes.position,o=r.index?r.index.array:null,s=(i?i[e]:e)*3,c=s+0,l=s+1,u=s+2;o&&(c=o[c],l=o[l],u=o[u]);for(let e=0;e<3;e++){let r=a[ap[e]](c),i=a[ap[e]](l),o=a[ap[e]](u),s=r;i<s&&(s=i),o<s&&(s=o);let d=r;i>d&&(d=i),o>d&&(d=o),t[n+e]=s,t[n+e+3]=d}return t}computePrimitiveBounds(e,t,n){let r=this.geometry,i=this._indirectBuffer,a=r.attributes.position,o=r.index?r.index.array:null,s=a.normalized;if(e<0||t+e-n.offset>n.length/6)throw Error(`MeshBVH: compute triangle bounds range is invalid.`);let c=a.array,l=a.offset||0,u=3;a.isInterleavedBufferAttribute&&(u=a.data.stride);let d=[`getX`,`getY`,`getZ`],f=n.offset;for(let r=e,p=e+t;r<p;r++){let e=(i?i[r]:r)*3,t=(r-f)*6,p=e+0,m=e+1,h=e+2;o&&(p=o[p],m=o[m],h=o[h]),s||(p=p*u+l,m=m*u+l,h=h*u+l);for(let e=0;e<3;e++){let r,i,o;s?(r=a[d[e]](p),i=a[d[e]](m),o=a[d[e]](h)):(r=c[p+e],i=c[m+e],o=c[h+e]);let l=r;i<l&&(l=i),o<l&&(l=o);let u=r;i>u&&(u=i),o>u&&(u=o);let f=(u-l)/2,g=e*2;n[t+g+0]=l+f,n[t+g+1]=f+(Math.abs(l)+f)*fu}}return n}raycastObject3D(e,t,n=[]){let{material:r}=e;if(r===void 0)return;rp.copy(e.matrixWorld).invert(),tp.copy(t.ray).applyMatrix4(rp),ip.setFromMatrixScale(e.matrixWorld),np.copy(tp.direction).multiply(ip);let i=np.length(),a=t.near/i,o=t.far/i;if(t.firstHitOnly===!0){let i=this.raycastFirst(tp,r,a,o);i=$f(i,e,t),i&&n.push(i)}else{let i=this.raycast(tp,r,a,o);for(let r=0,a=i.length;r<a;r++){let a=$f(i[r],e,t);a&&n.push(a)}}return n}refit(e=null){return(this.indirect?jf:af)(this,e)}raycast(e,t=0,n=0,r=1/0){let i=this._roots,a=[],o=this.indirect?Mf:uf;for(let s=0,c=i.length;s<c;s++)o(this,s,t,e,a,n,r);return a}raycastFirst(e,t=0,n=0,r=1/0){let i=this._roots,a=null,o=this.indirect?Ff:pf;for(let s=0,c=i.length;s<c;s++){let i=o(this,s,t,e,n,r);i!=null&&(a==null||i.distance<a.distance)&&(a=i)}return a}intersectsGeometry(e,t){let n=!1,r=this._roots,i=this.indirect?Uf:xf;for(let a=0,o=r.length;a<o&&!(n=i(this,a,e,t));a++);return n}shapecast(e){let t=Fd.getPrimitive(),n=super.shapecast({...e,intersectsPrimitive:e.intersectsTriangle,scratchPrimitive:t,iterate:this.indirect?lf:rf});return Fd.releasePrimitive(t),n}bvhcast(t,n,r){let{intersectsRanges:i,intersectsTriangles:a}=r,o=Fd.getPrimitive(),s=this.geometry.index,c=this.geometry.attributes.position,l=Fd.getPrimitive(),u=t.geometry.index,d=t.geometry.attributes.position;if(a){if(!(t instanceof e))throw Error(`MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.`);let r=(e,r,i,f,p,m,h,g)=>{for(let _=i,v=i+f;_<v;_++){let i=t.resolveTriangleIndex(_);ef(l,i*3,u,d),l.a.applyMatrix4(n),l.b.applyMatrix4(n),l.c.applyMatrix4(n),l.needsUpdate=!0;for(let t=e,n=e+r;t<n;t++){let e=this.resolveTriangleIndex(t);if(ef(o,e*3,s,c),o.needsUpdate=!0,a(o,l,e,i,p,m,h,g))return!0}}return!1};if(i){let e=i;i=function(t,n,i,a,o,s,c,l){return e(t,n,i,a,o,s,c,l)?!0:r(t,n,i,a,o,s,c,l)}}else i=r}return super.bvhcast(t,n,{intersectsRanges:i})}intersectsBox(e,t){return ep.set(e.min,e.max,t),ep.needsUpdate=!0,this.shapecast({intersectsBounds:e=>ep.intersectsBox(e),intersectsTriangle:e=>ep.intersectsTriangle(e)})}intersectsSphere(e){return this.shapecast({intersectsBounds:t=>e.intersectsBox(t),intersectsTriangle:t=>t.intersectsSphere(e)})}closestPointToGeometry(e,t,n={},r={},i=0,a=1/0){return(this.indirect?Qf:Af)(this,e,t,n,r,i,a)}closestPointToPoint(e,t={},n=0,r=1/0){return Rd(this,e,t,n,r)}},sp=class{items=[];count=0;constructor(e=24){for(let t=0;t<e;t++)this.items.push({nx:0,ny:0,nz:0,depth:0})}clear(){this.count=0}push(e,t,n,r){if(this.count>=this.items.length)return;let i=this.items[this.count++];i.nx=e,i.ny=t,i.nz=n,i.depth=r}};function cp(){return{x:0,y:0,z:0,nx:0,ny:0,nz:0,distance:0}}var lp=4;function up(e,t,n,r,i,a,o,s){let c=0,l=1/0,u=-1,d=[e,t,n],f=[r,i,a];for(let e=0;e<3;e++){let t=f[e],n=d[e];if(Math.abs(t)<1e-12){if(n<o.min[e]||n>o.max[e])return-1;continue}let r=(o.min[e]-n)/t,i=(o.max[e]-n)/t;if(r>i&&([r,i]=[i,r]),r>c&&(c=r,u=e),l=Math.min(l,i),c>l)return-1}return s[0]=s[1]=s[2]=0,u>=0&&(s[u]=f[u]>0?-1:1),c}var dp=class{geometry;bvh;seg=new wo;box=new qn;triPoint=new z;capPoint=new z;push=new z;triNormal=new z;ray=new Lr;tmp=new z;qR=0;qContacts=null;qHit=!1;boundsCb=e=>e.intersectsBox(this.box);resolveCb={intersectsBounds:this.boundsCb,intersectsTriangle:e=>{let t=this.qR,n=e.closestPointToSegment(this.seg,this.triPoint,this.capPoint);if(n<t){let r=t-n;n>1e-6?this.push.subVectors(this.capPoint,this.triPoint).divideScalar(n):(e.getNormal(this.triNormal),this.push.copy(this.triNormal)),this.seg.start.addScaledVector(this.push,r),this.seg.end.addScaledVector(this.push,r),this.qContacts?.push(this.push.x,this.push.y,this.push.z,r),this.qHit=!0}return!1}};overlapCb={intersectsBounds:this.boundsCb,intersectsTriangle:e=>e.closestPointToSegment(this.seg,this.triPoint,this.capPoint)<this.qR};segFar=0;segHit=new z;occludedCb={intersectsBounds:e=>{if(e.containsPoint(this.ray.origin))return!0;let t=this.ray.intersectBox(e,this.segHit);return t!==null&&this.ray.origin.distanceToSquared(t)<=this.segFar*this.segFar},intersectsTriangle:e=>{let t=this.ray.intersectTriangle(e.a,e.b,e.c,!1,this.segHit);return t!==null&&this.ray.origin.distanceTo(t)<=this.segFar}};movers=[];moverN=[0,0,0];constructor(e){this.geometry=e,this.bvh=new op(e,{targetLeafSize:8})}resolveMover(e,t,n){let r=this.seg,i=r.start.x,a=r.start.z,o=r.start.y,s=r.end.y,c=Math.min(Math.max(i,e.min[0]),e.max[0]),l=Math.min(Math.max(a,e.min[2]),e.max[2]),u=i-c,d=a-l,f=e.min[1]-s,p=o-e.max[1],m=Math.max(0,f,p),h=Math.hypot(u,d);if(h>1e-6||m>0){let e=Math.hypot(h,m);if(e>=t)return!1;let i=m>0?p>0?m:-m:0,a=u/e,o=i/e,s=d/e,c=t-e;return r.start.x+=a*c,r.start.y+=o*c,r.start.z+=s*c,r.end.x=r.start.x,r.end.y+=o*c,r.end.z=r.start.z,n?.push(a,o,s,c),!0}let g=i-e.min[0]+t,_=e.max[0]-i+t,v=a-e.min[2]+t,y=e.max[2]-a+t,b=e.max[1]+t-o,x=0,S=1,C=0;return g<b&&([b,x,S,C]=[g,-1,0,0]),_<b&&([b,x,S,C]=[_,1,0,0]),v<b&&([b,x,S,C]=[v,0,0,-1]),y<b&&([b,x,S,C]=[y,0,0,1]),r.start.x+=x*b,r.start.y+=S*b,r.start.z+=C*b,r.end.x=r.start.x,r.end.y+=S*b,r.end.z=r.start.z,n?.push(x,S,C,b),!0}resolveCapsule(e,t,n,r){let i=this.seg;i.start.set(e.x,e.y+t,e.z),i.end.set(e.x,e.y+n-t,e.z);let a=!1;for(let e=0;e<lp;e++){let e=!1;this.box.makeEmpty(),this.box.expandByPoint(i.start),this.box.expandByPoint(i.end),this.box.min.addScalar(-t),this.box.max.addScalar(t),this.qR=t,this.qContacts=r,this.qHit=!1,this.bvh.shapecast(this.resolveCb),e=this.qHit;for(let n=0;n<this.movers.length;n++){let i=this.movers[n];i.active&&this.resolveMover(i,t,r)&&(e=!0)}if(!e)break;a=!0}return e.set(i.start.x,i.start.y-t,i.start.z),a}overlapsCapsule(e,t,n,r=.01){let i=this.seg;if(i.start.set(e.x,e.y+t,e.z),i.end.set(e.x,e.y+n-t,e.z),this.box.makeEmpty(),this.box.expandByPoint(i.start),this.box.expandByPoint(i.end),this.box.min.addScalar(-t),this.box.max.addScalar(t),this.qR=t-r,this.bvh.shapecast(this.overlapCb))return!0;for(let n=0;n<this.movers.length;n++){let a=this.movers[n];if(!a.active)continue;let o=Math.min(Math.max(e.x,a.min[0]),a.max[0]),s=Math.min(Math.max(e.z,a.min[2]),a.max[2]),c=Math.max(0,a.min[1]-i.end.y,i.start.y-a.max[1]);if(Math.hypot(e.x-o,e.z-s,c)<t-r)return!0}return!1}nearestWall(e,t,n,r,i,a){let o=this.seg;o.start.set(e.x,e.y+t+.1,e.z),o.end.set(e.x,e.y+n-t,e.z);let s=t+r;this.box.makeEmpty(),this.box.expandByPoint(o.start),this.box.expandByPoint(o.end),this.box.min.addScalar(-s),this.box.max.addScalar(s);let c=1/0;return this.bvh.shapecast({intersectsBounds:e=>e.intersectsBox(this.box),intersectsTriangle:e=>{let t=e.closestPointToSegment(o,this.triPoint,this.capPoint);return t<s&&t<c&&(e.getNormal(this.triNormal),Math.abs(this.triNormal.y)<=i&&(this.tmp.subVectors(this.capPoint,this.triPoint),this.tmp.y=0,this.tmp.lengthSq()>1e-8&&(c=t,a.copy(this.tmp).normalize()))),!1}}),c===1/0?-1:Math.max(0,c-t)}raycast(e,t,n,r,i,a,o,s){this.ray.origin.set(e,t,n),this.ray.direction.set(r,i,a).normalize();let c=this.bvh.raycastFirst(this.ray,2,0,o),l=c?c.distance:o,u=-1;if(this.movers.length){let o=Math.hypot(r,i,a);for(let s=0;s<this.movers.length;s++){let c=this.movers[s];if(!c.active)continue;let d=up(e,t,n,r/o,i/o,a/o,c,this.moverN);d>=0&&d<l&&(l=d,u=s)}if(u>=0)return up(e,t,n,r/o,i/o,a/o,this.movers[u],this.moverN),s.x=e+r/o*l,s.y=t+i/o*l,s.z=n+a/o*l,s.distance=l,s.nx=this.moverN[0],s.ny=this.moverN[1],s.nz=this.moverN[2],!0}if(!c)return!1;s.x=c.point.x,s.y=c.point.y,s.z=c.point.z,s.distance=c.distance;let d=c.face;return d?(s.nx=d.normal.x,s.ny=d.normal.y,s.nz=d.normal.z,s.nx*r+s.ny*i+s.nz*a>0&&(s.nx=-s.nx,s.ny=-s.ny,s.nz=-s.nz)):(s.nx=0,s.ny=1,s.nz=0),!0}lineOfSight(e,t,n,r,i,a,o){let s=r-e,c=i-t,l=a-n,u=Math.hypot(s,c,l);if(u<1e-6)return!0;this.ray.origin.set(e,t,n),this.ray.direction.set(s/u,c/u,l/u),this.segFar=u-.05;for(let r=0;r<this.movers.length;r++){let i=this.movers[r];if(!i.active)continue;let a=up(e,t,n,s/u,c/u,l/u,i,this.moverN);if(a>=0&&a<=this.segFar)return!1}return!this.bvh.shapecast(this.occludedCb)}},fp={gravity:20,runSpeed:9.5,groundAccel:80,friction:8,stopSpeed:2.5,crouchSpeed:4.5,airAccelFraction:.35,airSpeedCap:13,jumpApex:1.25,coyoteTime:.1,jumpBuffer:.12,doubleJumpStrength:.7,dodgeVariant:`A`,dodgeA:{speed:14,hop:3,wallHop:5},dodgeB:{speed:12,hop:4.5,wallHop:6.5},dodgeCooldown:.35,wallDodgeReach:.35,slideMinSpeed:6,slideMaxFlatTime:1,slideEndSpeed:3,slideSteer:6,mantleMaxHeight:1.2,mantleDuration:.25,stepHeight:.45,radius:.4,standHeight:1.8,crouchHeight:1,eyeStand:1.62,eyeCrouch:.85,walkableNormalY:.7,fallDamageMinHeight:8,fallDamagePerMetre:6,airVariant:`A`,boostRingImpulse:6,harpoonRange:40,harpoonAnchorConeDeg:9,harpoonPull:50,harpoonReel:7,harpoonMinRope:2.5,harpoonSlingshot:1.15,blinkThrowSpeed:30,blinkLifetime:8,blinkCooldown:.5};function pp(e){return e.dodgeVariant===`A`?e.dodgeA:e.dodgeB}function mp(e){return Math.sqrt(2*e.gravity*e.jumpApex)}function hp(e,t,n,r,i,a,o){let s=Math.max(t,r[1])+Math.max(.1,i),c=Math.sqrt(2*a*(s-t)),l=c/a+Math.sqrt(2*(s-r[1])/a);return o.vx=(r[0]-e)/l,o.vz=(r[2]-n)/l,o.vy=c,o.time=l,o}function gp(e,t,n,r,i,a){let o=[];for(let s=0;s<=a;s++){let c=r.time*s/a;o.push(e+r.vx*c,t+r.vy*c-.5*i*c*c,n+r.vz*c)}return o}function _p(e,t,n,r,i,a,o,s,c){let l=(e-o[0])*s[0]+(t-o[1])*s[1]+(n-o[2])*s[2],u=(r-o[0])*s[0]+(i-o[1])*s[1]+(a-o[2])*s[2];if(l>0&&u>0||l<0&&u<0||l===u)return 0;let d=l/(l-u),f=e+(r-e)*d-o[0],p=t+(i-t)*d-o[1],m=n+(a-n)*d-o[2];return f*f+p*p+m*m>c*c?0:u>l?1:-1}var vp={Jump:1,DoubleJump:2,Dodge:4,WallDodge:8,Land:16,SlideStart:32,Mantle:64,Pad:128,Ring:256,Teleport:512,HarpoonAttach:1024,HarpoonRelease:2048,BlinkThrow:4096,BlinkTeleport:8192,BlinkFail:16384,StepUp:32768,Damage:65536,Respawn:1<<17,SlideEnd:1<<18},yp=89*Math.PI/180;function bp(e,t){let[n,r,i]=e.spawn.pos;return{x:n,y:r,z:i,vx:0,vy:0,vz:0,yaw:e.spawn.yaw,pitch:0,grounded:!0,gnx:0,gny:1,gnz:0,airTime:0,coyote:!1,jumpBufferT:0,doubleJumpUsed:!1,wallDodgeUsed:!1,dodgeCooldownT:0,height:t.standHeight,crouched:!1,sliding:!1,slideT:0,slideQueued:!1,stepGrace:0,mantling:!1,mantleT:0,mfx:0,mfy:0,mfz:0,mtx:0,mty:0,mtz:0,mantleExit:0,harpoon:!1,hookHeld:!1,hax:0,hay:0,haz:0,rope:0,blink:0,bx:0,by:0,bz:0,bvx:0,bvy:0,bvz:0,bny:0,blinkT:0,blinkCooldownT:0,peakY:r,health:100,padCooldownT:0,teleCooldownT:0,ringCooldownT:0,usedPads:0,nearPads:0,events:0,landSpeed:0,stepUp:0,lastDamage:0,airJumps:0,airJumpsMax:0,teleported:!1}}var xp=class{world;level;t;contacts=new sp;probeContacts=new sp;p=new z;q=new z;wallN=new z;hit=cp();launch={vx:0,vy:0,vz:0,time:0};g=20;frictionScale=1;accelScale=1;speedScale=1;bounce=0;beltX=0;beltZ=0;onDamage=null;onFellOut=null;harpoonOnFire=!0;gravityScale=1;constructor(e,t,n){this.world=e,this.level=t,this.t=n}impulse(e,t,n,r){e.mantling&&=!1,e.vx+=t,e.vy+=n,e.vz+=r,e.grounded&&e.vy>.5&&(e.grounded=!1,e.coyote=!1,e.sliding&&this.endSlide(e))}step(e,t,n){let r=this.t;if(e.events=0,e.teleported=!1,e.stepUp=0,e.yaw+=t.lookYaw,e.pitch=Math.max(-yp,Math.min(yp,e.pitch+t.lookPitch)),e.dodgeCooldownT=Math.max(0,e.dodgeCooldownT-n),e.padCooldownT=Math.max(0,e.padCooldownT-n),e.teleCooldownT=Math.max(0,e.teleCooldownT-n),e.ringCooldownT=Math.max(0,e.ringCooldownT-n),e.blinkCooldownT=Math.max(0,e.blinkCooldownT-n),e.jumpBufferT=lu(t,K.Jump)?r.jumpBuffer:Math.max(0,e.jumpBufferT-n),this.sampleZones(e,n),e.health<=0)return;if(this.updateBlink(e,t,n),e.mantling){this.stepMantle(e,n),this.triggers(e,e.x,e.y,e.z);return}let i=Math.cos(e.yaw),a=Math.sin(e.yaw),o=-a,s=-i,c=i,l=-a,u=c*t.moveX+o*t.moveY,d=l*t.moveX+s*t.moveY,f=Math.hypot(u,d),p=Math.min(1,f);f>1e-6&&(u/=f,d/=f);let m=cu(t,K.Crouch),h=Math.hypot(e.vx,e.vz);m?(!e.grounded&&lu(t,K.Crouch)&&(e.slideQueued=!0),e.grounded&&!e.sliding&&h>=r.slideMinSpeed&&(lu(t,K.Crouch)||e.slideQueued)&&(e.sliding=!0,e.slideT=r.slideMaxFlatTime,e.events|=vp.SlideStart),e.grounded&&(e.slideQueued=!1),e.crouched=!0,e.height=r.crouchHeight):(e.slideQueued=!1,e.sliding&&this.endSlide(e),e.crouched&&this.tryStand(e));let g=!1,_=!e.grounded&&e.coyote&&e.airTime<=r.coyoteTime;if(t.moveY>.3&&(e.jumpBufferT>0||!e.grounded&&cu(t,K.Jump))&&this.tryMantle(e,o,s)){e.jumpBufferT=0,this.triggers(e,e.x,e.y,e.z);return}if(e.jumpBufferT>0&&(e.grounded||_)?(e.vy=mp(r),e.sliding&&this.endSlide(e),e.grounded=!1,e.coyote=!1,e.jumpBufferT=0,g=!0,e.events|=vp.Jump):lu(t,K.Jump)&&!e.grounded&&!e.doubleJumpUsed&&!e.harpoon?(e.vy=Math.max(e.vy,mp(r)*r.doubleJumpStrength),e.doubleJumpUsed=!0,e.jumpBufferT=0,e.events|=vp.DoubleJump):lu(t,K.Jump)&&!e.grounded&&e.airJumps>0&&!e.harpoon&&(e.vy=Math.max(e.vy,mp(r)*r.doubleJumpStrength),e.airJumps--,e.jumpBufferT=0,e.events|=vp.DoubleJump),lu(t,K.Dodge)&&e.dodgeCooldownT<=0&&!e.harpoon){let n=t.dodgeX,i=t.dodgeY;n===0&&i===0&&(n=t.moveX,i=t.moveY),n===0&&i===0&&(i=1);let a=c*n+o*i,u=l*n+s*i,d=Math.hypot(a,u)||1;a/=d,u/=d;let f=pp(r);if(e.grounded||_)e.vx=a*f.speed,e.vz=u*f.speed,e.vy=f.hop,e.sliding&&this.endSlide(e),e.grounded=!1,e.coyote=!1,e.dodgeCooldownT=r.dodgeCooldown,g=!0,e.events|=vp.Dodge;else if(!e.wallDodgeUsed&&(this.p.set(e.x,e.y,e.z),this.world.nearestWall(this.p,r.radius,e.height,r.wallDodgeReach,.3,this.wallN)>=0)){let t=this.wallN.x,n=this.wallN.z,i=a*t+u*n,o=a-t*i+t,s=u-n*i+n,c=Math.hypot(o,s)||1;o/=c,s/=c,e.vx=o*f.speed,e.vz=s*f.speed,e.vy=Math.max(e.vy,f.wallHop),e.wallDodgeUsed=!0,e.dodgeCooldownT=r.dodgeCooldown,e.events|=vp.WallDodge}}if(this.updateHarpoon(e,t,n),e.grounded&&e.sliding)this.slideStep(e,u,d,n);else if(e.grounded&&!g){e.vx-=this.beltX,e.vz-=this.beltZ,this.friction(e,n);let t=(e.crouched?r.crouchSpeed:r.runSpeed)*p*this.speedScale;this.accelerate(e,u,d,t,r.groundAccel*this.accelScale,n),e.vx+=this.beltX,e.vz+=this.beltZ;let i=e.vx*e.gnx+e.vy*e.gny+e.vz*e.gnz;e.vx-=e.gnx*i,e.vy-=e.gny*i,e.vz-=e.gnz*i}else!e.grounded&&p>0&&this.airAccelerate(e,u,d,r.runSpeed*p,n);let v=e.grounded,y=e.x,b=e.y,x=e.z,S=e.vx,C=e.vz,w=e.vy,T=this.move(e,n);v&&!g&&T&&Math.hypot(S,C)>.5&&this.tryStepUp(e,y,b,x,S,C,n),e.stepGrace>0&&!(e.events&vp.StepUp)&&(e.stepGrace=Math.max(0,e.stepGrace-Math.hypot(e.x-y,e.z-x))),g&&(e.stepGrace=0),this.groundCheck(e,v,g,w,n),this.triggers(e,y,b,x)}friction(e,t){let n=Math.hypot(e.vx,e.vz);if(n<1e-4){e.vx=0,e.vz=0;return}let r=Math.max(n,this.t.stopSpeed)*this.t.friction*this.frictionScale*t,i=Math.max(0,n-r)/n;e.vx*=i,e.vz*=i}accelerate(e,t,n,r,i,a){let o=r-(e.vx*t+e.vz*n);if(o<=0)return;let s=Math.min(i*a,o);e.vx+=t*s,e.vz+=n*s}airAccelerate(e,t,n,r,i){let a=this.t,o=a.groundAccel*a.airAccelFraction,s=Math.hypot(e.vx,e.vz);if(a.airVariant===`A`){this.accelerate(e,t,n,r,o,i);let c=Math.hypot(e.vx,e.vz);if(c>a.airSpeedCap&&c>s){let t=Math.max(s,a.airSpeedCap)/c;e.vx*=t,e.vz*=t}}else{let a=Math.max(s,r),c=t*a-e.vx,l=n*a-e.vz,u=Math.hypot(c,l),d=o*i;u>d&&(c*=d/u,l*=d/u),e.vx+=c,e.vz+=l;let f=Math.hypot(e.vx,e.vz);s>=r&&f>1e-6&&(e.vx*=s/f,e.vz*=s/f)}}slideStep(e,t,n,r){let i=this.t,a=this.g,o=a*e.gnx*e.gny,s=-a+a*e.gny*e.gny,c=a*e.gnz*e.gny;e.vx+=o*r,e.vy+=s*r,e.vz+=c*r;let l=Math.hypot(e.vx,e.vz);if(l>1e-4){let a=e.vx/l,o=e.vz/l,s=t*a+n*o;e.vx+=(t-a*s)*i.slideSteer*r,e.vz+=(n-o*s)*i.slideSteer*r;let c=Math.hypot(e.vx,e.vz);e.vx*=l/c,e.vz*=l/c}let u=e.vx*e.gnx+e.vy*e.gny+e.vz*e.gnz;e.vx-=e.gnx*u,e.vy-=e.gny*u,e.vz-=e.gnz*u,o*e.vx+s*e.vy+c*e.vz>.5||(e.slideT-=r);let d=Math.hypot(e.vx,e.vy,e.vz);(e.slideT<=0||d<i.slideEndSpeed)&&this.endSlide(e)}endSlide(e){e.sliding&&(e.sliding=!1,e.slideT=0,e.events|=vp.SlideEnd)}tryStand(e){this.p.set(e.x,e.y,e.z),this.world.overlapsCapsule(this.p,this.t.radius,this.t.standHeight,.02)||(e.crouched=!1,e.height=this.t.standHeight)}move(e,t){let n=this.t,r=e.grounded?0:this.g,i=Math.hypot(e.vx,e.vy,e.vz)*t+.5*r*t*t,a=Math.min(12,Math.max(1,Math.ceil(i/(n.radius*.5)))),o=t/a,s=this.p.set(e.x,e.y,e.z),c=!1;this.contacts.clear();for(let t=0;t<a;t++){s.x+=e.vx*o,s.y+=e.vy*o-.5*r*o*o,s.z+=e.vz*o,e.vy-=r*o;let t=this.contacts.count;this.world.resolveCapsule(s,n.radius,e.height,this.contacts);for(let n=t;n<this.contacts.count;n++){let t=this.contacts.items[n],r=e.vx*t.nx+e.vy*t.ny+e.vz*t.nz;r<0&&(e.vx-=t.nx*r,e.vy-=t.ny*r,e.vz-=t.nz*r),Math.abs(t.ny)<.3&&(c=!0)}}return e.x=s.x,e.y=s.y,e.z=s.z,c}tryStepUp(e,t,n,r,i,a,o){let s=this.t,c=this.world,l=Math.hypot(i,a),u=i/l,d=a/l,f=s.radius,p=e.x+u*(f+.08),m=e.z+d*(f+.08);if(!c.raycast(p,n+s.stepHeight+.05,m,0,-1,0,s.stepHeight+.05,this.hit)||this.hit.ny<s.walkableNormalY)return;let h=this.hit.y,g=h-n;if(g<.02||g>s.stepHeight+.01)return;let _=this.q.set(e.x,h+.005,e.z);if(c.overlapsCapsule(_,f,e.height,.002))return;let v=Math.max(1,Math.ceil(l*o/(f*.5)));for(let t=0;t<v;t++)_.x+=i*o/v,_.z+=a*o/v,c.resolveCapsule(_,f,e.height,null);e.x=_.x,e.y=h+.005,e.z=_.z,e.vx=i,e.vz=a,e.vy=0,e.stepUp=g,e.stepGrace=f+.05,e.events|=vp.StepUp}findFloor(e,t,n,r,i){let a=this.t,o=this.q;if(o.set(e,t-i,n),!this.world.overlapsCapsule(o,a.radius,r,0))return NaN;let s=t-i,c=t;for(let t=0;t<8;t++){let t=(s+c)*.5;o.set(e,t,n),this.world.overlapsCapsule(o,a.radius,r,0)?s=t:c=t}return c}groundCheck(e,t,n,r,i){let a=this.t,o=!1,s=0,c=1,l=0;for(let e=0;e<this.contacts.count;e++){let t=this.contacts.items[e];t.ny>=a.walkableNormalY&&(!o||t.ny>c)&&(o=!0,s=t.nx,c=t.ny,l=t.nz)}if(!o&&e.stepGrace>0&&!n&&(o=!0,s=0,c=1,l=0),!o&&e.vy<=.5&&!n){let n=t?a.stepHeight:.06,r=this.findFloor(e.x,e.y,e.z,e.height,n);if(!Number.isNaN(r)){let t=this.q.set(e.x,r-.02,e.z);this.probeContacts.clear(),this.world.resolveCapsule(t,a.radius,e.height,this.probeContacts);let n=-1;for(let e=0;e<this.probeContacts.count;e++){let t=this.probeContacts.items[e];t.ny>n&&(n=t.ny,s=t.nx,c=t.ny,l=t.nz)}n>=a.walkableNormalY&&(o=!0,e.y=r)}}if(o){if(!e.grounded){e.events|=vp.Land,e.landSpeed=Math.max(0,-r);let t=e.peakY-e.y;if(this.bounce>0&&e.landSpeed>9&&!e.crouched){e.vy=e.landSpeed*this.bounce,e.peakY=e.y,e.doubleJumpUsed=!1,e.wallDodgeUsed=!1,e.airJumps=e.airJumpsMax,e.events|=vp.Pad;return}if(t>a.fallDamageMinHeight){let n=(t-a.fallDamageMinHeight)*a.fallDamagePerMetre;e.health>=100&&(n=Math.min(n,e.health-1)),this.damage(e,n)}e.crouched&&Math.hypot(e.vx,e.vz)>=a.slideMinSpeed&&(e.slideQueued=!0)}e.grounded=!0,e.gnx=s,e.gny=c,e.gnz=l,e.airTime=0,e.coyote=!0,e.doubleJumpUsed=!1,e.wallDodgeUsed=!1,e.airJumps=e.airJumpsMax,e.peakY=e.y;let t=e.vx*s+e.vy*c+e.vz*l;t<0&&(e.vx-=s*t,e.vy-=c*t,e.vz-=l*t),e.harpoon&&e.hay<e.y+1&&this.releaseHarpoon(e)}else e.grounded&&!n&&(e.coyote=!0),n&&(e.coyote=!1),e.grounded=!1,e.gnx=0,e.gny=1,e.gnz=0,e.airTime+=i,e.y>e.peakY&&(e.peakY=e.y),e.sliding&&this.endSlide(e)}sampleZones(e,t){let n=this.t;this.g=n.gravity*this.gravityScale,this.frictionScale=1,this.accelScale=1,this.speedScale=1,this.bounce=0,this.beltX=0,this.beltZ=0;let r=this.level.zones;if(!r)return;let i=e.y+.1;for(let a=0;a<r.length;a++){let o=r[a];e.x<o.min[0]||e.x>o.max[0]||i<o.min[1]||i>o.max[1]||e.z<o.min[2]||e.z>o.max[2]||(o.gravityScale!==void 0&&(this.g=n.gravity*this.gravityScale*o.gravityScale),e.grounded&&(o.frictionScale!==void 0&&(this.frictionScale=o.frictionScale),o.accelScale!==void 0&&(this.accelScale=o.accelScale),o.speedScale!==void 0&&(this.speedScale=o.speedScale),o.conveyor&&(this.beltX=o.conveyor[0],this.beltZ=o.conveyor[1])),o.bounce&&(this.bounce=o.bounce),o.damagePerSecond&&this.damage(e,o.damagePerSecond*t))}}damage(e,t){t<=0||(this.onDamage?this.onDamage(e,t):(e.health-=t,e.lastDamage=t,e.events|=vp.Damage,e.health<=0&&this.respawn(e)))}respawn(e){let t=this.level.spawn;e.x=t.pos[0],e.y=t.pos[1],e.z=t.pos[2],e.vx=e.vy=e.vz=0,e.yaw=t.yaw,e.pitch=0,e.grounded=!0,e.gnx=0,e.gny=1,e.gnz=0,e.health=100,e.peakY=e.y,e.mantling=!1,e.harpoon=!1,e.sliding=!1,e.crouched=!1,e.height=this.t.standHeight,e.blink=0,e.teleported=!0,e.events|=vp.Respawn}tryMantle(e,t,n){let r=this.t,i=this.world,a=this.hit,o=r.radius,s=e.y+.1;if(!i.raycast(e.x,s,e.z,t,0,n,o+.7,a)||Math.abs(a.ny)>.3)return!1;let c=a.distance,l=e.x+t*(c+o+.05),u=e.z+n*(c+o+.05),d=e.y+r.mantleMaxHeight+.02;if(!i.raycast(l,d,u,0,-1,0,r.mantleMaxHeight-.2,a)||a.ny<r.walkableNormalY)return!1;let f=a.y;if(f-e.y<.2)return!1;let p=this.q.set(l,f+.02,u),m=r.standHeight;return i.overlapsCapsule(p,o,m,.02)&&(m=r.crouchHeight,i.overlapsCapsule(p,o,m,.02))||(this.p.set(e.x,f+.02,e.z),i.overlapsCapsule(this.p,o,r.crouchHeight,.02))?!1:(e.mantling=!0,e.mantleT=0,e.mfx=e.x,e.mfy=e.y,e.mfz=e.z,e.mtx=l,e.mty=f+.02,e.mtz=u,e.mantleExit=Math.min(Math.hypot(e.vx,e.vz),r.runSpeed)*.6+1.5,e.height=m,e.crouched=m<r.standHeight,e.sliding&&this.endSlide(e),e.vx=e.vy=e.vz=0,e.events|=vp.Mantle,!0)}stepMantle(e,t){let n=this.t;e.mantleT+=t;let r=Math.min(1,e.mantleT/n.mantleDuration),i=1-(1-Math.min(1,r*1.6))**2,a=r*r;if(e.x=e.mfx+(e.mtx-e.mfx)*a,e.y=e.mfy+(e.mty-e.mfy)*i,e.z=e.mfz+(e.mtz-e.mfz)*a,r>=1){e.mantling=!1,e.grounded=!0,e.airTime=0,e.coyote=!0,e.doubleJumpUsed=!1,e.wallDodgeUsed=!1,e.airJumps=e.airJumpsMax,e.peakY=e.y;let t=e.mtx-e.mfx,n=e.mtz-e.mfz,r=Math.hypot(t,n)||1;e.vx=t/r*e.mantleExit,e.vz=n/r*e.mantleExit,e.vy=0}}updateHarpoon(e,t,n){let r=this.t,i=this.harpoonOnFire&&cu(t,K.Fire)||e.hookHeld;if(!e.harpoon){if(!this.harpoonOnFire)return;lu(t,K.Fire)&&this.attachHarpoon(e);return}if(!i){this.releaseHarpoon(e);return}let a=e.x,o=e.y+e.height*.6,s=e.z,c=e.hax-a,l=e.hay-o,u=e.haz-s,d=Math.hypot(c,l,u);if(d<1.2)this.releaseHarpoon(e);else{if(c/=d,l/=d,u/=d,e.rope=Math.max(r.harpoonMinRope,Math.min(e.rope,d)-r.harpoonReel*n),e.vx+=c*r.harpoonPull*n,e.vy+=l*r.harpoonPull*n,e.vz+=u*r.harpoonPull*n,d>e.rope){let t=e.vx*c+e.vy*l+e.vz*u;t<0&&(e.vx-=c*t,e.vy-=l*t,e.vz-=u*t)}e.grounded&&l>.15&&(e.grounded=!1,e.coyote=!1,e.sliding&&this.endSlide(e))}}grapple(e){return this.attachHarpoon(e),e.harpoon}ungrapple(e){e.hookHeld=!1,this.releaseHarpoon(e)}attachHarpoon(e){let t=this.t,n=e.x,r=e.y+e.height-.18,i=e.z,a=Math.cos(e.pitch),o=-Math.sin(e.yaw)*a,s=Math.sin(e.pitch),c=-Math.cos(e.yaw)*a,l=Math.cos(t.harpoonAnchorConeDeg*Math.PI/180),u=-1,d=l,f=this.level.anchors;for(let e=0;e<f.length;e++){let a=f[e].pos,l=a[0]-n,p=a[1]-r,m=a[2]-i,h=Math.hypot(l,p,m);if(h>t.harpoonRange||h<1.5)continue;let g=(l*o+p*s+m*c)/h;g>d&&this.world.lineOfSight(n,r,i,a[0],a[1],a[2],this.hit)&&(u=e,d=g)}if(u>=0){let t=f[u].pos;e.hax=t[0],e.hay=t[1],e.haz=t[2]}else if(this.world.raycast(n,r,i,o,s,c,t.harpoonRange*.75,this.hit))e.hax=this.hit.x,e.hay=this.hit.y,e.haz=this.hit.z;else return;e.harpoon=!0,e.rope=Math.hypot(e.hax-n,e.hay-r,e.haz-i),e.events|=vp.HarpoonAttach}releaseHarpoon(e){if(!e.harpoon)return;e.harpoon=!1,e.hookHeld=!1;let t=Math.hypot(e.vx,e.vy,e.vz);if(t>10&&!e.grounded){let n=Math.min(this.t.harpoonSlingshot,35/t);e.vx*=n,e.vy*=n,e.vz*=n}e.events|=vp.HarpoonRelease}harpoonTarget(e){if(!this.harpoonOnFire)return-1;let t=this.t,n=e.x,r=e.y+e.height-.18,i=e.z,a=Math.cos(e.pitch),o=-Math.sin(e.yaw)*a,s=Math.sin(e.pitch),c=-Math.cos(e.yaw)*a,l=Math.cos(t.harpoonAnchorConeDeg*Math.PI/180),u=-1,d=l;return this.level.anchors.forEach((e,a)=>{let l=e.pos,f=l[0]-n,p=l[1]-r,m=l[2]-i,h=Math.hypot(f,p,m);if(h>t.harpoonRange||h<1.5)return;let g=(f*o+p*s+m*c)/h;g>d&&(u=a,d=g)}),u}updateBlink(e,t,n){let r=this.t;if(lu(t,K.Blink)){if(e.blink===0){if(e.blinkCooldownT<=0){let t=Math.cos(e.pitch),n=-Math.sin(e.yaw)*t,i=Math.sin(e.pitch),a=-Math.cos(e.yaw)*t,o=e.y+e.height-.18;e.blink=1,e.blinkT=0,e.bx=e.x+n*.5,e.by=o+i*.5,e.bz=e.z+a*.5,e.bvx=n*r.blinkThrowSpeed+e.vx*.5,e.bvy=i*r.blinkThrowSpeed+2+Math.max(0,e.vy)*.5,e.bvz=a*r.blinkThrowSpeed+e.vz*.5,e.events|=vp.BlinkThrow}}else this.blinkTeleport(e)}if(e.blink!==0){if(e.blinkT+=n,e.blinkT>r.blinkLifetime)e.blink=0;else if(e.blink===1){let t=r.gravity,i=e.bx+e.bvx*n,a=e.by+e.bvy*n-.5*t*n*n,o=e.bz+e.bvz*n,s=i-e.bx,c=a-e.by,l=o-e.bz,u=Math.hypot(s,c,l);u>1e-6&&this.world.raycast(e.bx,e.by,e.bz,s,c,l,u,this.hit)?(e.blink=2,e.bx=this.hit.x+this.hit.nx*.12,e.by=this.hit.y+this.hit.ny*.12,e.bz=this.hit.z+this.hit.nz*.12,e.bny=this.hit.ny):(e.bx=i,e.by=a,e.bz=o,e.bvy-=t*n,e.by<this.level.killY&&(e.blink=0))}}}blinkTeleport(e){let t=this.t,n=this.q;e.blink===2&&e.bny>=.5?n.set(e.bx,e.by-.1,e.bz):n.set(e.bx,e.by-e.height*.5,e.bz),this.world.resolveCapsule(n,t.radius,e.height,null),this.world.overlapsCapsule(n,t.radius,e.height,.03)?e.events|=vp.BlinkFail:(e.x=n.x,e.y=n.y,e.z=n.z,e.peakY=e.y,e.blink=0,e.blinkCooldownT=t.blinkCooldown,e.mantling=!1,e.harpoon&&this.releaseHarpoon(e),e.teleported=!0,e.events|=vp.BlinkTeleport)}triggers(e,t,n,r){let i=this.t,a=this.level;e.nearPads=0;for(let t=0;t<a.pads.length;t++){let n=a.pads[t],r=e.x-n.pos[0],i=e.z-n.pos[2],o=e.y-n.pos[1],s=r*r+i*i;s<64&&Math.abs(o)<3&&(e.nearPads|=1<<t),e.padCooldownT>0||e.mantling||s<1.3*1.3&&o>=-.05&&o<=1.2&&e.vy<=1&&(e.x=n.pos[0],e.z=n.pos[2],hp(e.x,e.y,e.z,n.target,n.apex,this.g,this.launch),e.vx=this.launch.vx,e.vy=this.launch.vy,e.vz=this.launch.vz,e.grounded=!1,e.coyote=!1,e.sliding&&this.endSlide(e),e.padCooldownT=.4,e.usedPads|=1<<t,e.events|=vp.Pad)}if(e.ringCooldownT<=0){let o=e.height*.55;for(let s of a.rings){let a=_p(t,n+o,r,e.x,e.y+o,e.z,s.pos,s.axis,s.radius);if(a!==0){e.vx+=s.axis[0]*a*i.boostRingImpulse,e.vy+=s.axis[1]*a*i.boostRingImpulse,e.vz+=s.axis[2]*a*i.boostRingImpulse,s.axis[1]*a>.2&&(e.grounded=!1,e.coyote=!1),e.ringCooldownT=.3,e.events|=vp.Ring;break}}}if(e.teleCooldownT<=0)for(let t of a.teleporters){let n=e.x-t.pos[0],r=e.z-t.pos[2],i=e.y-t.pos[1];if(n*n+r*r<1.1*1.1&&i>=-.1&&i<=2.4){let n=t.exitYaw-e.yaw,r=Math.cos(n),i=Math.sin(n),a=e.vx*r+e.vz*i,o=-e.vx*i+e.vz*r;e.vx=a,e.vz=o,e.yaw=t.exitYaw,e.x=t.exit[0],e.y=t.exit[1],e.z=t.exit[2],e.peakY=e.y,e.teleCooldownT=.5,e.teleported=!0,e.mantling=!1,e.harpoon&&this.releaseHarpoon(e),e.events|=vp.Teleport;break}}e.y<a.killY&&(this.onFellOut?this.onFellOut(e):this.respawn(e))}},Sp={Drone:0,Turret:1,Brute:2,Stalker:3,Sniper:4,MineLayer:5,Construct:6},Cp={[Sp.Drone]:{name:`Drone`,health:22,armor:0,weapon:H.Tally,dmgScale:.3,hitScale:.8,height:.9,anchored:!1,flyer:!0,heavy:!1,frontShield:0,speed:10,aimError:7,turnRate:300,range:26,cost:1,score:50},[Sp.Turret]:{name:`Turret Pod`,health:120,armor:0,weapon:H.Buzzhound,dmgScale:.3,hitScale:1.2,height:1.6,anchored:!0,flyer:!1,heavy:!0,frontShield:.85,speed:0,aimError:4,turnRate:70,range:40,cost:2,score:120},[Sp.Brute]:{name:`Shield Brute`,health:260,armor:0,weapon:H.Doorbreaker,dmgScale:.45,hitScale:1.35,height:2.3,anchored:!1,flyer:!1,heavy:!0,frontShield:.75,speed:.6,aimError:5,turnRate:120,range:9,cost:3,score:200},[Sp.Stalker]:{name:`Blink Stalker`,health:80,armor:0,weapon:H.Gauntlet,dmgScale:.6,hitScale:1,height:1.8,anchored:!1,flyer:!1,heavy:!1,frontShield:0,speed:.9,aimError:3,turnRate:400,range:3,cost:2,score:150},[Sp.Sniper]:{name:`Sniper Spire`,health:90,armor:0,weapon:H.PrismRail,dmgScale:.35,hitScale:1.1,height:3,anchored:!0,flyer:!1,heavy:!0,frontShield:0,speed:0,aimError:1.5,turnRate:60,range:90,cost:2.5,score:160},[Sp.MineLayer]:{name:`Mine Layer`,health:70,armor:0,weapon:H.Tally,dmgScale:.25,hitScale:1,height:1.5,anchored:!1,flyer:!1,heavy:!1,frontShield:0,speed:.7,aimError:9,turnRate:160,range:20,cost:1.5,score:100},[Sp.Construct]:{name:`Foreman's Construct`,health:2600,armor:0,weapon:H.PrismRail,dmgScale:.35,hitScale:7,height:11,anchored:!0,flyer:!1,heavy:!0,frontShield:0,speed:0,aimError:2,turnRate:50,range:120,cost:0,score:5e3}};function wp(e,t,n,r,i,a,o){let s=Cp[n];e.loadout(t),t.enemy=n,t.name=s.name,t.team=1,t.bot=!0,t.noRespawn=!0,t.anchored=s.anchored,t.flyer=s.flyer,t.heavy=s.heavy,t.hitScale=s.hitScale,t.frontShield=s.frontShield,t.dmgScale=s.dmgScale,t.owned=1<<s.weapon,t.ammo[s.weapon]=9999,t.weapon=t.switchTo=s.weapon,t.switchT=0,t.charge=-1,t.s.health=s.health,t.armor=s.armor,t.s.height=s.height,t.s.x=r,t.s.y=i,t.s.z=a,t.s.vx=t.s.vy=t.s.vz=0,t.s.yaw=o,t.s.pitch=0,t.s.grounded=!s.flyer,t.alive=!0,t.deadT=0,t.protectT=0,t.lastAttacker=-1,Object.assign(t.prev,t.s)}var Tp=su(K.Fire),Ep=Math.PI/180,Dp=class{f;rng;nav;path={nodes:[],kinds:[]};pi=0;repathT=0;fireHeld=!1;orbit=1;blinkT=0;tellT=-1;mineT=0;errYaw=0;errPitch=0;errT=0;constructor(e,t,n){this.f=e,this.rng=t,this.nav=n}reset(){this.path={nodes:[],kinds:[]},this.pi=0,this.repathT=0,this.fireHeld=!1,this.orbit=this.rng.chance(.5)?1:-1,this.blinkT=3+this.rng.range(0,3),this.tellT=-1,this.mineT=2+this.rng.range(0,2),this.errT=0}think(e,t,n,r,i){let a=this.f,o=a.s,s=Cp[a.enemy];if(t.moveX=t.moveY=t.lookYaw=t.lookPitch=0,t.held=t.pressed=t.released=0,t.dodgeX=t.dodgeY=0,t.weapon=0,!a.alive||!r||!r.alive){a.flyer&&(o.vx=o.vy=o.vz=0),this.release(t);return}let c=r.s.x,l=r.s.y+r.s.height*.55,u=r.s.z,d=o.x,f=o.y+o.height*.8,p=o.z,m=c-d,h=l-f,g=u-p,_=Math.hypot(m,h,g)||1,v=Math.hypot(m,g)||1,y=e.world.lineOfSight(d,f,p,c,l,u,e.hit);this.errT-=n,this.errT<=0&&(this.errT=.6,this.errYaw=this.rng.range(-1,1)*s.aimError*Ep,this.errPitch=this.rng.range(-1,1)*s.aimError*.5*Ep);let b=Math.atan2(-m,-g)+this.errYaw,x=Math.atan2(h,v)+this.errPitch,S=b-o.yaw;S=Math.atan2(Math.sin(S),Math.cos(S));let C=s.turnRate*Ep*n;t.lookYaw=Math.max(-C,Math.min(C,S)),t.lookPitch=Math.max(-C,Math.min(C,x-o.pitch)),a.flyer&&(o.yaw+=t.lookYaw,o.pitch+=t.lookPitch);let w=Math.abs(S)<8*Ep,T=0,E=0;switch(a.enemy){case Sp.Drone:{let e=7.5,t=-g/v,i=m/v,a=(v-e)/e,c=m/v*a*s.speed+t*this.orbit*s.speed*.8,l=g/v*a*s.speed+i*this.orbit*s.speed*.8,u=(r.s.y+3-o.y)*2,d=Math.hypot(c,l);d>s.speed&&(c*=s.speed/d,l*=s.speed/d);let f=Math.min(1,n*4);o.vx+=(c-o.vx)*f,o.vy+=(Math.max(-6,Math.min(6,u))-o.vy)*f,o.vz+=(l-o.vz)*f;break}case Sp.Brute:case Sp.MineLayer:case Sp.Stalker:{let t=a.enemy===Sp.MineLayer?12:1.5;y&&v<25?v>t&&(T=m/v,E=g/v):this.follow(e,r,n,(e,t)=>{T=e,E=t}),a.enemy===Sp.Stalker&&(this.blinkT-=n,this.tellT>=0?(this.tellT-=n,this.tellT<0&&(i.blink(a),this.blinkT=5+this.rng.range(0,3))):this.blinkT<=0&&v<30&&v>4&&(this.tellT=.8,i.tell(a))),a.enemy===Sp.MineLayer&&(this.mineT-=n,this.mineT<=0&&o.grounded&&(this.mineT=3,i.mine(a)));break}}if(T||E){let e=-Math.sin(o.yaw),n=-Math.cos(o.yaw);t.moveY=(T*e+E*n)*s.speed,t.moveX=(T*-n+E*e)*s.speed}let D=_<s.range;if(a.weapon===H.PrismRail){let n=a.charge>=e.t.rail.chargeTime+.9;y&&D&&!n?this.hold(t):this.release(t)}else a.weapon===H.Gauntlet?y&&_<3&&w?this.tap(t):this.release(t):y&&D&&w?this.hold(t):this.release(t)}follow(e,t,n,r){let i=this.nav;if(!i)return;let a=this.f.s;if(this.repathT-=n,this.repathT<=0||this.pi>=this.path.nodes.length){this.repathT=1;let e=i.index.nearest(a.x,a.y,a.z),n=i.index.nearest(t.s.x,t.s.y,t.s.z);this.path=e>=0&&n>=0?i.path(e,n):{nodes:[],kinds:[]},this.pi=1}if(this.pi>=this.path.nodes.length)return;let o=this.path.nodes[this.pi],s=i.nav.x(o)-a.x,c=i.nav.z(o)-a.z,l=Math.hypot(s,c);l<.8?this.pi++:r(s/l,c/l)}hold(e){e.held|=Tp,this.fireHeld||(e.pressed|=Tp),this.fireHeld=!0}release(e){this.fireHeld&&(e.released|=Tp),this.fireHeld=!1}tap(e){this.fireHeld?this.release(e):this.hold(e)}},Op={SegmentStart:0,SegmentClear:1,StalkerTell:2,Blink:3,MineArmed:4,MineBoom:5,BossPhase:6,Victory:7,Wave:8,BossStart:9},kp={pool:18,maxAlive:14,base:3,perSegment:1,waves:2,wavesLate:3,nextWaveAt:1,waveTimeout:28,spawnMinDist:10,clearBonus:500,deathPenalty:250,parSpeed:6,parPerWave:22,parBoss:80,parBonus:20,mineRadius:3.5,mineDamage:45,mineTrigger:2.2,mineChain:4.5,bossRocketEvery:6,bossRocketDamage:14,bossDronesEvery:16,relocateAfter:15,calmRegen:10},Ap=.45,jp=class{sys;world;level;setup;nav;rng;t;segments=[];current=0;unlocked=0;time=0;par=0;style=0;score=0;kills=0;deaths=0;done=!1;assisted=!1;boss=null;bossPhase=0;intensity=1;enemies=[];brains=[];mines=[];checkpoint;deathTimes=[];bossRocketT=0;bossDroneT=0;bossRemix=null;blocked;navVersion=0;hero;constructor(e,t,n,r,i,a,o,s=kp){this.sys=e,this.world=t,this.level=n,this.setup=r,this.nav=i,this.rng=a,this.t=s,this.hero=e.fighters[0],this.hero.team=0;let c=r.spaces.filter(e=>e.spine>=0).sort((e,t)=>e.spine-t.spine);for(let e of c)this.segments.push({space:e,floorY:e.level*4,cx:(e.x0+e.w/2)*4,cz:(e.z0+e.d/2)*4,seals:[],sealEdges:[],wave:0,waves:e.spine<2?s.waves:s.wavesLate,started:!1,cleared:!1,waveT:0});this.blocked=new Uint8Array(i?i.nav.cost.length:0),this.buildSeals(),this.checkpoint={pos:[this.hero.s.x,this.hero.s.y,this.hero.s.z],yaw:this.hero.s.yaw,node:-1,team:0},e.spawnFor=e=>e===this.hero?this.checkpoint:null;for(let t=0;t<s.pool;t++){let t=e.addFighter(`enemy`,1,!0,bp(n,o));t.alive=!1,t.noRespawn=!0,t.enemy=Sp.Drone,t.s.y=-1e3,this.enemies.push(t),this.brains.push(new Dp(t,a,i))}for(let e=0;e<24;e++)this.mines.push({active:!1,x:0,y:0,z:0,armT:0,owner:-1,boom:-1});this.reach=this.mutualFrom(this.nav?this.nav.index.nearest(this.hero.s.x,this.hero.s.y,this.hero.s.z):-1),this.par=this.computePar(),this.rebuildBlocked()}get multiplier(){return 1+this.style/25}get segmentCount(){return this.segments.length}get alive(){let e=0;for(let t of this.enemies)t.alive&&e++;return e}buildSeals(){let e=this.segments;for(let t=1;t<e.length;t++){let n=e[t],r=n.space;for(let e of this.setup.connectors)for(let t of[e.cells[0],e.cells[e.cells.length-1]]){if(!t)continue;let e=t.i>=r.x0&&t.i<r.x0+r.w,i=t.k>=r.z0&&t.k<r.z0+r.d,a=(t.i===r.x0-1||t.i===r.x0+r.w)&&i,o=(t.k===r.z0-1||t.k===r.z0+r.d)&&e;if(!a&&!o)continue;let s=t.level*4,c=t.ramp?s-4-.2:s-.2,l={active:!0,gate:!0,min:[t.i*4,c,t.k*4],max:[(t.i+1)*4,s+4-.3,(t.k+1)*4]};this.world.movers.push(l),n.seals.push(l)}if(this.nav){let e=this.nav.nav;for(let t=0;t<e.cost.length;t++){let r=e.edges[t*3],i=e.edges[t*3+1];for(let a=0;a<=8;a++){let o=a/8,s=e.x(r)+(e.x(i)-e.x(r))*o,c=e.y(r)+(e.y(i)-e.y(r))*o+.9,l=e.z(r)+(e.z(i)-e.z(r))*o;if(n.seals.some(e=>s>e.min[0]-Ap&&s<e.max[0]+Ap&&l>e.min[2]-Ap&&l<e.max[2]+Ap&&c>e.min[1]&&c<e.max[1])){n.sealEdges.push(t);break}}}}}}reach;mutualFrom(e){let t=this.nav;if(!t||e<0)return new Uint8Array;let n=t.nav,r=n.count,i=new Uint8Array(r),a=new Uint8Array(r),o=Array.from({length:r},()=>[]);for(let e=0;e<n.cost.length;e++)o[n.edges[e*3+1]].push(e);let s=(t,r)=>{let i=[e];for(t[e]=1;i.length;){let e=i.pop();for(let a of r?n.out[e]:o[e]){let e=n.edges[a*3+ +!!r];t[e]||(t[e]=1,i.push(e))}}};s(i,!0),s(a,!1);for(let e=0;e<r;e++)i[e]=i[e]&a[e];return i}computePar(){let e=this.t,t=e.parBoss;for(let n=0;n<this.segments.length;n++){let r=this.segments[n];if(n>0){let i=this.segments[n-1];t+=Math.hypot(r.cx-i.cx,r.cz-i.cz)*1.4/e.parSpeed}n<this.segments.length-1&&(t+=r.waves*e.parPerWave)}return Math.round(t)}rebuildBlocked(){this.blocked.fill(0);for(let e of this.segments)if(e.seals.some(e=>e.active))for(let t of e.sealEdges)this.blocked[t]=1;this.navVersion++,this.nav?.setBlocked(this.blocked)}setCheckpoint(e){let t=this.hero.s,n=this.nav?this.nearestReachable(t.x,t.y,t.z,e.space.id):-1,r=this.nav?.nav,i=r&&n>=0?r.x(n):t.x,a=r&&n>=0?r.y(n)+.05:t.y,o=r&&n>=0?r.z(n):t.z;this.checkpoint={pos:[i,a,o],yaw:Math.atan2(-(e.cx-i),-(e.cz-o)),node:n,team:0}}objective(){if(!this.nav)return-1;let e=this.hero.s,t=null,n=1/0;for(let r of this.enemies){if(!r.alive||r===this.boss)continue;let i=Math.hypot(r.s.x-e.x,r.s.y-e.y,r.s.z-e.z);i<n&&(n=i,t=r)}if(t){let e=this.vantage(t);if(e>=0)return e}let r=Math.min(this.unlocked,this.segments.length-1),i=this.segments[this.current],a=i.started&&!i.cleared?i:this.segments[r];return this.nearestReachable(a.cx,a.floorY,a.cz,a.space.id)}vantageFor=-1;vantageNode=-1;vantageT=0;vantage(e){if(this.vantageFor===e.id&&this.time-this.vantageT<1&&this.vantageNode>=0)return this.vantageNode;let t=this.nav.nav,n=this.hero.s,r=e.s.y+e.s.height*.6,i=-1,a=1/0;for(let o=0;o<t.count;o++){if(!this.reach[o])continue;let s=t.x(o)-e.s.x,c=t.z(o)-e.s.z;if(s*s+c*c>625)continue;let l=(t.x(o)-n.x)**2+(t.y(o)-n.y)**2+(t.z(o)-n.z)**2;l>=a||this.world.lineOfSight(t.x(o),t.y(o)+1.6,t.z(o),e.s.x,r,e.s.z,this.sys.hit)&&(a=l,i=o)}return i<0&&(i=this.nearestReachable(e.s.x,e.flyer?e.s.y-3:e.s.y,e.s.z,-1)),this.vantageFor=e.id,this.vantageNode=i,this.vantageT=this.time,i}nearestReachable(e,t,n,r){let i=this.nav.nav,a=-1,o=1/0;for(let s=0;s<i.count;s++){if(!this.reach[s]||r>=0&&this.setup.nodeSpace[s]!==r)continue;let c=(i.x(s)-e)**2+4*(i.y(s)-t)**2+(i.z(s)-n)**2;c<o&&(o=c,a=s)}return a>=0?a:this.nav.index.nearest(e,t,n)}think(e,t){let n=this.hero;for(let r=0;r<this.enemies.length;r++){let i=this.enemies[r],a=e[i.id];this.brains[r].think(this.sys,a,t,i.alive?n:null,this.hooks)}}hooks={mine:e=>this.layMine(e),tell:e=>this.sys.emit(W.Gauntlet,e.id,this.hero.id,0,Op.StalkerTell,0,e.s.x,e.s.y+1,e.s.z),blink:e=>this.blink(e)};step(e,t){if(!t||this.done)return;let n=this.sys,r=this.hero,i=this.t;this.time+=e;for(let e=0;e<n.eventCount;e++){let t=n.events[e];if(t.type===W.Frag){let e=n.fighters[t.b];if(e.enemy>=0&&e!==r&&t.a===r.id){this.kills++;let n=6;t.flags&tu.Air&&(n+=10),t.value>1&&(n+=8*(t.value-1)),this.style=Math.min(100,this.style+n),this.score+=Math.round(Cp[e.enemy].score*this.multiplier)}e===r&&(this.deaths++,this.deathTimes.push(this.time),this.style=Math.max(0,this.style-30),this.score-=i.deathPenalty),e===this.boss&&this.victory()}else t.type===W.Hit&&t.b===r.id&&t.a!==r.id&&(this.style=Math.max(0,this.style-t.value*.2))}if(this.done)return;if(r.alive){let t=Math.hypot(r.s.vx,r.s.vz);this.style+=(t>7?5:t<1.5?-10:-2)*e,this.style=Math.max(0,Math.min(100,this.style))}if(r.alive){let t=r.s.x,a=r.s.y+r.s.height*.9,o=r.s.z;for(let r=0;r<this.enemies.length;r++){let s=this.enemies[r];!s.alive||s===this.boss?(this.hidden[r]=0,this.quiet[r]=0,this.moves[r]=0,this.lastHp[r]=0):(s.s.health<this.lastHp[r]||this.lastHp[r]<=0?(this.quiet[r]=0,this.moves[r]=0):(this.quiet[r]+=e)>i.relocateAfter*2&&(this.quiet[r]=0,++this.moves[r]>2?this.sys.damage(s,-1,1e6,H.Tally):this.relocate(s)),this.lastHp[r]=s.alive?s.s.health:0,s.alive&&(this.world.lineOfSight(t,a,o,s.s.x,s.s.y+s.s.height*.6,s.s.z,n.hit)?this.hidden[r]=0:(this.hidden[r]+=e)>i.relocateAfter&&(this.relocate(s)||this.hidden[r]>i.relocateAfter*2)&&(this.hidden[r]>i.relocateAfter*2&&s.alive&&this.sys.damage(s,-1,1e6,H.Tally),this.hidden[r]=0)))}}if(r.alive&&r.s.grounded&&this.nav&&this.reach.length){let t=this.nav.index.nearest(r.s.x,r.s.y,r.s.z);if(t>=0&&!this.reach[t]){if((this.offCourseT+=e)>4){this.offCourseT=0;let e=this.checkpoint.pos;n.emit(W.Gauntlet,r.id,r.id,0,Op.Blink,0,r.s.x,r.s.y+1,r.s.z,e[0],e[1]+1,e[2]),r.s.x=r.prev.x=e[0],r.s.y=r.prev.y=e[1],r.s.z=r.prev.z=e[2],r.s.vx=r.s.vy=r.s.vz=0}}else this.offCourseT=0}for(r.alive&&this.alive===0&&r.s.health<100&&(r.s.health=Math.min(100,r.s.health+i.calmRegen*e));this.deathTimes.length&&this.time-this.deathTimes[0]>60;)this.deathTimes.shift();let a=1;r.s.health<40&&(a-=.25),a-=.15*this.deathTimes.length;let o=this.parAt(this.current);if(this.time<o*.8?a+=.2:this.time>o*1.4&&(a-=.1),this.intensity=Math.max(.6,Math.min(1.4,a)),r.alive){for(let e=this.current+1;e<=this.unlocked&&e<this.segments.length;e++)if(this.inside(r,this.segments[e])){this.current=e,this.setCheckpoint(this.segments[e]);break}}let s=this.segments[this.current];if(!s.started&&(this.current===0||this.inside(r,s))&&this.startSegment(s),s.started&&!s.cleared){if(this.current===this.segments.length-1)this.stepBoss(e);else{s.waveT+=e;let t=this.alive;s.wave<s.waves&&(t<=i.nextWaveAt||s.waveT>=i.waveTimeout)?this.spawnWave(s):s.wave>=s.waves&&t===0&&this.clearSegment(s)}}this.stepMines(e),this.bossRemix?.step(e)}parAt(e){let t=0;for(let n=0;n<e&&n<this.segments.length;n++){let e=this.segments[n];t+=e.waves*this.t.parPerWave;let r=this.segments[n+1];r&&(t+=Math.hypot(r.cx-e.cx,r.cz-e.cz)*1.4/this.t.parSpeed)}return Math.max(30,t)}inside(e,t){let n=t.space,r=e.s.x/4,i=e.s.z/4;return r>n.x0&&r<n.x0+n.w&&i>n.z0&&i<n.z0+n.d&&e.s.y>t.floorY-4&&e.s.y<t.floorY+(n.storeys+2)*4}startSegment(e){e.started=!0,e.waveT=0;let t=this.segments.indexOf(e);this.sys.emit(W.Gauntlet,-1,-1,t,Op.SegmentStart,0,e.cx,e.floorY,e.cz),t===this.segments.length-1&&this.startBoss(e)}clearSegment(e){e.cleared=!0;let t=this.segments.indexOf(e);this.score+=this.t.clearBonus;let n=this.rng.int(0,7),r=this.hero;r.perm[n]=Math.min(9,r.perm[n]+1),this.sys.emit(W.Gauntlet,r.id,-1,t,Op.SegmentClear,n,e.cx,e.floorY,e.cz),this.sys.emit(W.Mod,r.id,-1,r.switchTo,n,1,r.s.x,r.s.y,r.s.z);let i=this.segments[t+1];if(i){this.unlocked=Math.max(this.unlocked,t+1);for(let e of i.seals)e.active=!1;this.rebuildBlocked(),this.clearRoute(e,i)}}clearRoute(e,t){let n=this.nav;if(!n)return;let r=this.nearestReachable(e.cx,e.floorY,e.cz,e.space.id),i=this.nearestReachable(t.cx,t.floorY,t.cz,t.space.id);if(r<0||i<0||n.path(r,i).nodes.length)return;n.setBlocked(null);let a=n.path(r,i),o=n.nav;for(let e=0;e+1<a.nodes.length;e++){let t=a.nodes[e],n=a.nodes[e+1];for(let e of o.out[t])if(o.edges[e*3+1]===n){for(let t of this.segments)if(t.sealEdges.includes(e))for(let e of t.seals)e.active=!1}}this.rebuildBlocked()}weights(e,t){let n=e.space.type,r=[3,1,1,+(t>=2),1,1];return n===`tower`||n===`shaft`?(r[1]=3,r[4]=2.5):n===`field`||n===`ring`?(r[0]=5,r[4]=1.5):(n===`atrium`||n===`corridor`)&&(r[2]=2.5,r[5]=2.5),t===0&&(r[2]=0,r[4]=.5),r}spawnWave(e){let t=this.t,n=this.segments.indexOf(e);e.wave++,e.waveT=0;let r=(t.base+t.perSegment*n)*this.intensity,i=this.weights(e,n),a=i.reduce((e,t)=>e+t,0),o=0;for(let t=0;t<20&&r>.5;t++){let t=this.rng.range(0,a),n=0;for(;n<i.length-1&&(t-=i[n],!(t<=0));n++);let s=Cp[n].cost;if(s>r+.5)continue;let c=n===Sp.Drone?3:1;for(let t=0;t<c;t++)this.spawnEnemy(e,n)&&o++;r-=s}this.sys.emit(W.Gauntlet,-1,-1,n,Op.Wave,e.wave,e.cx,e.floorY,e.cz)}spawnEnemy(e,t,n){if(this.alive>=this.t.maxAlive)return null;let r=this.enemies.findIndex(e=>!e.alive&&e.deadT>.5),i=r>=0?r:this.enemies.findIndex(e=>!e.alive&&e.s.y===-1e3);if(i<0)return null;let a=this.enemies[i],o=n??this.spawnPoint(e,t);if(!o)return null;let s=this.hero,c=Math.atan2(-(s.s.x-o[0]),-(s.s.z-o[2]));return wp(this.sys,a,t,o[0],o[1],o[2],c),this.brains[i].reset(),this.sys.emit(W.Respawn,a.id,-1,0,0,0,o[0],o[1],o[2]),a}spawnPoint(e,t){let n=this.nav,r=e.space,i=this.hero,a=[];if(n){let e=n.nav;for(let t=0;t<e.count;t++)this.setup.nodeSpace[t]===r.id&&this.reach[t]&&(Math.hypot(e.x(t)-i.s.x,e.z(t)-i.s.z)<this.t.spawnMinDist||a.push(t))}if(!a.length){let n=this.rng.range(0,Math.PI*2),i=Math.min(r.w,r.d)*4*.3;return[e.cx+Math.cos(n)*i,e.floorY+(t===Sp.Drone?3:.05),e.cz+Math.sin(n)*i]}let o=n.nav,s=a[this.rng.int(0,a.length-1)];if(Cp[t].anchored)for(let e=0;e<6;e++){let e=a[this.rng.int(0,a.length-1)];o.y(e)>o.y(s)&&(s=e)}return[o.x(s),o.y(s)+(t===Sp.Drone?3:.02),o.z(s)]}hidden=new Float32Array(64);quiet=new Float32Array(64);lastHp=new Float32Array(64);moves=new Uint8Array(64);offCourseT=0;relocate(e){let t=this.nav;if(!t)return!1;let n=t.nav,r=this.hero.s,i=this.segments[this.current].space,a=r.y+r.height*.9,o=e.flyer?3:.02,s=this.rng.int(0,n.count-1);for(let t=0;t<n.count;t++){let c=(s+t)%n.count;if(this.setup.nodeSpace[c]!==i.id||!this.reach[c])continue;let l=Math.hypot(n.x(c)-r.x,n.z(c)-r.z);if(!(l<this.t.spawnMinDist||l>30)&&this.world.lineOfSight(r.x,a,r.z,n.x(c),n.y(c)+o+.5,n.z(c),this.sys.hit))return this.sys.emit(W.Gauntlet,e.id,this.hero.id,0,Op.Blink,0,e.s.x,e.s.y+1,e.s.z,n.x(c),n.y(c)+1,n.z(c)),e.s.x=e.prev.x=n.x(c),e.s.y=e.prev.y=n.y(c)+o,e.s.z=e.prev.z=n.z(c),e.s.vx=e.s.vy=e.s.vz=0,!0}return!1}tmpP=new Float64Array(3);tmpV=new z;blink(e){let t=this.hero.s,n=-Math.sin(t.yaw),r=-Math.cos(t.yaw),i=[[-n,-r],[r,-n],[-r,n]],a=this.tmpP,o=this.tmpV;for(let[n,r]of i)if(a[0]=t.x+n*2.5,a[1]=t.y+.05,a[2]=t.z+r*2.5,o.set(a[0],a[1],a[2]),!this.world.overlapsCapsule(o,.4,e.s.height)&&this.world.lineOfSight(t.x,t.y+1,t.z,a[0],a[1]+1,a[2],this.sys.hit)){this.sys.emit(W.Gauntlet,e.id,this.hero.id,0,Op.Blink,0,e.s.x,e.s.y+1,e.s.z,a[0],a[1]+1,a[2]),e.s.x=e.prev.x=a[0],e.s.y=e.prev.y=a[1],e.s.z=e.prev.z=a[2],e.s.vx=e.s.vy=e.s.vz=0,e.s.yaw=Math.atan2(-(t.x-a[0]),-(t.z-a[2]));return}}layMine(e){let t=this.mines.find(e=>!e.active);t&&(t.active=!0,t.x=e.s.x,t.y=e.s.y,t.z=e.s.z,t.armT=.8,t.owner=e.id,t.boom=-1,this.sys.emit(W.Gauntlet,e.id,-1,0,Op.MineArmed,0,t.x,t.y,t.z))}stepMines(e){let t=this.sys,n=this.t,r=this.hero;for(let t of this.mines)t.active&&(t.armT>0?t.armT-=e:(t.boom<0&&r.alive&&Math.hypot(r.s.x-t.x,r.s.y-t.y,r.s.z-t.z)<n.mineTrigger&&(t.boom=t.owner),t.boom<0&&r.alive&&r.beam&&Math.hypot(r.beamX-t.x,r.beamY-t.y,r.beamZ-t.z)<2.5&&(t.boom=r.id)));for(let e of this.mines)if(!(!e.active||e.boom<0)){e.active=!1,t.emit(W.Gauntlet,e.boom,-1,0,Op.MineBoom,0,e.x,e.y,e.z),t.splash(e.x,e.y+.3,e.z,n.mineRadius,n.mineDamage,e.boom,H.ArcLance,6);for(let t of this.mines)t.active&&t.boom<0&&Math.hypot(t.x-e.x,t.y-e.y,t.z-e.z)<n.mineChain&&(t.boom=e.boom)}}startBoss(e){let t=this.spawnEnemyRaw(Sp.Construct,[e.cx,e.floorY+.5,e.cz]);t&&(this.boss=t,this.bossPhase=0,this.bossRocketT=3,this.bossDroneT=8,this.sys.emit(W.Gauntlet,t.id,-1,0,Op.BossStart,0,e.cx,e.floorY+6,e.cz),this.bossRemix=this.buildBossRisers(e))}spawnEnemyRaw(e,t){let n=this.enemies.findIndex(e=>!e.alive);if(n<0)return null;let r=this.enemies[n];return wp(this.sys,r,e,t[0],t[1],t[2],0),this.brains[n].reset(),r}buildBossRisers(e){let t=[],n=e.floorY,r=Math.min(e.space.w,e.space.d)*4*.34,i=(e,t,r,i)=>!this.level.boxes.some(a=>a.min[0]<r&&a.max[0]>e&&a.min[2]<i&&a.max[2]>t&&a.min[1]<n+3&&a.max[1]>n+.05)&&!this.level.ramps.some(a=>a.min[0]<r&&a.max[0]>e&&a.min[2]<i&&a.max[2]>t&&a.min[1]<n+3&&a.max[1]>n+.05),a=(e,t)=>this.level.boxes.some(r=>Math.abs(r.max[1]-n)<.01&&e>=r.min[0]&&e<=r.max[0]&&t>=r.min[2]&&t<=r.max[2]);for(let o=0;o<8&&t.length<6;o++){let s=o/8*Math.PI*2+.3,c=e.cx+Math.cos(s)*r,l=e.cz+Math.sin(s)*r,u=1.6;i(c-u-.4,l-u-.4,c+u+.4,l+u+.4)&&[[-1.6,-1.6],[u,-1.6],[-1.6,u],[u,u]].every(([e,t])=>a(c+e,l+t))&&t.push({kind:Wl.Riser,min:[c-u,n-3,l-u],max:[c+u,n+2.2,l+u],travel:2.2,edges:[],nodes:[]})}if(!t.length)return null;let o=0,s=0;return t.forEach((e,t)=>t%2?s|=1<<t:o|=1<<t),new ru({elements:t,states:[0,o,s]},this.world,this.sys,{every:1e9,warn:0,moveTime:1.5},this.blocked.length)}get bossMovers(){return this.bossRemix?.movers??[]}stepBoss(e){let t=this.boss;if(!t||!t.alive)return;let n=this.hero,r=this.t,i=t.s.health/Cp[Sp.Construct].health,a=i<=1/3?2:+(i<=2/3);if(a!==this.bossPhase&&(this.bossPhase=a,this.bossRemix?.next(),this.sys.emit(W.Gauntlet,t.id,-1,0,Op.BossPhase,a,t.s.x,t.s.y+8,t.s.z)),n.alive){if(this.bossRocketT-=e,this.bossRocketT<=0){this.bossRocketT=r.bossRocketEvery/(1+a*.5);let e=3+a;for(let i=0;i<e;i++){let a=i/e*Math.PI*2+this.time,o=t.s.x+Math.cos(a)*3,s=t.s.z+Math.sin(a)*3,c=t.s.y+t.s.height,l=this.sys.spawnProjectile(U.Rocket,t.id,o,c,s,Math.cos(a)*6,12,Math.sin(a)*6,6,r.bossRocketDamage);l&&(l.target=n.id)}}if(this.bossDroneT-=e,this.bossDroneT<=0){this.bossDroneT=r.bossDronesEvery;let e=0;for(let t of this.enemies)t.alive&&t.enemy===Sp.Drone&&e++;for(let n=0;n<3&&e<6;n++,e++){let e=this.rng.range(0,Math.PI*2);this.spawnEnemy(this.segments[this.current],Sp.Drone,[t.s.x+Math.cos(e)*6,t.s.y+t.s.height*.7,t.s.z+Math.sin(e)*6])}}}}victory(){if(this.done)return;this.done=!0;let e=this.segments[this.segments.length-1];e.cleared=!0,this.time<this.par&&(this.score+=Math.round((this.par-this.time)*this.t.parBonus));for(let e of this.enemies)e.alive&&(e.alive=!1,e.deadT=0);for(let e of this.mines)e.active=!1;this.sys.emit(W.Gauntlet,this.hero.id,-1,0,Op.Victory,0,e.cx,e.floorY,e.cz)}skipSegment(){this.assisted=!0;let e=this.segments[this.current];for(let e of this.enemies)e.alive&&e!==this.boss&&(e.alive=!1,e.deadT=1);if(this.boss&&this.boss.alive){this.sys.damage(this.boss,this.hero.id,1e6,H.Tally),this.victory();return}e.started=!0,e.wave=e.waves,this.clearSegment(e);let t=this.segments[this.current+1];if(t&&this.nav){let e=this.nearestReachable(t.cx,t.floorY,t.cz,t.space.id),n=this.nav.nav,r=this.hero;e>=0&&r.alive&&(r.s.x=r.prev.x=n.x(e),r.s.y=r.prev.y=n.y(e)+.05,r.s.z=r.prev.z=n.z(e),r.s.vx=r.s.vy=r.s.vz=0)}}},Mp=24,Np=8,Pp=12,Fp=class{run;root=new Cn;mineMesh;mineMat=new Rr({color:8257386,toneMapped:!1});beams=[];beamMat=new Rr({color:0xff3a3a,transparent:!0,opacity:.6,blending:2,depthWrite:!1,toneMapped:!1});flashes=[];geos=[];m4=new Jt;q=new wt;v=new z;sc=new z;constructor(e){this.run=e;let t=new Hi(.35,.45,.18,10),n=new Bi(.04,.04,1).translate(0,0,.5),r=new Xi(1,12,8);this.geos.push(t,n,r),this.mineMesh=new ci(t,this.mineMat,Mp),this.mineMesh.count=0,this.mineMesh.frustumCulled=!1,this.root.add(this.mineMesh);for(let e=0;e<Np;e++){let e=new Xr(n,this.beamMat);e.visible=!1,this.beams.push(e),this.root.add(e)}for(let e=0;e<Pp;e++){let e=new Xr(r,new Rr({color:0xffffff,transparent:!0,blending:2,depthWrite:!1,toneMapped:!1}));e.visible=!1,this.flashes.push({mesh:e,t:0,life:0,size:1}),this.root.add(e)}}flash(e,t,n,r,i,a){let o=this.flashes[0];for(let e of this.flashes)if(e.t>=e.life){o=e;break}o.t=0,o.life=a,o.size=i,o.mesh.position.set(e,t,n),o.mesh.material.color.setHex(r),o.mesh.visible=!0}onEvent(e){if(e.type===W.Gauntlet)switch(e.value){case Op.StalkerTell:this.flash(e.x,e.y,e.z,0xb06aff,.9,.5);break;case Op.Blink:this.flash(e.x,e.y,e.z,0xb06aff,.7,.3),this.flash(e.x2,e.y2,e.z2,0xb06aff,1.1,.4);break;case Op.MineBoom:this.flash(e.x,e.y,e.z,8257386,this.run.t.mineRadius,.35);break;case Op.BossPhase:case Op.Victory:this.flash(e.x,e.y+5,e.z,0xff3af0,8,.8)}}update(e,t){let n=0,r=Math.sin(e*14)>0;for(let e of this.run.mines){if(!e.active||n>=Mp)continue;let t=e.armT>0?.8:r?1.15:1;this.m4.makeScale(t,1,t).setPosition(e.x,e.y+.09,e.z),this.mineMesh.setMatrixAt(n++,this.m4)}this.mineMesh.count=n,this.mineMesh.instanceMatrix.needsUpdate=!0;let i=0,a=this.run.hero.s;for(let e of this.run.enemies){if(i>=Np)break;if(!e.alive||e.enemy!==Sp.Sniper||e.charge<0)continue;let t=e.s,n=Math.cos(t.pitch);this.v.set(-Math.sin(t.yaw)*n,Math.sin(t.pitch),-Math.cos(t.yaw)*n);let r=Math.hypot(a.x-t.x,a.y-t.y,a.z-t.z)+4;this.q.setFromUnitVectors(Ip,this.v);let o=this.beams[i++];o.visible=!0,o.position.set(t.x,t.y+2.7,t.z),o.quaternion.copy(this.q);let s=1+Math.min(1,e.charge)*2;o.scale.set(s,s,r)}for(let e=i;e<Np;e++)this.beams[e].visible=!1;this.beamMat.opacity=.45+.25*Math.sin(e*40);for(let e of this.flashes){if(e.t>=e.life)continue;e.t+=t;let n=Math.min(1,e.t/e.life);e.mesh.visible=n<1,this.sc.setScalar(e.size*(.4+.6*n)),e.mesh.scale.copy(this.sc),e.mesh.material.opacity=.8*(1-n)}}dispose(){for(let e of this.geos)e.dispose();this.mineMat.dispose(),this.beamMat.dispose();for(let e of this.flashes)e.mesh.material.dispose()}},Ip=new z(0,0,1),Lp=e=>{let t=Math.max(0,Math.floor(e));return`${Math.floor(t/60)}:${String(t%60).padStart(2,`0`)}`},Rp=class{root;el={};last={};constructor(e){let t=document.createElement(`div`);t.className=`gh`,t.innerHTML=`
      <div class="gh-top"><div class="gh-room"></div><div class="gh-clock"></div><div class="gh-score"></div></div>
      <div class="gh-style"><div class="bar"><div></div></div><span></span></div>
      <div class="gh-boss"><span>THE FOREMAN'S CONSTRUCT</span><div class="bar"><div></div></div></div>
      <div class="gh-end"></div>`,e.appendChild(t),this.root=t;for(let e of[`room`,`clock`,`score`,`style`,`boss`,`end`])this.el[e]=t.querySelector(`.gh-${e}`);this.setVisible(!1)}setVisible(e){this.root.style.display=e?``:`none`,e||this.el.end.classList.remove(`show`)}set(e,t,n){this.last[e]!==t&&(this.last[e]=t,n())}update(e){let t=e.segments[e.current],n=`ROOM ${e.current+1}/${e.segmentCount} · ${t.space.type.toUpperCase()}${t.started&&!t.cleared&&t.waves?` · WAVE ${Math.max(1,t.wave)}/${t.waves}`:``}`;this.set(`room`,n,()=>this.el.room.textContent=n);let r=e.parAt(e.current+1),i=e.time>r,a=`${Lp(e.time)} / PAR ${Lp(e.par)}|${i}`;this.set(`clock`,a,()=>{this.el.clock.textContent=`${Lp(e.time)} / PAR ${Lp(e.par)}`,this.el.clock.classList.toggle(`behind`,i)});let o=String(e.score);this.set(`score`,o,()=>this.el.score.textContent=o);let s=`${Math.round(e.style)}|${e.multiplier.toFixed(1)}`;this.set(`style`,s,()=>{this.el.style.querySelector(`.bar div`).style.width=`${e.style}%`,this.el.style.querySelector(`span`).textContent=`STYLE ×${e.multiplier.toFixed(1)}`,this.el.style.classList.toggle(`hot`,e.style>=75)});let c=e.boss,l=c&&c.alive?String(Math.ceil(c.s.health/Cp[Sp.Construct].health*100)):``;this.set(`boss`,l,()=>{this.el.boss.style.display=l?``:`none`,l&&(this.el.boss.querySelector(`.bar div`).style.width=`${l}%`)})}showEnd(e,t,n,r){let i=t.map((e,t)=>`<tr class="${t+1===n?`me`:``}"><td>${t+1}</td><td>${e.score}</td><td>${Lp(e.time)}</td><td>${e.kills}</td><td>${e.deaths}</td><td>${new Date(e.at).toLocaleDateString()}</td></tr>`).join(``),a=e.time<=e.par;this.el.end.innerHTML=`<h1>${r?`GAUNTLET CLEARED`:`RUN OVER`}</h1>
      <h2>${e.seed} · ${e.score} pts · ${Lp(e.time)} ${a?`<b class="ok">UNDER PAR</b>`:`<b class="bad">+${Lp(e.time-e.par)}</b>`}</h2>
      <h3>${n<0?`Practice run (room skip used): not recorded`:n?`#${n} on this seed's local board`:`Off the board this time`}</h3>
      <table><tr><th>#</th><th>Score</th><th>Time</th><th>Kills</th><th>Deaths</th><th>Date</th></tr>${i}</table>
      <div class="hint">FIRE / ENTER: RUN AGAIN · G: NEW SEED</div>`,this.el.end.classList.add(`show`)}hideEnd(){this.el.end.classList.remove(`show`)}},zp=`hyperspire.gauntlet.`;function Bp(e,t){return t.score-e.score||e.time-t.time||e.at-t.at}var Vp=class{store;constructor(e=typeof localStorage<`u`?localStorage:null){this.store=e}list(e){if(!this.store)return[];try{let t=JSON.parse(this.store.getItem(zp+e)??`[]`);return Array.isArray(t)?t.filter(e=>e&&typeof e.score==`number`&&typeof e.time==`number`).sort(Bp):[]}catch{return[]}}submit(e){let t=this.list(e.seed);t.push(e),t.sort(Bp);let n=t.indexOf(e)+1,r=t.slice(0,10);try{this.store?.setItem(zp+e.seed,JSON.stringify(r))}catch{}return n<=10?n:0}best(e){return this.list(e)[0]??null}},Hp={stepHz:60,maxSubsteps:8,maxFrameTime:.25,timeScale:1},Up=class{settings;accumulator=0;tick=0;result={steps:0,alpha:0,droppedTime:0};constructor(e={...Hp}){this.settings=e}get stepDt(){return 1/this.settings.stepHz}advance(e,t){let n=this.settings,r=this.stepDt,i=Math.max(0,e)*n.timeScale,a=0;i>n.maxFrameTime&&(a+=i-n.maxFrameTime,i=n.maxFrameTime),this.accumulator+=i;let o=0;for(;this.accumulator+1e-9>=r&&o<n.maxSubsteps;)t(r,this.tick),this.tick++,this.accumulator-=r,o++;if(this.accumulator<0&&(this.accumulator=0),o===n.maxSubsteps&&this.accumulator>=r){let e=this.accumulator%r;a+=this.accumulator-e,this.accumulator=e}return this.result.steps=o,this.result.alpha=Math.min(1,this.accumulator/r),this.result.droppedTime=a,this.result}reset(){this.accumulator=0,this.tick=0}},Wp=class{onFrame;renderCapFps=0;last=-1;lastRendered=-1;handle=0;running=!1;constructor(e){this.onFrame=e}start(){if(this.running)return;this.running=!0,this.last=-1,this.lastRendered=-1;let e=t=>{if(!this.running)return;if(this.handle=requestAnimationFrame(e),this.renderCapFps>0&&this.lastRendered>=0){let e=1e3/this.renderCapFps;if(t-this.lastRendered<e-.5)return}let n=this.last<0?0:(t-this.last)/1e3;this.last=t,this.lastRendered=t,this.onFrame(n,t)};this.handle=requestAnimationFrame(e)}stop(){this.running=!1,cancelAnimationFrame(this.handle)}},Gp={loop:{...Hp},input:{mouseCmPer360:30,mouseDpi:800,invertY:!1,padInnerDeadzone:.12,padOuterDeadzone:.95,padCurve:2,padYawRate:260,padPitchRate:180,padTriggerThreshold:.3,touchLookDegPerPx:.25,touchStickRadius:64,touchStickDeadzone:.08,viewHoldForOverlay:2,doubleTapDodge:!0,doubleTapWindowMs:250,touchSwipeDodge:!0,touchSwipeMinPx:60,touchSwipeMaxMs:180},flyer:{maxSpeed:12,accel:70,friction:8,boostMultiplier:2.5},render:{fov:100,quality:`high`,renderScale:1,maxPixelRatio:2,bloom:!0,bloomStrength:.9,renderCapFps:0,reducedMotion:!1,fovKickMax:6,fovKickFullSpeed:20,landingDip:!0,screenShake:1}};function Kp(e,t){let n=e/2.54*t;return Math.PI*2/n}var qp={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,View:8,Menu:9,LS:10,RS:11,DUp:12,DDown:13,DLeft:14,DRight:15,Guide:16};function Jp(){return{keys:{Space:K.Jump,ControlLeft:K.Crouch,KeyC:K.Crouch,ShiftLeft:K.Dodge,KeyQ:K.Blink,KeyV:K.Melee,Tab:K.Scores,Escape:K.Pause},moveKeys:{forward:[`KeyW`,`ArrowUp`],back:[`KeyS`,`ArrowDown`],left:[`KeyA`,`ArrowLeft`],right:[`KeyD`,`ArrowRight`]},mouseButtons:{0:K.Fire,2:K.AltFire},padButtons:{[qp.A]:K.Jump,[qp.B]:K.Crouch,[qp.X]:K.Blink,[qp.Y]:K.WeaponWheel,[qp.LB]:K.Dodge,[qp.RB]:K.NextWeapon,[qp.LT]:K.AltFire,[qp.RT]:K.Fire,[qp.View]:K.Scores,[qp.Menu]:K.Pause,[qp.RS]:K.Melee}}}function Yp(e,t,n,r,i,a){let o=Math.hypot(e,t);if(o<=n||o===0)return a.x=0,a.y=0,a;let s=Math.max(1e-6,r-n),c=Math.min(1,(o-n)/s)**+i/o;return a.x=e*c,a.y=t*c,a}function Xp(e){let t=Math.hypot(e.x,e.y);return t>1&&(e.x/=t,e.y/=t),e}var Zp=Math.PI/180,Qp=[`Digit1`,`Digit2`,`Digit3`,`Digit4`,`Digit5`,`Digit6`,`Digit7`,`Digit8`,`Digit9`,`Digit0`,`Minus`,`Equal`],$p=class{tunables;keysDown=new Set;mouseButtons=0;mouseDX=0;mouseDY=0;wheelSteps=0;padConnected=!1;padAxes=new Float32Array(4);padButtons=0;touchMoveX=0;touchMoveY=0;touchLookDX=0;touchLookDY=0;touchHeld=0;lastDevice=`kbm`;latchPressed=0;latchReleased=0;prevHeld=0;prevSourceHeld=0;tmp={x:0,y:0};mouseMap=new Int8Array(8).fill(-1);padMap=new Int8Array(32).fill(-1);bindings;constructor(e,t){this.tunables=t,this.setBindings(e)}getBindings(){return this.bindings}setBindings(e){this.bindings=e,this.mouseMap.fill(-1),this.padMap.fill(-1);for(let[t,n]of Object.entries(e.mouseButtons))this.mouseMap[Number(t)]=n;for(let[t,n]of Object.entries(e.padButtons))this.padMap[Number(t)]=n;this.refreshEdges()}keyDown(e,t=-1){if(this.lastDevice=`kbm`,this.keysDown.has(e))return;this.keysDown.add(e);let n=Qp.indexOf(e);n>=0&&this.selectWeapon(n+1),t>=0&&this.tunables.doubleTapDodge&&this.checkDoubleTap(e,t),this.refreshEdges()}lastTap={forward:-1e9,back:-1e9,left:-1e9,right:-1e9};checkDoubleTap(e,t){let n=this.bindings.moveKeys,r=n.forward.includes(e)?`forward`:n.back.includes(e)?`back`:n.left.includes(e)?`left`:n.right.includes(e)?`right`:null;if(r){if(t-this.lastTap[r]<=this.tunables.doubleTapWindowMs){let e=r===`right`?1:r===`left`?-1:0,t=r===`forward`?1:r===`back`?-1:0;this.latchDodge(e,t),this.lastTap[r]=-1e9}else this.lastTap[r]=t}}selectWeapon(e){this.weaponLatch=e}weaponLatch=0;latchDodge(e,t){this.dodgeX=e,this.dodgeY=t,this.dodgeLatched=!0}dodgeX=0;dodgeY=0;dodgeLatched=!1;touchSwipe(e,t){this.lastDevice=`touch`;let n=Math.hypot(e,t);n<=0||this.latchDodge(e/n,-t/n)}keyUp(e){this.keysDown.delete(e),this.refreshEdges()}mouseDown(e){this.lastDevice=`kbm`,this.mouseButtons|=1<<e,this.refreshEdges()}mouseUp(e){this.mouseButtons&=~(1<<e),this.refreshEdges()}mouseMove(e,t){(e!==0||t!==0)&&(this.lastDevice=`kbm`,this.mouseDX+=e,this.mouseDY+=t)}wheel(e){this.lastDevice=`kbm`,this.wheelSteps+=e}padState(e,t,n){this.padConnected=n;let r=this.tunables,i=t!==0&&t!==this.padButtons;for(let t=0;t<4;t++){let n=e[t]??0;this.padAxes[t]=n}Math.hypot(this.padAxes[0],this.padAxes[1])>r.padInnerDeadzone+.1&&(i=!0),Math.hypot(this.padAxes[2],this.padAxes[3])>r.padInnerDeadzone+.1&&(i=!0),this.padButtons=t,i&&(this.lastDevice=`gamepad`),this.refreshEdges()}touchMove(e,t){this.lastDevice=`touch`,this.touchMoveX=e,this.touchMoveY=t}touchLook(e,t){this.lastDevice=`touch`,this.touchLookDX+=e,this.touchLookDY+=t}touchButton(e,t){this.lastDevice=`touch`,t?this.touchHeld|=su(e):this.touchHeld&=~su(e),this.refreshEdges()}releaseAll(){this.keysDown.clear(),this.mouseButtons=0,this.touchHeld=0,this.touchMoveX=0,this.touchMoveY=0,this.refreshEdges()}heldActions(){let e=this.bindings,t=this.touchHeld;for(let n of this.keysDown){let r=e.keys[n];r!==void 0&&(t|=su(r))}for(let e=0;e<this.mouseMap.length;e++){let n=this.mouseMap[e];n>=0&&this.mouseButtons&1<<e&&(t|=1<<n)}for(let e=0;e<this.padMap.length;e++){let n=this.padMap[e];n>=0&&this.padButtons&1<<e&&(t|=1<<n)}return t}refreshEdges(){let e=this.heldActions();this.latchPressed|=e&~this.prevSourceHeld,this.latchReleased|=this.prevSourceHeld&~e,this.prevSourceHeld=e}pendingLook(e){let t=this.tunables,n=Kp(t.mouseCmPer360,t.mouseDpi),r=t.invertY?-1:1;return e.yaw=-this.mouseDX*n-this.touchLookDX*t.touchLookDegPerPx*Zp,e.pitch=(-this.mouseDY*n-this.touchLookDY*t.touchLookDegPerPx*Zp)*r,e}sampleTick(e,t){let n=this.tunables,r=this.bindings,i=0,a=0;this.anyDown(r.moveKeys.right)&&(i+=1),this.anyDown(r.moveKeys.left)&&--i,this.anyDown(r.moveKeys.forward)&&(a+=1),this.anyDown(r.moveKeys.back)&&--a;let o=Yp(this.padAxes[0],this.padAxes[1],n.padInnerDeadzone,n.padOuterDeadzone,1,this.tmp);i+=o.x,a-=o.y,i+=this.touchMoveX,a+=this.touchMoveY,this.tmp.x=i,this.tmp.y=a,Xp(this.tmp),t.moveX=this.tmp.x,t.moveY=this.tmp.y,this.pendingLook(this.lookTmp);let s=this.lookTmp.yaw,c=this.lookTmp.pitch;this.mouseDX=this.mouseDY=0,this.touchLookDX=this.touchLookDY=0;let l=Yp(this.padAxes[2],this.padAxes[3],n.padInnerDeadzone,n.padOuterDeadzone,n.padCurve,this.tmp),u=n.invertY?-1:1;s+=-l.x*n.padYawRate*Zp*e,c+=-l.y*n.padPitchRate*Zp*e*u,t.lookYaw=s,t.lookPitch=c;let d=this.heldActions();return t.held=d,t.pressed=this.latchPressed|d&~this.prevHeld,t.released=this.latchReleased|this.prevHeld&~d,this.latchPressed=0,this.latchReleased=0,this.prevHeld=d,t.dodgeX=0,t.dodgeY=0,this.dodgeLatched&&=(t.pressed|=su(K.Dodge),t.dodgeX=this.dodgeX,t.dodgeY=this.dodgeY,!1),this.wheelSteps>0?(t.pressed|=su(K.NextWeapon),this.wheelSteps--):this.wheelSteps<0&&(t.pressed|=su(K.PrevWeapon),this.wheelSteps++),t.weapon=this.weaponLatch,this.weaponLatch=0,t.device=this.lastDevice,t}anyDown(e){for(let t=0;t<e.length;t++)if(this.keysDown.has(e[t]))return!0;return!1}lookTmp={yaw:0,pitch:0}},em=class{c;activeIndex=-1;axes=new Float32Array(4);ac=new AbortController;constructor(e){this.c=e;let t=navigator;if(`gamepadInputEmulation`in t)try{t.gamepadInputEmulation=`gamepad`}catch{}window.addEventListener(`gamepaddisconnected`,e=>{e.gamepad.index===this.activeIndex&&(this.activeIndex=-1)},{signal:this.ac.signal})}poll(){let e=navigator.getGamepads?navigator.getGamepads():[],t=null;for(let n=0;n<e.length;n++){let r=e[n];r&&r.connected&&(this.activeIndex<0&&(this.activeIndex=r.index),r.index!==this.activeIndex&&r.buttons.some(e=>e.pressed)&&(this.activeIndex=r.index),r.index===this.activeIndex&&(t=r))}if(!t){this.c.padConnected&&(this.axes.fill(0),this.c.padState(this.axes,0,!1));return}for(let e=0;e<4;e++)this.axes[e]=t.axes[e]??0;let n=this.c.tunables.padTriggerThreshold,r=0;for(let e=0;e<t.buttons.length&&e<31;e++){let i=t.buttons[e];(e===6||e===7?i.value>n:i.pressed)&&(r|=1<<e)}this.c.padState(this.axes,r,!0)}rumble(e,t,n){let r=navigator.getGamepads?navigator.getGamepads():[],i=(this.activeIndex>=0?r[this.activeIndex]:null)?.vibrationActuator;i&&i.playEffect(`dual-rumble`,{duration:n,strongMagnitude:e,weakMagnitude:t}).catch(()=>void 0)}dispose(){this.ac.abort()}},tm=new Set([`Space`,`Tab`,`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`ControlLeft`]),nm=class{c;lockTarget;ac=new AbortController;constructor(e,t){this.c=e,this.lockTarget=t;let n={signal:this.ac.signal};window.addEventListener(`keydown`,t=>{rm(t.target)||(tm.has(t.code)&&t.preventDefault(),t.repeat||e.keyDown(t.code,t.timeStamp))},n),window.addEventListener(`keyup`,t=>e.keyUp(t.code),n),window.addEventListener(`blur`,()=>e.releaseAll(),n),t.addEventListener(`mousedown`,t=>{this.locked?e.mouseDown(t.button):this.requestLock()},n),window.addEventListener(`mouseup`,t=>e.mouseUp(t.button),n),window.addEventListener(`mousemove`,t=>{this.locked&&e.mouseMove(t.movementX,t.movementY)},n),t.addEventListener(`wheel`,t=>{this.locked&&(t.preventDefault(),e.wheel(Math.sign(t.deltaY)))},{signal:this.ac.signal,passive:!1}),t.addEventListener(`contextmenu`,e=>e.preventDefault(),n),document.addEventListener(`pointerlockchange`,()=>{this.locked||e.releaseAll()},n)}get locked(){return document.pointerLockElement===this.lockTarget}async requestLock(){let e=this.lockTarget;try{await e.requestPointerLock({unadjustedMovement:!0})}catch{try{await e.requestPointerLock()}catch{}}}dispose(){this.ac.abort()}};function rm(e){return e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement||e instanceof HTMLSelectElement}var im=[{action:K.Fire,label:`FIRE`,right:120,bottom:150,size:84},{action:K.Jump,label:`JUMP`,right:32,bottom:60,size:76},{action:K.Crouch,label:`SLIDE`,right:128,bottom:40,size:60},{action:K.AltFire,label:`ALT`,right:220,bottom:110,size:60},{action:K.Dodge,label:`DODGE`,right:36,bottom:160,size:60},{action:K.Blink,label:`BLINK`,right:216,bottom:196,size:56},{action:K.NextWeapon,label:`WPN`,right:300,bottom:40,size:54}],am=class{c;surface;root;stickBase;stickKnob;stickId=-1;stickOX=0;stickOY=0;lookId=-1;lookX=0;lookY=0;lookStartX=0;lookStartY=0;lookStartT=0;ac=new AbortController;visible=!1;constructor(e,t,n){this.c=e,this.surface=t,this.root=om(`div`,`touch-ui`),this.stickBase=om(`div`,`touch-stick-base`),this.stickKnob=om(`div`,`touch-stick-knob`),this.stickBase.appendChild(this.stickKnob),this.root.appendChild(this.stickBase),n.appendChild(this.root);for(let e of im)this.root.appendChild(this.makeButton(e));let r={signal:this.ac.signal};t.addEventListener(`pointerdown`,e=>this.onDown(e),r),window.addEventListener(`pointermove`,e=>this.onMove(e),r),window.addEventListener(`pointerup`,e=>this.onUp(e),r),window.addEventListener(`pointercancel`,e=>this.onUp(e),r),window.matchMedia?.(`(pointer: coarse)`).matches&&this.setVisible(!0)}setVisible(e){e!==this.visible&&(this.visible=e,this.root.classList.toggle(`visible`,e))}isTouch(e){return e.pointerType===`touch`||e.pointerType===`pen`}onDown(e){if(!this.isTouch(e))return;e.preventDefault(),this.setVisible(!0);let t=this.surface.getBoundingClientRect(),n=e.clientX-t.left<t.width/2;n&&this.stickId<0?(this.stickId=e.pointerId,this.stickOX=e.clientX,this.stickOY=e.clientY,this.stickBase.style.transform=`translate(${e.clientX}px, ${e.clientY}px)`,this.stickBase.classList.add(`active`),this.stickKnob.style.transform=`translate(0px, 0px)`,this.c.touchMove(0,0)):!n&&this.lookId<0&&(this.lookId=e.pointerId,this.lookX=this.lookStartX=e.clientX,this.lookY=this.lookStartY=e.clientY,this.lookStartT=e.timeStamp,this.c.touchLook(0,0))}onMove(e){if(this.isTouch(e)){if(e.pointerId===this.stickId){let t=this.c.tunables.touchStickRadius,n=e.clientX-this.stickOX,r=e.clientY-this.stickOY,i=Math.hypot(n,r);i>t&&(n*=t/i,r*=t/i),this.stickKnob.style.transform=`translate(${n}px, ${r}px)`;let a=n/t,o=-r/t;Math.hypot(a,o)<this.c.tunables.touchStickDeadzone&&(a=o=0),this.c.touchMove(a,o)}else e.pointerId===this.lookId&&(this.c.touchLook(e.clientX-this.lookX,e.clientY-this.lookY),this.lookX=e.clientX,this.lookY=e.clientY)}}onUp(e){if(e.pointerId===this.stickId)this.stickId=-1,this.stickBase.classList.remove(`active`),this.c.touchMove(0,0);else if(e.pointerId===this.lookId){this.lookId=-1;let t=this.c.tunables,n=e.clientX-this.lookStartX,r=e.clientY-this.lookStartY;t.touchSwipeDodge&&e.timeStamp-this.lookStartT<=t.touchSwipeMaxMs&&Math.hypot(n,r)>=t.touchSwipeMinPx&&this.c.touchSwipe(n,r)}}makeButton(e){let t=om(`div`,`touch-btn`);t.textContent=e.label,t.dataset.action=String(e.action),t.style.width=t.style.height=`${e.size}px`,t.style.right=`calc(${e.right}px + env(safe-area-inset-right))`,t.style.bottom=`calc(${e.bottom}px + env(safe-area-inset-bottom))`;let n=n=>{n.preventDefault(),n.stopPropagation(),t.setPointerCapture?.(n.pointerId),t.classList.add(`pressed`),this.c.touchButton(e.action,!0),navigator.vibrate?.(8)},r=n=>{n.preventDefault(),t.classList.remove(`pressed`),this.c.touchButton(e.action,!1)},i={signal:this.ac.signal};return t.addEventListener(`pointerdown`,n,i),t.addEventListener(`pointerup`,r,i),t.addEventListener(`pointercancel`,r,i),t}dispose(){this.ac.abort(),this.root.remove()}};function om(e,t){let n=document.createElement(e);return n.className=t,n}var sm=89*Math.PI/180;function cm(e=0,t=2,n=0){return{x:e,y:t,z:n,vx:0,vy:0,vz:0,yaw:0,pitch:0}}function lm(e,t){t.x=e.x,t.y=e.y,t.z=e.z,t.vx=e.vx,t.vy=e.vy,t.vz=e.vz,t.yaw=e.yaw,t.pitch=e.pitch}var um=class{cur;prev;constructor(e=cm()){this.cur={...e},this.prev={...e}}step(e,t,n){let r=this.cur;lm(r,this.prev),r.yaw+=e.lookYaw,r.pitch=Math.max(-sm,Math.min(sm,r.pitch+e.lookPitch));let i=Math.cos(r.yaw),a=Math.sin(r.yaw),o=Math.cos(r.pitch),s=Math.sin(r.pitch),c=-a*o*e.moveY+i*e.moveX,l=s*e.moveY,u=-i*o*e.moveY-a*e.moveX;cu(e,K.Jump)&&(l+=1),cu(e,K.Crouch)&&--l;let d=Math.hypot(c,l,u),f=n.maxSpeed*(cu(e,K.Dodge)?n.boostMultiplier:1);if(d>1e-6){let i=Math.min(1,d)*f/d;c*=i,l*=i,u*=i;let a=c-r.vx,o=l-r.vy,s=u-r.vz,p=Math.hypot(a,o,s),m=n.accel*t*(cu(e,K.Dodge)?n.boostMultiplier:1);p>m&&(a*=m/p,o*=m/p,s*=m/p),r.vx+=a,r.vy+=o,r.vz+=s}else{let e=Math.max(0,1-n.friction*t);r.vx*=e,r.vy*=e,r.vz*=e}r.x+=r.vx*t,r.y+=r.vy*t,r.z+=r.vz*t}lerp(e,t){let n=this.prev,r=this.cur;return t.x=n.x+(r.x-n.x)*e,t.y=n.y+(r.y-n.y)*e,t.z=n.z+(r.z-n.z)*e,t.vx=r.vx,t.vy=r.vy,t.vz=r.vz,t.yaw=n.yaw+(r.yaw-n.yaw)*e,t.pitch=n.pitch+(r.pitch-n.pitch)*e,t}};function dm(e,t,n,r,i,a,o,s,c,l,u){let d=e-o,f=n-l,p=Math.max(s,Math.min(c,t));if(d*d+(t-p)*(t-p)+f*f<=u*u)return 0;let m=1/0,h=r*r+a*a;if(h>1e-9){let e=2*(d*r+f*a),n=d*d+f*f-u*u,o=e*e-4*h*n;if(o>=0){let n=(-e-Math.sqrt(o))/(2*h);if(n>=0){let e=t+i*n;e>=s&&e<=c&&(m=n)}}}let g=fm(e,t,n,r,i,a,o,s,l,u);g>=0&&g<m&&(m=g);let _=fm(e,t,n,r,i,a,o,c,l,u);return _>=0&&_<m&&(m=_),m===1/0?-1:m}function fm(e,t,n,r,i,a,o,s,c,l){let u=e-o,d=t-s,f=n-c,p=u*u+d*d+f*f-l*l;if(p<=0)return 0;let m=u*r+d*i+f*a;if(m>0)return-1;let h=m*m-p;return h<0?-1:-m-Math.sqrt(h)}function pm(e,t,n){let r=Math.cos(t);return n.x=-Math.sin(e)*r,n.y=Math.sin(t),n.z=-Math.cos(e)*r,n}function mm(e,t,n,r){let i=-e.z,a=e.x,o=Math.hypot(i,a);o<1e-6&&(i=1,a=0,o=1),i/=o,a/=o;let s=-a*e.y,c=a*e.x-i*e.z,l=i*e.y,u=Math.tan(t),d=Math.tan(n),f=e.x+i*u+s*d,p=e.y+c*d,m=e.z+a*u+l*d,h=Math.hypot(f,p,m);f/=h,p/=h,m/=h,r.x=f,r.y=p,r.z=m}var hm=2.399963229728653,q={x:0,y:0,z:0},J={x:0,y:0,z:0},gm={x:0,y:0,z:0};function _m(e,t,n){let r=e.t.knot,i=H.GravityKnot;lu(n,K.AltFire)&&t.altRefireT<=0?e.repulse(t.id)&&(t.altRefireT=.3):cu(n,K.Fire)&&t.refireT<=0&&t.ammo[i]>=1&&(--t.ammo[i],t.refireT=r.refire,e.eye(t,q),e.aim(t,J),e.spawnProjectile(U.Knot,t.id,q.x+J.x*.5,q.y+J.y*.5-.1,q.z+J.z*.5,J.x*r.speed,J.y*r.speed+3,J.z*r.speed,r.fuse,0),e.emit(W.Shot,t.id,-1,i,0,0,q.x,q.y,q.z,J.x,J.y,J.z))}function vm(e,t,n,r){let i=e.t.swarm,a=H.SwarmHive;if(t.salvoLeft>0){for(t.salvoT-=r;t.salvoLeft>0&&t.salvoT<=1e-9&&t.ammo[a]>=1;){let n=t.lockCount-t.salvoLeft;ym(e,t,t.lockCount>0?t.locks[Math.max(0,n)]:-1,t.salvoLeft),t.salvoLeft--,t.salvoT+=i.salvoGap}(t.salvoLeft===0||t.ammo[a]<1)&&(t.salvoLeft=0,t.lockCount=0);return}let o=xm(e,t.id);if(cu(n,K.AltFire)){if(o<i.orbitMax&&t.altRefireT<=0&&t.ammo[a]>=1){--t.ammo[a],t.altRefireT=.15;let n=e.spawnProjectile(U.Rocket,t.id,t.s.x,t.s.y+1.2,t.s.z,0,0,0,30,i.rocketDamage);n&&(n.alt=!0,n.ang=o/i.orbitMax*Math.PI*2+e.tick*.1)}}else if(o>0&&n.released&1<<K.AltFire)Sm(e,t,o);else if(cu(n,K.Fire)&&t.refireT<=0){if(t.charge<0&&(t.charge=0,t.lockCount=0,t.lockT=0),t.charge+=r,t.lockT+=r,t.lockT>=i.paintTime&&t.lockCount<i.maxLocks&&t.lockCount<t.ammo[a]){let n=bm(e,t);n>=0?(t.locks[t.lockCount++]=n,t.lockT=0,e.emit(W.Lock,t.id,n,a,t.lockCount,0,e.fighters[n].s.x,e.fighters[n].s.y+1,e.fighters[n].s.z)):t.lockT=i.paintTime}}else if(t.charge>=0){if(t.charge=-1,t.ammo[a]<1)return;t.salvoLeft=Math.min(Math.max(1,t.lockCount),Math.floor(t.ammo[a])),t.lockCount===0&&(t.lockCount=0),t.salvoT=0,t.refireT=i.refire,vm(e,t,n,0)}}function ym(e,t,n,r){let i=e.t.swarm,a=H.SwarmHive;--t.ammo[a],e.eye(t,q),e.aim(t,J);let o=r*hm,s=n>=0?.12:0;mm(J,s*Math.cos(o),s*Math.sin(o),gm);let c=e.spawnProjectile(U.Rocket,t.id,q.x+gm.x*.5,q.y-.15+gm.y*.5,q.z+gm.z*.5,gm.x*i.rocketSpeed,gm.y*i.rocketSpeed,gm.z*i.rocketSpeed,4,i.rocketDamage);c&&(c.target=n),e.emit(W.Shot,t.id,-1,a,+(n>=0),0,q.x,q.y,q.z,gm.x,gm.y,gm.z)}function bm(e,t){let n=e.t.swarm;e.eye(t,q),e.aim(t,J);let r=Math.cos(n.paintConeDeg*Math.PI/180),i=-1,a=r;for(let r of e.fighters){if(!r.alive||!e.enemies(t,r)||r.cloak>0)continue;let o=r.s.x-q.x,s=r.s.y+r.s.height*.55-q.y,c=r.s.z-q.z,l=Math.hypot(o,s,c);if(l>n.paintRange||l<1)continue;let u=(o*J.x+s*J.y+c*J.z)/l;u<=a||e.world.lineOfSight(q.x,q.y,q.z,r.s.x,r.s.y+r.s.height*.55,r.s.z,e.hit)&&(i=r.id,a=u)}return i}function xm(e,t){let n=0;for(let r of e.projectiles)r.active&&r.kind===U.Rocket&&r.alt&&r.owner===t&&n++;return n}function Sm(e,t,n){let r=e.t.swarm;e.eye(t,q),e.aim(t,J);let i=!t.s.grounded&&t.s.pitch<-.7,a=0;for(let n of e.projectiles){if(!n.active||n.kind!==U.Rocket||!n.alt||n.owner!==t.id)continue;if(i){e.deactivate(n),e.emit(W.Impact,t.id,-1,H.SwarmHive,0,0,n.x,t.s.y,n.z);continue}n.alt=!1;let o=a++*hm;mm(J,.05*Math.cos(o),.05*Math.sin(o),gm),n.x=q.x+gm.x*.8,n.y=q.y-.2+gm.y*.8,n.z=q.z+gm.z*.8,n.vx=gm.x*r.rocketSpeed,n.vy=gm.y*r.rocketSpeed,n.vz=gm.z*r.rocketSpeed,n.life=4}if(i){let i=Math.sqrt(n/r.orbitMax);e.controller.impulse(t.s,0,Math.max(0,r.boost*i-Math.min(0,t.s.vy)),0),e.damage(t,t.id,3*n,H.SwarmHive)}e.emit(W.Shot,t.id,-1,H.SwarmHive,i?3:2,0,q.x,q.y,q.z,J.x,J.y,J.z)}function Cm(e,t,n){let r=e.t.mortar,i=H.ChronoMortar,a=cu(n,K.AltFire);if((cu(n,K.Fire)||a)&&t.refireT<=0&&t.ammo[i]>=1){--t.ammo[i],t.refireT=r.refire,e.eye(t,q),e.aim(t,J);let n=e.spawnProjectile(U.Grenade,t.id,q.x+J.x*.5,q.y+J.y*.5-.1,q.z+J.z*.5,J.x*r.speed,J.y*r.speed+4,J.z*r.speed,r.fuse,0);n&&(n.alt=a),e.emit(W.Shot,t.id,-1,i,+!!a,0,q.x,q.y,q.z,J.x,J.y,J.z)}}function wm(e,t,n){let r=e.t.harpoon,i=H.MagnetHarpoon,a=t.s;if(a.harpoon)cu(n,K.Fire)||(a.hookHeld=!1,e.controller.ungrapple(a),e.emit(W.Hook,t.id,-1,i,3,0,a.x,a.y,a.z));else if(lu(n,K.Fire)&&t.refireT<=0){t.refireT=r.refire,e.eye(t,q),e.aim(t,J);let n=e.traceWorld(q.x,q.y,q.z,J.x,J.y,J.z,r.range),o=e.traceFighters(q.x,q.y,q.z,J.x,J.y,J.z,Math.min(n,r.range),t.id,.2);if(e.emit(W.Shot,t.id,-1,i,0,0,q.x,q.y,q.z,J.x,J.y,J.z),o>=0){let n=e.fighters[o];if(e.enemies(t,n)&&!n.heavy){let o=a.x-n.s.x,s=a.z-n.s.z,c=Math.hypot(o,s)||1;n.s.vx=0,n.s.vz=0,e.damage(n,t.id,r.yankDamage,i,0,o/c*r.yankSpeed,5,s/c*r.yankSpeed),e.emit(W.Hook,t.id,n.id,i,1,0,q.x,q.y,q.z,n.s.x,n.s.y+1,n.s.z);return}}e.controller.grapple(a)&&(a.hookHeld=!0,e.emit(W.Hook,t.id,-1,i,0,0,q.x,q.y,q.z,a.hax,a.hay,a.haz))}else if(lu(n,K.AltFire)&&t.reelCdT<=0){e.eye(t,q),e.aim(t,J);let n=Math.cos(r.reelConeDeg*Math.PI/180),a=-1,o=n;for(let t=0;t<e.items.length;t++){let n=e.items[t];if(n.respawnT>0||n.code===G.Super)continue;let i=n.x-q.x,s=n.y+.9-q.y,c=n.z-q.z,l=Math.hypot(i,s,c);if(l>r.reelRange||l<1)continue;let u=(i*J.x+s*J.y+c*J.z)/l;u<=o||!e.world.lineOfSight(q.x,q.y,q.z,n.x,n.y+.9,n.z,e.hit)||(a=t,o=u)}if(a<0)return;let s=e.items[a];e.emit(W.Hook,t.id,-1,i,2,a,q.x,q.y,q.z,s.x,s.y+.9,s.z),e.takeItem(t,a)&&(t.reelCdT=r.reelCooldown)}}function Tm(e,t,n){let r=e.t.echo,i=H.EchoRepeater;if(lu(n,K.AltFire)&&t.echoCdT<=0&&t.ammo[i]>=r.ammo)t.ammo[i]-=r.ammo,t.echoCdT=r.cooldown,Om(e,t);else if(cu(n,K.Fire)&&t.refireT<=0&&t.ammo[i]>=1){--t.ammo[i],t.refireT=r.refire,e.eye(t,q),e.aim(t,J);let n=r.spreadDeg*Math.PI/180*Math.sqrt(e.tick*7%10/10),a=e.tick*hm;mm(J,n*Math.cos(a),n*Math.sin(a),gm),Dm(e,t,Ql.Bullet,q.x,q.y,q.z,gm.x,gm.y,gm.z),Em(e,t,q.x,q.y,q.z,gm.x,gm.y,gm.z,r.damage,i),e.emit(W.Shot,t.id,-1,i,0,0,q.x,q.y,q.z,gm.x,gm.y,gm.z)}}function Em(e,t,n,r,i,a,o,s,c,l,u=!0){let d=e.t.echo,f=e.modsFor(t,l),p=f&1<<ql.Giant?.4:0,m=(f&1<<ql.Ricochet?e.modLevel(t,l,ql.Ricochet):0)+(f&1<<ql.Rubber?1:0),h=t.id,g=d.range;for(let u=0;u<4;u++){let u=e.traceWorld(n,r,i,a,o,s,g),d=e.hit.nx,f=e.hit.ny,_=e.hit.nz,v=Math.min(u,g),y=e.traceFighters(n,r,i,a,o,s,v,h,p),b=y>=0?e.lastT:v;if(e.emit(W.Tracer,t.id,-1,l,0,0,n,r,i,n+a*b,r+o*b,i+s*b),y>=0){let n=e.fighters[y];e.damage(n,t.id,c,l,e.isHead(n,r+o*b)?tu.Head:0,a*.4,0,s*.4);break}if(u>=g)break;let x=n+a*u,S=r+o*u,C=i+s*u;if(e.emit(W.Impact,t.id,-1,l,0,0,x,S,C,d,f,_),m--<=0)break;let w=a*d+o*f+s*_;a-=2*w*d,o-=2*w*f,s-=2*w*_,n=x+d*.02,r=S+f*.02,i=C+_*.02,g-=u,h=-1}if(u&&f&1<<ql.SplitShot){let u=e.t.overclock.splitDeg*Math.PI/180,d={x:a,y:o,z:s};for(let a of[-1,1])mm(d,u*a,0,gm),Em(e,t,n,r,i,gm.x,gm.y,gm.z,c*.5,l,!1)}}function Dm(e,t,n,r,i,a,o,s,c){let l=t.shotHead*8,u=t.shots;u[l]=e.tick,u[l+1]=n,u[l+2]=r,u[l+3]=i,u[l+4]=a,u[l+5]=o,u[l+6]=s,u[l+7]=c,t.shotHead=(t.shotHead+1)%128}function Om(e,t){let n=e.t.echo,r=t.echo,i=Math.round(n.replay*60),a=e.tick-i,o=0;for(let e=0;e<128;e++){let n=(t.shotHead+e)%128*8,i=t.shots[n];i<=a||i===0||(r.buf.set(t.shots.subarray(n,n+8),o*8),o++)}r.active=!0,r.t=0,r.tick0=a,r.span=i,r.count=o,r.next=0,r.x=t.s.x,r.y=t.s.y,r.z=t.s.z,r.yaw=t.s.yaw,e.emit(W.Echo,t.id,-1,H.EchoRepeater,1,o,t.s.x,t.s.y,t.s.z)}function km(e,t,n){let r=t.echo;r.t+=n;let i=r.t*60,a=e.t.echo;for(;r.next<r.count;){let n=r.next*8,o=r.buf;if(o[n]-r.tick0>i)break;let s=o[n+1],c=o[n+2],l=o[n+3],u=o[n+4],d=o[n+5],f=o[n+6],p=o[n+7];if(s===Ql.Bullet)Em(e,t,c,l,u,d,f,p,a.damage,H.EchoRepeater),e.emit(W.Shot,t.id,-1,H.EchoRepeater,1,1,c,l,u,d,f,p);else if(s===Ql.Orb){let n=e.t.arc;e.spawnProjectile(U.Orb,t.id,c+d*.6,l+f*.6-.1,u+p*.6,d*n.orbSpeed,f*n.orbSpeed,p*n.orbSpeed,n.orbLife,n.orbDamage),e.emit(W.Shot,t.id,-1,H.ArcLance,1,1,c,l,u,d,f,p)}else s===Ql.Beam&&nh(e,t,c,l,u,d,f,p,1/60,!0);r.next++}r.t*60>r.span+6&&(r.active=!1,e.emit(W.Echo,t.id,-1,H.EchoRepeater,0,0,r.x,r.y,r.z))}function Am(e,t,n,r){let i=e.t.drop,a=H.DropCannon;if(cu(n,K.AltFire)&&t.refireT<=0&&t.ammo[a]>=3)t.charge=t.charge<0?0:t.charge+r;else if(t.charge>=0){let n=Math.min(1,t.charge/(i.chargeBeats*e.beatLen));t.charge=-1,t.ammo[a]-=3,t.refireT=i.refire*2,Mm(e,t,1+(i.chargeMax-1)*n)}else cu(n,K.Fire)&&t.refireT<=0&&t.ammo[a]>=1&&(--t.ammo[a],t.refireT=i.refire,Mm(e,t,1))}function jm(e){return Math.abs(e.beatOffset())<=e.t.drop.window+1e-9}function Mm(e,t,n){let r=e.t.drop,i=H.DropCannon;e.eye(t,q),e.aim(t,J);let a=jm(e),o=e.dropT>0,s=o?r.dropRange:r.range*(1+(n-1)*.5),c=o?-1:Math.cos(r.coneDeg*Math.PI/180),l=(o?r.dropDamage:r.damage*n)*(a?r.onBeat:1);e.emit(W.Beat,t.id,-1,i,n,!!a|(o?2:0),q.x,q.y,q.z,J.x,J.y,J.z),e.emit(W.Shot,t.id,-1,i,n,+!!a,q.x,q.y,q.z,J.x,J.y,J.z);for(let u of e.fighters){if(!u.alive||!e.enemies(t,u))continue;let d=u.s.x-q.x,f=u.s.y+u.s.height*.5-q.y,p=u.s.z-q.z,m=Math.hypot(d,f,p);if(m>s+e.t.hitRadius||m<.001||m>1.2&&(d*J.x+f*J.y+p*J.z)/m<c||!e.world.lineOfSight(q.x,q.y,q.z,u.s.x,u.s.y+u.s.height*.5,u.s.z,e.hit))continue;let h=o?1:1-.5*Math.min(1,m/s),g=r.knock*n*h;e.damage(u,t.id,l*h,i,a?tu.Power:0,d/m*g,2+g*.2,p/m*g)}}function Nm(e,t,n){let r=e.t.lastLight,i=H.LastLight;if(!lu(n,K.Fire)||t.ammo[i]<1)return;t.ammo[i]=0,t.owned&=~(1<<i),e.eye(t,q),e.aim(t,J);let a=e.spawnProjectile(U.Warhead,t.id,q.x+J.x*1.2,q.y+J.y*1.2,q.z+J.z*1.2,J.x*r.speed,J.y*r.speed,J.z*r.speed,r.life,r.damage);a&&(t.warhead=e.projectiles.indexOf(a)),e.emit(W.Super,t.id,-1,i,2,0,q.x,q.y,q.z,J.x,J.y,J.z);let o=t.lastWeapon&&t.owned&1<<t.lastWeapon?t.lastWeapon:H.Tally;t.switchTo=o,t.weapon=o}function Pm(e,t,n){let r=e.projectiles[t.warhead];if(!r||!r.active||r.kind!==U.Warhead){t.warhead=-1;return}if(lu(n,K.Fire)){Fm(e,r);return}let i=Math.hypot(r.vx,r.vy,r.vz)||1,a=Math.atan2(-r.vx,-r.vz),o=Math.asin(Math.max(-1,Math.min(1,r.vy/i)));a+=n.lookYaw,o=Math.max(-1.45,Math.min(1.45,o+n.lookPitch)),pm(a,o,J),r.vx=J.x*i,r.vy=J.y*i,r.vz=J.z*i}function Fm(e,t){let n=e.t.lastLight,r=t.owner;e.deactivate(t),e.splash(t.x,t.y,t.z,n.radius,n.damage,r,H.LastLight,30),e.emit(W.Super,r,-1,H.LastLight,4,0,t.x,t.y,t.z);let i=e.fighters[r];i&&(i.warhead=-1)}function Im(e,t,n,r){for(let i of e.areas)if(!(!i.active||i.kind!==eu.SlowDome&&i.kind!==eu.HasteDome)&&Math.hypot(t-i.x,n-i.y,r-i.z)<=i.radius)return i.kind;return-1}var Lm=2.399963229728653,Y={x:0,y:0,z:0},X={x:0,y:0,z:0},Rm={x:0,y:0,z:0},zm=new Float64Array(64),Bm=new Int32Array(64),Vm=new Uint8Array(64);function Hm(e){e.charge=-1,e.burstLeft=0,e.beam=!1,e.shield=!1,e.chainCount=0,e.lockCount=0}function Um(e,t){let n=[H.PrismRail,H.SwarmHive,H.ArcLance,H.EchoRepeater,H.DropCannon,H.Buzzhound,H.GravityKnot,H.Doorbreaker,H.Tally,H.Gauntlet];for(let r of n)if(t.owned&1<<r&&e.hasAmmo(t,r))return r;return H.Gauntlet}function Wm(e,t){let n=Gl.length,r=Gl.indexOf(e.switchTo);for(let i=0;i<n;i++){r=(r+t+n)%n;let i=Gl[r];if(e.owned&1<<i)return i}return e.switchTo}function Gm(e,t,n,r){if(t.refireT=t.refireT-r>1e-6?t.refireT-r:0,t.altRefireT=t.altRefireT-r>1e-6?t.altRefireT-r:0,t.beam=!1,t.shield=!1,t.chainCount=0,t.switchTo===H.LastLight){t.weapon=H.LastLight,Nm(e,t,n);return}if(n.weapon>0&&n.weapon<=12?e.selectWeapon(t,n.weapon):lu(n,K.NextWeapon)?e.selectWeapon(t,Wm(t,1)):lu(n,K.PrevWeapon)?e.selectWeapon(t,Wm(t,-1)):lu(n,K.WeaponWheel)&&t.lastWeapon&&e.selectWeapon(t,t.lastWeapon),t.switchT>0){if(t.switchT-=r,t.switchT>0)return;t.weapon=t.switchTo}if(t.weapon=t.switchTo,lu(n,K.Melee)&&t.refireT<=0&&t.weapon!==H.Gauntlet){qm(e,t,!1),t.refireT=e.t.gauntlet.refire;return}let i=t.weapon;if((lu(n,K.Fire)||lu(n,K.AltFire))&&!e.hasAmmo(t,i))e.emit(W.Dry,t.id,-1,i,0,0,t.s.x,t.s.y,t.s.z),e.selectWeapon(t,Um(e,t));else switch(i){case H.Gauntlet:Km(e,t,n,r);break;case H.Tally:Jm(e,t,n,r);break;case H.Doorbreaker:Xm(e,t,n);break;case H.Buzzhound:$m(e,t,n,r);break;case H.ArcLance:eh(e,t,n,r);break;case H.GravityKnot:_m(e,t,n);break;case H.SwarmHive:vm(e,t,n,r);break;case H.ChronoMortar:Cm(e,t,n);break;case H.PrismRail:rh(e,t,n,r);break;case H.MagnetHarpoon:wm(e,t,n);break;case H.EchoRepeater:Tm(e,t,n);break;case H.DropCannon:Am(e,t,n,r)}}function Km(e,t,n,r){let i=e.t.gauntlet;if(t.charge<0&&t.refireT<=0&&lu(n,K.Fire)&&(t.charge=0),t.charge>=0)cu(n,K.Fire)?t.charge=Math.min(i.chargeTime,t.charge+r):(qm(e,t,t.charge>=i.chargeTime-1e-6),t.charge=-1,t.refireT=i.refire);else if(lu(n,K.AltFire)&&t.floorCdT<=0&&t.refireT<=0){let n=t.s;(n.grounded?0:e.traceWorld(n.x,n.y+.1,n.z,0,-1,0,2.5))<2.5&&(e.controller.impulse(n,0,Math.max(0,i.floorLaunch-Math.max(0,n.vy)),0),t.floorCdT=i.floorCooldown,t.refireT=i.refire,e.splash(n.x,n.y+.3,n.z,3,15,t.id,H.Gauntlet,7,t.id),e.emit(W.FloorLaunch,t.id,-1,H.Gauntlet,0,0,n.x,n.y,n.z))}}function qm(e,t,n){let r=e.t.gauntlet;e.eye(t,Y),e.aim(t,X),e.emit(W.Shot,t.id,-1,H.Gauntlet,+!!n,0,Y.x,Y.y,Y.z,X.x,X.y,X.z);let i=Math.cos(r.parryConeDeg*Math.PI/180);for(let n of e.projectiles){if(!n.active||n.stuck||n.owner===t.id||n.kind===U.Shard)continue;let a=n.x-Y.x,o=n.y-Y.y,s=n.z-Y.z,c=Math.hypot(a,o,s);if(c>r.parryRange||c>.3&&(a*X.x+o*X.y+s*X.z)/c<i)continue;let l=Math.hypot(n.vx,n.vy,n.vz)*r.parrySpeedScale;n.vx=X.x*l,n.vy=X.y*l,n.vz=X.z*l,n.owner=t.id,n.parried=!0,e.emit(W.Parry,t.id,-1,H.Gauntlet,n.kind,0,n.x,n.y,n.z)}let a=Math.min(r.range,e.traceWorld(Y.x,Y.y,Y.z,X.x,X.y,X.z,r.range)),o=e.traceFighters(Y.x,Y.y,Y.z,X.x,X.y,X.z,a,t.id,.35);if(o<0)return;let s=e.fighters[o],c=n?r.chargedDamage:r.tapDamage,l=X.x*r.knockback,u=X.y*r.knockback+2,d=X.z*r.knockback;n&&(l+=X.x*r.chargedLaunch,u+=Math.max(0,X.y)*r.chargedLaunch+5,d+=X.z*r.chargedLaunch),s.shield&&(s.shield=!1,s.shieldBrokenT=1.5,e.emit(W.ShieldBreak,t.id,s.id,H.Gauntlet,0,0,s.s.x,s.s.y+1,s.s.z));let f=e.isHead(s,Y.y+X.y*e.lastT);e.damage(s,t.id,c,H.Gauntlet,f?tu.Head:0,l,u,d,r.armorBreak)}function Jm(e,t,n,r){let i=e.t.tally;if(t.burstLeft>0){for(t.burstT-=r;t.burstLeft>0&&t.burstT<=1e-9;)Ym(e,t,i.burstDamage,!0),t.burstLeft--,t.burstT+=i.burstGap;t.burstLeft===0&&(t.altRefireT=i.burstCooldown,t.refireT=Math.max(t.refireT,.15))}else if(lu(n,K.AltFire)&&t.altRefireT<=0&&t.refireT<=0)t.burstLeft=3,t.burstT=0,Ym(e,t,i.burstDamage,!0),t.burstLeft--,t.burstT=i.burstGap;else if(cu(n,K.Fire)&&t.refireT<=0){let n=t.twin;Ym(e,t,i.damage*(n?i.twinDamageScale:1),!1),t.refireT=i.refire*(n?i.twinRefireScale:1)}}function Ym(e,t,n,r){let i=e.t.tally;e.eye(t,Y),e.aim(t,X);let a=e.spawnProjectile(U.Bolt,t.id,Y.x,Y.y,Y.z,X.x*i.speed,X.y*i.speed,X.z*i.speed,2,n);a&&(a.mark=r),t.twinSide=t.twin?-t.twinSide:1,e.emit(W.Shot,t.id,-1,H.Tally,+!!r,t.twinSide,Y.x,Y.y,Y.z,X.x,X.y,X.z)}function Xm(e,t,n){let r=e.t.doorbreaker;cu(n,K.Fire)&&t.refireT<=0&&t.ammo[H.Doorbreaker]>=1?(--t.ammo[H.Doorbreaker],t.refireT=r.refire,t.altRefireT=Math.max(t.altRefireT,r.refire),Zm(e,t)):cu(n,K.AltFire)&&t.altRefireT<=0&&t.refireT<=0&&t.ammo[H.Doorbreaker]>=r.slugAmmo&&(t.ammo[H.Doorbreaker]-=r.slugAmmo,t.altRefireT=r.slugRefire,t.refireT=r.slugRefire,Qm(e,t))}function Zm(e,t){let n=e.t.doorbreaker;e.eye(t,Y),e.aim(t,X),e.emit(W.Shot,t.id,-1,H.Doorbreaker,0,0,Y.x,Y.y,Y.z,X.x,X.y,X.z);let r=e.fighters.length;zm.fill(0,0,r),Bm.fill(0,0,r),Vm.fill(0,0,r);let i=n.spreadDeg*Math.PI/180,a=e.tick*.7;for(let r=0;r<n.pellets;r++){let o=i*Math.sqrt(r/n.pellets),s=r*Lm+a;mm(X,o*Math.cos(s),o*Math.sin(s),Rm);let c=e.traceWorld(Y.x,Y.y,Y.z,Rm.x,Rm.y,Rm.z,n.range),l=Math.min(c,n.range),u=e.traceFighters(Y.x,Y.y,Y.z,Rm.x,Rm.y,Rm.z,l,t.id),d=u>=0?e.lastT:l;u>=0?(zm[u]=zm[u]+n.pelletDamage,Bm[u]=Bm[u]+1,e.isHead(e.fighters[u],Y.y+Rm.y*d)&&(Vm[u]=1)):c<n.range&&e.emit(W.Impact,t.id,-1,H.Doorbreaker,0,0,Y.x+Rm.x*d,Y.y+Rm.y*d,Y.z+Rm.z*d,e.hit.nx,e.hit.ny,e.hit.nz),r%2==0&&e.emit(W.Tracer,t.id,-1,H.Doorbreaker,0,0,Y.x,Y.y,Y.z,Y.x+Rm.x*d,Y.y+Rm.y*d,Y.z+Rm.z*d)}for(let i=0;i<r;i++){if(!Bm[i])continue;let r=n.pelletKnockback*Bm[i];e.damage(e.fighters[i],t.id,zm[i],H.Doorbreaker,Vm[i]?tu.Head:0,X.x*r,X.y*r+r*.25,X.z*r)}if(t.s.pitch<-.8&&e.traceWorld(Y.x,Y.y,Y.z,X.x,X.y,X.z,n.jumpReach)<n.jumpReach){let r=e.mt.gravity,i=Math.sqrt(2*r*n.jumpHeight);e.controller.impulse(t.s,-X.x*4,Math.max(0,i-Math.max(0,t.s.vy)),-X.z*4),e.emit(W.ShotgunJump,t.id,-1,H.Doorbreaker,0,0,t.s.x,t.s.y,t.s.z)}}function Qm(e,t){let n=e.t.doorbreaker;e.eye(t,Y),e.aim(t,X),e.emit(W.Shot,t.id,-1,H.Doorbreaker,1,0,Y.x,Y.y,Y.z,X.x,X.y,X.z);let r=Y.x,i=Y.y,a=Y.z,o=X.x,s=X.y,c=X.z,l=n.range*2,u=n.slugDamage,d=t.id;for(let f=0;f<2;f++){let f=e.traceWorld(r,i,a,o,s,c,l),p=e.hit.nx,m=e.hit.ny,h=e.hit.nz,g=e.traceFighters(r,i,a,o,s,c,Math.min(f,l),d),_=g>=0?e.lastT:Math.min(f,l);if(e.emit(W.Tracer,t.id,-1,H.Doorbreaker,1,0,r,i,a,r+o*_,i+s*_,a+c*_),g>=0){let n=e.fighters[g],r=e.isHead(n,i+s*_);e.damage(n,t.id,u,H.Doorbreaker,r?tu.Head:0,o*5,2,c*5);return}if(f>=l)return;let v=r+o*f,y=i+s*f,b=a+c*f;e.emit(W.Impact,t.id,-1,H.Doorbreaker,1,0,v,y,b,p,m,h);let x=o*p+s*m+c*h;o-=2*x*p,s-=2*x*m,c-=2*x*h,r=v+p*.02,i=y+m*.02,a=b+h*.02,l-=f,u*=1+n.slugBounceBonus,d=-1}}function $m(e,t,n,r){let i=e.t.buzzhound,a=H.Buzzhound;if(cu(n,K.AltFire)&&t.shieldBrokenT<=0&&t.ammo[a]>0){t.shield=!0,t.ammo[a]=Math.max(0,t.ammo[a]-i.shieldAmmoPerSec*r),e.eye(t,Y),e.aim(t,X);let n=Math.cos(Math.PI/3);for(let o of e.fighters){if(!o.alive||!e.enemies(t,o))continue;let s=o.s.x-Y.x,c=o.s.y+o.s.height*.5-Y.y,l=o.s.z-Y.z,u=Math.hypot(s,c,l);u>i.shieldRange+e.t.hitRadius||(s*X.x+c*X.y+l*X.z)/u<n||e.damage(o,t.id,i.shieldDps*r,a,0,s/u*.3,0,l/u*.3)}for(let r of e.projectiles){if(!r.active||r.owner===t.id||r.stuck)continue;let o=r.x-Y.x,s=r.y-Y.y,c=r.z-Y.z,l=Math.hypot(o,s,c);l>i.shieldRange+.5||l>.2&&(o*X.x+s*X.y+c*X.z)/l<n||(r.active=!1,e.emit(W.Block,t.id,r.owner,a,r.kind,0,r.x,r.y,r.z))}}else cu(n,K.Fire)&&t.refireT<=0&&t.ammo[a]>=1&&(--t.ammo[a],t.refireT=i.refire,e.eye(t,Y),e.aim(t,X),e.spawnProjectile(U.Saw,t.id,Y.x,Y.y-.1,Y.z,X.x*i.speed,X.y*i.speed,X.z*i.speed,i.life,i.damage),e.emit(W.Shot,t.id,-1,a,0,0,Y.x,Y.y,Y.z,X.x,X.y,X.z))}function eh(e,t,n,r){let i=e.t.arc,a=H.ArcLance;cu(n,K.Fire)&&t.ammo[a]>0?((lu(n,K.Fire)||!t.beam)&&e.emit(W.Shot,t.id,-1,a,0,0,t.s.x,t.s.y+1.5,t.s.z),t.ammo[a]=Math.max(0,t.ammo[a]-i.ammoPerSec*r),th(e,t,r)):cu(n,K.AltFire)&&t.altRefireT<=0&&t.ammo[a]>=i.orbAmmo&&(t.ammo[a]-=i.orbAmmo,t.altRefireT=i.orbRefire,e.eye(t,Y),e.aim(t,X),e.spawnProjectile(U.Orb,t.id,Y.x+X.x*.6,Y.y+X.y*.6-.1,Y.z+X.z*.6,X.x*i.orbSpeed,X.y*i.orbSpeed,X.z*i.orbSpeed,i.orbLife,i.orbDamage),Dm(e,t,Ql.Orb,Y.x,Y.y,Y.z,X.x,X.y,X.z),e.emit(W.Shot,t.id,-1,a,1,0,Y.x,Y.y,Y.z,X.x,X.y,X.z))}function th(e,t,n){e.eye(t,Y),e.aim(t,X),Dm(e,t,Ql.Beam,Y.x,Y.y,Y.z,X.x,X.y,X.z),nh(e,t,Y.x,Y.y,Y.z,X.x,X.y,X.z,n,!1)}function nh(e,t,n,r,i,a,o,s,c,l){let u=e.t.arc,d=H.ArcLance;l||(t.beam=!0);let f=e.traceWorld(n,r,i,a,o,s,u.range),p=Math.min(f,u.range),m=-1;for(let c=0;c<e.projectiles.length;c++){let l=e.projectiles[c];if(!l.active||l.kind!==U.Orb||l.owner!==t.id)continue;let u=fm(n,r,i,a,o,s,l.x,l.y,l.z,.7);u>=0&&u<p&&(p=u,m=c)}let h=e.traceFighters(n,r,i,a,o,s,p,t.id);h>=0&&(p=e.lastT,m=-1);let g=n+a*p,_=r+o*p,v=i+s*p;if(l?e.emit(W.Tracer,t.id,-1,d,2,0,n,r,i,g,_,v):(t.beamX=g,t.beamY=_,t.beamZ=v),m>=0){let n=e.projectiles[m];n.active=!1,e.splash(n.x,n.y,n.z,u.overloadRadius,u.overloadBurst,t.id,d,8),e.spawnArea(t.id,n.x,n.y,n.z,u.overloadRadius,u.overloadTime,u.overloadDps),e.emit(W.Overload,t.id,-1,d,+!!l,0,n.x,n.y,n.z);return}if(h<0)return;let y=e.fighters[h],b=e.isHead(y,_);if(e.damage(y,t.id,u.dps*c,d,b?tu.Head:0),l)return;let x=y,S=1<<y.id|1<<t.id;for(let n=0;n<u.chainCount;n++){let n=null,r=u.chainRange;for(let i of e.fighters){if(!i.alive||S&1<<i.id||!e.enemies(t,i))continue;let a=Math.hypot(i.s.x-x.s.x,i.s.y-x.s.y,i.s.z-x.s.z);a>=r||e.world.lineOfSight(x.s.x,x.s.y+1,x.s.z,i.s.x,i.s.y+1,i.s.z,e.hit)&&(n=i,r=a)}if(!n)break;S|=1<<n.id,t.chain[t.chainCount++]=n.id,e.damage(n,t.id,u.dps*u.chainScale*c,d),x=n}for(let e=t.chainCount;e>0;e--)t.chain[e]=t.chain[e-1];t.chain[0]=y.id,t.chainCount++}function rh(e,t,n,r){let i=e.t.rail,a=H.PrismRail;if(t.charge<0&&t.refireT<=0&&lu(n,K.Fire)&&t.ammo[a]>=1&&(t.charge=0),t.charge>=0){if(cu(n,K.Fire)){t.charge=Math.min(i.chargeTime,t.charge+r);return}let o=t.charge/i.chargeTime;t.charge=-1,--t.ammo[a],t.refireT=i.refire,e.eye(t,Y),e.aim(t,X),e.emit(W.Shot,t.id,-1,a,o,0,Y.x,Y.y,Y.z,X.x,X.y,X.z),ih(e,t,Y.x,Y.y,Y.z,X.x,X.y,X.z,i.minDamage+(i.maxDamage-i.minDamage)*o,!0,0)}else if(lu(n,K.AltFire)&&t.altRefireT<=0&&t.ammo[a]>=i.shardAmmo){t.ammo[a]-=i.shardAmmo,t.altRefireT=.5;let n=0,r=-1,o=1/0;for(let i=0;i<e.projectiles.length;i++){let a=e.projectiles[i];a.active&&a.kind===U.Shard&&a.owner===t.id&&(n++,a.serial<o&&(o=a.serial,r=i))}n>=2&&r>=0&&(e.projectiles[r].active=!1),e.eye(t,Y),e.aim(t,X),e.spawnProjectile(U.Shard,t.id,Y.x,Y.y,Y.z,X.x*i.shardSpeed,X.y*i.shardSpeed,X.z*i.shardSpeed,i.shardLife,0),e.emit(W.Shot,t.id,-1,a,-1,0,Y.x,Y.y,Y.z,X.x,X.y,X.z)}}function ih(e,t,n,r,i,a,o,s,c,l,u){let d=e.t.rail,f=H.PrismRail,p=d.range,m=0;for(let h=0;h<3;h++){let h=e.traceWorld(n,r,i,a,o,s,p),g=e.hit.nx,_=e.hit.ny,v=e.hit.nz,y=Math.min(h,p),b=-1,x=-1;if(l){let t=e.level.prisms;if(t)for(let c=0;c<t.length;c++){let l=t[c],u=fm(n,r,i,a,o,s,l[0],l[1],l[2],e.t.themes.prismRadius);u>=0&&u<y&&(y=u,x=c)}for(let t=0;t<e.projectiles.length;t++){let c=e.projectiles[t];if(!c.active||c.kind!==U.Shard)continue;let l=fm(n,r,i,a,o,s,c.x,c.y,c.z,d.shardHitRadius);l>=0&&l<y&&(y=l,b=t,x=-1)}}for(let l of e.fighters){if(!l.alive||l.id===t.id||u&1<<l.id)continue;let d=e.t.hitRadius*l.hitScale,p=dm(n,r,i,a,o,s,l.s.x,l.s.y+d,l.s.y+l.s.height-d,l.s.z,d);if(p<0||p>y)continue;u|=1<<l.id;let m=e.isHead(l,r+o*p);e.damage(l,t.id,c,f,m?tu.Head:0,a*3,1.5,s*3)}if(e.emit(W.Tracer,t.id,-1,f,+!l,0,n,r,i,n+a*y,r+o*y,i+s*y),b>=0||x>=0){let n=b>=0?e.projectiles[b]:null,r=x>=0?e.level.prisms[x]:null;n&&(n.active=!1);let i=n??{x:r[0],y:r[1],z:r[2]};e.emit(W.Split,t.id,-1,f,d.splitBeams,0,i.x,i.y,i.z);let l=d.splitSpreadDeg*Math.PI/180,p={x:a,y:o,z:s};for(let n=0;n<d.splitBeams;n++){let r=n===0?0:(n-1)/(d.splitBeams-1)*Math.PI*2,a=n===0?0:l;mm(p,a*Math.cos(r),a*Math.sin(r),Rm);let o=Rm.x,s=Rm.y,f=Rm.z;u=ih(e,t,i.x+o*.1,i.y+s*.1,i.z+f*.1,o,s,f,c*d.splitDamageScale,!1,u)}return u}if(h>=p)return u;let S=n+a*h,C=r+o*h,w=i+s*h;if(e.emit(W.Impact,t.id,-1,f,0,0,S,C,w,g,_,v),m>=1)return u;let T=e.traceWorld(S+a*.02,C+o*.02,w+s*.02,a,o,s,d.pierceThickness);if(T>=d.pierceThickness)return u;m++;let E=.04+T;if(n=S+a*E,r=C+o*E,i=w+s*E,p-=h+E,p<=0)return u}return u}function ah(e){let t=0x6a09e667,n=0xbb67ae85,r=0x3c6ef372,i=0xa54ff53a;for(let a=0;a<e.length;a++){let o=e.charCodeAt(a);t=n^Math.imul(t^o,597399067),n=r^Math.imul(n^o,0xab0e9789),r=i^Math.imul(r^o,951274213),i=t^Math.imul(i^o,0xa1e38b93)}return t=Math.imul(r^t>>>18,597399067),n=Math.imul(i^n>>>22,0xab0e9789),r=Math.imul(t^r>>>17,951274213),i=Math.imul(n^i>>>19,0xa1e38b93),t^=n^r^i,n^=t,r^=t,i^=t,[t>>>0,n>>>0,r>>>0,i>>>0]}var oh=class e{a;b;c;d;constructor(e,t,n,r){this.a=e>>>0,this.b=t>>>0,this.c=n>>>0,this.d=r>>>0;for(let e=0;e<15;e++)this.nextU32()}static fromString(t){let[n,r,i,a]=ah(t);return new e(n,r,i,a)}nextU32(){let e=(this.a+this.b|0)+this.d|0;return this.d=this.d+1|0,this.a=this.b^this.b>>>9,this.b=this.c+(this.c<<3)|0,this.c=this.c<<21|this.c>>>11,this.c=this.c+e|0,e>>>0}next(){return this.nextU32()/4294967296}range(e,t){return e+(t-e)*this.next()}int(e,t){let n=t-e+1;if(n<=0||n>4294967296)throw RangeError(`bad int range ${e}..${t}`);let r=4294967296-4294967296%n,i=this.nextU32();for(;i>=r;)i=this.nextU32();return e+i%n}chance(e){return this.next()<e}pick(e){if(e.length===0)throw RangeError(`pick from empty array`);return e[this.int(0,e.length-1)]}shuffle(e){for(let t=e.length-1;t>0;t--){let n=this.int(0,t),r=e[t];e[t]=e[n],e[n]=r}return e}getState(){return[this.a>>>0,this.b>>>0,this.c>>>0,this.d>>>0]}setState(e){this.a=e[0]>>>0,this.b=e[1]>>>0,this.c=e[2]>>>0,this.d=e[3]>>>0}},sh=class{seed;version;streams=new Map;constructor(e,t){this.seed=e,this.version=t}stream(e){let t=this.streams.get(e);return t||(t=oh.fromString(`${this.seed}|v${this.version}|${e}`),this.streams.set(e,t)),t}fork(e,t){return oh.fromString(`${this.seed}|v${this.version}|${e}#${t}`)}},ch=256,lh=16,uh=512,dh=.18,fh=4,ph=class{world;controller;level;t;mt;setup;fighters=[];projectiles=[];areas=[];items=[];events=[];eventCount=0;time=0;tick=0;firstFragDone=!1;stepping=null;serial=0;hit=cp();dir={x:0,y:0,z:0};dropT=0;rng=new oh(1,2,3,4);vampire=0;onFragHook=null;onDamageHook=null;strikeT=0;strikeAt=-1;conducting=!1;still={moveX:0,moveY:0,lookYaw:0,lookPitch:0,held:0,pressed:0,released:0,dodgeX:0,dodgeY:0,weapon:0,device:`kbm`};constructor(e,t,n,r,i,a){this.world=e,this.controller=t,this.level=n,this.t=r,this.mt=i,this.setup=a;for(let e=0;e<ch;e++)this.projectiles.push({active:!1,kind:U.Bolt,owner:-1,x:0,y:0,z:0,px:0,py:0,pz:0,vx:0,vy:0,vz:0,life:0,bounces:0,damage:0,stuck:!1,mark:!1,parried:!1,serial:0,target:-1,alt:!1,orbit:-1,ang:0,slowed:!1,mod:0,extraBounces:0,weapon:0});for(let e=0;e<lh;e++)this.areas.push({active:!1,kind:eu.Storm,age:0,owner:-1,x:0,y:0,z:0,radius:0,t:0,dps:0});for(let e=0;e<uh;e++)this.events.push({type:W.Shot,a:-1,b:-1,weapon:0,value:0,flags:0,x:0,y:0,z:0,x2:0,y2:0,z2:0});for(let e of a.items){let t=hh(e);t.hx=t.x,t.hy=t.y,t.hz=t.z,this.items.push(t)}this.strikeT=r.themes.strikeEvery,t.harpoonOnFire=!1,t.onDamage=(e,t)=>{let n=this.stepping;n&&n.s===e&&this.envDamage(n,t)},t.onFellOut=e=>{let t=this.stepping;t&&t.s===e&&this.fellOut(t)}}addFighter(e,t,n,r){let i=$l(this.fighters.length,e,t,n,r);return this.fighters.push(i),this.loadout(i),i}loadout(e){let t=this.t;e.owned=1<<H.Gauntlet|1<<H.Tally,e.ammo.fill(0),e.weapon=H.Tally,e.switchTo=H.Tally,e.switchT=0,e.lastWeapon=H.Gauntlet,e.twin=!1,e.armor=0,e.s.health=t.maxHealth,e.fury=e.cloak=e.jet=0,e.s.airJumpsMax=0,e.s.airJumps=0,e.markT=0,e.shieldBrokenT=0,e.freezeT=0,e.modMask=0,e.modT=0,e.salvoLeft=0,Hm(e),this.applyLoadoutHook?.(e)}applyLoadoutHook=null;hazardY=-1/0;spawnOk=null;addTempItem(e,t,n,r,i,a){for(let o=0;o<this.items.length;o++){let s=this.items[o];if(s.temp&&s.respawnT===1/0)return Object.assign(s,{code:e,sub:t,x:n,y:r,z:i,respawnT:0,life:a,respawn:void 0,hx:n,hy:r,hz:i}),o}return this.items.push({code:e,sub:t,x:n,y:r,z:i,respawnT:0,temp:!0,life:a,hx:n,hy:r,hz:i}),this.items.length-1}get beatLen(){return 60/this.t.bpm}beatOffset(){let e=this.beatLen,t=this.time-Math.floor(this.time/e)*e;return t<=e/2?t:t-e}modsFor(e,t){let n=e.modT>0&&e.modWeapon===t?e.modMask:0,r=e.perm;for(let e=0;e<8;e++)r[e]>0&&(n|=1<<e);return n}modLevel(e,t,n){let r=e.perm[n];return e.modT>0&&e.modWeapon===t&&e.modMask&1<<n&&r++,r}giveMod(e,t){e.modMask=1<<t,e.modWeapon=e.switchTo,e.modT=this.t.overclock.time,this.emit(W.Mod,e.id,-1,e.switchTo,t,0,e.s.x,e.s.y,e.s.z)}eye(e,t){return t.x=e.s.x,t.y=e.s.y+e.s.height-dh,t.z=e.s.z,t}aim(e,t){return pm(e.s.yaw,e.s.pitch,t)}enemies(e,t){return e===t?!1:!this.setup.team||e.team!==t.team}step(e,t){this.eventCount=0,this.tick++,this.time+=t;for(let n=0;n<this.fighters.length;n++){let r=this.fighters[n],i=e[n];if(r.alive)r.warhead>=0?(Pm(this,r,i),Object.assign(r.prev,r.s),this.stepping=r,this.controller.step(r.s,this.still,t),this.stepping=null,this.timers(r,t)):(!r.bot&&i.device!==`kbm`&&this.aimAssist(r,i,t),Object.assign(r.prev,r.s),r.timeScale=this.timeScaleAt(r.s.x,r.s.y+1,r.s.z,!1)*(r.freezeT>0?this.t.overclock.freezeScale:1),this.stepping=r,r.flyer?this.fly(r,t*r.timeScale):r.anchored?(r.s.yaw+=i.lookYaw,r.s.pitch=Math.max(-1.5,Math.min(1.5,r.s.pitch+i.lookPitch))):this.controller.step(r.s,i,t*r.timeScale),this.stepping=null,r.alive&&(r.s.teleported&&r.s.events&(vp.Teleport|vp.BlinkTeleport)&&this.telefrag(r),r.s.teleported&&Object.assign(r.prev,r.s),r.airT=r.s.grounded?0:r.airT+t,Gm(this,r,i,t),this.pickups(r),this.timers(r,t)));else{if(r.deadT+=t,r.noRespawn)continue;Object.assign(r.prev,r.s);let e=lu(i,K.Fire)||lu(i,K.Jump);r.deadT>=this.t.respawnDelay&&(r.bot||e||r.deadT>=this.t.respawnForce)&&this.respawn(r)}}this.stepProjectiles(t),this.stepAreas(t);for(let e of this.fighters)e.echo.active&&km(this,e,t);this.dropT>0&&(this.dropT=Math.max(0,this.dropT-t)),this.level.strikes&&this.stepLightning(t);for(let e of this.items)e.temp?e.respawnT===0&&(e.life=(e.life??0)-t)<=0?e.respawnT=1/0:e.respawnT>0&&e.respawnT!==1/0&&(e.respawnT=Math.max(0,e.respawnT-t)):e.respawnT>0&&(e.respawnT=Math.max(0,e.respawnT-t))}stepLightning(e){let t=this.t.themes,n=this.level.strikes;if(n.length){if(this.strikeT-=e,this.strikeAt<0&&this.strikeT<=t.strikeWarn){this.strikeAt=this.rng.int(0,n.length-1);let e=n[this.strikeAt];this.emit(W.Lightning,-1,-1,0,0,0,e[0],e[1],e[2],t.strikeRadius)}if(this.strikeAt>=0&&this.strikeT<=0){let e=n[this.strikeAt];this.emit(W.Lightning,-1,-1,0,1,0,e[0],e[1],e[2],t.strikeRadius);for(let n of this.fighters){if(!n.alive)continue;let r=n.s.x-e[0],i=n.s.y-e[1],a=n.s.z-e[2],o=Math.sqrt(r*r+i*i+a*a);o>=t.strikeRadius||this.envDamage(n,t.strikeDamage*(1-.5*(o/t.strikeRadius)))}this.strikeAt=-1,this.strikeT=t.strikeEvery}}}flyP=new z;fly(e,t){let n=e.s;n.x+=n.vx*t,n.y+=n.vy*t,n.z+=n.vz*t;let r=this.flyP.set(n.x,n.y,n.z);this.world.resolveCapsule(r,.35*e.hitScale,n.height,null),n.x=r.x,n.y=r.y,n.z=r.z,n.grounded=!1,n.events=0,n.teleported=!1,n.y<this.level.killY&&this.fellOut(e)}inCoolant(e){let t=this.level.zones;if(!t)return!1;let n=e.s.x,r=e.s.y+.1,i=e.s.z;for(let e=0;e<t.length;e++){let a=t[e];if(a.coolant&&n>=a.min[0]&&n<=a.max[0]&&r>=a.min[1]&&r<=a.max[1]&&i>=a.min[2]&&i<=a.max[2])return!0}return!1}timers(e,t){let n=this.t;e.protectT=Math.max(0,e.protectT-t),e.markT=Math.max(0,e.markT-t),e.hurtT=Math.max(0,e.hurtT-t),e.shieldBrokenT=Math.max(0,e.shieldBrokenT-t),e.floorCdT=Math.max(0,e.floorCdT-t),e.freezeT=Math.max(0,e.freezeT-t),e.reelCdT=Math.max(0,e.reelCdT-t),e.echoCdT=Math.max(0,e.echoCdT-t),e.modT>0&&(e.modT=Math.max(0,e.modT-t)),e.multiT>0&&(e.multiT-=t,e.multiT<=0&&(e.multi=0)),e.fury>0&&(e.fury=Math.max(0,e.fury-t)),e.cloak>0&&(e.cloak=Math.max(0,e.cloak-t)),e.jet>0&&(e.jet=Math.max(0,e.jet-t),e.jet===0&&(e.s.airJumpsMax=0,e.s.airJumps=0)),e.s.health>n.maxHealth&&(e.s.health=Math.max(n.maxHealth,e.s.health-n.overchargeDecay*t))}aaEye={x:0,y:0,z:0};aaDir={x:0,y:0,z:0};aimAssist(e,t,n){let r=this.t.aimAssist;if(!r.enabled)return;let i=this.eye(e,this.aaEye),a=this.aim(e,this.aaDir),o=Math.cos(r.coneDeg*Math.PI/180),s=-1,c=o;for(let t of this.fighters){if(!t.alive||!this.enemies(e,t)||t.cloak>0)continue;let n=t.s.x-i.x,o=t.s.y+t.s.height*.6-i.y,l=t.s.z-i.z,u=Math.hypot(n,o,l);if(u>r.range||u<.5)continue;let d=(n*a.x+o*a.y+l*a.z)/u;d<=c||this.world.lineOfSight(i.x,i.y,i.z,t.s.x,t.s.y+t.s.height*.6,t.s.z,this.hit)&&(s=t.id,c=d)}if(s<0||(t.lookYaw*=r.slowdown,t.lookPitch*=r.slowdown,t.moveX===0&&t.moveY===0&&t.lookYaw===0&&t.lookPitch===0))return;let l=this.fighters[s],u=l.s.x-i.x,d=l.s.y+l.s.height*.6-i.y,f=l.s.z-i.z,p=Math.atan2(-u,-f),m=Math.atan2(d,Math.hypot(u,f)),h=p-e.s.yaw;h=Math.atan2(Math.sin(h),Math.cos(h));let g=m-e.s.pitch,_=Math.min(1,r.pull*n);t.lookYaw+=h*_,t.lookPitch+=g*_}damage(e,t,n,r,i=0,a=0,o=0,s=0,c=1){if(!e.alive||n<=0)return e.alive&&(a||o||s)&&this.controller.impulse(e.s,a,o,s),0;let l=this.t,u=t>=0?this.fighters[t]:null,d=n;if(u&&u.fury>0&&(d*=l.powerups.furyScale),u&&(d*=u.dmgScale),u===e?d*=l.selfDamageScale:u&&!this.enemies(u,e)&&(d*=l.friendlyFire),(a||o||s)&&this.controller.impulse(e.s,a,o,s),e.protectT>0&&u!==e&&(d=0),e.frontShield>0&&u&&u!==e){let n=u.s.x-e.s.x,i=u.s.z-e.s.z,a=Math.hypot(n,i)||1;(-Math.sin(e.s.yaw)*n-Math.cos(e.s.yaw)*i)/a>.5&&(d*=1-e.frontShield,this.emit(W.Block,t,e.id,r,0,0,e.s.x,e.s.y+e.s.height*.6,e.s.z))}if(d<=0)return 0;let f=Math.min(e.armor/c,d*l.armorAbsorb);e.armor=Math.max(0,e.armor-f*c);let p=d-f;if(e.s.health-=p,u&&u!==e&&u.alive){let t=this.modsFor(u,r),n=this.vampire;t&1<<ql.Vampiric&&(n+=l.overclock.vampiric*this.modLevel(u,r,ql.Vampiric)),n>0&&(u.s.health=Math.min(l.overchargeMax,u.s.health+d*n)),t&1<<ql.Freeze&&(e.freezeT=l.overclock.freezeTime)}return u&&u!==e&&(e.lastAttacker=u.id,e.lastAttackT=this.time,e.hurtX=u.s.x-e.s.x,e.hurtZ=u.s.z-e.s.z,e.hurtT=1),this.emit(W.Hit,t,e.id,r,d,i,e.s.x,e.s.y+e.s.height*.6,e.s.z),this.onDamageHook?.(e,t,d),e.s.health<=0&&this.frag(e,t,r,i),r===H.ArcLance&&!this.conducting&&this.inCoolant(e)&&this.conduct(e,t,d),d}conduct(e,t,n){let r=this.t.themes;this.conducting=!0;for(let i of this.fighters){if(i===e||!i.alive||i.id===t||!this.inCoolant(i))continue;let a=i.s.x-e.s.x,o=i.s.z-e.s.z;a*a+o*o>r.conductRange*r.conductRange||this.damage(i,t,n*r.conductShare,H.ArcLance,0)}this.conducting=!1}envDamage(e,t){let n=e.lastAttacker>=0&&this.time-e.lastAttackT<fh?e.lastAttacker:-1;e.alive&&(e.s.health-=t,this.emit(W.Hit,-1,e.id,0,t,tu.Env,e.s.x,e.s.y,e.s.z),e.s.health<=0&&this.frag(e,n,0,tu.Env))}fellOut(e){let t=e.lastAttacker>=0&&this.time-e.lastAttackT<fh?e.lastAttacker:-1;e.s.health=0,this.frag(e,t,0,tu.Env)}frag(e,t,n,r){if(!e.alive)return;let i=this.t;if(e.alive=!1,e.deadT=0,e.deaths++,e.lastStreak=e.streak,e.streak=0,e.beam=!1,e.shield=!1,e.charge=-1,e.s.vx=e.s.vy=e.s.vz=0,e.s.harpoon=!1,e.s.blink=0,e.warhead>=0){let t=this.projectiles[e.warhead];t?.active&&t.kind===U.Warhead&&Fm(this,t),e.warhead=-1}let a=r&(tu.Head|tu.Telefrag|tu.Env|tu.Power),o=t>=0?this.fighters[t]:null,s=0;if(!o||o===e?(e.frags--,a|=tu.Suicide):(o.frags+=this.enemies(o,e)?1:-1,o.streak++,o.multi=o.multiT>0?o.multi+1:1,o.multiT=i.multiKillWindow,s=o.multi,e.airT>.35&&!(r&tu.Env)&&(a|=tu.Air),this.firstFragDone||(this.firstFragDone=!0,a|=tu.First),n&&Kl[n]?.power&&(a|=tu.Power)),this.emit(W.Frag,t,e.id,n,s,a,e.s.x,e.s.y+.9,e.s.z,o?o.streak:0,0,0),o&&o!==e&&this.modsFor(o,n)&1<<ql.ChainReaction&&!this.chaining){let t=this.t.overclock;this.chaining=!0,this.splash(e.s.x,e.s.y+1,e.s.z,t.chainRadius,t.chainDamage,o.id,n,8,e.id),this.emit(W.Impact,o.id,-1,H.SwarmHive,3,0,e.s.x,e.s.y+1,e.s.z),this.chaining=!1}this.onFragHook?.(e,o&&o!==e?o:null)}chaining=!1;respawn(e){let t=this.pickSpawn(e),n=e.s;n.x=t.pos[0],n.y=t.pos[1],n.z=t.pos[2],n.yaw=t.yaw,this.level.spawn={pos:[t.pos[0],t.pos[1],t.pos[2]],yaw:t.yaw},this.controller.respawn(n),e.alive=!0,e.deadT=0,e.protectT=this.t.spawnProtection,e.airT=0,e.lastAttacker=-1,this.loadout(e),Object.assign(e.prev,n),this.emit(W.Respawn,e.id,-1,0,0,0,n.x,n.y,n.z)}spawnFor=null;pickSpawn(e){let t=this.spawnFor?.(e);if(t)return t;let n=this.setup.spawns,r=n[0],i=-1/0;for(let t=0;t<n.length;t++){let a=n[t];if(this.setup.team&&a.team>=0&&e.team>=0&&a.team!==e.team)continue;let o=1e9,s=!1;for(let t of this.fighters){if(t===e||!t.alive)continue;let n=Math.hypot(t.s.x-a.pos[0],t.s.y-a.pos[1],t.s.z-a.pos[2]);n<2&&(s=!0),this.enemies(e,t)&&(o=Math.min(o,n))}let c=(this.spawnOk&&!this.spawnOk(a)?-1e7:0)+(s?-1e6:0)+Math.min(o,200);c>i&&(i=c,r=a)}return r}telefrag(e){let t=this.mt.radius*2;for(let n of this.fighters)n!==e&&n.alive&&Math.hypot(n.s.x-e.s.x,n.s.z-e.s.z)<t&&Math.abs(n.s.y-e.s.y)<e.s.height&&(n.s.health=0,this.frag(n,e.id,0,tu.Telefrag))}pickups(e){let t=this.t,n=t.pickupRadius*t.pickupRadius;for(let t=0;t<this.items.length;t++){let r=this.items[t];if(r.respawnT>0)continue;let i=e.s.x-r.x,a=e.s.z-r.z,o=e.s.y-r.y;i*i+a*a>n||o<-.6||o>1.6||this.take(e,r)&&(r.temp&&(r.respawnT=r.respawn??1/0),this.emit(W.Pickup,e.id,-1,t,r.code,r.sub,r.x,r.y,r.z))}}takeItem(e,t){let n=this.items[t];return!n||n.respawnT>0||!this.take(e,n)?!1:(n.temp&&(n.respawnT=n.respawn??1/0),this.emit(W.Pickup,e.id,-1,t,n.code,n.sub,n.x,n.y,n.z),!0)}take(e,t){let n=this.t,r=n.respawn;switch(t.code){case G.Weapon:{let n=t.sub,i=Kl[n];if(n===H.Tally){if(e.twin)return!1;e.twin=!0}else if(e.owned&1<<n){if(e.ammo[n]>=i.maxAmmo)return!1;e.ammo[n]=Math.min(i.maxAmmo,e.ammo[n]+i.pickupAmmo)}else e.owned|=1<<n,e.ammo[n]=Math.min(i.maxAmmo,e.ammo[n]+i.pickupAmmo),this.selectWeapon(e,n);return t.respawnT=r.weapon,!0}case G.Health:return e.s.health>=n.maxHealth?!1:(e.s.health=Math.min(n.maxHealth,e.s.health+n.pickups.health),t.respawnT=r.health,!0);case G.Mega:return e.s.health>=n.overchargeMax?!1:(e.s.health=Math.min(n.overchargeMax,e.s.health+n.pickups.mega),t.respawnT=r.mega,!0);case G.Armor:return e.armor>=n.maxArmor?!1:(e.armor=Math.min(n.maxArmor,e.armor+n.pickups.armor),t.respawnT=r.armor,!0);case G.Ammo:{let n=!1;for(let t=1;t<e.ammo.length;t++){let r=Kl[t];!r||!r.maxAmmo||!r.packAmmo||!(e.owned&1<<t)||e.ammo[t]>=r.maxAmmo||(e.ammo[t]=Math.min(r.maxAmmo,e.ammo[t]+r.packAmmo),n=!0)}return n?(t.respawnT=r.ammo,!0):!1}case G.Crate:return this.giveMod(e,this.rng.int(0,7)),t.respawnT=n.overclock.respawn,!0;case G.Super:return e.owned|=1<<H.LastLight,e.ammo[H.LastLight]=1,e.lastWeapon=e.switchTo,e.switchTo=H.LastLight,e.weapon=H.LastLight,e.switchT=0,Hm(e),t.respawnT=1/0,this.emit(W.Super,e.id,-1,H.LastLight,1,0,e.s.x,e.s.y,e.s.z),!0;case G.Powerup:{let i=n.powerups;return t.sub===Xl.Fury?e.fury=i.furyTime:t.sub===Xl.Cloak?e.cloak=i.cloakTime:t.sub===Xl.Jet?(e.jet=i.jetTime,e.s.airJumpsMax=i.jetJumps,e.s.airJumps=i.jetJumps):e.armor=Math.min(n.maxArmor,e.armor+n.pickups.overshield),t.respawnT=r.powerup,!0}}return!1}selectWeapon(e,t){e.owned&1<<t&&e.switchTo!==t&&(e.lastWeapon=e.switchTo,e.switchTo=t,e.switchT=this.t.weaponSwitchTime,Hm(e),this.emit(W.Switch,e.id,-1,t,0,0,e.s.x,e.s.y,e.s.z))}hasAmmo(e,t,n=1){return Kl[t].maxAmmo===0||e.ammo[t]>=n-1e-6}traceWorld(e,t,n,r,i,a,o){return this.world.raycast(e,t,n,r,i,a,o,this.hit)?this.hit.distance:1/0}traceFighters(e,t,n,r,i,a,o,s,c=0){let l=-1,u=o;for(let o of this.fighters){if(!o.alive||o.id===s)continue;let d=o.s,f=this.t.hitRadius*o.hitScale+c,p=dm(e,t,n,r,i,a,d.x,d.y+f,d.y+d.height-f,d.z,f);p>=0&&p<=u&&(u=p,l=o.id)}return this.lastT=u,this.warheadsLive>0&&s>=0&&this.shootWarheads(e,t,n,r,i,a,u,s),l}warheadsLive=0;shootWarheads(e,t,n,r,i,a,o,s){let c=this.fighters[s];for(let l of this.projectiles){if(!l.active||l.kind!==U.Warhead||l.owner===s)continue;let u=this.fighters[l.owner];if(c&&u&&!this.enemies(c,u))continue;let d=fm(e,t,n,r,i,a,l.x,l.y,l.z,.8);d<0||d>o||(l.active=!1,this.warheadsLive--,u&&(u.warhead=-1),this.emit(W.Super,s,l.owner,H.LastLight,3,0,l.x,l.y,l.z))}}timeScaleAt(e,t,n,r){let i=1,a=this.t.mortar;for(let o of this.areas){if(!o.active||o.kind!==eu.SlowDome&&o.kind!==eu.HasteDome)continue;let s=e-o.x,c=t-o.y,l=n-o.z;s*s+c*c+l*l>o.radius*o.radius||(i*=o.kind===eu.HasteDome?a.haste:r?a.slowProjectiles:a.slowFighters)}return i}lastT=0;isHead(e,t){return t>=e.s.y+e.s.height-this.t.headshotHeight}splash(e,t,n,r,i,a,o,s=0,c=-1){for(let l of this.fighters){if(!l.alive||l.id===c)continue;let u=l.s.y+l.s.height*.5,d=l.s.x-e,f=u-t,p=l.s.z-n,m=Math.max(0,Math.hypot(d,f,p)-this.t.hitRadius*l.hitScale);if(m>=r||!this.world.lineOfSight(e,t,n,l.s.x,u,l.s.z,this.hit))continue;let h=1-m/r,g=Math.hypot(d,f,p)||1;this.damage(l,a,i*h,o,0,d/g*s*h,f/g*s*h+s*.3*h,p/g*s*h)}}spawnProjectile(e,t,n,r,i,a,o,s,c,l){let u=null;for(let e of this.projectiles)if(!e.active){u=e;break}if(!u)return null;u.active=!0,u.kind=e,u.owner=t,u.x=u.px=n,u.y=u.py=r,u.z=u.pz=i,u.vx=a,u.vy=o,u.vz=s,u.life=c,u.bounces=0,u.damage=l,u.stuck=!1,u.mark=!1,u.parried=!1,u.serial=++this.serial,u.target=-1,u.alt=!1,u.orbit=-1,u.ang=0,u.slowed=!1,u.weapon=mh[e]??0;let d=t>=0?this.fighters[t]:void 0;if(u.mod=d?this.modsFor(d,u.weapon):0,u.extraBounces=0,d&&u.mod){let e=this.t.overclock;u.mod&1<<ql.Rubber&&(u.extraBounces+=e.rubberBounces*this.modLevel(d,u.weapon,ql.Rubber)),u.mod&1<<ql.Ricochet&&(u.extraBounces+=this.modLevel(d,u.weapon,ql.Ricochet))}return e===U.Warhead&&this.warheadsLive++,u}projRadius(e){return e===U.Saw?.25:e===U.Orb||e===U.Knot?.35:e===U.Shard?.12:e===U.Warhead?.5:e===U.Grenade?.2:e===U.Rocket?.15:.1}radiusOf(e){let t=this.projRadius(e.kind);return e.mod&1<<ql.Giant?t*this.t.overclock.giantScale:t}stepProjectiles(e){let t=this.t;for(let n=0;n<this.projectiles.length;n++){let r=this.projectiles[n];if(!r.active)continue;if(r.px=r.x,r.py=r.y,r.pz=r.z,r.life-=e,r.life<=0){this.expire(r);continue}if(r.stuck)continue;if(r.orbit>=0){this.orbitKnot(r,e);continue}if(r.kind===U.Rocket&&r.alt){this.orbitOwner(r,e);continue}if(r.kind===U.Saw&&r.bounces>=t.buzzhound.homeAfter?this.home(r,e,t.buzzhound.homeRange,t.buzzhound.homeTurn):r.kind===U.Rocket&&r.target>=0?this.homeOn(r,this.fighters[r.target],e,t.swarm.rocketTurn):r.mod&1<<ql.Homing&&this.home(r,e,t.overclock.homingRange,4),!r.active)continue;r.kind===U.Shard?r.vy-=this.mt.gravity*.35*e:r.kind===U.Knot?r.vy-=this.mt.gravity*this.controller.gravityScale*t.knot.gravity*e:r.kind===U.Grenade&&(r.vy-=this.mt.gravity*this.controller.gravityScale*e),this.singularities>0&&this.bend(r,e);let i=1;if(this.domes>0){i=this.timeScaleAt(r.x,r.y,r.z,!0);let e=i<1;r.slowed&&!e&&r.kind===U.Rocket&&(r.vx*=t.mortar.exitBoost,r.vy*=t.mortar.exitBoost,r.vz*=t.mortar.exitBoost,r.life=Math.max(r.life,2)),r.slowed=e}if(r.kind===U.Saw&&this.singularities>0&&this.captureSaw(r,n))continue;let a=Math.hypot(r.vx,r.vy,r.vz);if(a<1e-6)continue;let o=a*e*i;for(let e=0;e<3&&o>1e-6&&r.active;e++){let e=this.radiusOf(r),t=Math.hypot(r.vx,r.vy,r.vz),n=r.vx/t,i=r.vy/t,a=r.vz/t,s=this.traceWorld(r.x,r.y,r.z,n,i,a,o+e),c=this.hit.nx,l=this.hit.ny,u=this.hit.nz,d=r.bounces>0||r.parried?-1:r.owner,f=this.traceFighters(r.x,r.y,r.z,n,i,a,Math.min(o,s),d,e);if(!r.active)break;if(f>=0){let e=this.lastT;r.x+=n*e,r.y+=i*e,r.z+=a*e,this.projectileHitFighter(r,this.fighters[f],n,i,a);break}if(s<o+e){let t=Math.max(0,s-e);if(r.x+=n*t,r.y+=i*t,r.z+=a*t,o-=t,r.extraBounces>0&&r.kind!==U.Saw&&r.kind!==U.Shard&&r.kind!==U.Warhead){r.extraBounces--,this.reflect(r,c,l,u,1),this.emit(W.Bounce,r.owner,-1,r.weapon,r.bounces,0,r.x,r.y,r.z,c,l,u);continue}this.projectileHitWorld(r,c,l,u)}else r.x+=n*o,r.y+=i*o,r.z+=a*o,o=0}r.active&&r.y<this.level.killY-20&&this.deactivate(r)}}reflect(e,t,n,r,i){let a=e.vx*t+e.vy*n+e.vz*r;e.vx=(e.vx-2*a*t)*i,e.vy=(e.vy-2*a*n)*i,e.vz=(e.vz-2*a*r)*i,e.x+=t*.02,e.y+=n*.02,e.z+=r*.02,e.bounces++}deactivate(e){if(e.active&&(e.active=!1,e.kind===U.Warhead)){this.warheadsLive--;let t=this.fighters[e.owner];t&&t.warhead>=0&&this.projectiles[t.warhead]===e&&(t.warhead=-1)}}projectileHitFighter(e,t,n,r,i){let a=this.t;switch(e.kind){case U.Bolt:{let r=this.isHead(t,e.y);this.damage(t,e.owner,e.damage,H.Tally,r?tu.Head:0,n*.6,0,i*.6),e.mark&&e.owner>=0&&t.alive&&(t.markT=a.tally.markTime,t.markBy=e.owner,this.emit(W.Mark,e.owner,t.id,H.Tally,0,0,t.s.x,t.s.y,t.s.z)),this.emit(W.Impact,e.owner,t.id,H.Tally,0,0,e.x,e.y,e.z),e.active=!1;return}case U.Saw:{let r=this.isHead(t,e.y);this.damage(t,e.owner,e.damage,H.Buzzhound,r?tu.Head:0,n*3,1,i*3),this.emit(W.Impact,e.owner,t.id,H.Buzzhound,0,0,e.x,e.y,e.z),e.active=!1;return}case U.Orb:this.explodeOrb(e);return;case U.Shard:e.vx=e.vz=0;return;case U.Knot:this.damage(t,e.owner,a.knot.directDamage,H.GravityKnot,0,n*2,1,i*2),this.openKnot(e);return;case U.Rocket:this.damage(t,e.owner,a.swarm.rocketDamage,H.SwarmHive,this.isHead(t,e.y)?tu.Head:0),this.explodeRocket(e,t.id);return;case U.Grenade:this.damage(t,e.owner,a.mortar.directDamage,H.ChronoMortar,0,n*3,1,i*3),this.openDome(e);return;case U.Warhead:Fm(this,e);return}}projectileHitWorld(e,t,n,r){let i=this.t;switch(e.kind){case U.Bolt:this.emit(W.Impact,e.owner,-1,H.Tally,0,0,e.x,e.y,e.z,t,n,r),e.active=!1;return;case U.Saw:if(e.bounces>=i.buzzhound.bounces+e.extraBounces){this.emit(W.Impact,e.owner,-1,H.Buzzhound,0,0,e.x,e.y,e.z,t,n,r),e.active=!1;return}this.reflect(e,t,n,r,i.buzzhound.bounceSpeedup),e.damage+=i.buzzhound.bounceDamage,this.emit(W.Bounce,e.owner,-1,H.Buzzhound,e.bounces,0,e.x,e.y,e.z,t,n,r);return;case U.Orb:this.explodeOrb(e);return;case U.Shard:e.stuck=!0,e.vx=e.vy=e.vz=0,e.x+=t*.05,e.y+=n*.05,e.z+=r*.05,this.emit(W.Impact,e.owner,-1,H.PrismRail,1,0,e.x,e.y,e.z,t,n,r);return;case U.Knot:e.x+=t*.3,e.y+=n*.3,e.z+=r*.3,this.openKnot(e);return;case U.Rocket:this.explodeRocket(e,-1);return;case U.Grenade:if(n>.6&&e.bounces>0){e.y+=.2,this.openDome(e);return}this.reflect(e,t,n,r,.45),this.emit(W.Bounce,e.owner,-1,H.ChronoMortar,e.bounces,0,e.x,e.y,e.z,t,n,r);return;case U.Warhead:Fm(this,e);return}}singularities=0;domes=0;openKnot(e){let t=this.t.knot;this.deactivate(e),this.spawnArea(e.owner,e.x,e.y,e.z,t.radius,t.life,t.coreDps,eu.Singularity),this.emit(W.Knot,e.owner,-1,H.GravityKnot,1,0,e.x,e.y,e.z)}repulse(e){this.t.knot;let t=null;for(let n of this.areas)n.active&&n.kind===eu.Singularity&&n.owner===e&&(!t||n.age<t.age)&&(t=n);if(!t){for(let t of this.projectiles)if(t.active&&t.kind===U.Knot&&t.owner===e)return this.deactivate(t),this.repulseAt(e,t.x,t.y,t.z),!0;return!1}return this.closeArea(t,!1),this.repulseAt(e,t.x,t.y,t.z),!0}repulseAt(e,t,n,r){let i=this.t.knot,a=e>=0?this.fighters[e]:void 0;for(let o of this.fighters){if(!o.alive)continue;let s=o.s.y+o.s.height*.5,c=o.s.x-t,l=o.s.z-r,u=Math.max(0,Math.hypot(c,s-n,l)-this.t.hitRadius);if(u>=i.repulseRadius||!this.world.lineOfSight(t,n,r,o.s.x,s,o.s.z,this.hit))continue;let d=Math.hypot(c,l);d<.3&&(c=a&&a!==o?t-a.s.x:1,l=a&&a!==o?r-a.s.z:0,d=Math.hypot(c,l)||1);let f=1-u/i.repulseRadius,p=i.repulseKnock*(.5+.5*f);this.damage(o,e,i.repulseDamage*f,H.GravityKnot,0,c/d*p,5,l/d*p)}this.emit(W.Knot,e,-1,H.GravityKnot,3,0,t,n,r)}bend(e,t){if(e.kind===U.Warhead||e.kind===U.Knot)return;let n=this.t.knot.projectileBend;for(let r of this.areas){if(!r.active||r.kind!==eu.Singularity)continue;let i=r.x-e.x,a=r.y-e.y,o=r.z-e.z,s=Math.hypot(i,a,o);if(s>r.radius||s<.3)continue;let c=n*Math.hypot(e.vx,e.vy,e.vz)*(1-s/r.radius)*t/s;e.vx+=i*c,e.vy+=a*c,e.vz+=o*c}}captureSaw(e,t){let n=this.t.knot;for(let t=0;t<this.areas.length;t++){let r=this.areas[t];if(!r.active||r.kind!==eu.Singularity)continue;let i=e.x-r.x,a=e.z-r.z;if(!(Math.hypot(i,e.y-r.y,a)>n.orbitRadius+.8))return e.orbit=t,e.ang=Math.atan2(a,i),e.life=Math.max(e.life,r.t+.5),this.emit(W.Bounce,e.owner,-1,H.GravityKnot,9,0,e.x,e.y,e.z),!0}return!1}orbitKnot(e,t){let n=this.t.knot,r=this.areas[e.orbit];if(!r.active||r.kind!==eu.Singularity){let t=this.t.buzzhound.speed;e.vx=-Math.sin(e.ang)*t,e.vz=Math.cos(e.ang)*t,e.vy=0,e.orbit=-1}else{e.ang+=n.orbitSpeed*t,e.x=r.x+Math.cos(e.ang)*n.orbitRadius,e.z=r.z+Math.sin(e.ang)*n.orbitRadius,e.y=r.y;for(let n of this.fighters)n.alive&&n.id!==e.owner&&(Math.hypot(n.s.x-e.x,n.s.z-e.z)>this.t.hitRadius+.3||e.y<n.s.y||e.y>n.s.y+n.s.height||this.damage(n,e.owner,e.damage*2*t*4,H.Buzzhound,0,0,.5,0))}}orbitOwner(e,t){let n=this.t.swarm,r=this.fighters[e.owner];if(!r.alive)this.deactivate(e);else{e.ang+=n.orbitSpeed*t,e.x=r.s.x+Math.cos(e.ang)*n.orbitRadius,e.z=r.s.z+Math.sin(e.ang)*n.orbitRadius,e.y=r.s.y+1.2,e.life=Math.max(e.life,1);for(let t of this.projectiles)if(t.active&&t!==e&&t.owner!==e.owner&&!t.stuck&&t.kind!==U.Warhead&&!(Math.hypot(t.x-e.x,t.y-e.y,t.z-e.z)>.7)){t.active=!1,this.emit(W.Block,e.owner,t.owner,H.SwarmHive,t.kind,0,t.x,t.y,t.z),this.explodeRocket(e,-1);return}}}explodeRocket(e,t){let n=this.t.swarm;this.deactivate(e),this.splash(e.x,e.y,e.z,n.splashRadius,n.splashDamage,e.owner,H.SwarmHive,n.knock,t),this.emit(W.Impact,e.owner,-1,H.SwarmHive,0,0,e.x,e.y,e.z)}homeOn(e,t,n,r){if(!t.alive){e.target=-1;return}let i=t.s.x-e.x,a=t.s.y+t.s.height*.5-e.y,o=t.s.z-e.z;e.kind===U.Rocket&&i*i+a*a+o*o<this.t.swarm.proxRadius**2?(this.damage(t,e.owner,this.t.swarm.rocketDamage,H.SwarmHive),this.explodeRocket(e,t.id)):this.steer(e,i,a,o,Math.min(1,r*n))}steer(e,t,n,r,i){let a=Math.hypot(t,n,r)||1,o=Math.hypot(e.vx,e.vy,e.vz),s=e.vx/o+(t/a-e.vx/o)*i,c=e.vy/o+(n/a-e.vy/o)*i,l=e.vz/o+(r/a-e.vz/o)*i,u=Math.hypot(s,c,l)||1;s/=u,c/=u,l/=u,e.vx=s*o,e.vy=c*o,e.vz=l*o}openDome(e){let t=this.t.mortar;this.deactivate(e);let n=0,r=null;for(let t of this.areas)!t.active||t.owner!==e.owner||t.kind!==eu.SlowDome&&t.kind!==eu.HasteDome||(n++,(!r||t.age>r.age)&&(r=t));n>=t.maxDomes&&r&&this.closeArea(r,!1),this.spawnArea(e.owner,e.x,e.y,e.z,t.domeRadius,t.domeTime,0,e.alt?eu.HasteDome:eu.SlowDome),this.emit(W.Dome,e.owner,-1,H.ChronoMortar,+!!e.alt,0,e.x,e.y,e.z)}home(e,t,n,r){let i=e.owner>=0?this.fighters[e.owner]:null,a=null,o=n;for(let t of this.fighters){if(!t.alive||i&&!this.enemies(i,t))continue;let n=Math.hypot(t.s.x-e.x,t.s.y+t.s.height*.5-e.y,t.s.z-e.z);n<o&&this.world.lineOfSight(e.x,e.y,e.z,t.s.x,t.s.y+t.s.height*.5,t.s.z,this.hit)&&(o=n,a=t)}a&&this.steer(e,a.s.x-e.x,a.s.y+a.s.height*.5-e.y,a.s.z-e.z,Math.min(1,r*t))}explodeOrb(e){let t=this.t.arc;this.splash(e.x,e.y,e.z,t.orbRadius,t.orbDamage,e.owner,H.ArcLance,6),this.emit(W.Impact,e.owner,-1,H.ArcLance,2,0,e.x,e.y,e.z),e.active=!1}expire(e){e.kind===U.Orb?this.explodeOrb(e):e.kind===U.Knot?this.openKnot(e):e.kind===U.Grenade?this.openDome(e):e.kind===U.Rocket?this.explodeRocket(e,-1):e.kind===U.Warhead?Fm(this,e):this.deactivate(e)}spawnArea(e,t,n,r,i,a,o,s=eu.Storm){for(let c of this.areas)if(!c.active){c.active=!0,c.kind=s,c.age=0,c.owner=e,c.x=t,c.y=n,c.z=r,c.radius=i,c.t=a,c.dps=o,s===eu.Singularity?this.singularities++:(s===eu.SlowDome||s===eu.HasteDome)&&this.domes++;return}}closeArea(e,t){if(e.active){if(e.active=!1,e.kind===eu.Singularity){if(this.singularities--,t){let t=this.t.knot;this.splash(e.x,e.y,e.z,t.collapseRadius,t.collapseDamage,e.owner,H.GravityKnot,-6),this.emit(W.Knot,e.owner,-1,H.GravityKnot,2,0,e.x,e.y,e.z)}for(let e of this.items)e.hx!==void 0&&(e.x=e.hx,e.y=e.hy,e.z=e.hz)}else(e.kind===eu.SlowDome||e.kind===eu.HasteDome)&&this.domes--}}stepAreas(e){let t=this.t.knot;for(let n of this.areas)if(n.active){if(n.t-=e,n.age+=e,n.t<=0)this.closeArea(n,!0);else if(n.kind!==eu.SlowDome&&n.kind!==eu.HasteDome){if(n.kind===eu.Singularity){for(let r of this.fighters){if(!r.alive)continue;let i=n.x-r.s.x,a=n.y-(r.s.y+r.s.height*.5),o=n.z-r.s.z,s=Math.hypot(i,a,o);if(s>n.radius||s<.001)continue;let c=t.pull*(2-s/n.radius)*e;this.controller.impulse(r.s,i/s*c,a/s*c+(r.s.grounded?0:this.mt.gravity*.5*e),o/s*c),s<t.coreRadius+this.t.hitRadius&&this.damage(r,n.owner,n.dps*e,H.GravityKnot)}for(let r of this.items){if(r.respawnT>0)continue;let i=n.x-r.x,a=n.z-r.z,o=Math.hypot(i,a);if(o>n.radius||o<.5)continue;let s=Math.min(o-.5,t.itemPull*e);r.x+=i/o*s,r.z+=a/o*s}}else for(let t of this.fighters)t.alive&&(Math.hypot(t.s.x-n.x,t.s.y+t.s.height*.5-n.y,t.s.z-n.z)>n.radius+this.t.hitRadius*t.hitScale||this.damage(t,n.owner,n.dps*e,H.ArcLance))}}}emit(e,t,n,r,i,a,o,s,c,l=0,u=0,d=0){if(this.eventCount>=uh)return;let f=this.events[this.eventCount++];f.type=e,f.a=t,f.b=n,f.weapon=r,f.value=i,f.flags=a,f.x=o,f.y=s,f.z=c,f.x2=l,f.y2=u,f.z2=d}static fireHeld(e){return cu(e,K.Fire)}},mh={[U.Bolt]:H.Tally,[U.Saw]:H.Buzzhound,[U.Orb]:H.ArcLance,[U.Shard]:H.PrismRail,[U.Knot]:H.GravityKnot,[U.Rocket]:H.SwarmHive,[U.Grenade]:H.ChronoMortar,[U.Warhead]:H.LastLight};function hh(e){let t=e.kind===`weapon`?G.Weapon:e.kind===`health`?G.Health:e.kind===`mega`?G.Mega:e.kind===`armor`?G.Armor:e.kind===`ammo`?G.Ammo:G.Powerup,n=0;return t===G.Weapon?n=e.slot===1?H.Tally:e.slot:t===G.Powerup&&(n=(e.slot+e.node)%4),{code:t,sub:n,x:e.pos[0],y:e.pos[1],z:e.pos[2],respawnT:0}}var gh={count:-1,tier:4,mixedTiers:!1,shootBack:!0,taunts:!0},_h={reaction:.8,perceptionDelay:.3,aimError:11,trackLag:.4,overshoot:.35,lead:.2,turnRate:160,fireCone:6,evade:0,strafe:.2,itemTiming:!1,combos:!1,memory:1},vh={reaction:.16,perceptionDelay:.04,aimError:1,trackLag:.05,overshoot:.05,lead:.95,turnRate:720,fireCone:1,evade:.85,strafe:1,itemTiming:!0,combos:!0,memory:3};function yh(e){let t=Math.max(0,Math.min(1,(e-1)/7)),n=(e,n)=>e+(n-e)*t;return{reaction:n(_h.reaction,vh.reaction),perceptionDelay:n(_h.perceptionDelay,vh.perceptionDelay),aimError:n(_h.aimError,vh.aimError),trackLag:n(_h.trackLag,vh.trackLag),overshoot:n(_h.overshoot,vh.overshoot),lead:n(_h.lead,vh.lead),turnRate:n(_h.turnRate,vh.turnRate),fireCone:n(_h.fireCone,vh.fireCone),evade:n(_h.evade,vh.evade),strafe:n(_h.strafe,vh.strafe),itemTiming:e>=5,combos:e>=6,memory:n(_h.memory,vh.memory)}}var bh=Math.PI/180,xh=6,Sh=32,Ch={None:0,Item:1,Attack:2,Retreat:3,Perch:4,Hunt:5,Roam:6},wh=class{f;personality;tier;rng;nav;t;itemNodes;p;stats={pads:0,gaps:0,gapFails:0,dodges:0,wallDodges:0,jumps:0,teleports:0,pickups:0,evades:0,combos:0,taunts:0,shots:0,hits:0,paths:0,stuck:0,abandoned:0};goal=Ch.None;goalScore=0;goalNode=-1;goalItem=-1;path={nodes:[],kinds:[]};pi=0;pathAge=0;navVersion;objective=null;llRange=20;stuckT=0;lastProgress=1/0;edgeMode=0;climbBack=!1;holdJump=!1;gapTech=1;gapDouble=!1;gapAir=!1;gapGround=0;target=-1;seenT=0;lostT=99;lastX=0;lastY=0;lastZ=0;hx=new Float32Array(Sh);hy=new Float32Array(Sh);hz=new Float32Array(Sh);hn=0;strafeDir=1;strafeT=0;errYaw=0;errPitch=0;errVy=0;errVp=0;overYaw=0;overPitch=0;lastErr=0;wantJump=!1;wantDodge=!1;dodgeWX=0;dodgeWZ=0;wantAlt=!1;shieldT=0;fireHeldPrev=!1;altHeldPrev=!1;wantWeapon=0;lastGroundX=0;lastGroundZ=0;celebrateT=0;clumsyT=0;sigCd=0;prismStage=0;prismT=0;orbOut=!1;home=null;constructor(e,t,n,r,i,a,o){this.f=e,this.personality=t,this.tier=n,this.rng=r,this.nav=i,this.t=a,this.itemNodes=o,this.p=yh(n),this.navVersion=i?.version??0}onEvent(e,t){let n=this.f;if(t.type===W.Shot&&t.a===n.id?this.stats.shots++:t.type===W.Hit&&t.a===n.id&&t.b!==n.id&&this.stats.hits++,t.type===W.Frag&&t.a===n.id&&t.b!==n.id){let r=this.personality;this.t.taunts&&this.rng.chance(r.tauntRate)&&(this.stats.taunts++,e.emit(W.Taunt,n.id,t.b,0,this.rng.int(0,r.taunts.length-1),0,n.s.x,n.s.y,n.s.z)),r.celebrates&&(this.celebrateT=1.2),t.b===this.target&&(this.target=-1,this.lostT=99)}else t.type===W.Pickup&&t.a===n.id?(this.stats.pickups++,t.weapon===this.goalItem&&(this.goal=Ch.None)):t.type===W.Respawn&&t.a===n.id&&(this.resetPath(),this.goal=Ch.None,this.target=-1,this.prismStage=0)}goTo(e,t){if(!this.nav)return!1;let n=this.nav.path(e,t);return n.nodes.length<2?!1:(this.path=n,this.pi=1,this.pathAge=0,this.edgeMode=0,this.goal=Ch.Roam,this.goalNode=t,this.goalScore=99,!0)}get idle(){return this.pi>=this.path.nodes.length}resetPath(){this.path={nodes:[],kinds:[]},this.pi=0,this.edgeMode=0,this.stuckT=0,this.lastProgress=1/0}think(e,t,n){let r=this.f,i=r.s;if(t.moveX=t.moveY=t.lookYaw=t.lookPitch=0,t.held=t.pressed=t.released=0,t.dodgeX=t.dodgeY=0,t.weapon=0,t.device=`kbm`,!r.alive){this.resetPath(),this.target=-1,r.deadT>=e.t.respawnDelay&&(t.pressed=su(K.Fire),t.held=su(K.Fire));return}let a=i.events;if(a&vp.Pad&&this.stats.pads++,a&vp.Dodge&&this.stats.dodges++,a&vp.WallDodge&&this.stats.wallDodges++,a&(vp.Jump|vp.DoubleJump)&&this.stats.jumps++,a&vp.Teleport&&this.stats.teleports++,r.warhead>=0){this.pilot(e,t,n);return}this.nav&&this.nav.version!==this.navVersion&&this.edgeMode===0?(this.navVersion=this.nav.version,this.resetPath(),this.goalNode=-1,this.decide(e)):(e.tick+r.id*2)%xh===0&&this.decide(e),this.llRange=e.t.lastLight.radius*1.15,this.sigCd=Math.max(0,this.sigCd-n),this.shieldT=Math.max(0,this.shieldT-n),this.celebrateT=Math.max(0,this.celebrateT-n),this.clumsyT=Math.max(0,this.clumsyT-n);for(let e=0;e<this.badItemT.length;e++)this.badItemT[e]>0&&(this.badItemT[e]-=n);this.pathAge+=n;let o=this.target>=0?e.fighters[this.target]:null;o&&this.record(o);let s=0,c=0,l=!1,u=!1,d=this.nav;if(d&&this.pi<this.path.nodes.length){let t=d.nav,r=this.path.nodes[this.pi],o=this.path.kinds[this.pi],f=t.x(r),p=t.y(r),m=t.z(r),h=f-i.x,g=m-i.z,_=Math.hypot(h,g)||1e-6;if(s=h/_,c=g/_,o===iu.Pad){if(this.edgeMode===0&&a&vp.Pad&&(this.edgeMode=1),this.edgeMode===1)u=!0,i.grounded&&!(a&vp.Pad)&&this.arrive(_<3&&Math.abs(p-i.y)<1.2);else{let e=this.path.nodes[this.pi-1];if(e!==void 0){let n=d.padNear(e),r=(n?n.pos[0]:t.x(e))-i.x,a=(n?n.pos[2]:t.z(e))-i.z,o=Math.hypot(r,a);o>.3?(s=r/o,c=a/o):u=!0}l=!0}}else if(o===iu.Gap){if(l=!0,this.edgeMode<2){this.edgeMode=2;let t=this.path.nodes[this.pi-1],n=t*1048576+r,i=d.gapPlan.get(n);i===void 0&&(i=Fh(e,d,t,r),d.gapPlan.set(n,i)),this.gapTech=i<0?1:i,this.gapDouble=this.gapTech===0,this.gapAir=!1,this.gapGround=0}let t=this.edgeMode===3,a=Mh(e,i,this.gapTech,this.edgeMode===2,this.gapDouble,s,c,_);if(a&Dh&&(this.wantJump=!0),a&Oh&&this.dodgeToward(s,c),a&kh&&(this.edgeMode=3),a&Ah&&(this.gapDouble=!0),a&jh&&(s=-i.vx,c=-i.vz),t){if(!i.grounded)this.gapAir=!0;else if(this.gapAir||(this.gapGround+=n)>.5){let e=_<2.5&&Math.abs(p-i.y)<1;e?this.stats.gaps++:this.stats.gapFails++,this.arrive(e)}}}else if(o===iu.Teleport)l=!0,a&vp.Teleport&&this.arrive(!0);else{if(o===iu.Drop&&(l=!0),o===iu.Climb&&p>i.y+.5){let e=Math.hypot(i.vx,i.vz);this.climbBack?_>2.8||!i.grounded?this.climbBack=!1:(s=-s,c=-c):i.grounded&&_<1.7&&e<3&&p>i.y+1.4&&(this.climbBack=!0),!this.climbBack&&i.grounded&&_<2.4&&(e>3||_<1.7||p<=i.y+1.4)&&(this.wantJump=!0),i.grounded||(this.holdJump=!0)}_<.9&&Math.abs(p-i.y)<1.6?this.arrive(!0):_>4.5&&i.grounded?(this.resetPath(),this.goalNode=-1):_<this.lastProgress-.05?(this.lastProgress=_,this.stuckT=0):Math.hypot(i.vx,i.vz)<2.5&&(this.stuckT+=n),this.stuckT>1&&i.grounded&&(this.stats.stuck++,this.wantJump=!0,this.stuckT=.4,this.pathAge+=.6),this.pathAge>12&&(this.stats.abandoned++,this.resetPath())}}else if(!d&&this.home){let e=this.home.x-i.x,t=this.home.z-i.z,n=Math.hypot(e,t);n>4&&(s=e/n,c=t/n)}if(i.grounded)this.lastGroundX=i.x,this.lastGroundZ=i.z;else if(this.edgeMode!==1&&this.edgeMode!==3&&i.vy<0&&!this.floorBelow(e,i.x,i.y,i.z)){let e=this.lastGroundX-i.x,t=this.lastGroundZ-i.z,n=Math.hypot(e,t)||1;s=e/n,c=t/n,i.doubleJumpUsed||(this.wantJump=!0),this.resetPath(),u=!1}let f=s,p=c;if(o&&this.lostT===0&&!u&&this.edgeMode!==3){let e=o.s.x-i.x,t=o.s.z-i.z,n=Math.hypot(e,t)||1,r=this.personality,a=this.p.strafe*r.strafe,l=-t/n*this.strafeDir*a,u=e/n*this.strafeDir*a,d=0,f=0,p=this.preferredRange();this.goal===Ch.Attack?(n>p+3?(d=e/n,f=t/n):n<p-2&&(d=-e/n,f=-t/n),s=s*.5+l+d*.8,c=c*.5+u+f*.8):(s+=l*.45,c+=u*.45)}if(this.celebrateT>0&&!o&&(s=c=0,i.grounded&&(this.wantJump=!0)),this.clumsyT>0&&(s=-Math.sin(i.yaw),c=-Math.cos(i.yaw),l=!0),!l&&(s!==0||c!==0)){let t=Math.hypot(s,c),n=1.6+Math.hypot(i.vx,i.vz)*.3;this.floorAhead(e,i.x+s/t*n,i.y,i.z+c/t*n,7)||(this.strafeDir=-this.strafeDir,this.strafeT=.8,s=f,c=p,!this.nav&&!this.floorAhead(e,i.x+s*.8,i.y,i.z+c*.8,7)&&(s=c=0))}u&&(s=c=0);let m=this.personality.airTime;m>0&&(s!==0||c!==0)&&this.edgeMode===0&&!l&&(i.grounded&&this.rngTick(e,m*.025)&&this.safeAround(e)||!i.grounded&&!i.doubleJumpUsed&&i.vy<1&&this.rngTick(e,m*.06)&&this.floorBelow(e,i.x,i.y,i.z)?this.wantJump=!0:!i.grounded&&!i.wallDodgeUsed&&m>.6&&this.rngTick(e,m*.05)&&this.dodgeToward(s,c));let h=Math.hypot(s,c);this.aim(e,t,o,s,c,h,n);let g=i.yaw+t.lookYaw,_=-Math.sin(g),v=-Math.cos(g),y=Math.cos(g),b=-Math.sin(g);h>1e-6&&(t.moveY=(s*_+c*v)/h,t.moveX=(s*y+c*b)/h),this.wantJump&&=(t.pressed|=su(K.Jump),t.held|=su(K.Jump),!1),this.holdJump&&=(t.held|=su(K.Jump),!1),this.wantDodge&&=(t.pressed|=su(K.Dodge),t.dodgeY=this.dodgeWX*_+this.dodgeWZ*v,t.dodgeX=this.dodgeWX*y+this.dodgeWZ*b,!1),this.wantWeapon&&=(t.weapon=this.wantWeapon,0),this.fire(e,t,o)}arrive(e){this.edgeMode=0,this.stuckT=0,this.lastProgress=1/0,e?this.pi++:this.resetPath()}dodgeToward(e,t){let n=Math.hypot(e,t)||1;this.wantDodge=!0,this.dodgeWX=e/n,this.dodgeWZ=t/n}rngTick(e,t){return this.rng.next()<t}preferredRange(){let e=this.f.weapon;return e===H.LastLight?this.llRange:(this.personality.range+(e===H.Gauntlet?1.8:e===H.Doorbreaker?5:e===H.DropCannon?7:e===H.Buzzhound?10:e===H.ArcLance||e===H.GravityKnot?12:e===H.EchoRepeater?14:e===H.SwarmHive?22:e===H.PrismRail?30:14))/2}record(e){let t=this.hn++%Sh;this.hx[t]=e.s.x,this.hy[t]=e.s.y+e.s.height*.55,this.hz[t]=e.s.z}aim(e,t,n,r,i,a,o){let s=this.f,c=s.s,l=this.p,u=c.yaw,d=0,f=c.x,p=c.y+c.height-.18,m=c.z,h=!1;if(n&&this.lostT===0){let t=Math.min(31,Math.round(l.perceptionDelay*60)),r=Math.min(this.hn,Sh),i=Math.min(t,r-1),a=(this.hn-1-i+128)%Sh,o=(a-1+Sh)%Sh,c=this.hx[a],g=this.hy[a],_=this.hz[a];if(r>1){let t=(c-this.hx[o])*60,n=(g-this.hy[o])*60,r=(_-this.hz[o])*60,a=Math.hypot(c-f,g-p,_-m),u=Th(e,s.weapon),d=u>0?a/u:0,h=(i/60+d)*l.lead;c+=t*h,g+=n*h*.5,_+=r*h;let v=Eh(e,s.weapon);v>0&&d>0&&(g+=.5*v*d*d*(.6+.4*l.lead))}let v=this.signatureAim(e,n);v&&(c=v.x,g=v.y,_=v.z);let y=c-f,b=g-p,x=_-m;u=Math.atan2(-y,-x),d=Math.atan2(b,Math.hypot(y,x)),this.vexJump&&(d=-1.3),h=!0}else n&&this.lostT<l.memory&&this.personality.signature===`bankSaws`&&s.weapon===H.Buzzhound?(u=Math.atan2(-(this.lastX-f),-(this.lastZ-m)),d=Math.atan2(this.lastY-p,Math.hypot(this.lastX-f,this.lastZ-m)),h=!0):this.celebrateT>0?(u=c.yaw+8*o,d=.5):a>1e-6&&(u=Math.atan2(-r,-i),d=0);h&&(u+=this.errYaw+this.overYaw,d+=this.errPitch+this.overPitch),this.errYaw+=this.errVy*o,this.errPitch+=this.errVp*o,this.errYaw*=1-Math.min(1,1.5*o),this.errPitch*=1-Math.min(1,1.5*o);let g=1-Math.min(1,o/.15);this.overYaw*=g,this.overPitch*=g;let _=u-c.yaw;_=Math.atan2(Math.sin(_),Math.cos(_));let v=d-c.pitch,y=Math.hypot(_,v);h&&y>25*bh&&this.lastErr<10*bh&&(this.overYaw=_*l.overshoot,this.overPitch=v*l.overshoot*.5),this.lastErr=y;let b=l.turnRate*bh*o,x=Math.min(1,o/l.trackLag);t.lookYaw=Math.max(-b,Math.min(b,_*(h?x:Math.min(1,x*2)))),t.lookPitch=Math.max(-b,Math.min(b,v*(h?x:Math.min(1,x*2))))}pilot(e,t,n){let r=e.projectiles[this.f.warhead];if(!r||!r.active)return;let i=null,a=1/0;for(let t of e.fighters){if(!t.alive||!e.enemies(this.f,t))continue;let n=Math.hypot(t.s.x-r.x,t.s.y+1-r.y,t.s.z-r.z);n<a&&(a=n,i=t)}let o=Math.hypot(r.vx,r.vy,r.vz)||1,s=e.t.lastLight.radius,c=e.traceWorld(r.x,r.y,r.z,r.vx/o,r.vy/o,r.vz/o,3);if(i&&a<s*.45||c<3&&(!i||a<s)){t.pressed=t.held=su(K.Fire);return}if(!i)return;let l=Math.atan2(-r.vx,-r.vz),u=Math.asin(Math.max(-1,Math.min(1,r.vy/o))),d=i.s.x-r.x,f=i.s.y+1-r.y,p=i.s.z-r.z,m=Math.atan2(-d,-p)-l;m=Math.atan2(Math.sin(m),Math.cos(m));let h=Math.atan2(f,Math.hypot(d,p))-u,g=this.p.turnRate*bh*n*.5;t.lookYaw=Math.max(-g,Math.min(g,m)),t.lookPitch=Math.max(-g,Math.min(g,h))}vexJump=!1;badItemT=[];aimPoint={x:0,y:0,z:0};signatureAim(e,t){let n=this.f;if(n.weapon===H.ArcLance&&this.orbOut){for(let r of e.projectiles)if(r.active&&r.kind===U.Orb&&r.owner===n.id&&Math.hypot(r.x-t.s.x,r.y-t.s.y-1,r.z-t.s.z)<e.t.arc.overloadRadius-.5)return this.aimPoint.x=r.x,this.aimPoint.y=r.y,this.aimPoint.z=r.z,this.aimPoint}if(n.weapon===H.PrismRail&&this.prismStage===2){for(let t of e.projectiles)if(t.active&&t.kind===U.Shard&&t.owner===n.id)return this.aimPoint.x=t.x,this.aimPoint.y=t.y,this.aimPoint.z=t.z,this.aimPoint}return null}fire(e,t,n){let r=this.f,i=r.s,a=this.p,o=!1,s=this.wantAlt||this.shieldT>0&&r.weapon===H.Buzzhound;this.wantAlt=!1;let c=n!==null&&this.lostT===0;if(s){this.press(t,!1,!0);return}if(!this.t.shootBack){this.press(t,!1,!1);return}if(n&&!c&&this.lostT<a.memory&&this.personality.signature===`bankSaws`&&r.weapon===H.Buzzhound&&r.refireT<=0){this.press(t,!0,!1);return}if(!n||!c){this.press(t,!1,s);return}let l=Math.hypot(n.s.x-i.x,n.s.y-i.y,n.s.z-i.z),u=i.x,d=i.y+i.height-.18,f=i.z,p=this.signatureAim(e,n),m=p?p.x:n.s.x,h=p?p.y:n.s.y+n.s.height*.55,g=p?p.z:n.s.z,_=Math.atan2(-(m-u),-(g-f)),v=Math.atan2(h-d,Math.hypot(m-u,g-f)),y=_-i.yaw;y=Math.atan2(Math.sin(y),Math.cos(y));let b=v-i.pitch,x=Math.atan2(.6,Math.max(1,l))+a.fireCone*bh+(p?.03:0),S=Math.abs(y)<x&&Math.abs(b)<x*1.5,C=this.seenT>=a.reaction,w=r.weapon;if(this.vexJump)i.pitch<-.9&&i.grounded?(this.press(t,!0,!1),this.vexJump=!1,this.stats.combos++):i.grounded?this.press(t,!1,!1):this.vexJump=!1;else{switch(w){case H.Gauntlet:{let t=e.t.gauntlet.range+.3;o=r.charge>=0?!(l<t&&(r.charge>=e.t.gauntlet.chargeTime-1e-6||l<t-.6))&&l<8:C&&l<6;break}case H.PrismRail:if(this.prismStage===1){o=!0,r.charge>=e.t.rail.chargeTime-1e-6&&(this.prismStage=2),this.prismT>1.5&&(this.prismStage=0);break}if(this.prismStage===2){o=!S,(S||this.prismT>1.6)&&(S&&this.stats.combos++,this.prismStage=0);break}o=r.charge>=0?!(S&&C&&r.charge>=e.t.rail.chargeTime-1e-6):C&&r.refireT<=0;break;case H.Doorbreaker:o=C&&S&&l<16;break;case H.SwarmHive:{let t=Math.min(e.t.swarm.maxLocks,2+Math.floor(this.tier/2));o=r.charge>=0?r.lockCount<t&&r.charge<1.8&&c:C&&S&&r.refireT<=0&&r.salvoLeft===0;break}case H.DropCannon:{let t=this.tier>=5?Math.abs(e.beatOffset())<=e.t.drop.window*.9:!0;o=C&&S&&l<e.t.drop.range*1.1&&(t||e.dropT>0);break}case H.GravityKnot:o=C&&S&&l>4&&l<26;break;case H.LastLight:o=C&&S&&l>e.t.lastLight.radius*.8;break;case H.ArcLance:o=C&&(S||p!==null)&&l<e.t.arc.range,p&&o&&(this.orbOut=!1,this.stats.combos++);break;default:o=C&&S}this.press(t,o,s)}}press(e,t,n){t?(e.held|=su(K.Fire),this.fireHeldPrev||(e.pressed|=su(K.Fire))):this.fireHeldPrev&&(e.released|=su(K.Fire)),n?(e.held|=su(K.AltFire),this.altHeldPrev||(e.pressed|=su(K.AltFire))):this.altHeldPrev&&(e.released|=su(K.AltFire)),this.fireHeldPrev=t,this.altHeldPrev=n}floorBelow(e,t,n,r){return e.traceWorld(t,n+.2,r,0,-1,0,14)<14}floorAhead(e,t,n,r,i){let a=e.traceWorld(t,n+1,r,0,-1,0,i);return a<i&&n+1-a>e.hazardY+.2}safeAround(e){for(let t=0;t<8;t++){let n=t*Math.PI/4;if(!this.safeDir(e,Math.cos(n),Math.sin(n)))return!1}return!0}safeDir(e,t,n){let r=this.f.s;for(let i=2;i<=6;i+=2)if(!this.floorAhead(e,r.x+t*i,r.y,r.z+n*i,7))return!1;return!0}visible(e,t){let n=this.f.s;return e.world.lineOfSight(n.x,n.y+n.height-.18,n.z,t.s.x,t.s.y+t.s.height*.6,t.s.z,e.hit)}decide(e){let t=this.f,n=t.s,r=this.rng,i=this.p,a=this.personality;this.home||={x:n.x,z:n.z};let o=xh/60,s=-1,c=-1/0,l=-Math.sin(n.yaw),u=-Math.cos(n.yaw);for(let r of e.fighters){if(!r.alive||!e.enemies(t,r))continue;let i=r.s.x-n.x,a=r.s.y-n.y,o=r.s.z-n.z,d=Math.hypot(i,a,o);if(d>(r.cloak>0?6:60)||!this.visible(e,r))continue;let f=(i*l+o*u)/(Math.hypot(i,o)||1);if(f<-.2&&d>12&&r.id!==this.target)continue;let p=-d/20+f*.5-(r.s.health+r.armor)/300+(r.id===this.target?.6:0)+(r.markT>0&&r.markBy===t.id?.5:0);p>c&&(c=p,s=r.id)}if(s<0)for(let n of e.fighters)n.alive&&n.markT>0&&n.markBy===t.id&&e.enemies(t,n)&&(s=n.id);if(s>=0){s===this.target?this.seenT+=o:(this.seenT=0,this.hn=0),this.target=s,this.lostT=0;let t=e.fighters[s];this.lastX=t.s.x,this.lastY=t.s.y+1,this.lastZ=t.s.z}else if(this.target>=0){this.lostT+=o;let t=e.fighters[this.target];(this.lostT>i.memory||!t.alive)&&(this.target=-1,this.seenT=0)}let d=this.target>=0?e.fighters[this.target]:null,f=d!==null&&this.lostT===0;this.strafeT-=o,this.strafeT<=0&&(this.strafeDir=r.chance(.5)?1:-1,this.strafeT=r.range(.35,1.3)/(.5+i.strafe));let p=i.aimError*bh;if(this.errVy=r.range(-p,p)*3,this.errVp=r.range(-p,p)*1.5,n.grounded&&i.evade>0&&this.edgeMode===0&&this.evade(e),f&&d&&n.grounded&&this.edgeMode===0){let o=Math.hypot(d.s.x-n.x,d.s.z-n.z);this.safeAround(e)&&(r.chance(.03+.05*i.strafe*a.strafe)?this.wantJump=!0:r.chance(.02*i.strafe)&&this.dodgeToward(-(d.s.z-n.z)*this.strafeDir,(d.s.x-n.x)*this.strafeDir)),a.signature===`shotgunJump`&&t.weapon===H.Doorbreaker&&o>9&&o<22&&this.sigCd<=0&&t.refireT<=0&&t.ammo[H.Doorbreaker]>3&&this.safeAround(e)&&(this.vexJump=!0,this.sigCd=3)}if(f&&d&&this.combos(e,d),this.prismStage>0&&(this.prismT+=o),this.chooseWeapon(e,d),a.clumsy>0&&!d&&n.grounded&&this.clumsyT<=0&&r.chance(a.clumsy/600*2)){let t=n.x-Math.sin(n.yaw)*2.5,r=n.z-Math.cos(n.yaw)*2.5;!this.floorAhead(e,t,n.y,r,2)&&this.floorBelow(e,t,n.y-1,r)&&(this.clumsyT=.6)}let m=this.nav;if(!m)return;let h=m.index.nearest(n.x,n.y,n.z);h<0||this.chooseGoal(e,m,h,d,f)}evade(e){let t=this.f,n=t.s,r=n.y+n.height*.5;for(let i of e.projectiles){if(!i.active||i.stuck||i.owner===t.id||i.kind===U.Shard)continue;let a=i.owner>=0?e.fighters[i.owner]:void 0;if(a&&!e.enemies(t,a))continue;let o=n.x-i.x,s=r-i.y,c=n.z-i.z,l=i.vx*i.vx+i.vy*i.vy+i.vz*i.vz;if(l<1)continue;let u=(o*i.vx+s*i.vy+c*i.vz)/l;if(u<.05||u>.7)continue;let d=i.x+i.vx*u-n.x,f=i.y+i.vy*u-r,p=i.z+i.vz*u-n.z;if(Math.hypot(d,f,p)>(i.kind===U.Orb?e.t.arc.orbRadius:1.4))continue;if(!this.rng.chance(this.p.evade))return;let m=Math.sqrt(l),h=-i.vz/m,g=i.vx/m;if(h*d+g*p>0&&(h=-h,g=-g),!this.safeDir(e,h,g)&&(h=-h,g=-g,!this.safeDir(e,h,g)))return;this.dodgeToward(h,g),this.stats.evades++;return}for(let r of e.fighters){if(!r.alive||!e.enemies(t,r)||r.weapon!==H.PrismRail||r.charge<.35||!this.rng.chance(this.p.evade*.3))continue;let i=n.x-r.s.x,a=n.z-r.s.z,o=Math.hypot(i,a)||1,s=this.strafeDir;this.safeDir(e,-a/o*s,i/o*s)&&(this.dodgeToward(-a/o*s,i/o*s),this.stats.evades++);return}}combos(e,t){let n=this.f,r=n.s,i=this.p,a=this.personality,o=Math.hypot(t.s.x-r.x,t.s.y-r.y,t.s.z-r.z),s=n.weapon,c=i.combos||!1;if(s===H.ArcLance&&(c||a.signature===`overloadBait`)&&!this.orbOut&&o>6&&o<18&&n.altRefireT<=0&&n.ammo[H.ArcLance]>20&&this.seenT>this.p.reaction&&(this.wantAlt=!0,this.orbOut=!0),this.orbOut){let t=!1;for(let r of e.projectiles)r.active&&r.kind===U.Orb&&r.owner===n.id&&(t=!0);t||(this.orbOut=!1)}if(s===H.PrismRail&&(c||a.signature===`prismAmbush`)&&this.prismStage===0&&o>14&&o<45&&n.altRefireT<=0&&n.charge<0&&n.refireT<=0&&n.ammo[H.PrismRail]>=2&&this.seenT>this.p.reaction&&(this.wantAlt=!0,this.prismStage=1,this.prismT=0),s===H.Tally&&c&&o>8&&o<35&&n.altRefireT<=0&&this.rng.chance(.15)&&(this.wantAlt=!0),s===H.EchoRepeater&&n.echoCdT<=0&&n.ammo[H.EchoRepeater]>e.t.echo.ammo+10&&(a.signature===`cloakFlank`||c)&&this.rng.chance(.2)&&(this.wantAlt=!0),s===H.Buzzhound&&c&&n.shieldBrokenT<=0){for(let t of e.projectiles)if(t.active&&t.owner!==n.id&&!t.stuck&&t.kind!==U.Shard&&Math.hypot(t.x-r.x,t.y-r.y-1,t.z-r.z)<4){this.shieldT=.4;break}}}chooseWeapon(e,t){let n=this.f;if(n.charge>=0||this.prismStage>0||this.vexJump||n.beam)return;let r=t?Math.hypot(t.s.x-n.s.x,t.s.y-n.s.y,t.s.z-n.s.z):this.personality.range,i=n.switchTo,a=this.weaponScore(e,n.switchTo,r)+.15;for(let t of Gl){if(!(n.owned&1<<t)||!e.hasAmmo(n,t,2))continue;let o=this.weaponScore(e,t,r);o>a&&(a=o,i=t)}i!==n.switchTo&&(this.wantWeapon=i)}weaponScore(e,t,n){let r=this.f;if(!(r.owned&1<<t)||!e.hasAmmo(r,t,1))return-1;let i;switch(t){case H.Gauntlet:i=n<2.5?.9:.05;break;case H.Tally:i=r.twin?.55:.42;break;case H.Doorbreaker:i=n<8?1:n<14?.55:.15;break;case H.Buzzhound:i=n>3&&n<22?.8:.3;break;case H.ArcLance:i=n<24?.85:.2;break;case H.PrismRail:i=n>14?1:.5;break;case H.GravityKnot:i=n>5&&n<20?.75:.25;break;case H.SwarmHive:i=n>8?.85:.4;break;case H.EchoRepeater:i=n<30?.72:.45;break;case H.DropCannon:i=n<11?.95:n<16?.5:.1;break;case H.LastLight:i=3;break;default:i=0}return i+(t===this.personality.favourite?.25:0)}chooseGoal(e,t,n,r,i){let a=this.f,o=a.s,s=this.personality,c=this.p,l=o.health+a.armor*.66,u=l<50,d=Ch.Roam,f=.12,p=-1,m=-1;for(let r=0;r<e.items.length;r++){let a=e.items[r],o=r<this.itemNodes.length?this.itemNodes[r]:t.index.nearest(a.x,a.y,a.z);if(o<0||a.y<e.hazardY+.2||(this.badItemT[r]??0)>0)continue;let l=t.roughTime(n,o);if(this.objective&&l>(u?5:1.5)||this.objective&&this.goalItem>=0&&r!==this.goalItem&&this.pi<this.path.nodes.length||!(a.respawnT===0||c.itemTiming&&a.respawnT<l+1&&a.respawnT<12))continue;let h=this.itemValue(e,a.code,a.sub);if(h<=0)continue;let g=h*(a.code===G.Weapon?.75+.25*s.itemFocus:a.code===G.Powerup?.3+.7*s.powerupFocus:.3+.7*s.itemFocus)/(1+l/8);u&&(a.code===G.Health||a.code===G.Mega||a.code===G.Armor)&&(g*=i?2.2:1.6),g>f&&(f=g,d=u&&i?Ch.Retreat:Ch.Item,p=o,m=r)}if(r){let e=Math.min(1,l/100),n=!(a.owned&~(1<<H.Gauntlet|1<<H.Tally)),c=Math.hypot(r.s.x-o.x,r.s.z-o.z)>this.preferredRange()+6,h=.2+s.aggression*.5+(e-.5)*.4+(i?c?.1:-.2:-.3)-(n?.15:0);if(u&&(h-=.25),h>f){if(f=h,d=Ch.Attack,p=t.index.nearest(r.s.x,r.s.y,r.s.z),s.flank>.5&&p>=0){let e=r.s.x-o.x,n=r.s.z-o.z,i=Math.hypot(e,n)||1,a=this.strafeDir*7,s=t.index.nearest(r.s.x+-n/i*a,r.s.y,r.s.z+e/i*a);s>=0&&(p=s)}m=-1}}if(!r){let n=null;for(let t of e.fighters)t.alive&&e.enemies(a,t)&&(!n||t.frags>n.frags)&&(n=t);if(n&&n.frags>=a.frags+3){let e=.2+s.aggression*.25;e>f&&Math.hypot(n.s.x-o.x,n.s.z-o.z)<45&&(f=e,d=Ch.Hunt,p=t.index.nearest(n.s.x,n.s.y,n.s.z),m=-1)}}if(a.owned&1<<H.LastLight&&!r){let n=null,r=1/0;for(let t of e.fighters){if(!t.alive||!e.enemies(a,t))continue;let i=Math.hypot(t.s.x-o.x,t.s.z-o.z);i<r&&(r=i,n=t)}n&&(f=2,d=Ch.Hunt,m=-1,p=t.index.nearest(n.s.x,n.s.y,n.s.z))}if(s.perch>0&&!this.objective&&!(a.owned&1<<H.LastLight)&&t.perches.length&&!u){let e=.15+s.perch*.45;e>f&&(f=e,d=Ch.Perch,m=-1,p=t.perches.includes(n)?n:this.goal===Ch.Perch&&this.goalNode>=0?this.goalNode:t.perches[this.rng.int(0,t.perches.length-1)])}let h=this.pi>=this.path.nodes.length;if((d!==this.goal||m!==this.goalItem)&&!h&&f<this.goalScore+.1&&this.goal!==Ch.None){this.goalScore*=.98;return}if(d===Ch.Roam&&this.objective){let e=this.objective();e>=0&&(p=e)}else if(d===Ch.Roam&&(h||this.goal!==Ch.Roam))for(let n=0;n<6&&(p=t.goals[this.rng.int(0,t.goals.length-1)],!(t.nav.y(p)>e.hazardY+.2));n++);else if(d===Ch.Roam)return;if(p<0)return;this.goal=d,this.goalScore=f,this.goalItem=m;let g=(d===Ch.Attack||d===Ch.Hunt)&&this.pathAge>1;if(p!==this.goalNode||h||g){if(this.goalNode=p,p===n){this.resetPath();return}if(this.edgeMode!==0)return;let e=t.path(n,p);e.nodes.length>1?(this.stats.paths++,this.path=e,this.pi=1,this.pathAge=0,this.stuckT=0,this.lastProgress=1/0):(m>=0&&(this.badItemT[m]=8),this.goal=Ch.None,this.goalScore=0,this.goalNode=-1)}}itemValue(e,t,n){let r=this.f,i=e.t;switch(t){case G.Health:return r.s.health<i.maxHealth?.9*(1-r.s.health/i.maxHealth)+.05:0;case G.Mega:return r.s.health<i.overchargeMax?.35+.6*(1-r.s.health/i.overchargeMax):0;case G.Armor:return r.armor<i.maxArmor?.15+.55*(1-r.armor/i.maxArmor):0;case G.Ammo:{let e=0;for(let t of Gl){let n=Kl[t];n.maxAmmo&&r.owned&1<<t&&(e=Math.max(e,1-r.ammo[t]/n.maxAmmo))}return e*.4}case G.Weapon:{if(n===H.Tally)return r.twin?0:.3;if(n===H.ChronoMortar||n===H.MagnetHarpoon)return r.owned&1<<n?0:.15;let e=n===this.personality.favourite?.45:0,t=!(r.owned&~(1<<H.Gauntlet|1<<H.Tally));if(!(r.owned&1<<n))return .6+e+(t?.45:0);let i=Kl[n];return r.ammo[n]<i.maxAmmo*.5?.25+e*.3:0}case G.Powerup:return .8+(this.personality.signature===`cloakFlank`&&n===1?.3:0);case G.Super:return 1.6;case G.Crate:return r.modT>0?0:.35}return 0}};function Th(e,t){let n=e.t;return t===H.Tally?n.tally.speed:t===H.Buzzhound?n.buzzhound.speed:t===H.GravityKnot?n.knot.speed:t===H.SwarmHive?n.swarm.rocketSpeed:t===H.ChronoMortar?n.mortar.speed:0}function Eh(e,t){let n=e.mt.gravity*e.controller.gravityScale;return t===H.GravityKnot?n*e.t.knot.gravity:t===H.ChronoMortar?n:0}var Dh=1,Oh=2,kh=4,Ah=8,jh=16;function Mh(e,t,n,r,i,a,o,s){let c=0;return r?(t.grounded&&e.traceWorld(t.x+a*.7,t.y+1,t.z+o*.7,0,-1,0,3)>=3?c|=(n===2?Oh:Dh)|kh:!t.grounded&&t.vy<-1&&(c|=kh),c):(!t.grounded&&!i&&t.vy<=.5&&(c|=9),!t.grounded&&s<1&&(c|=jh),c)}var Nh=null,Ph=au();function Fh(e,t,n,r){let i=t.nav,a=e.controller,o=a.gravityScale;a.gravityScale=1;let s=i.x(r),c=i.y(r),l=i.z(r),u=-1;for(let t of[1,2,0]){let r=Nh??=bp(e.level,e.mt);Object.assign(r,bp(e.level,e.mt),{x:i.x(n),y:i.y(n)+.02,z:i.z(n)}),r.yaw=Math.atan2(-(s-r.x),-(l-r.z));let o=!0,d=t===0,f=!1;for(let n=0;n<360;n++){let i=s-r.x,p=l-r.z,m=Math.hypot(i,p)||1e-6,h=i/m,g=p/m,_=Mh(e,r,t,o,d,h,g,m);_&kh&&(o=!1),_&Ah&&(d=!0),_&jh&&(h=-r.vx,g=-r.vz);let v=Ph;Object.assign(v,au());let y=-Math.sin(r.yaw),b=-Math.cos(r.yaw),x=Math.cos(r.yaw),S=-Math.sin(r.yaw),C=Math.hypot(h,g)||1;if(v.moveY=(h*y+g*b)/C,v.moveX=(h*x+g*S)/C,_&Dh&&(v.pressed=v.held=1<<K.Jump),_&Oh&&(v.pressed=1<<K.Dodge,v.dodgeY=v.moveY,v.dodgeX=v.moveX),a.step(r,v,1/60),!o){if(!r.grounded)f=!0;else if(f){Math.hypot(s-r.x,l-r.z)<2.5&&Math.abs(r.y-c)<1&&(u=t);break}}if(r.y<c-8||o&&n>240)break}if(u>=0)break}return a.gravityScale=o,u}var Ih=class{nav;buckets=new Map;constructor(e){this.nav=e;for(let t=0;t<e.count;t++){let n=this.key(Math.floor(e.x(t)/4),Math.floor(e.z(t)/4)),r=this.buckets.get(n);r||this.buckets.set(n,r=[]),r.push(t)}}key(e,t){return(e+32768)*65536+(t+32768)}nearest(e,t,n){let r=Math.floor(e/4),i=Math.floor(n/4),a=-1,o=1/0;for(let s=-1;s<=1;s++)for(let c=-1;c<=1;c++){let l=this.buckets.get(this.key(r+s,i+c));if(l)for(let r of l){let i=this.nav.y(r)-t;if(i>1.5||i<-3)continue;let s=Math.hypot(this.nav.x(r)-e,this.nav.z(r)-n)+Math.abs(i)*2;s<o&&(o=s,a=r)}}return a}},Lh={nodes:[],kinds:[]},Rh=512,zh=class{nav;goals;pads;index;hazard;blocked=null;version=0;perches=[];g;came;cameKind;closed;stamp;gen=0;heap=new Int32Array(1024);heapF=new Float64Array(1024);heapN=0;cache=new Map;gapPlan=new Map;queries=0;cacheHits=0;constructor(e,t,n=[],r=[]){this.nav=e,this.goals=t,this.pads=r,this.index=new Ih(e);let i=e.count;this.hazard=new Uint8Array(i);for(let t of n)if(t.damagePerSecond)for(let n=0;n<i;n++){let r=e.x(n),i=e.y(n)+.1,a=e.z(n);r>=t.min[0]-.5&&r<=t.max[0]+.5&&i>=t.min[1]&&i<=t.max[1]+.5&&a>=t.min[2]-.5&&a<=t.max[2]+.5&&(this.hazard[n]=1)}if(this.g=new Float64Array(i),this.came=new Int32Array(i),this.cameKind=new Int8Array(i),this.closed=new Uint8Array(i),this.stamp=new Uint32Array(i),i){let t=[];for(let n=0;n<i;n++)e.out[n].length&&t.push(e.y(n));t.sort((e,t)=>e-t);let n=t[Math.floor(t.length*.85)]??1/0;for(let t=0;t<i;t++)e.out[t].length&&e.y(t)>=n&&!this.hazard[t]&&this.perches.push(t)}}padNear(e){let t=this.nav.x(e),n=this.nav.y(e),r=this.nav.z(e),i=null,a=2;for(let e of this.pads){let o=Math.hypot(e.pos[0]-t,e.pos[2]-r)+Math.abs(e.pos[1]-n);o<a&&(a=o,i=e)}return i}push(e,t){if(this.heapN===this.heap.length){let e=new Int32Array(this.heap.length*2);e.set(this.heap);let t=new Float64Array(this.heap.length*2);t.set(this.heapF),this.heap=e,this.heapF=t}let n=this.heap,r=this.heapF,i=this.heapN++;for(n[i]=e,r[i]=t;i>0;){let e=i-1>>1;if(r[e]<=r[i])break;let t=n[e];n[e]=n[i],n[i]=t;let a=r[e];r[e]=r[i],r[i]=a,i=e}}pop(){let e=this.heap,t=this.heapF,n=e[0],r=--this.heapN;if(r>0){e[0]=e[r],t[0]=t[r];let n=0;for(;;){let i=n*2+1,a=i+1,o=n;if(i<r&&t[i]<t[o]&&(o=i),a<r&&t[a]<t[o]&&(o=a),o===n)break;let s=e[o];e[o]=e[n],e[n]=s;let c=t[o];t[o]=t[n],t[n]=c,n=o}}return n}setBlocked(e){this.blocked=e,this.cache.clear(),this.version++}path(e,t){if(this.queries++,e<0||t<0)return Lh;let n=e*1048576+t,r=this.cache.get(n);if(r)return this.cacheHits++,r;let i=this.search(e,t);return this.cache.size>=Rh&&this.cache.delete(this.cache.keys().next().value),this.cache.set(n,i),i}search(e,t){let n=this.nav,r=++this.gen;this.heapN=0;let i=n.x(t),a=n.y(t),o=n.z(t),s=e=>Math.hypot(n.x(e)-i,n.y(e)-a,n.z(e)-o)/12;this.stamp[e]=r,this.g[e]=0,this.came[e]=-1,this.cameKind[e]=0,this.closed[e]=0,this.push(e,s(e));let c=0;for(;this.heapN>0&&c<3e4;){let e=this.pop();if(this.closed[e]&&this.stamp[e]===r)continue;if(this.closed[e]=1,c++,e===t)break;let i=n.out[e];for(let t=0;t<i.length;t++){let a=i[t];if(this.blocked&&this.blocked[a])continue;let o=n.edges[a*3+1];if(n.edges[a*3+2]===iu.Gap&&this.gapPlan.get(e*1048576+o)===-1)continue;let c=this.g[e]+n.cost[a]+(this.hazard[o]?30:0);this.stamp[o]!==r&&(this.stamp[o]=r,this.g[o]=1/0,this.closed[o]=0),c<this.g[o]&&(this.g[o]=c,this.came[o]=e,this.cameKind[o]=n.edges[a*3+2],this.push(o,c+s(o)))}}if(this.stamp[t]!==r||this.g[t]===1/0)return Lh;let l=[],u=[];for(let e=t;e!==-1;e=this.came[e])l.push(e),u.push(this.cameKind[e]);return l.reverse(),u.reverse(),{nodes:l,kinds:u}}roughTime(e,t){let n=this.nav;return Math.hypot(n.x(e)-n.x(t),(n.y(e)-n.y(t))*2,n.z(e)-n.z(t))/7}},Bh=[{id:`vex`,name:`Vex Halloran`,role:`Reckless rusher`,favourite:H.Doorbreaker,aggression:.95,range:4,itemFocus:.3,powerupFocus:.5,airTime:.45,perch:0,flank:0,strafe:.6,tauntRate:.45,clumsy:0,celebrates:!1,signature:`shotgunJump`,taunts:[`Knock knock.`,`Door was open anyway.`,`Too slow, friend!`,`Again! Again!`]},{id:`byte`,name:`Mother Byte`,role:`Patient sniper`,favourite:H.PrismRail,aggression:.35,range:32,itemFocus:.5,powerupFocus:.4,airTime:.1,perch:1,flank:.1,strafe:.4,tauntRate:.3,clumsy:0,celebrates:!1,signature:`prismAmbush`,taunts:[`Sit still, dear.`,`I saw you leave home.`,`Patience pays.`,`Mind the light.`]},{id:`sprocket`,name:`Sprocket`,role:`Hyperactive trickster`,favourite:H.Buzzhound,aggression:.7,range:11,itemFocus:.4,powerupFocus:.5,airTime:.7,perch:.1,flank:.5,strafe:1,tauntRate:1,clumsy:0,celebrates:!0,signature:`bankSaws`,taunts:[`Bonk! Ha!`,`Did you see that bounce?!`,`Zip zip zip!`,`Catch! Oh. You did.`,`Wheee!`]},{id:`oyelaran`,name:`Grandmaster Oyelaran`,role:`Item controller`,favourite:H.ArcLance,aggression:.5,range:14,itemFocus:1,powerupFocus:1,airTime:.15,perch:.3,flank:.2,strafe:.7,tauntRate:.35,clumsy:0,celebrates:!1,signature:`overloadBait`,taunts:[`Check.`,`The clock was mine.`,`Every timer, every time.`,`A lesson, gently given.`]},{id:`juno`,name:`Juno Static`,role:`Air acrobat`,favourite:H.SwarmHive,aggression:.7,range:12,itemFocus:.4,powerupFocus:.6,airTime:1,perch:.3,flank:.4,strafe:.9,tauntRate:.4,clumsy:0,celebrates:!1,signature:`airChains`,taunts:[`Ground is for walking.`,`Look up!`,`Floor? Never met her.`,`Up here, sweetheart.`]},{id:`brick`,name:`Brick`,role:`Tank`,favourite:H.GravityKnot,aggression:.85,range:3,itemFocus:.7,powerupFocus:.4,airTime:0,perch:0,flank:0,strafe:.1,tauntRate:.3,clumsy:0,celebrates:!1,signature:`closeIn`,taunts:[`Brick.`,`Hello.`,`Closer is better.`,`You bounced.`]},{id:`lumen`,name:`Lumen Ash`,role:`Ghost`,favourite:H.EchoRepeater,aggression:.55,range:9,itemFocus:.5,powerupFocus:.8,airTime:.25,perch:.2,flank:1,strafe:.8,tauntRate:.25,clumsy:0,celebrates:!1,signature:`cloakFlank`,taunts:[`Behind you. Still.`,`Boo.`,`You were looking the other way.`,`Gone again.`]},{id:`intern`,name:`The Intern`,role:`Comic relief`,favourite:H.Tally,aggression:.5,range:10,itemFocus:.4,powerupFocus:.4,airTime:.5,perch:.1,flank:.1,strafe:.6,tauntRate:.8,clumsy:.6,celebrates:!0,signature:`clown`,taunts:[`I did it! Mom, I did it!`,`Is this on my review?`,`Wait, that counts?`,`Coffee run later?`,`Promotion incoming!`]}],Vh=[{name:`Sprocket Mk II`,personality:2},{name:`Brick Junior`,personality:5},{name:`Intern #2`,personality:7}],Hh={Warmup:0,Live:1,Over:2},Uh={LowGravity:0,SupplyDrop:1,Drop:2,ArenaFlip:3},Wh=[`LOW GRAVITY`,`SUPPLY DROP`,`THE DROP`,`ARENA FLIP`],Gh={warmup:3,frenzy:{fragLimit:25,timeLimit:600},duel:{fragLimit:15,timeLimit:600},team:{fragLimit:50,timeLimit:600},hype:{enabled:!0,decay:.4,frag:3,air:8,multi:6,telefrag:15,streakEnd:8,comeback:10,combo:6,spectacleTime:20,lowGravityScale:.4,dropTime:12,cooldown:8}},Kh=class{mode;team;t;rng;controller;dropSpots;phase=Hh.Warmup;phaseT=0;time=0;teamScores=[0,0];winner=-1;hype=0;hypeCooldown=0;spectacle=-1;spectacleT=0;dropItems=[];superT=0;superItem=-1;specials=!0;flipHook=null;baseGravity=1;limits;constructor(e,t,n,r,i,a){this.mode=e,this.team=t,this.t=n,this.rng=r,this.controller=i,this.dropSpots=a,this.limits=e===`gauntlet`?{fragLimit:0,timeLimit:0}:e===`duel`?n.duel:e===`team`?n.team:n.frenzy}get live(){return this.phase===Hh.Live}get remaining(){return this.limits.timeLimit>0?Math.max(0,this.limits.timeLimit-this.time):1/0}step(e,t){if(this.phaseT+=t,this.phase===Hh.Warmup){this.phaseT>=this.t.warmup&&this.setPhase(e,Hh.Live);return}if(this.phase===Hh.Over)return;this.time+=t,this.specials&&(this.superT-=t,this.superT<=0&&this.dropSuper(e));let n=this.t.hype;for(let t=0;t<e.eventCount;t++){let r=e.events[t];r.type===W.Frag?this.onFrag(e,r.a,r.b,r.value,r.flags):(r.type===W.Overload||r.type===W.Split)&&this.addHype(n.combo)}this.hypeCooldown>0&&(this.hypeCooldown=Math.max(0,this.hypeCooldown-t)),n.enabled&&this.hype>=100&&this.spectacle<0?this.startSpectacle(e):this.hype=Math.max(0,this.hype-n.decay*t),this.spectacle>=0&&(this.spectacleT-=t,this.spectacleT<=0&&this.endSpectacle(e));let r=this.limits,i=!1;if(r.fragLimit>0){if(this.team)i=this.teamScores[0]>=r.fragLimit||this.teamScores[1]>=r.fragLimit;else for(let t of e.fighters)t.frags>=r.fragLimit&&(i=!0)}r.timeLimit>0&&this.time>=r.timeLimit&&(i=!0),i&&(this.winner=this.leader(e),this.spectacle>=0&&this.endSpectacle(e),this.setPhase(e,Hh.Over))}finish(e,t){this.phase!==Hh.Over&&(this.winner=t,this.spectacle>=0&&this.endSpectacle(e),this.setPhase(e,Hh.Over))}setPhase(e,t){if(this.phase=t,this.phaseT=0,t===Hh.Live&&this.specials){this.superT=e.t.lastLight.timer;let t=this.dropSpots.length;for(let n of[2,3]){if(t===0)break;let r=this.dropSpots[Math.min(n,t-1)],i=n>=t?[r[0]+(n-1)*2,r[1],r[2]+2]:r,a=this.addTemp(e,G.Crate,0,i,1/0);e.items[a].respawn=e.t.overclock.respawn}}e.emit(W.MatchPhase,this.winner,-1,0,t,+!!this.team,0,0,0)}leader(e){if(this.team){let[e,t]=this.teamScores;return e>t?0:t>e?1:-1}let t=this.standings(e),n=e.fighters[t[0]],r=e.fighters[t[1]];return!n||r&&n.frags===r.frags&&n.deaths===r.deaths?-1:n.id}standings(e){let t=e.fighters.map(e=>e.id);return t.sort((t,n)=>{let r=e.fighters[t],i=e.fighters[n];return i.frags-r.frags||r.deaths-i.deaths||r.id-i.id}),t}onFrag(e,t,n,r,i){let a=this.t.hype,o=e.fighters[n],s=t>=0?e.fighters[t]:null;if(this.team&&(s&&s!==o?s.team===o.team?--this.teamScores[s.team]:this.teamScores[s.team]+=1:o.team>=0&&--this.teamScores[o.team]),!s||s===o||i&tu.Suicide)return;let c=a.frag;i&tu.Air&&(c+=a.air),i&tu.Telefrag&&(c+=a.telefrag),r>=2&&(c+=a.multi*(r-1)),this.victimStreak(o)>=5&&(c+=a.streakEnd),this.isComeback(e,s,o)&&(c+=a.comeback),this.addHype(c)}victimStreak(e){return e.lastStreak}isComeback(e,t,n){let r=-1/0,i=1/0;for(let n of e.fighters)r=Math.max(r,n===t?n.frags-1:n.frags),i=Math.min(i,n===t?n.frags-1:n.frags);return n.frags===r&&t.frags-1===i&&r-i>=4}addHype(e){this.spectacle>=0||this.hypeCooldown>0||!this.t.hype.enabled||(this.hype=Math.min(100,this.hype+e))}startSpectacle(e){let t=this.t.hype,n=this.flipHook?Wh.length:Wh.length-1,r=this.rng.int(0,n-1);this.spectacle=r,this.spectacleT=t.spectacleTime,this.hype=0,r===Uh.LowGravity?this.controller.gravityScale=t.lowGravityScale*this.baseGravity:r===Uh.SupplyDrop?this.supplyDrop(e):r===Uh.Drop?(this.spectacleT=Math.min(t.spectacleTime,t.dropTime),e.dropT=this.spectacleT):(this.flipHook(),this.spectacleT=Math.min(t.spectacleTime,3)),e.emit(W.Spectacle,-1,-1,0,r,1,0,0,0),this.specials&&this.dropSuper(e)}superAlive(e){let t=this.superItem>=0?e.items[this.superItem]:void 0;if(t&&t.code===G.Super&&t.respawnT===0)return!0;for(let t of e.fighters)if(t.owned&1<<H.LastLight||t.warhead>=0)return!0;return!1}dropSuper(e){if(this.superT=e.t.lastLight.timer,this.superAlive(e)||!this.dropSpots.length)return;let t=this.dropSpots[0];this.superItem=this.addTemp(e,G.Super,0,t,1/0),e.emit(W.Super,-1,-1,H.LastLight,0,0,t[0],t[1],t[2])}endSpectacle(e){this.spectacle===Uh.LowGravity&&(this.controller.gravityScale=this.baseGravity);for(let t of this.dropItems){let n=e.items[t];n&&(n.respawnT=1/0)}this.dropItems=[],e.emit(W.Spectacle,-1,-1,0,this.spectacle,0,0,0,0),this.spectacle=-1,this.hypeCooldown=this.t.hype.cooldown}supplyDrop(e){let t=this.t.hype.spectacleTime,n=this.dropSpots;if(!n.length)return;let r=n[0],i=n[Math.min(1,n.length-1)],a=this.rng.int(0,3);this.dropItems=[this.addTemp(e,G.Weapon,H.PrismRail,r,t),this.addTemp(e,G.Powerup,a,i===r?[r[0]+2,r[1],r[2]]:i,t)]}addTemp(e,t,n,r,i){return e.addTempItem(t,n,r[0],r[1],r[2],i)}},qh={LowGravity:0,OneShotRails:1,Turbo:2,Vampire:3,ChaosEverywhere:4,FloorIsLava:5,PinataParty:6,MirrorMatch:7,GlassCannons:8},Jh=[{name:`Low Gravity`,key:`lowgrav`,text:`Gravity at a third. Everything floats.`},{name:`One-Shot Rails`,key:`rails`,text:`Prism Rails only. One hit, one frag.`},{name:`Turbo`,key:`turbo`,text:`The whole arena runs 40% faster.`},{name:`Vampire`,key:`vampire`,text:`Damage you deal heals you.`},{name:`Chaos Everywhere`,key:`chaos`,text:`Every ammo pack is a Chaos Crate.`},{name:`Floor is Lava`,key:`lava`,text:`The lava rises. Stay high.`},{name:`Pinata Party`,key:`pinata`,text:`Every frag drops a weapon.`},{name:`Mirror Match`,key:`mirror`,text:`Everyone holds the same weapon. It keeps changing.`},{name:`Glass Cannons`,key:`glass`,text:`25 health. Double-quick feet.`}],Yh={gravityScale:1/3,turbo:1.4,vampireShare:.5,lavaDelay:20,lavaRise:.08,lavaDps:30,lavaMargin:.6,lavaSafeSpawns:.5,pinataLife:15,mirrorPeriod:30,glassHealth:25,glassSpeed:1.6};function Xh(e){if(!e)return 0;let t=0;for(let n of e.split(`,`)){let e=n.trim().toLowerCase();if(e===`all`)return 511;let r=Jh.findIndex(t=>t.key===e);r>=0&&(t|=1<<r)}return t}var Zh=(e,t)=>!!(e&1<<t);function Qh(e,t,n){if(!Zh(e,qh.GlassCannons))return t;let r=structuredClone(t),i=n.glassSpeed;return r.runSpeed*=i,r.airSpeedCap*=i,r.crouchSpeed*=i,r.dodgeA.speed*=i,r.dodgeB.speed*=i,r}var $h=[H.Doorbreaker,H.Buzzhound,H.ArcLance,H.GravityKnot,H.SwarmHive,H.PrismRail,H.EchoRepeater,H.DropCannon],eg=class{mask;t;sys;rng;lavaY=-1/0;lavaFrom=0;lavaTo=0;mirror=H.PrismRail;mirrorT=0;lavaT=0;constructor(e,t,n,r,i,a){this.mask=e,this.t=t,this.sys=n,this.rng=r;let o=t=>Zh(e,t);o(qh.Vampire)&&(n.vampire=t.vampireShare),o(qh.OneShotRails)&&(n.t.rail.minDamage=999,n.t.rail.maxDamage=999);for(let e of n.items)e.temp||(o(qh.OneShotRails)&&(e.code===G.Weapon||e.code===G.Ammo)||o(qh.MirrorMatch)&&e.code===G.Weapon?e.respawnT=1/0:o(qh.ChaosEverywhere)&&e.code===G.Ammo&&(e.code=G.Crate),o(qh.GlassCannons)&&(e.code===G.Armor||e.code===G.Mega)&&(e.respawnT=1/0));if(o(qh.MirrorMatch)&&(this.mirror=$h[r.int(0,$h.length-1)]),o(qh.FloorIsLava)){let e=i.map(e=>e.pos[1]).sort((e,t)=>e-t),r=e[Math.min(e.length-1,Math.floor(e.length*(1-t.lavaSafeSpawns)))]??a;this.lavaFrom=a-1,this.lavaTo=Math.max(this.lavaFrom,r-t.lavaMargin),n.spawnOk=e=>e.pos[1]>this.lavaY+.3}let s=[];o(qh.OneShotRails)&&s.push(e=>this.give(e,H.PrismRail,999,!0)),o(qh.MirrorMatch)&&s.push(e=>this.give(e,this.mirror,Kl[this.mirror].maxAmmo,!0)),o(qh.GlassCannons)&&s.push(e=>{e.s.health=t.glassHealth,e.armor=0}),s.length&&(n.applyLoadoutHook=e=>s.forEach(t=>t(e))),o(qh.GlassCannons)&&(n.t.maxHealth=t.glassHealth,n.t.overchargeMax=t.glassHealth),o(qh.PinataParty)&&(n.onFragHook=e=>{let r=$h[this.rng.int(0,$h.length-1)];n.addTempItem(G.Weapon,r,e.s.x,e.s.y,e.s.z,t.pinataLife)})}get timeScale(){return Zh(this.mask,qh.Turbo)?this.t.turbo:1}get gravity(){return Zh(this.mask,qh.LowGravity)?this.t.gravityScale:1}give(e,t,n,r){e.owned=1<<H.Gauntlet|1<<t,e.twin=!1,e.ammo.fill(0),e.ammo[t]=n,r&&(e.switchTo=t,e.weapon=t,e.switchT=0,e.charge=-1)}step(e){let t=this.sys,n=this.t;if(Zh(this.mask,qh.OneShotRails))for(let e of t.fighters)e.owned&1<<H.PrismRail&&(e.ammo[H.PrismRail]=999);if(Zh(this.mask,qh.MirrorMatch)&&(this.mirrorT+=e,this.mirrorT>=n.mirrorPeriod)){this.mirrorT=0;let e=$h.indexOf(this.mirror);this.mirror=$h[(e+1+this.rng.int(0,$h.length-2))%$h.length];for(let e of t.fighters){if(!e.alive||e.warhead>=0)continue;let n=Zh(this.mask,qh.OneShotRails);e.owned=1<<H.Gauntlet|1<<this.mirror|(n?1<<H.PrismRail:0),e.ammo[this.mirror]=Kl[this.mirror].maxAmmo,e.charge=-1,e.beam=!1,t.selectWeapon(e,this.mirror)}t.emit(W.Mutator,-1,-1,this.mirror,qh.MirrorMatch,1,0,0,0)}if(Zh(this.mask,qh.FloorIsLava)&&(this.lavaT+=e,this.lavaT>=n.lavaDelay)){this.lavaY===-1/0&&(this.lavaY=this.lavaFrom,t.emit(W.Mutator,-1,-1,0,qh.FloorIsLava,1,0,this.lavaY,0)),this.lavaY=Math.min(this.lavaTo,this.lavaY+n.lavaRise*e),t.hazardY=this.lavaY;for(let r of t.fighters)r.alive&&r.s.y<this.lavaY&&t.envDamage(r,n.lavaDps*e)}}};function tg(e){if(e.mode===`gauntlet`)return+!!e.noPlayer;if(e.bots.count>=0)return Math.min(11,e.bots.count);if(e.mode===`duel`)return 1;let t=e.mode===`team`?Math.min(12,e.players+e.players%2):e.players;return Math.max(1,Math.min(11,t-1))}function ng(e,t,n,r,i){let a=new sh(`${e}|roster`,1).stream(`order`),o=Bh.map((e,t)=>t);for(let e=o.length-1;e>0;e--){let t=a.int(0,e);[o[e],o[t]]=[o[t],o[e]]}let s=[0,-1,1,-2,2,0,-1,1,-2,2,0],c=[];for(let e=0;e<t;e++){let t=e>=Bh.length?Vh[e-Bh.length]:void 0,a=t?t.personality:o[e],l={tier:Math.max(1,Math.min(8,n+(r?s[e]:0))),personality:a,name:t?t.name:Bh[a].name};i&&(l.team=(e+1)%2),c.push(l)}return c}var rg=class{level;tunables;flyerTunables;match;world;controller;player;prev;tick=0;mutators=null;noclip=!1;flyer=new um(cm());combat=null;matchState=null;brains=[];botNav=null;gauntlet=null;remix=null;brainOf=[];frames=[];idle=au();lookOnly=au();constructor(e,t,n,r=null){this.level=e,this.tunables=t,this.flyerTunables=n,this.match=r,this.world=new dp(Hl(e));let i=r?.mutators??0,a=r?.mutatorTunables??Yh;if(this.tunables=t=Qh(i,t,a),this.controller=new xp(this.world,e,t),this.player=bp(e,t),this.prev={...this.player},!r)return;let o=new ph(this.world,this.controller,e,i?structuredClone(r.combatTunables):r.combatTunables,t,r);this.combat=o;let s=r.nav&&r.goals.length?new zh(r.nav,r.goals,e.zones,e.pads):null;if(this.botNav=s,s){let e=s.nav;for(let t=0;t<e.cost.length;t++){if(e.edges[t*3+2]!==iu.Gap)continue;let n=e.edges[t*3],r=e.edges[t*3+1];s.gapPlan.set(n*1048576+r,Fh(o,s,n,r))}}if(e.remix&&r.remix!==!1&&r.nav){let t=new ru(e.remix,this.world,o,r.remixTunables??nu,r.nav.edges.length/3);this.remix=t,s?.setBlocked(t.blocked)}let c=r.items.map(e=>e.node),l=new sh(`${r.seed}|bots`,1),u=r.seats??ng(r.seed,tg(r),r.bots.tier,r.bots.mixedTiers,r.team);if(!r.noPlayer){let e=o.addFighter(r.playerName??`YOU`,r.team?0:-1,!1,this.player);this.prev=e.prev}u.forEach((n,i)=>{let a=Bh[n.personality],u=r.noPlayer&&i===0?this.player:bp(e,t),d=r.team?n.team??(i+1)%2:-1,f=o.addFighter(n.name??a.name,d,!0,u);r.noPlayer&&i===0&&(this.prev=f.prev),this.brains.push(new wh(f,a,n.tier,l.fork(`bot`,i),s,r.bots,c)),this.brainOf.push(f.id)});for(let e of o.fighters)o.respawn(e);for(let e=0;e<o.fighters.length;e++)this.frames.push(au());let d=r.items,f=0,p=0;for(let e of d)f+=e.pos[0]/Math.max(1,d.length),p+=e.pos[2]/Math.max(1,d.length);let m=d.map(e=>[e.pos[0],e.pos[1],e.pos[2]]).sort((e,t)=>Math.hypot(e[0]-f,e[2]-p)-Math.hypot(t[0]-f,t[2]-p)).slice(0,4);if(this.matchState=new Kh(r.mode,r.team,r.match,new sh(`${r.seed}|match`,1).stream(`hype`),this.controller,m),this.remix){let e=this.remix;this.matchState.flipHook=()=>e.soon()}if(r.mode===`gauntlet`&&r.gauntlet){let n=new jp(o,this.world,e,r.gauntlet,s,new sh(`${r.seed}|gauntlet`,1).stream(`run`),t,r.gauntletTunables??kp);this.gauntlet=n;for(let e=this.frames.length;e<o.fighters.length;e++)this.frames.push(au());this.matchState.specials=!1;for(let e of this.brains)e.f===n.hero&&(e.objective=()=>n.objective())}if(i){let e=1/0;if(r.nav)for(let t=0;t<r.nav.nodes.length/3;t++)e=Math.min(e,r.nav.nodes[t*3+1]);Number.isFinite(e)||(e=Math.min(...r.spawns.map(e=>e.pos[1])));let t=new eg(i,a,o,new sh(`${r.seed}|mutators`,1).stream(`mut`),r.spawns,e);this.mutators=t,this.matchState.baseGravity=t.gravity,this.controller.gravityScale=t.gravity,Zh(i,qh.OneShotRails)&&(this.matchState.specials=!1);for(let e of o.fighters)o.applyLoadoutHook?.(e)}o.eventCount=0}get fighters(){return this.combat?this.combat.fighters:[]}get me(){return this.combat&&!this.match?.noPlayer?this.combat.fighters[0]:null}step(e,t){this.tick++,this.mutators&&(t*=this.mutators.timeScale);let n=this.combat,r=this.matchState;if(n&&r){if(this.noclip&&this.flyer.step(e,t,this.flyerTunables),r.phase===Hh.Over){n.eventCount=0,r.step(n,t);return}let i=r.phase===Hh.Warmup;this.match.noPlayer||(this.noclip?this.frames[0]=this.idle:i?(this.lookOnly.lookYaw=e.lookYaw,this.lookOnly.lookPitch=e.lookPitch,this.lookOnly.device=e.device,this.frames[0]=this.lookOnly):this.frames[0]=e);for(let e=0;e<this.brains.length;e++){let r=this.frames[this.brainOf[e]];i?Object.assign(r,this.idle):this.brains[e].think(n,r,t)}let a=this.gauntlet;if(a){if(i)for(let e of a.enemies)Object.assign(this.frames[e.id],this.idle);else a.think(this.frames,t)}if(n.step(this.frames,t),r.step(n,t),this.mutators&&r.live&&this.mutators.step(t),a&&(a.step(t,r.live),a.done&&r.live&&r.finish(n,a.hero.id)),this.remix&&r.live){let e=this.remix.version;this.remix.step(t),e!==this.remix.version&&this.botNav?.setBlocked(this.remix.blocked)}for(let e=0;e<n.eventCount;e++){let t=n.events[e];for(let e=0;e<this.brains.length;e++)this.brains[e].onEvent(n,t)}}else this.noclip?this.flyer.step(e,t,this.flyerTunables):(Object.assign(this.prev,this.player),this.controller.step(this.player,e,t),this.player.teleported&&Object.assign(this.prev,this.player))}setNoclip(e){if(e!==this.noclip){if(this.noclip=e,e){let e=this.player;Object.assign(this.flyer.cur,{x:e.x,y:e.y+e.height-.18,z:e.z,vx:0,vy:0,vz:0,yaw:e.yaw,pitch:e.pitch}),Object.assign(this.flyer.prev,this.flyer.cur)}else{let e=this.flyer.cur;Object.assign(this.player,{x:e.x,y:e.y-1.62,z:e.z,vx:0,vy:0,vz:0,yaw:e.yaw,pitch:e.pitch,grounded:!1,peakY:e.y}),Object.assign(this.prev,this.player)}}}reset(){Object.assign(this.player,bp(this.level,this.tunables)),Object.assign(this.prev,this.player),this.tick=0}snapshot(){return{...this.player}}},ig=class{frames=[];start=null;level=``;get recording(){return this.start!==null}get length(){return this.frames.length}begin(e,t){this.level=e,this.start={...t},this.frames=[]}record(e){this.start&&this.frames.push(ou(e,au()))}end(){if(!this.start)return null;let e={version:1,level:this.level,start:this.start,frames:this.frames};return this.start=null,this.frames=[],e}},ag=class{replay;i=0;constructor(e){this.replay=e}get done(){return this.i>=this.replay.frames.length}get progress(){return this.replay.frames.length?this.i/this.replay.frames.length:1}next(e){let t=this.replay.frames[this.i];return t?(ou(t,e),this.i++,!0):!1}},og=[],sg=[],cg=(e,t,n=Rl.Block)=>{og.push({min:e,max:t,kind:n})};cg([-72,-1,-110],[60,0,62],Rl.Floor),cg([-74,0,-112],[-72,3,64],Rl.Wall),cg([-74,0,62],[60,3,64],Rl.Wall),cg([-74,0,-112],[60,3,-110],Rl.Wall),[.2,.45,.6,1,1.2,1.6,2.4].forEach((e,t)=>{let n=20-t*9;cg([-44,0,n-4],[-36,e,n],Rl.Block)});for(let e=1;e<=10;e++)cg([-34,0,24-e*.8],[-30,e*.3,24-(e-1)*.8],Rl.Block);cg([-34,0,4],[-30,3,16],Rl.Block);for(let[e,t,n]of[[-26,12,15],[-22,12,30],[-18,8,45]]){let r=Math.tan(n*Math.PI/180)*t;sg.push({min:[e,0,10-t],max:[e+4,r,10],rise:`-z`}),cg([e,0,10-t-6],[e+4,r,10-t],Rl.Platform)}cg([-3,0,-40],[-2,14,-10],Rl.Wall),cg([2,0,-40],[3,14,-10],Rl.Wall),cg([-3,13.6,-42],[3,14,-40],Rl.Platform);var lg=11.6;cg([16,0,-54],[24,lg,-46],Rl.Tower);for(let e=1;e<=4;e++){let t=2.2*e,n=-54+2*(e-1);cg([24,t-.4,n],[25.2,t,n+1.8],Rl.Platform)}cg([16,lg,-54],[24,11.9,-53.7],Rl.Trim),cg([30,0,10],[40,6,20],Rl.Block),sg.push({min:[44,0,-24],max:[56,4,-16],rise:`+x`}),cg([56,0,-24],[66,4,-16],Rl.Platform);var ug=66;for(let e of[3,6,9,12])ug+=e,cg([ug,3,-24],[ug+6,4,-16],Rl.Platform),ug+=6;cg([-8,5.5,-78],[0,6,-70],Rl.Platform),cg([6,11.5,-92],[14,12,-84],Rl.Platform),cg([20,19.5,-100],[28,20,-92],Rl.Platform),cg([-30,8.5,-96],[-22,9,-88],Rl.Platform);var dg={name:`MOVEMENT LAB`,boxes:og,ramps:sg,pads:[{pos:[20,0,-38],target:[20,lg,-50],apex:3},{pos:[-4,0,-62],target:[-4,6,-71.5],apex:2.5},{pos:[-4,6,-76],target:[10,12,-88],apex:2.5},{pos:[10,12,-90],target:[24,20,-96],apex:2},{pos:[61,4,-20],target:[82.5,4,-20],apex:4},{pos:[34,0,24],target:[35,6,15],apex:1.5}],rings:[{pos:[-60,1.3,-10],axis:[0,0,-1],radius:2},{pos:[-60,1.3,-45],axis:[0,0,-1],radius:2},{pos:[-60,2,-85],axis:[0,.6,-1],radius:2.2}],anchors:[{pos:[16.5,13.6,-46.5]},{pos:[23.5,13.6,-53.5]},{pos:[-4,14,-74]},{pos:[-26,16,-92]},{pos:[91.5,12,-20]},{pos:[108,12,-20]},{pos:[0,20,-25]}],teleporters:[{pos:[8,0,26],exit:[10,12,-86],exitYaw:0}],signs:[{pos:[-60,3.5,30],text:`SPEED STRIP`,yaw:0},{pos:[-40,3.5,26],text:`STEPS 0.2 / 0.45 / 0.6 / 1.0 / 1.2 / 1.6 / 2.4`,yaw:0},{pos:[-20,3.5,14],text:`RAMPS 15° 30° 45°`,yaw:0},{pos:[0,3.5,-6],text:`WALL DODGE`,yaw:0},{pos:[20,3.5,-34],text:`TOWER: LEDGES + PAD`,yaw:0},{pos:[35,8,22],text:`BLINK UP`,yaw:0},{pos:[50,6.5,-14],text:`GAPS 3 / 6 / 9 / 12`,yaw:-Math.PI/2},{pos:[-4,3.5,-58],text:`SKY GARDEN`,yaw:0},{pos:[8,3.6,28.5],text:`TELEPORTER`,yaw:0}],spawn:{pos:[0,0,40],yaw:0},killY:-30},fg={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},pg=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},mg=new Ya(-1,1,1,-1,0,1),hg=new class extends Er{constructor(){super(),this.setAttribute(`position`,new mr([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new mr([0,2,0,0,2,0],2))}},gg=class{constructor(e){this._mesh=new Xr(hg,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,mg)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},_g=class extends pg{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof sa?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=ia.clone(e.uniforms),this.material=new sa({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new gg(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},vg=class extends pg{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},yg=class extends pg{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},bg=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new R);this._width=n.width,this._height=n.height,t=new Gt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:w}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new _g(fg),this.copyPass.material.blending=0,this.timer=new no}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}vg!==void 0&&(r instanceof vg?n=!0:r instanceof yg&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new R);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},xg=class extends pg{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new B}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},Sg={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new B(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},Cg=class e extends pg{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new R(256,256):new R(e.x,e.y),this.clearColor=new B(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Gt(i,a,{type:w,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new Gt(i,a,{type:w,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new Gt(i,a,{type:w,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=Sg;this.highPassUniforms=ia.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new sa({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new R(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new z(1,1,1),new z(1,1,1),new z(1,1,1),new z(1,1,1),new z(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=ia.clone(fg.uniforms),this.blendMaterial=new sa({uniforms:this.copyUniforms,vertexShader:fg.vertexShader,fragmentShader:fg.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new B,this._oldClearAlpha=1,this._basic=new Rr,this._fsQuad=new gg(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new R(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new sa({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new R(.5,.5)},direction:{value:new R(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new sa({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Cg.BlurDirectionX=new R(1,0),Cg.BlurDirectionY=new R(0,1);var wg={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},Tg=class extends pg{constructor(){super(),this.isOutputPass=!0,this.uniforms=ia.clone(wg.uniforms),this.material=new ca({name:wg.name,uniforms:this.uniforms,vertexShader:wg.vertexShader,fragmentShader:wg.fragmentShader}),this._fsQuad=new gg(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Mt.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Eg={low:{pixelRatio:1,bloom:!1,bloomScale:.5},medium:{pixelRatio:1.5,bloom:!0,bloomScale:.5},high:{pixelRatio:2,bloom:!0,bloomScale:1}},Dg=class{container;t;gl;scene=new Mn;camera=new Ka(70,1,.05,2e3);composer;bloom;width=1;height=1;appliedKey=``;euler=new an(0,0,0,`YXZ`);stats={calls:0,triangles:0,geometries:0,textures:0,pixelRatio:1,width:0,height:0};constructor(e,t){this.container=e,this.t=t,this.gl=new Ll({antialias:!1,powerPreference:`high-performance`,stencil:!1}),this.gl.toneMapping=4,this.gl.toneMappingExposure=1,this.gl.outputColorSpace=qe,this.gl.info.autoReset=!1,this.gl.domElement.className=`game-canvas`,e.appendChild(this.gl.domElement),this.composer=new bg(this.gl),this.composer.addPass(new xg(this.scene,this.camera)),this.bloom=new Cg(new R(256,256),t.bloomStrength,.4,.85),this.composer.addPass(this.bloom),this.composer.addPass(new Tg),this.resize()}get canvas(){return this.gl.domElement}resize(){let e=this.container.clientWidth||1,t=this.container.clientHeight||1,n=Eg[this.t.quality],r=Math.min(window.devicePixelRatio||1,n.pixelRatio,this.t.maxPixelRatio)*this.t.renderScale,i=`${e}x${t}@${r}|${this.t.quality}`;i!==this.appliedKey&&(this.appliedKey=i,this.width=e,this.height=t,this.gl.setPixelRatio(r),this.gl.setSize(e,t,!0),this.composer.setPixelRatio(r),this.composer.setSize(e,t),this.bloom.resolution.set(e*r*n.bloomScale,t*r*n.bloomScale),this.camera.aspect=e/t,this.stats.pixelRatio=r,this.stats.width=Math.round(e*r),this.stats.height=Math.round(t*r))}render(e){this.resize();let t=(this.t.fov+e.fovKick)*Math.PI/180,n=2*Math.atan(Math.tan(t/2)/this.camera.aspect)*180/Math.PI;Math.abs(this.camera.fov-n)>1e-4&&(this.camera.fov=n,this.camera.updateProjectionMatrix()),this.camera.position.set(e.x,e.y,e.z),this.euler.set(e.pitch,e.yaw,0),this.camera.quaternion.setFromEuler(this.euler),this.gl.info.reset(),this.t.bloom&&Eg[this.t.quality].bloom?(this.bloom.strength=this.t.bloomStrength,this.composer.render()):this.gl.render(this.scene,this.camera);let r=this.gl.info;this.stats.calls=r.render.calls,this.stats.triangles=r.render.triangles,this.stats.geometries=r.memory.geometries,this.stats.textures=r.memory.textures}setupEnvironment(){this.scene.background=new B(329228),this.scene.fog=new jn(461076,.008),this.scene.add(new Pa(9417983,1708068,.9));let e=new Za(0xffffff,1.4);e.position.set(30,60,20),this.scene.add(e)}clearScene(){this.scene.traverse(e=>{let t=e;t.geometry?.dispose();let n=t.material;Array.isArray(n)?n.forEach(e=>e.dispose()):n?.dispose()}),this.scene.clear()}get size(){return{width:this.width,height:this.height}}},Og=0xffffff,kg=class{root=new Cn;pads=[];arcs=[];anchors=[];rings=[];rope;ropePos;disc;anchorMat;anchorHotMat;material;chunkMeshes=[];constructor(e,t,n,r){this.material=jg(r);for(let e of t){let t=new Er;t.setAttribute(`position`,new dr(e.position,3)),t.setAttribute(`normal`,new dr(e.normal,3)),t.setAttribute(`kind`,new dr(e.kind,1)),t.setAttribute(`ao`,new dr(e.ao,1)),t.setIndex(new dr(e.index,1)),t.computeBoundingSphere();let n=new Xr(t,this.material);this.root.add(n),this.chunkMeshes.push({m:n,delay:0})}let i=0,a=0;for(let e of this.chunkMeshes)i+=e.m.geometry.boundingSphere.center.x/this.chunkMeshes.length,a+=e.m.geometry.boundingSphere.center.z/this.chunkMeshes.length;let o=1;for(let e of this.chunkMeshes){let t=e.m.geometry.boundingSphere.center;e.delay=Math.hypot(t.x-i,t.z-a),o=Math.max(o,e.delay)}for(let e of this.chunkMeshes)e.delay/=o;let s=r.line,c=new la({color:0,emissive:s,emissiveIntensity:1.8}),l=new Hi(zl,zl*1.08,.12,24),u=new fa({color:s,dashSize:.5,gapSize:.35,transparent:!0,opacity:.8}),d={vx:0,vy:0,vz:0,time:0};for(let t of e.pads){let e=new Xr(l,c);e.position.set(t.pos[0],t.pos[1]+.06,t.pos[2]),this.root.add(e),this.pads.push(e),hp(t.pos[0],t.pos[1],t.pos[2],t.target,t.apex,n,d);let r=gp(t.pos[0],t.pos[1]+.9,t.pos[2],d,n,48),i=new Er;i.setAttribute(`position`,new mr(r,3));let a=new Ci(i,u);a.computeLineDistances(),a.visible=!1,this.root.add(a),this.arcs.push(a)}let f=new la({color:0,emissive:0x9ff8ff,emissiveIntensity:2.4});for(let t of e.rings){let e=new Xr(new Zi(t.radius,.12,10,40),f);e.position.set(...t.pos),e.quaternion.setFromUnitVectors(new z(0,0,1),new z(...t.axis).normalize()),this.root.add(e),this.rings.push(e)}this.anchorMat=new la({color:0,emissive:s,emissiveIntensity:2}),this.anchorHotMat=new la({color:0,emissive:Og,emissiveIntensity:3});let p=new qi(.45);for(let t of e.anchors){let e=new Xr(p,this.anchorMat);e.position.set(...t.pos),this.root.add(e),this.anchors.push(e)}let m=new la({color:0,emissive:0xb07cff,emissiveIntensity:2}),h=new Rr({color:0xb07cff,transparent:!0,opacity:.18,depthWrite:!1,side:2});for(let t of e.teleporters){let e=new Xr(new Zi(Bl,.1,8,32),m);e.rotation.x=Math.PI/2,e.position.set(t.pos[0],t.pos[1]+.05,t.pos[2]);let n=new Xr(new Hi(Bl,Bl,Vl,24,1,!0),h);n.position.set(t.pos[0],t.pos[1]+Vl/2,t.pos[2]);let r=new Xr(new Zi(.8,.06,8,24),m);r.rotation.x=Math.PI/2,r.position.set(t.exit[0],t.exit[1]+.05,t.exit[2]),this.root.add(e,n,r)}for(let t of e.signs)this.root.add(Mg(t.text,t.pos,t.yaw));let g=new Er;this.ropePos=new dr(new Float32Array(6),3),g.setAttribute(`position`,this.ropePos),this.rope=new Ci(g,new hi({color:0xfff27a})),this.rope.frustumCulled=!1,this.rope.visible=!1,this.root.add(this.rope),this.disc=new Xr(new Hi(.22,.22,.06,20),new la({color:0,emissive:8255999,emissiveIntensity:3})),this.disc.visible=!1,this.root.add(this.disc)}intro(e){for(let t of this.chunkMeshes){let n=Math.min(1,Math.max(0,(e-t.delay*.55)/.45)),r=n-1,i=n>=1?1:1+2.4*r*r*r+1.4*r*r;t.m.position.y=-(1-i)*60,t.m.visible=n>0}}setBeat(e){let t=Math.exp(-5*e);this.material.uniforms.uBeat.value=t,this.beatPulse=t}beatPulse=0;update(e,t,n,r){this.material.uniforms.uTime.value=n;let i=1.2+this.beatPulse*1.4;for(let t=0;t<this.pads.length;t++){let n=this.pads[t].material;n.emissiveIntensity=i,this.arcs[t].visible=!!(e.nearPads&1<<t)&&!(e.usedPads&1<<t)}for(let t=0;t<this.anchors.length;t++){let i=this.anchors[t],a=t===r&&!e.harpoon;i.material=a?this.anchorHotMat:this.anchorMat,i.scale.setScalar(a?1.5:1),i.rotation.y=n*1.5}for(let e of this.rings)e.rotateOnAxis(Ag,.01);if(this.rope.visible=e.harpoon,e.harpoon){let n=this.ropePos.array;n[0]=t.x,n[1]=t.y-.35,n[2]=t.z,n[3]=e.hax,n[4]=e.hay,n[5]=e.haz,this.ropePos.needsUpdate=!0}this.disc.visible=e.blink!==0,e.blink!==0&&(this.disc.position.set(e.bx,e.by,e.bz),this.disc.rotation.y=n*8)}dispose(){this.root.traverse(e=>{e.geometry?.dispose()})}},Ag=new z(0,0,1);function jg(e){let t=e.kinds.map(e=>new B(e));return new sa({fog:!0,uniforms:ia.merge([V.fog,{uColors:{value:t},uLine:{value:new B(e.line)},uTime:{value:0},uBeat:{value:0},uLight:{value:new z(.4,.85,.3).normalize()}}]),vertexShader:`
      #include <fog_pars_vertex>
      attribute float kind;
      attribute float ao;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vKind;
      varying float vAo;
      void main() {
        vAo = ao;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);
        vKind = kind;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,fragmentShader:`
      #include <fog_pars_fragment>
      uniform vec3 uColors[11];
      uniform vec3 uLine;
      uniform vec3 uLight;
      uniform float uTime;
      uniform float uBeat;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vKind;
      varying float vAo;
      float grid(vec2 p, float cell, float width) {
        vec2 q = p / cell;
        vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
        return 1.0 - min(min(g.x, g.y) / width, 1.0);
      }
      void main() {
        vec3 n = normalize(vNormal);
        vec3 an = abs(n);
        // Triplanar: grid in the plane facing the dominant normal axis.
        vec2 uv = an.y > an.x && an.y > an.z ? vWorld.xz : (an.x > an.z ? vWorld.zy : vWorld.xy);
        int k = int(vKind + 0.5);
        vec3 base = uColors[0];
        for (int i = 0; i < 11; i++) if (i == k) base = uColors[i];
        float diff = 0.45 + 0.55 * max(dot(n, uLight), 0.0);
        float sky = 0.15 * (n.y * 0.5 + 0.5);
        // Baked vertex AO, eased so corners read without crushing to black.
        float ao = mix(1.0, vAo * vAo, 0.85);
        vec3 col = base * (diff + sky) * ao;
        float minor = grid(uv, 1.0, 1.0) * 0.12;
        float major = grid(uv, 4.0, 1.4) * 0.5;
        bool glow = k == 6 || k == 10;
        // Major grid lines and guide trims pulse with the soundtrack's beat (uBeat 1 -> 0).
        col += uLine * max(minor, major * (1.0 + 0.6 * uBeat)) * (glow ? 0.0 : 1.0) * ao;
        if (k == 6) col = uLine * (2.0 + 1.0 * uBeat); // guide trims glow in the line colour
        if (k == 10) col = base * 2.0;            // accent trims glow in their own colour
        if (k == 7) {                             // molten hazard: slow pulsing glow
          float w = 0.5 + 0.5 * sin(uTime * 2.0 + vWorld.x * 0.7 + vWorld.z * 0.5);
          col = base * (1.4 + 0.8 * w);
        }
        if (k == 8 && n.y > 0.5) col += vec3(0.08, 0.12, 0.16) * (0.6 + 0.4 * sin(vWorld.x * 0.9 + vWorld.z * 0.6)); // ice sheen
        if (k == 9 && n.y > 0.5) {                // conveyor stripes
          float s = step(0.5, fract((vWorld.x + vWorld.z) * 0.5 - uTime * 0.75));
          col += uLine * 0.18 * s * ao;
        }
        gl_FragColor = vec4(col, 1.0);
        #include <fog_fragment>
      }`})}function Mg(e,t,n){let r=document.createElement(`canvas`),i=r.getContext(`2d`),a=`bold 56px system-ui, sans-serif`;i.font=a,r.width=Math.ceil(i.measureText(e).width)+48,r.height=88,i.font=a,i.fillStyle=`rgba(5,6,12,0.75)`,i.fillRect(0,0,r.width,r.height),i.strokeStyle=`#22e6ff`,i.lineWidth=4,i.strokeRect(2,2,r.width-4,r.height-4),i.fillStyle=`#ffffff`,i.textBaseline=`middle`,i.fillText(e,24,r.height/2+2);let o=new Ii(r);o.colorSpace=qe,o.anisotropy=4;let s=.9,c=new Xr(new Ji(s*r.width/r.height,s),new Rr({map:o,color:0xa4acb8,transparent:!0,side:2,fog:!0}));return c.position.set(...t),c.rotation.y=n,c}var Ng={desktop:{label:`Desktop, integrated GPU`,targetFps:60,minFps:60,maxDrawCalls:400,maxTriangles:15e5,maxMemoryMB:1024},steam:{label:`Desktop, discrete GPU / Steam`,targetFps:144,minFps:120,maxDrawCalls:400,maxTriangles:2e6,maxMemoryMB:1536},"steam-deck":{label:`Steam Deck`,targetFps:60,minFps:60,maxDrawCalls:300,maxTriangles:1e6,maxMemoryMB:1024},"xbox-edge":{label:`Xbox, Edge browser`,targetFps:60,minFps:60,maxDrawCalls:300,maxTriangles:1e6,maxMemoryMB:600},mobile:{label:`Mid-range phone`,targetFps:60,minFps:30,maxDrawCalls:150,maxTriangles:4e5,maxMemoryMB:400}};function Pg(e=navigator,t=window){let n=e.userAgent,r=t.matchMedia?.(`(pointer: coarse)`).matches??!1,i=`desktop`,a=/Electron/i.test(n);return/Xbox/i.test(n)?i=`xbox-edge`:/Android|iPhone|iPad|iPod|Mobile/i.test(n)||r&&Math.min(t.screen.width,t.screen.height)<900?i=`mobile`:a&&t.screen.width===1280&&t.screen.height===800?i=`steam-deck`:a&&(i=`steam`),{id:i,touchFirst:r,userAgent:n}}var Fg=120,Ig=class{budget;el;frameMs=new Float32Array(Fg);idx=0;filled=0;stepsAcc=0;timeAcc=0;simHz=0;lastUpdate=0;visible=!1;last=null;constructor(e,t){this.budget=t,this.el=document.createElement(`div`),this.el.className=`perf-overlay`,this.el.setAttribute(`aria-live`,`off`),e.appendChild(this.el)}get shown(){return this.visible}toggle(e){this.visible=e??!this.visible,this.el.classList.toggle(`visible`,this.visible)}setBudget(e){this.budget=e}record(e,t){this.frameMs[this.idx]=e.frameMs,this.idx=(this.idx+1)%Fg,this.filled=Math.min(Fg,this.filled+1),this.stepsAcc+=e.simSteps,this.timeAcc+=e.frameMs,this.last=e,this.timeAcc>=500&&(this.simHz=this.stepsAcc*1e3/this.timeAcc,this.stepsAcc=0,this.timeAcc=0),this.visible&&t-this.lastUpdate>250&&(this.lastUpdate=t,this.draw())}summary(){let e=0,t=0;for(let n=0;n<this.filled;n++){let r=this.frameMs[n];e+=r,r>t&&(t=r)}let n=this.filled?e/this.filled:0;return{fps:n>0?1e3/n:0,avgMs:n,worstMs:t,simHz:this.simHz}}draw(){let e=this.last;if(!e)return;let t=this.budget,n=this.summary(),r=performance.memory,i=r?r.usedJSHeapSize/1048576:NaN,a=(e,t,n)=>`<div class="row"><span>${e}</span><b class="${n===null?``:n?`ok`:`bad`}">${t}</b></div>`;this.el.innerHTML=`<div class="title">PERF · ${t.label}</div>`+a(`FPS`,`${n.fps.toFixed(0)} / ${t.targetFps}`,n.fps>=t.minFps-1)+a(`Frame avg / worst`,`${n.avgMs.toFixed(1)} / ${n.worstMs.toFixed(1)} ms`,n.worstMs<1e3/t.minFps+8)+a(`Sim rate`,`${n.simHz.toFixed(1)} Hz`,Math.abs(n.simHz-60)<2)+a(`Draw calls`,`${e.calls} / ${t.maxDrawCalls}`,e.calls<=t.maxDrawCalls)+a(`Triangles`,`${Lg(e.triangles)} / ${Lg(t.maxTriangles)}`,e.triangles<=t.maxTriangles)+a(`JS heap`,Number.isNaN(i)?`n/a`:`${i.toFixed(0)} / ${t.maxMemoryMB} MB`,Number.isNaN(i)?null:i<=t.maxMemoryMB)+a(`Geometries / textures`,`${e.geometries} / ${e.textures}`,null)+a(`Render size`,`${e.width}x${e.height}`,null)+a(`Input device`,e.device,null)}};function Lg(e){return e>=1e6?`${(e/1e6).toFixed(2)}M`:e>=1e3?`${(e/1e3).toFixed(0)}k`:String(e)}var Rg=class e{constructor(t,n,r,i,a=`div`){this.parent=t,this.object=n,this.property=r,this._disabled=!1,this._hidden=!1,this.initialValue=this.getValue(),this.domElement=document.createElement(a),this.domElement.classList.add(`lil-controller`),this.domElement.classList.add(i),this.$name=document.createElement(`div`),this.$name.classList.add(`lil-name`),e.nextNameID=e.nextNameID||0,this.$name.id=`lil-gui-name-${++e.nextNameID}`,this.$widget=document.createElement(`div`),this.$widget.classList.add(`lil-widget`),this.$disable=this.$widget,this.domElement.appendChild(this.$name),this.domElement.appendChild(this.$widget),this.domElement.addEventListener(`keydown`,e=>e.stopPropagation()),this.domElement.addEventListener(`keyup`,e=>e.stopPropagation()),this.parent.children.push(this),this.parent.controllers.push(this),this.parent.$children.appendChild(this.domElement),this._listenCallback=this._listenCallback.bind(this),this.name(r)}name(e){return this._name=e,this.$name.textContent=e,this}onChange(e){return this._onChange=e,this}_callOnChange(){this.parent._callOnChange(this),this._onChange!==void 0&&this._onChange.call(this,this.getValue()),this._changed=!0}onFinishChange(e){return this._onFinishChange=e,this}_callOnFinishChange(){this._changed&&(this.parent._callOnFinishChange(this),this._onFinishChange!==void 0&&this._onFinishChange.call(this,this.getValue())),this._changed=!1}reset(){return this.setValue(this.initialValue),this._callOnFinishChange(),this}enable(e=!0){return this.disable(!e)}disable(e=!0){return e===this._disabled||(this._disabled=e,this.domElement.classList.toggle(`lil-disabled`,e),this.$disable.toggleAttribute(`disabled`,e)),this}show(e=!0){return this._hidden=!e,this.domElement.style.display=this._hidden?`none`:``,this}hide(){return this.show(!1)}options(e){let t=this.parent.add(this.object,this.property,e);return t.name(this._name),this.destroy(),t}min(e){return this}max(e){return this}step(e){return this}decimals(e){return this}listen(e=!0){return this._listening=e,this._listenCallbackID!==void 0&&(cancelAnimationFrame(this._listenCallbackID),this._listenCallbackID=void 0),this._listening&&this._listenCallback(),this}_listenCallback(){this._listenCallbackID=requestAnimationFrame(this._listenCallback);let e=this.save();e!==this._listenPrevValue&&this.updateDisplay(),this._listenPrevValue=e}getValue(){return this.object[this.property]}setValue(e){return this.getValue()!==e&&(this.object[this.property]=e,this._callOnChange(),this.updateDisplay()),this}updateDisplay(){return this}load(e){return this.setValue(e),this._callOnFinishChange(),this}save(){return this.getValue()}destroy(){this.listen(!1),this.parent.children.splice(this.parent.children.indexOf(this),1),this.parent.controllers.splice(this.parent.controllers.indexOf(this),1),this.parent.$children.removeChild(this.domElement)}},zg=class extends Rg{constructor(e,t,n){super(e,t,n,`lil-boolean`,`label`),this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`checkbox`),this.$input.setAttribute(`aria-labelledby`,this.$name.id),this.$widget.appendChild(this.$input),this.$input.addEventListener(`change`,()=>{this.setValue(this.$input.checked),this._callOnFinishChange()}),this.$disable=this.$input,this.updateDisplay()}updateDisplay(){return this.$input.checked=this.getValue(),this}};function Bg(e){let t,n;return(t=e.match(/(#|0x)?([a-f0-9]{6})/i))?n=t[2]:(t=e.match(/rgb\(\s*(\d*)\s*,\s*(\d*)\s*,\s*(\d*)\s*\)/))?n=parseInt(t[1]).toString(16).padStart(2,0)+parseInt(t[2]).toString(16).padStart(2,0)+parseInt(t[3]).toString(16).padStart(2,0):(t=e.match(/^#?([a-f0-9])([a-f0-9])([a-f0-9])$/i))&&(n=t[1]+t[1]+t[2]+t[2]+t[3]+t[3]),n?`#`+n:!1}var Vg={isPrimitive:!0,match:e=>typeof e==`string`,fromHexString:Bg,toHexString:Bg},Hg={isPrimitive:!0,match:e=>typeof e==`number`,fromHexString:e=>parseInt(e.substring(1),16),toHexString:e=>`#`+e.toString(16).padStart(6,0)},Ug=[Vg,Hg,{isPrimitive:!1,match:e=>Array.isArray(e)||ArrayBuffer.isView(e),fromHexString(e,t,n=1){let r=Hg.fromHexString(e);t[0]=(r>>16&255)/255*n,t[1]=(r>>8&255)/255*n,t[2]=(r&255)/255*n},toHexString([e,t,n],r=1){r=255/r;let i=e*r<<16^t*r<<8^n*r;return Hg.toHexString(i)}},{isPrimitive:!1,match:e=>Object(e)===e,fromHexString(e,t,n=1){let r=Hg.fromHexString(e);t.r=(r>>16&255)/255*n,t.g=(r>>8&255)/255*n,t.b=(r&255)/255*n},toHexString({r:e,g:t,b:n},r=1){r=255/r;let i=e*r<<16^t*r<<8^n*r;return Hg.toHexString(i)}}];function Wg(e){return Ug.find(t=>t.match(e))}var Gg=class extends Rg{constructor(e,t,n,r){super(e,t,n,`lil-color`),this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`color`),this.$input.setAttribute(`tabindex`,-1),this.$input.setAttribute(`aria-labelledby`,this.$name.id),this.$text=document.createElement(`input`),this.$text.setAttribute(`type`,`text`),this.$text.setAttribute(`spellcheck`,`false`),this.$text.setAttribute(`aria-labelledby`,this.$name.id),this.$display=document.createElement(`div`),this.$display.classList.add(`lil-display`),this.$display.appendChild(this.$input),this.$widget.appendChild(this.$display),this.$widget.appendChild(this.$text),this._format=Wg(this.initialValue),this._rgbScale=r,this._initialValueHexString=this.save(),this._textFocused=!1,this.$input.addEventListener(`input`,()=>{this._setValueFromHexString(this.$input.value)}),this.$input.addEventListener(`blur`,()=>{this._callOnFinishChange()}),this.$text.addEventListener(`input`,()=>{let e=Bg(this.$text.value);e&&this._setValueFromHexString(e)}),this.$text.addEventListener(`focus`,()=>{this._textFocused=!0,this.$text.select()}),this.$text.addEventListener(`blur`,()=>{this._textFocused=!1,this.updateDisplay(),this._callOnFinishChange()}),this.$disable=this.$text,this.updateDisplay()}reset(){return this._setValueFromHexString(this._initialValueHexString),this}_setValueFromHexString(e){if(this._format.isPrimitive){let t=this._format.fromHexString(e);this.setValue(t)}else this._format.fromHexString(e,this.getValue(),this._rgbScale),this._callOnChange(),this.updateDisplay()}save(){return this._format.toHexString(this.getValue(),this._rgbScale)}load(e){return this._setValueFromHexString(e),this._callOnFinishChange(),this}updateDisplay(){return this.$input.value=this._format.toHexString(this.getValue(),this._rgbScale),this._textFocused||(this.$text.value=this.$input.value.substring(1)),this.$display.style.backgroundColor=this.$input.value,this}},Kg=class extends Rg{constructor(e,t,n){super(e,t,n,`lil-function`),this.$button=document.createElement(`button`),this.$button.appendChild(this.$name),this.$widget.appendChild(this.$button),this.$button.addEventListener(`click`,e=>{e.preventDefault(),this.getValue().call(this.object),this._callOnChange()}),this.$button.addEventListener(`touchstart`,()=>{},{passive:!0}),this.$disable=this.$button}},qg=class extends Rg{constructor(e,t,n,r,i,a){super(e,t,n,`lil-number`),this._initInput(),this.min(r),this.max(i);let o=a!==void 0;this.step(o?a:this._getImplicitStep(),o),this.updateDisplay()}decimals(e){return this._decimals=e,this.updateDisplay(),this}min(e){return this._min=e,this._onUpdateMinMax(),this}max(e){return this._max=e,this._onUpdateMinMax(),this}step(e,t=!0){return this._step=e,this._stepExplicit=t,this}updateDisplay(){let e=this.getValue();if(this._hasSlider){let t=(e-this._min)/(this._max-this._min);t=Math.max(0,Math.min(t,1)),this.$fill.style.width=t*100+`%`}return this._inputFocused||(this.$input.value=this._decimals===void 0?e:e.toFixed(this._decimals)),this}_initInput(){this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`text`),this.$input.setAttribute(`aria-labelledby`,this.$name.id),window.matchMedia(`(pointer: coarse)`).matches&&(this.$input.setAttribute(`type`,`number`),this.$input.setAttribute(`step`,`any`)),this.$widget.appendChild(this.$input),this.$disable=this.$input;let e=()=>{let e=parseFloat(this.$input.value);isNaN(e)||(this._stepExplicit&&(e=this._snap(e)),this.setValue(this._clamp(e)))},t=e=>{let t=parseFloat(this.$input.value);isNaN(t)||(this._snapClampSetValue(t+e),this.$input.value=this.getValue())},n=e=>{e.key===`Enter`&&this.$input.blur(),e.code===`ArrowUp`&&(e.preventDefault(),t(this._step*this._arrowKeyMultiplier(e))),e.code===`ArrowDown`&&(e.preventDefault(),t(this._step*this._arrowKeyMultiplier(e)*-1))},r=e=>{this._inputFocused&&(e.preventDefault(),t(this._step*this._normalizeMouseWheel(e)))},i=!1,a,o,s,c,l,u=e=>{a=e.clientX,o=s=e.clientY,i=!0,c=this.getValue(),l=0,window.addEventListener(`mousemove`,d),window.addEventListener(`mouseup`,f)},d=e=>{if(i){let t=e.clientX-a,n=e.clientY-o;Math.abs(n)>5?(e.preventDefault(),this.$input.blur(),i=!1,this._setDraggingStyle(!0,`vertical`)):Math.abs(t)>5&&f()}if(!i){let t=e.clientY-s;l-=t*this._step*this._arrowKeyMultiplier(e),c+l>this._max?l=this._max-c:c+l<this._min&&(l=this._min-c),this._snapClampSetValue(c+l)}s=e.clientY},f=()=>{this._setDraggingStyle(!1,`vertical`),this._callOnFinishChange(),window.removeEventListener(`mousemove`,d),window.removeEventListener(`mouseup`,f)};this.$input.addEventListener(`input`,e),this.$input.addEventListener(`keydown`,n),this.$input.addEventListener(`wheel`,r,{passive:!1}),this.$input.addEventListener(`mousedown`,u),this.$input.addEventListener(`focus`,()=>{this._inputFocused=!0}),this.$input.addEventListener(`blur`,()=>{this._inputFocused=!1,this.updateDisplay(),this._callOnFinishChange()})}_initSlider(){this._hasSlider=!0,this.$slider=document.createElement(`div`),this.$slider.classList.add(`lil-slider`),this.$fill=document.createElement(`div`),this.$fill.classList.add(`lil-fill`),this.$slider.appendChild(this.$fill),this.$widget.insertBefore(this.$slider,this.$input),this.domElement.classList.add(`lil-has-slider`);let e=(e,t,n,r,i)=>(e-t)/(n-t)*(i-r)+r,t=t=>{let n=this.$slider.getBoundingClientRect(),r=e(t,n.left,n.right,this._min,this._max);this._snapClampSetValue(r)},n=e=>{this._setDraggingStyle(!0),t(e.clientX),window.addEventListener(`mousemove`,r),window.addEventListener(`mouseup`,i)},r=e=>{t(e.clientX)},i=()=>{this._callOnFinishChange(),this._setDraggingStyle(!1),window.removeEventListener(`mousemove`,r),window.removeEventListener(`mouseup`,i)},a=!1,o,s,c=e=>{e.preventDefault(),this._setDraggingStyle(!0),t(e.touches[0].clientX),a=!1},l=e=>{e.touches.length>1||(this._hasScrollBar?(o=e.touches[0].clientX,s=e.touches[0].clientY,a=!0):c(e),window.addEventListener(`touchmove`,u,{passive:!1}),window.addEventListener(`touchend`,d))},u=e=>{if(a){let t=e.touches[0].clientX-o,n=e.touches[0].clientY-s;Math.abs(t)>Math.abs(n)?c(e):(window.removeEventListener(`touchmove`,u),window.removeEventListener(`touchend`,d))}else e.preventDefault(),t(e.touches[0].clientX)},d=()=>{this._callOnFinishChange(),this._setDraggingStyle(!1),window.removeEventListener(`touchmove`,u),window.removeEventListener(`touchend`,d)},f=this._callOnFinishChange.bind(this),p;this.$slider.addEventListener(`mousedown`,n),this.$slider.addEventListener(`touchstart`,l,{passive:!1}),this.$slider.addEventListener(`wheel`,e=>{if(Math.abs(e.deltaX)<Math.abs(e.deltaY)&&this._hasScrollBar)return;e.preventDefault();let t=this._normalizeMouseWheel(e)*this._step;this._snapClampSetValue(this.getValue()+t),this.$input.value=this.getValue(),clearTimeout(p),p=setTimeout(f,400)},{passive:!1})}_setDraggingStyle(e,t=`horizontal`){this.$slider&&this.$slider.classList.toggle(`lil-active`,e),document.body.classList.toggle(`lil-dragging`,e),document.body.classList.toggle(`lil-${t}`,e)}_getImplicitStep(){return this._hasMin&&this._hasMax?(this._max-this._min)/1e3:.1}_onUpdateMinMax(){!this._hasSlider&&this._hasMin&&this._hasMax&&(this._stepExplicit||this.step(this._getImplicitStep(),!1),this._initSlider(),this.updateDisplay())}_normalizeMouseWheel(e){let{deltaX:t,deltaY:n}=e;return Math.floor(e.deltaY)!==e.deltaY&&e.wheelDelta&&(t=0,n=-e.wheelDelta/120,n*=this._stepExplicit?1:10),t+-n}_arrowKeyMultiplier(e){let t=this._stepExplicit?1:10;return e.shiftKey?t*=10:e.altKey&&(t/=10),t}_snap(e){let t=0;return this._hasMin?t=this._min:this._hasMax&&(t=this._max),e-=t,e=Math.round(e/this._step)*this._step,e+=t,e=parseFloat(e.toPrecision(15))}_clamp(e){return e<this._min&&(e=this._min),e>this._max&&(e=this._max),e}_snapClampSetValue(e){this.setValue(this._clamp(this._snap(e)))}get _hasScrollBar(){let e=this.parent.root.$children;return e.scrollHeight>e.clientHeight}get _hasMin(){return this._min!==void 0}get _hasMax(){return this._max!==void 0}},Jg=class extends Rg{constructor(e,t,n,r){super(e,t,n,`lil-option`),this.$select=document.createElement(`select`),this.$select.setAttribute(`aria-labelledby`,this.$name.id),this.$display=document.createElement(`div`),this.$display.classList.add(`lil-display`),this.$select.addEventListener(`change`,()=>{this.setValue(this._values[this.$select.selectedIndex]),this._callOnFinishChange()}),this.$select.addEventListener(`focus`,()=>{this.$display.classList.add(`lil-focus`)}),this.$select.addEventListener(`blur`,()=>{this.$display.classList.remove(`lil-focus`)}),this.$widget.appendChild(this.$select),this.$widget.appendChild(this.$display),this.$disable=this.$select,this.options(r)}options(e){return this._values=Array.isArray(e)?e:Object.values(e),this._names=Array.isArray(e)?e:Object.keys(e),this.$select.replaceChildren(),this._names.forEach(e=>{let t=document.createElement(`option`);t.textContent=e,this.$select.appendChild(t)}),this.updateDisplay(),this}updateDisplay(){let e=this.getValue(),t=this._values.indexOf(e);return this.$select.selectedIndex=t,this.$display.textContent=t===-1?e:this._names[t],this}},Yg=class extends Rg{constructor(e,t,n){super(e,t,n,`lil-string`),this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`text`),this.$input.setAttribute(`spellcheck`,`false`),this.$input.setAttribute(`aria-labelledby`,this.$name.id),this.$input.addEventListener(`input`,()=>{this.setValue(this.$input.value)}),this.$input.addEventListener(`keydown`,e=>{e.code===`Enter`&&this.$input.blur()}),this.$input.addEventListener(`blur`,()=>{this._callOnFinishChange()}),this.$widget.appendChild(this.$input),this.$disable=this.$input,this.updateDisplay()}updateDisplay(){return this.$input.value=this.getValue(),this}},Xg=`.lil-gui {
  font-family: var(--font-family);
  font-size: var(--font-size);
  line-height: 1;
  font-weight: normal;
  font-style: normal;
  text-align: left;
  color: var(--text-color);
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  --background-color: #1f1f1f;
  --text-color: #ebebeb;
  --title-background-color: #111111;
  --title-text-color: #ebebeb;
  --widget-color: #424242;
  --hover-color: #4f4f4f;
  --focus-color: #595959;
  --number-color: #2cc9ff;
  --string-color: #a2db3c;
  --font-size: 11px;
  --input-font-size: 11px;
  --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
  --font-family-mono: Menlo, Monaco, Consolas, "Droid Sans Mono", monospace;
  --padding: 4px;
  --spacing: 4px;
  --widget-height: 20px;
  --title-height: calc(var(--widget-height) + var(--spacing) * 1.25);
  --name-width: 45%;
  --slider-knob-width: 2px;
  --slider-input-width: 27%;
  --color-input-width: 27%;
  --slider-input-min-width: 45px;
  --color-input-min-width: 45px;
  --folder-indent: 7px;
  --widget-padding: 0 0 0 3px;
  --widget-border-radius: 2px;
  --checkbox-size: calc(0.75 * var(--widget-height));
  --scrollbar-width: 5px;
}
.lil-gui, .lil-gui * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
.lil-gui.lil-root {
  width: var(--width, 245px);
  display: flex;
  flex-direction: column;
  background: var(--background-color);
}
.lil-gui.lil-root > .lil-title {
  background: var(--title-background-color);
  color: var(--title-text-color);
}
.lil-gui.lil-root > .lil-children {
  overflow-x: hidden;
  overflow-y: auto;
}
.lil-gui.lil-root > .lil-children::-webkit-scrollbar {
  width: var(--scrollbar-width);
  height: var(--scrollbar-width);
  background: var(--background-color);
}
.lil-gui.lil-root > .lil-children::-webkit-scrollbar-thumb {
  border-radius: var(--scrollbar-width);
  background: var(--focus-color);
}
@media (pointer: coarse) {
  .lil-gui.lil-allow-touch-styles, .lil-gui.lil-allow-touch-styles .lil-gui {
    --widget-height: 28px;
    --padding: 6px;
    --spacing: 6px;
    --font-size: 13px;
    --input-font-size: 16px;
    --folder-indent: 10px;
    --scrollbar-width: 7px;
    --slider-input-min-width: 50px;
    --color-input-min-width: 65px;
  }
}
.lil-gui.lil-force-touch-styles, .lil-gui.lil-force-touch-styles .lil-gui {
  --widget-height: 28px;
  --padding: 6px;
  --spacing: 6px;
  --font-size: 13px;
  --input-font-size: 16px;
  --folder-indent: 10px;
  --scrollbar-width: 7px;
  --slider-input-min-width: 50px;
  --color-input-min-width: 65px;
}
.lil-gui.lil-auto-place, .lil-gui.autoPlace {
  max-height: 100%;
  position: fixed;
  top: 0;
  right: 15px;
  z-index: 1001;
}

.lil-controller {
  display: flex;
  align-items: center;
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
}
.lil-controller.lil-disabled {
  opacity: 0.5;
}
.lil-controller.lil-disabled, .lil-controller.lil-disabled * {
  pointer-events: none !important;
}
.lil-controller > .lil-name {
  min-width: var(--name-width);
  flex-shrink: 0;
  white-space: pre;
  padding-right: var(--spacing);
  line-height: var(--widget-height);
}
.lil-controller .lil-widget {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: var(--widget-height);
}
.lil-controller.lil-string input {
  color: var(--string-color);
}
.lil-controller.lil-boolean {
  cursor: pointer;
}
.lil-controller.lil-color .lil-display {
  width: 100%;
  height: var(--widget-height);
  border-radius: var(--widget-border-radius);
  position: relative;
}
@media (hover: hover) {
  .lil-controller.lil-color .lil-display:hover:before {
    content: " ";
    display: block;
    position: absolute;
    border-radius: var(--widget-border-radius);
    border: 1px solid #fff9;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
  }
}
.lil-controller.lil-color input[type=color] {
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.lil-controller.lil-color input[type=text] {
  margin-left: var(--spacing);
  font-family: var(--font-family-mono);
  min-width: var(--color-input-min-width);
  width: var(--color-input-width);
  flex-shrink: 0;
}
.lil-controller.lil-option select {
  opacity: 0;
  position: absolute;
  width: 100%;
  max-width: 100%;
}
.lil-controller.lil-option .lil-display {
  position: relative;
  pointer-events: none;
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  line-height: var(--widget-height);
  max-width: 100%;
  overflow: hidden;
  word-break: break-all;
  padding-left: 0.55em;
  padding-right: 1.75em;
  background: var(--widget-color);
}
@media (hover: hover) {
  .lil-controller.lil-option .lil-display.lil-focus {
    background: var(--focus-color);
  }
}
.lil-controller.lil-option .lil-display.lil-active {
  background: var(--focus-color);
}
.lil-controller.lil-option .lil-display:after {
  font-family: "lil-gui";
  content: "↕";
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  padding-right: 0.375em;
}
.lil-controller.lil-option .lil-widget,
.lil-controller.lil-option select {
  cursor: pointer;
}
@media (hover: hover) {
  .lil-controller.lil-option .lil-widget:hover .lil-display {
    background: var(--hover-color);
  }
}
.lil-controller.lil-number input {
  color: var(--number-color);
}
.lil-controller.lil-number.lil-has-slider input {
  margin-left: var(--spacing);
  width: var(--slider-input-width);
  min-width: var(--slider-input-min-width);
  flex-shrink: 0;
}
.lil-controller.lil-number .lil-slider {
  width: 100%;
  height: var(--widget-height);
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
  padding-right: var(--slider-knob-width);
  overflow: hidden;
  cursor: ew-resize;
  touch-action: pan-y;
}
@media (hover: hover) {
  .lil-controller.lil-number .lil-slider:hover {
    background: var(--hover-color);
  }
}
.lil-controller.lil-number .lil-slider.lil-active {
  background: var(--focus-color);
}
.lil-controller.lil-number .lil-slider.lil-active .lil-fill {
  opacity: 0.95;
}
.lil-controller.lil-number .lil-fill {
  height: 100%;
  border-right: var(--slider-knob-width) solid var(--number-color);
  box-sizing: content-box;
}

.lil-dragging .lil-gui {
  --hover-color: var(--widget-color);
}
.lil-dragging * {
  cursor: ew-resize !important;
}
.lil-dragging.lil-vertical * {
  cursor: ns-resize !important;
}

.lil-gui .lil-title {
  height: var(--title-height);
  font-weight: 600;
  padding: 0 var(--padding);
  width: 100%;
  text-align: left;
  background: none;
  text-decoration-skip: objects;
}
.lil-gui .lil-title:before {
  font-family: "lil-gui";
  content: "▾";
  padding-right: 2px;
  display: inline-block;
}
.lil-gui .lil-title:active {
  background: var(--title-background-color);
  opacity: 0.75;
}
@media (hover: hover) {
  body:not(.lil-dragging) .lil-gui .lil-title:hover {
    background: var(--title-background-color);
    opacity: 0.85;
  }
  .lil-gui .lil-title:focus {
    text-decoration: underline var(--focus-color);
  }
}
.lil-gui.lil-root > .lil-title:focus {
  text-decoration: none !important;
}
.lil-gui.lil-closed > .lil-title:before {
  content: "▸";
}
.lil-gui.lil-closed > .lil-children {
  transform: translateY(-7px);
  opacity: 0;
}
.lil-gui.lil-closed:not(.lil-transition) > .lil-children {
  display: none;
}
.lil-gui.lil-transition > .lil-children {
  transition-duration: 300ms;
  transition-property: height, opacity, transform;
  transition-timing-function: cubic-bezier(0.2, 0.6, 0.35, 1);
  overflow: hidden;
  pointer-events: none;
}
.lil-gui .lil-children:empty:before {
  content: "Empty";
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
  display: block;
  height: var(--widget-height);
  font-style: italic;
  line-height: var(--widget-height);
  opacity: 0.5;
}
.lil-gui.lil-root > .lil-children > .lil-gui > .lil-title {
  border: 0 solid var(--widget-color);
  border-width: 1px 0;
  transition: border-color 300ms;
}
.lil-gui.lil-root > .lil-children > .lil-gui.lil-closed > .lil-title {
  border-bottom-color: transparent;
}
.lil-gui + .lil-controller {
  border-top: 1px solid var(--widget-color);
  margin-top: 0;
  padding-top: var(--spacing);
}
.lil-gui .lil-gui .lil-gui > .lil-title {
  border: none;
}
.lil-gui .lil-gui .lil-gui > .lil-children {
  border: none;
  margin-left: var(--folder-indent);
  border-left: 2px solid var(--widget-color);
}
.lil-gui .lil-gui .lil-controller {
  border: none;
}

.lil-gui label, .lil-gui input, .lil-gui button {
  -webkit-tap-highlight-color: transparent;
}
.lil-gui input {
  border: 0;
  outline: none;
  font-family: var(--font-family);
  font-size: var(--input-font-size);
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  background: var(--widget-color);
  color: var(--text-color);
  width: 100%;
}
@media (hover: hover) {
  .lil-gui input:hover {
    background: var(--hover-color);
  }
  .lil-gui input:active {
    background: var(--focus-color);
  }
}
.lil-gui input:disabled {
  opacity: 1;
}
.lil-gui input[type=text],
.lil-gui input[type=number] {
  padding: var(--widget-padding);
  -moz-appearance: textfield;
}
.lil-gui input[type=text]:focus,
.lil-gui input[type=number]:focus {
  background: var(--focus-color);
}
.lil-gui input[type=checkbox] {
  appearance: none;
  width: var(--checkbox-size);
  height: var(--checkbox-size);
  border-radius: var(--widget-border-radius);
  text-align: center;
  cursor: pointer;
}
.lil-gui input[type=checkbox]:checked:before {
  font-family: "lil-gui";
  content: "✓";
  font-size: var(--checkbox-size);
  line-height: var(--checkbox-size);
}
@media (hover: hover) {
  .lil-gui input[type=checkbox]:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui button {
  outline: none;
  cursor: pointer;
  font-family: var(--font-family);
  font-size: var(--font-size);
  color: var(--text-color);
  width: 100%;
  border: none;
}
.lil-gui .lil-controller button {
  height: var(--widget-height);
  text-transform: none;
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
}
@media (hover: hover) {
  .lil-gui .lil-controller button:hover {
    background: var(--hover-color);
  }
  .lil-gui .lil-controller button:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui .lil-controller button:active {
  background: var(--focus-color);
}

@font-face {
  font-family: "lil-gui";
  src: url("data:application/font-woff2;charset=utf-8;base64,d09GMgABAAAAAALkAAsAAAAABtQAAAKVAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHFQGYACDMgqBBIEbATYCJAMUCwwABCAFhAoHgQQbHAbIDiUFEYVARAAAYQTVWNmz9MxhEgodq49wYRUFKE8GWNiUBxI2LBRaVnc51U83Gmhs0Q7JXWMiz5eteLwrKwuxHO8VFxUX9UpZBs6pa5ABRwHA+t3UxUnH20EvVknRerzQgX6xC/GH6ZUvTcAjAv122dF28OTqCXrPuyaDER30YBA1xnkVutDDo4oCi71Ca7rrV9xS8dZHbPHefsuwIyCpmT7j+MnjAH5X3984UZoFFuJ0yiZ4XEJFxjagEBeqs+e1iyK8Xf/nOuwF+vVK0ur765+vf7txotUi0m3N0m/84RGSrBCNrh8Ee5GjODjF4gnWP+dJrH/Lk9k4oT6d+gr6g/wssA2j64JJGP6cmx554vUZnpZfn6ZfX2bMwPPrlANsB86/DiHjhl0OP+c87+gaJo/gY084s3HoYL/ZkWHTRfBXvvoHnnkHvngKun4KBE/ede7tvq3/vQOxDXB1/fdNz6XbPdcr0Vhpojj9dG+owuSKFsslCi1tgEjirjXdwMiov2EioadxmqTHUCIwo8NgQaeIasAi0fTYSPTbSmwbMOFduyh9wvBrESGY0MtgRjtgQR8Q1bRPohn2UoCRZf9wyYANMXFeJTysqAe0I4mrherOekFdKMrYvJjLvOIUM9SuwYB5DVZUwwVjJJOaUnZCmcEkIZZrKqNvRGRMvmFZsmhP4VMKCSXBhSqUBxgMS7h0cZvEd71AWkEhGWaeMFcNnpqyJkyXgYL7PQ1MoSq0wDAkRtJIijkZSmqYTiSImfLiSWXIZwhRh3Rug2X0kk1Dgj+Iu43u5p98ghopcpSo0Uyc8SnjlYX59WUeaMoDqmVD2TOWD9a4pCRAzf2ECgwGcrHjPOWY9bNxq/OL3I/QjwEAAAA=") format("woff2");
}`;function Zg(e){let t=document.createElement(`style`);t.innerHTML=e;let n=document.querySelector(`head link[rel=stylesheet], head style`);n?document.head.insertBefore(t,n):document.head.appendChild(t)}var Qg=!1,$g=class e{constructor({parent:e,autoPlace:t=e===void 0,container:n,width:r,title:i=`Controls`,closeFolders:a=!1,injectStyles:o=!0,touchStyles:s=!0}={}){this.parent=e,this.root=e?e.root:this,this.children=[],this.controllers=[],this.folders=[],this._closed=!1,this._hidden=!1,this.domElement=document.createElement(`div`),this.domElement.classList.add(`lil-gui`),this.$title=document.createElement(`button`),this.$title.classList.add(`lil-title`),this.$title.setAttribute(`aria-expanded`,!0),this.$title.addEventListener(`click`,()=>this.openAnimated(this._closed)),this.$title.addEventListener(`touchstart`,()=>{},{passive:!0}),this.$children=document.createElement(`div`),this.$children.classList.add(`lil-children`),this.domElement.appendChild(this.$title),this.domElement.appendChild(this.$children),this.title(i),this.parent?(this.parent.children.push(this),this.parent.folders.push(this),this.parent.$children.appendChild(this.domElement)):(this.domElement.classList.add(`lil-root`),s&&this.domElement.classList.add(`lil-allow-touch-styles`),!Qg&&o&&(Zg(Xg),Qg=!0),n?n.appendChild(this.domElement):t&&(this.domElement.classList.add(`lil-auto-place`,`autoPlace`),document.body.appendChild(this.domElement)),r&&this.domElement.style.setProperty(`--width`,r+`px`),this._closeFolders=a)}add(e,t,n,r,i){if(Object(n)===n)return new Jg(this,e,t,n);let a=e[t];switch(typeof a){case`number`:return new qg(this,e,t,n,r,i);case`boolean`:return new zg(this,e,t);case`string`:return new Yg(this,e,t);case`function`:return new Kg(this,e,t)}console.error(`gui.add failed
	property:`,t,`
	object:`,e,`
	value:`,a)}addColor(e,t,n=1){return new Gg(this,e,t,n)}addFolder(t){let n=new e({parent:this,title:t});return this.root._closeFolders&&n.close(),n}load(e,t=!0){return e.controllers&&this.controllers.forEach(t=>{t instanceof Kg||t._name in e.controllers&&t.load(e.controllers[t._name])}),t&&e.folders&&this.folders.forEach(t=>{t._title in e.folders&&t.load(e.folders[t._title])}),this}save(e=!0){let t={controllers:{},folders:{}};return this.controllers.forEach(e=>{if(!(e instanceof Kg)){if(e._name in t.controllers)throw Error(`Cannot save GUI with duplicate property "${e._name}"`);t.controllers[e._name]=e.save()}}),e&&this.folders.forEach(e=>{if(e._title in t.folders)throw Error(`Cannot save GUI with duplicate folder "${e._title}"`);t.folders[e._title]=e.save()}),t}open(e=!0){return this._setClosed(!e),this.$title.setAttribute(`aria-expanded`,!this._closed),this.domElement.classList.toggle(`lil-closed`,this._closed),this}close(){return this.open(!1)}_setClosed(e){this._closed!==e&&(this._closed=e,this._callOnOpenClose(this))}show(e=!0){return this._hidden=!e,this.domElement.style.display=this._hidden?`none`:``,this}hide(){return this.show(!1)}openAnimated(e=!0){return this._setClosed(!e),this.$title.setAttribute(`aria-expanded`,!this._closed),requestAnimationFrame(()=>{let t=this.$children.clientHeight;this.$children.style.height=t+`px`,this.domElement.classList.add(`lil-transition`);let n=e=>{e.target===this.$children&&(this.$children.style.height=``,this.domElement.classList.remove(`lil-transition`),this.$children.removeEventListener(`transitionend`,n))};this.$children.addEventListener(`transitionend`,n);let r=e?this.$children.scrollHeight:0;this.domElement.classList.toggle(`lil-closed`,!e),requestAnimationFrame(()=>{this.$children.style.height=r+`px`})}),this}title(e){return this._title=e,this.$title.textContent=e,this}reset(e=!0){return(e?this.controllersRecursive():this.controllers).forEach(e=>e.reset()),this}onChange(e){return this._onChange=e,this}_callOnChange(e){this.parent&&this.parent._callOnChange(e),this._onChange!==void 0&&this._onChange.call(this,{object:e.object,property:e.property,value:e.getValue(),controller:e})}onFinishChange(e){return this._onFinishChange=e,this}_callOnFinishChange(e){this.parent&&this.parent._callOnFinishChange(e),this._onFinishChange!==void 0&&this._onFinishChange.call(this,{object:e.object,property:e.property,value:e.getValue(),controller:e})}onOpenClose(e){return this._onOpenClose=e,this}_callOnOpenClose(e){this.parent&&this.parent._callOnOpenClose(e),this._onOpenClose!==void 0&&this._onOpenClose.call(this,e)}destroy(){this.parent&&(this.parent.children.splice(this.parent.children.indexOf(this),1),this.parent.folders.splice(this.parent.folders.indexOf(this),1)),this.domElement.parentElement&&this.domElement.parentElement.removeChild(this.domElement),Array.from(this.children).forEach(e=>e.destroy())}controllersRecursive(){let e=Array.from(this.controllers);return this.folders.forEach(t=>{e=e.concat(t.controllersRecursive())}),e}foldersRecursive(){let e=Array.from(this.folders);return this.folders.forEach(t=>{e=e.concat(t.foldersRecursive())}),e}},e_=class{gui;constructor(e,t,n,r,i,a){this.gui=new $g({title:`HYPERSPIRE debug (F1)`,width:320});let o=this.gui;if(a){let e=a.combat,t=o.addFolder(`Combat`);t.add(e,`selfDamageScale`,0,1,.05).name(`Self splash damage`),t.add(e,`armorAbsorb`,0,1,.01).name(`Armour absorbs`),t.add(e,`respawnDelay`,0,5,.1).name(`Respawn delay (s)`),t.add(e,`spawnProtection`,0,5,.1).name(`Spawn protection (s)`),t.add(e,`weaponSwitchTime`,0,.6,.01).name(`Weapon switch (s)`),t.add(e,`hitRadius`,.3,.8,.01).name(`Hitbox radius (m)`);let n=t.addFolder(`Aim assist (controller, touch)`);n.add(e.aimAssist,`enabled`),n.add(e.aimAssist,`slowdown`,.1,1,.05),n.add(e.aimAssist,`coneDeg`,1,15,.5).name(`cone (deg)`),n.add(e.aimAssist,`pull`,0,6,.1).name(`pull (1/s)`),n.close();let r=o.addFolder(`Weapons`),i=(e,t,n)=>{for(let[r,i,a,o]of n)e.add(t,r,i,a,o)},s=r.addFolder(`1 Kinetic Gauntlet`);i(s,e.gauntlet,[[`tapDamage`,5,100,1],[`chargedDamage`,10,200,1],[`chargeTime`,.1,2,.05],[`refire`,.1,1.5,.05],[`range`,1,4,.1],[`floorLaunch`,4,25,.5],[`parrySpeedScale`,1,4,.1]]);let c=r.addFolder(`2 Tally Pistol`);i(c,e.tally,[[`damage`,1,50,1],[`refire`,.05,1,.01],[`speed`,20,300,5],[`burstDamage`,1,50,1],[`markTime`,0,10,.5]]);let l=r.addFolder(`3 Doorbreaker`);i(l,e.doorbreaker,[[`pellets`,1,24,1],[`pelletDamage`,1,20,.5],[`spreadDeg`,0,15,.5],[`refire`,.2,2,.05],[`pelletKnockback`,0,4,.1],[`slugDamage`,5,150,1],[`jumpHeight`,0,8,.25]]);let u=r.addFolder(`4 Buzzhound`);i(u,e.buzzhound,[[`damage`,5,100,1],[`speed`,10,80,1],[`refire`,.1,2,.05],[`bounces`,0,10,1],[`bounceSpeedup`,1,1.5,.01],[`homeRange`,0,20,.5],[`shieldDps`,0,200,5]]);let d=r.addFolder(`5 Arc Lance`);i(d,e.arc,[[`dps`,10,200,5],[`range`,5,60,1],[`chainCount`,0,6,1],[`chainRange`,1,12,.5],[`orbDamage`,5,150,1],[`overloadDps`,0,200,5],[`overloadRadius`,1,10,.5]]);let f=e=>e,p=r.addFolder(`6 Gravity Knot`);i(p,f(e.knot),[[`speed`,5,60,1],[`fuse`,.2,3,.05],[`life`,.5,8,.25],[`radius`,2,15,.5],[`pull`,0,60,1],[`coreDps`,0,150,5],[`collapseDamage`,0,100,1],[`repulseKnock`,0,40,1],[`refire`,.2,3,.05]]);let m=r.addFolder(`7 Swarm Hive`);i(m,f(e.swarm),[[`paintTime`,.05,1,.01],[`maxLocks`,1,8,1],[`rocketSpeed`,10,80,1],[`rocketTurn`,0,20,.5],[`proxRadius`,0,3,.1],[`rocketDamage`,1,60,1],[`splashDamage`,0,40,1],[`refire`,.1,2,.05],[`boost`,0,25,.5]]);let h=r.addFolder(`8 Chrono Mortar`);i(h,f(e.mortar),[[`domeRadius`,2,12,.5],[`domeTime`,1,15,.5],[`slowProjectiles`,.05,1,.05],[`slowFighters`,.1,1,.05],[`haste`,1,2,.05],[`exitBoost`,1,5,.1],[`refire`,.3,3,.05]]);let g=r.addFolder(`9 Prism Rail`);i(g,f(e.rail),[[`minDamage`,1,150,1],[`maxDamage`,10,200,1],[`chargeTime`,0,2,.05],[`refire`,.2,3,.05],[`pierceThickness`,0,2,.05],[`splitBeams`,1,9,1],[`splitSpreadDeg`,1,30,.5]]);let _=r.addFolder(`10 Magnet Harpoon`);i(_,f(e.harpoon),[[`range`,10,80,1],[`yankDamage`,0,60,1],[`yankSpeed`,0,40,1],[`reelRange`,5,80,1],[`reelCooldown`,0,20,.5],[`refire`,.1,2,.05]]);let v=r.addFolder(`11 Echo Repeater`);i(v,f(e.echo),[[`damage`,1,30,.5],[`refire`,.03,.5,.01],[`spreadDeg`,0,6,.1],[`replay`,.5,4,.1],[`cooldown`,0,20,.5],[`ammo`,0,40,1]]);let y=r.addFolder(`12 Drop Cannon`);y.add(e.drop,`window`,.08,.2,.005).name(`beat window (s, +/-)`),y.add(e,`bpm`,140,174,1).name(`BPM (beat clock)`),i(y,f(e.drop),[[`damage`,1,80,1],[`range`,4,30,.5],[`coneDeg`,5,60,1],[`onBeat`,1,3,.05],[`refire`,.1,1.5,.02],[`chargeBeats`,1,8,1],[`chargeMax`,1,5,.1],[`dropDamage`,0,150,5]]);let b=r.addFolder(`Last Light and Overclock`);i(b,f(e.lastLight),[[`speed`,5,60,1],[`life`,2,15,.5],[`radius`,5,40,1],[`damage`,50,500,10],[`timer`,30,600,10]]),i(b,f(e.overclock),[[`time`,5,120,5],[`vampiric`,0,1,.05],[`freezeTime`,0,5,.1],[`giantScale`,1,4,.1],[`rubberBounces`,0,8,1],[`respawn`,5,120,5]]);let x=r.addFolder(`Theme hazards`);i(x,f(e.themes),[[`prismRadius`,.3,2,.1],[`strikeEvery`,3,30,1],[`strikeWarn`,.4,3,.1],[`strikeDamage`,0,120,5],[`strikeRadius`,1,8,.5],[`conductShare`,0,1,.05],[`conductRange`,2,30,1]]);for(let e of[s,c,l,u,d,p,m,h,g,_,v,y,b,x])e.close();r.close();let S=o.addFolder(`Bots`);S.add(a.bots,`count`,-1,11,1).name(`Count (-1 = map; restarts)`).onFinishChange(a.restart),S.add(a.bots,`tier`,1,8,1).name(`Skill tier (restarts)`).onFinishChange(a.restart),S.add(a.bots,`mixedTiers`).name(`Mixed tiers (restarts)`).onFinishChange(a.restart),S.add(a.bots,`shootBack`).name(`Shoot back`),S.add(a.bots,`taunts`).name(`Taunts`),S.close();let C=o.addFolder(`Live Remix`);C.add(a.remix,`every`,10,240,5).name(`Every (s)`),C.add(a.remix,`warn`,1,20,1).name(`Warning (s)`),C.add(a.remix,`moveTime`,.3,4,.1).name(`Move time (s)`),C.add(a,`remixNow`).name(`Remix now`);let w=o.addFolder(`Gauntlet Run`);w.close();let T=a.gauntlet;for(let[e,t,n,r]of[[`maxAlive`,2,18,1],[`base`,1,10,1],[`perSegment`,0,4,.5],[`waves`,1,5,1],[`wavesLate`,1,6,1],[`nextWaveAt`,0,6,1],[`waveTimeout`,5,60,1],[`spawnMinDist`,4,24,1],[`relocateAfter`,5,60,1],[`calmRegen`,0,40,1],[`parSpeed`,2,12,.5],[`parPerWave`,5,60,1],[`parBoss`,20,200,5],[`parBonus`,0,60,1],[`clearBonus`,0,2e3,50],[`deathPenalty`,0,1e3,25],[`mineRadius`,1,8,.1],[`mineDamage`,5,100,1],[`bossRocketEvery`,1,20,.5],[`bossRocketDamage`,1,40,1],[`bossDronesEvery`,4,60,1]])w.add(T,e,t,n,r);w.add(a,`skipSegment`).name(`Skip room`),C.close();let E=o.addFolder(`Match and Hype`),D=a.match;E.add(D.frenzy,`fragLimit`,0,100,1).name(`Frenzy frag limit`),E.add(D.duel,`fragLimit`,0,100,1).name(`Duel frag limit`),E.add(D.team,`fragLimit`,0,200,1).name(`Team frag limit`),E.add(D.frenzy,`timeLimit`,0,1800,30).name(`Frenzy time (s)`),E.add(D.duel,`timeLimit`,0,1800,30).name(`Duel time (s)`),E.add(D.team,`timeLimit`,0,1800,30).name(`Team time (s)`),E.add(D,`warmup`,0,10,.5).name(`Countdown (s)`),E.add(D.hype,`enabled`).name(`Hype and Spectacles`),E.add(D.hype,`decay`,0,5,.1).name(`Hype drain (/s)`),E.add(D.hype,`frag`,0,30,1).name(`Hype per frag`),E.add(D.hype,`air`,0,30,1).name(`Hype air frag`),E.add(D.hype,`multi`,0,30,1).name(`Hype multi-kill`),E.add(D.hype,`spectacleTime`,5,60,1).name(`Spectacle (s)`),E.add(D.hype,`lowGravityScale`,.1,1,.05).name(`Low gravity scale`),E.add(a,`restart`).name(`Restart match`),E.close();let O=o.addFolder(`Mutators (restart the match)`);Jh.forEach((e,t)=>{let n={on:!!(a.mutators.mask&1<<t)};O.add(n,`on`).name(e.name).onChange(e=>{a.mutators.mask=e?a.mutators.mask|1<<t:a.mutators.mask&~(1<<t)})}),O.add(a,`restart`).name(`Restart with these`),O.close();let k=o.addFolder(`Audio`);k.add(a.audio,`master`,0,1,.05),k.add(a.audio,`sfx`,0,1,.05).name(`effects`),k.add(a.audio,`music`,0,1,.05).name(`music`),k.add(a.audio,`announcer`,0,1,.05),k.add(a.audio,`voice`).name(`Announcer voice`),k.close(),t.close()}if(i){let e=o.addFolder(`Map generator`),t=i.actions;e.add(t,`regenerate`).name(`Regenerate this seed`),e.add(t,`newSeed`).name(`New random seed (G)`),e.add(t,`seedScreen`).name(`Seed screen (M)`),e.add(t,`exportJson`).name(`Export map JSON`),e.add(t,`nav`).name(`Nav graph overlay (F6)`).listen().onChange(t.onOverlay),e.add(t,`heatmap`).name(`Item heatmap (F7)`).listen().onChange(t.onOverlay),e.add(t,`sightlines`).name(`Sightline lanes (F8)`).listen().onChange(t.onOverlay);let n=e.addFolder(`Generator tunables (apply on regenerate)`);n.add(i.gen,`maxSightline`,30,120,1).name(`Max sightline (m)`),n.add(i.gen,`spawnFairness`,.05,.5,.01).name(`Spawn fairness band`),n.add(i.gen,`landmarkVisibility`,0,1,.05).name(`Landmark visibility (rooms)`),n.add(i.gen,`minLayers`,1,5,1).name(`Min height layers`),n.add(i.gen,`forceIterations`,20,400,10).name(`Layout iterations`),n.add(i.gen,`spaceMargin`,1,4,1).name(`Room margin (cells)`),n.add(i.gen,`maxAttempts`,1,48,1).name(`Max attempts`),n.close()}let s=o.addFolder(`Sandbox`);s.add(n,`respawn`).name(`Respawn (R)`),s.add(n,`noclip`).name(`Noclip fly (N)`).listen().onChange(r),s.add(n,`record`).name(`● Record replay`),s.add(n,`stopRecord`).name(`■ Stop recording`),s.add(n,`play`).name(`▶ Play last replay`),s.add(n,`exportReplay`).name(`Export replay JSON`);let c=o.addFolder(`Feel variants (A/B)`);c.add(t,`dodgeVariant`,[`A`,`B`]).name(`Dodge (A 14 m/s low, B 12 m/s floaty)`),c.add(t,`airVariant`,[`A`,`B`]).name(`Air (A strafe gains, B steering)`);let l=o.addFolder(`Movement: ground and air`);l.add(t,`runSpeed`,4,16,.1).name(`Run speed (m/s)`),l.add(t,`groundAccel`,10,200,1).name(`Ground accel (m/s²)`),l.add(t,`friction`,0,20,.1).name(`Friction`),l.add(t,`stopSpeed`,0,6,.1).name(`Stop speed`),l.add(t,`crouchSpeed`,1,8,.1).name(`Crouch speed`),l.add(t,`airAccelFraction`,0,1,.01).name(`Air accel (× ground)`),l.add(t,`airSpeedCap`,9.5,20,.1).name(`Air gain cap (m/s)`),l.add(t,`gravity`,5,40,.5).name(`Gravity (m/s²)`),l.close();let u=o.addFolder(`Movement: jump`);u.add(t,`jumpApex`,.5,3,.05).name(`Jump apex (m)`),u.add(t,`doubleJumpStrength`,0,1.2,.05).name(`Double jump strength`),u.add(t,`coyoteTime`,0,.3,.01).name(`Coyote time (s)`),u.add(t,`jumpBuffer`,0,.3,.01).name(`Jump buffer (s)`),u.close();let d=o.addFolder(`Movement: dodge and slide`);d.add(t.dodgeA,`speed`,6,24,.5).name(`A burst (m/s)`),d.add(t.dodgeA,`hop`,0,8,.25).name(`A hop (m/s)`),d.add(t.dodgeA,`wallHop`,0,10,.25).name(`A wall hop (m/s)`),d.add(t.dodgeB,`speed`,6,24,.5).name(`B burst (m/s)`),d.add(t.dodgeB,`hop`,0,8,.25).name(`B hop (m/s)`),d.add(t.dodgeB,`wallHop`,0,10,.25).name(`B wall hop (m/s)`),d.add(t,`dodgeCooldown`,0,1,.01).name(`Dodge cooldown (s)`),d.add(t,`wallDodgeReach`,.05,1,.05).name(`Wall dodge reach (m)`),d.add(e.input,`doubleTapDodge`).name(`Double-tap dodge`),d.add(e.input,`doubleTapWindowMs`,100,400,10).name(`Double-tap window (ms)`),d.add(t,`slideMinSpeed`,2,12,.25).name(`Slide min speed`),d.add(t,`slideMaxFlatTime`,.2,3,.05).name(`Slide max on flat (s)`),d.add(t,`slideSteer`,0,20,.5).name(`Slide steering`),d.close();let f=o.addFolder(`Movement: climb and traversal`);f.add(t,`mantleMaxHeight`,.6,2,.05).name(`Mantle max (m)`),f.add(t,`mantleDuration`,.1,.6,.01).name(`Mantle time (s)`),f.add(t,`stepHeight`,.1,.6,.01).name(`Step-up (m)`),f.add(t,`boostRingImpulse`,0,15,.5).name(`Boost ring (m/s)`),f.add(t,`harpoonPull`,10,100,1).name(`Harpoon pull (m/s²)`),f.add(t,`harpoonReel`,0,20,.5).name(`Harpoon reel (m/s)`),f.add(t,`harpoonSlingshot`,1,1.5,.01).name(`Slingshot ×`),f.add(t,`harpoonAnchorConeDeg`,2,20,.5).name(`Anchor aim cone (°)`),f.add(t,`blinkThrowSpeed`,10,60,1).name(`Blink throw (m/s)`),f.add(t,`fallDamageMinHeight`,2,20,.5).name(`Fall damage above (m)`),f.add(n,`resetMovement`).name(`Reset movement to defaults`),f.close();let p=o.addFolder(`Camera and comfort`);p.add(e.render,`fov`,80,120,1).name(`FOV (horizontal)`),p.add(e.render,`reducedMotion`).name(`Reduced Motion`),p.add(e.render,`fovKickMax`,0,12,.5).name(`Speed FOV kick (°)`),p.add(e.render,`landingDip`).name(`Landing dip`),p.add(e.render,`screenShake`,0,1,.05).name(`Screen shake`),p.close();let m=o.addFolder(`Input`);m.add(e.input,`mouseCmPer360`,5,120,.5).name(`Mouse cm / 360°`),m.add(e.input,`mouseDpi`,100,6400,50).name(`Mouse DPI`),m.add(e.input,`invertY`).name(`Invert Y`),m.add(e.input,`padInnerDeadzone`,0,.4,.01).name(`Stick inner deadzone`),m.add(e.input,`padOuterDeadzone`,.6,1,.01).name(`Stick outer deadzone`),m.add(e.input,`padCurve`,1,3,.05).name(`Stick response curve`),m.add(e.input,`padYawRate`,60,600,5).name(`Stick yaw °/s`),m.add(e.input,`padPitchRate`,60,400,5).name(`Stick pitch °/s`),m.add(e.input,`touchLookDegPerPx`,.05,1,.01).name(`Touch look °/px`),m.add(e.input,`touchSwipeDodge`).name(`Touch swipe dodge`),m.close();let h=o.addFolder(`Render and loop`);h.add(e.render,`quality`,[`low`,`medium`,`high`]).name(`Quality tier`),h.add(e.render,`renderScale`,.5,1,.05).name(`Render scale`),h.add(e.render,`bloom`).name(`Bloom`),h.add(e.render,`bloomStrength`,0,3,.05).name(`Bloom strength`),h.add(e.render,`renderCapFps`,{Uncapped:0,"30 fps":30,"60 fps":60,"144 fps":144}).name(`Render cap`),h.add(e.loop,`timeScale`,0,2,.05).name(`Time scale`),h.close(),new URLSearchParams(location.search).has(`debug`)||this.gui.hide()}toggle(){this.gui._hidden?this.gui.show():this.gui.hide()}},t_={[qp.A]:`A`,[qp.B]:`B`,[qp.X]:`X`,[qp.Y]:`Y`,[qp.LB]:`LB`,[qp.RB]:`RB`,[qp.LT]:`LT`,[qp.RT]:`RT`,[qp.View]:`View`,[qp.Menu]:`Menu`,[qp.LS]:`LS`,[qp.RS]:`RS`,[qp.DUp]:`D-pad up`,[qp.DDown]:`D-pad down`,[qp.DLeft]:`D-pad left`,[qp.DRight]:`D-pad right`},n_={0:`Left click`,1:`Middle click`,2:`Right click`},r_={[K.Fire]:`Fire button`,[K.AltFire]:`Alt button`,[K.Jump]:`Jump button`,[K.Crouch]:`Slide button`,[K.Dodge]:`Dodge button`,[K.Blink]:`Blink button`,[K.WeaponWheel]:`Wheel button`,[K.Pause]:`Menu icon`,[K.Scores]:`Scores icon`};function i_(e){return e.startsWith(`Key`)?e.slice(3):e.startsWith(`Digit`)?e.slice(5):e.startsWith(`Arrow`)?e.slice(5)+` arrow`:{ControlLeft:`Ctrl`,ControlRight:`Right Ctrl`,ShiftLeft:`Shift`,ShiftRight:`Right Shift`,AltLeft:`Alt`,Escape:`Esc`}[e]??e}function a_(e,t,n){if(t===`touch`)return r_[e]??`-`;if(t===`gamepad`){for(let[t,r]of Object.entries(n.padButtons))if(r===e)return t_[Number(t)]??`Button ${t}`;return`-`}let r=[];for(let[t,i]of Object.entries(n.keys))i===e&&r.push(i_(t));for(let[t,i]of Object.entries(n.mouseButtons))i===e&&r.push(n_[Number(t)]??`Mouse ${t}`);return r.length?r.join(` / `):`-`}function o_(e){return e===`gamepad`?`Left stick`:e===`touch`?`Left thumb`:`WASD`}function s_(e){return e===`gamepad`?`Right stick`:e===`touch`?`Drag right side`:`Mouse`}var c_=class{mapEl;hintsEl;promptEl;crossEl;speedEl;stateEl;healthEl;healthBar;pipsEl;replayEl;device=null;root;combat=!1;last={};constructor(e){let t=document.createElement(`div`);t.className=`hud`,t.innerHTML=`
      <div class="hud-brand">HYPERSPIRE <span>Phase 5 arsenal, remix and gauntlet</span></div>
      <div class="hud-seed"></div>
      <div class="hud-crosshair"></div>
      <div class="hud-hints"></div>
      <div class="hud-prompt">Click to play</div>
      <div class="hud-replay"></div>
      <div class="hud-move">
        <div class="hud-speed"></div>
        <div class="hud-state"></div>
        <div class="hud-pips"></div>
        <div class="hud-health"><div class="bar"></div><span></span></div>
      </div>`,e.appendChild(t),this.root=t;let n=e=>t.querySelector(e);this.mapEl=n(`.hud-seed`),this.hintsEl=n(`.hud-hints`),this.promptEl=n(`.hud-prompt`),this.crossEl=n(`.hud-crosshair`),this.speedEl=n(`.hud-speed`),this.stateEl=n(`.hud-state`),this.pipsEl=n(`.hud-pips`),this.healthEl=n(`.hud-health span`),this.healthBar=n(`.hud-health .bar`),this.replayEl=n(`.hud-replay`)}setCombat(e){this.combat=e,this.root.classList.toggle(`combat`,e),this.device=null}setMap(e){this.mapEl.textContent=e}setPrompt(e){this.promptEl.classList.toggle(`visible`,e)}set(e,t,n){this.last[e]!==t&&(this.last[e]=t,n())}update(e){let t=e.speed.toFixed(1);this.set(`speed`,t,()=>this.speedEl.innerHTML=`${t}<small> m/s</small>`),this.set(`state`,e.state,()=>this.stateEl.textContent=e.state);let n=String(Math.max(0,Math.ceil(e.health)));this.set(`hp`,n,()=>{this.healthEl.textContent=n,this.healthBar.style.width=`${Math.min(100,Number(n))}%`});let r=`${e.dodgeReady}|${e.doubleJump}|${e.wallDodge}|${e.blink}|${e.variant}`;this.set(`pips`,r,()=>{let t=(e,t)=>`<span class="${e?`on`:``}">${t}</span>`;this.pipsEl.innerHTML=t(e.dodgeReady,`DODGE`)+t(e.doubleJump,`2×JUMP`)+t(e.wallDodge,`WALL`)+t(e.blink!==`cooldown`,e.blink===`out`?`BLINK ▸`:`BLINK`)+`<span class="variant">${e.variant}</span>`}),this.set(`cross`,String(e.harpoonTarget),()=>this.crossEl.classList.toggle(`target`,e.harpoonTarget)),this.set(`replay`,e.replay,()=>{this.replayEl.textContent=e.replay,this.replayEl.classList.toggle(`visible`,e.replay!==``)})}updateDevice(e,t){if(e===this.device)return;this.device=e;let n=[[`Move`,o_(e)],[`Look`,s_(e)],[`Jump / double jump`,a_(K.Jump,e,t)],[`Slide / crouch`,a_(K.Crouch,e,t)],[`Dodge`,e===`kbm`?`${a_(K.Dodge,e,t)} or double-tap`:a_(K.Dodge,e,t)],[`Mantle`,`Forward + jump at a ledge`]];this.combat?n.push([`Fire / alt fire`,`${a_(K.Fire,e,t)} / ${a_(K.AltFire,e,t)}`],[`Weapons`,e===`kbm`?`1-9, 0, -, = or wheel`:e===`gamepad`?`RB next · Y last`:`WPN or tap a slot`],[`Quick punch`,a_(K.Melee,e,t)],[`Blink Disc`,a_(K.Blink,e,t)],[`Scores`,a_(K.Scores,e,t)]):n.push([`Harpoon (hold)`,a_(K.Fire,e,t)],[`Blink Disc`,a_(K.Blink,e,t)]),e===`kbm`&&n.push([`Respawn`,`R`],[`New seed / seed screen`,`G / M`],[`Overlays: nav, heat, sight`,`F6 / F7 / F8`],[`Debug / perf`,`F1 / F3`],[`Noclip`,`N`],[`Hide help`,`H`]),e===`gamepad`&&(this.combat||n.push([`Respawn`,`Y`]),n.push([`Perf overlay`,`Hold View 2 s`])),this.hintsEl.innerHTML=n.map(([e,t])=>`<div><b>${t}</b> ${e}</div>`).join(``),this.hintsEl.dataset.device=e}toggleHints(){this.hintsEl.classList.toggle(`hidden`)}},l_=2,u_=class{x0;y0;z0;nx;ny;nz;v;constructor(e){let t=1/0,n=1/0,r=1/0,i=-1/0,a=-1/0,o=-1/0;for(let s of[...e.boxes,...e.ramps])t=Math.min(t,s.min[0]),r=Math.min(r,s.min[2]),i=Math.max(i,s.max[0]),o=Math.max(o,s.max[2]),a=Math.max(a,s.max[1]),n=Math.min(n,s.min[1]);n=Math.max(n,e.killY-2),this.x0=Math.floor(t)-2,this.y0=Math.floor(n)-2,this.z0=Math.floor(r)-2,this.nx=Math.ceil(i)-this.x0+3,this.ny=Math.ceil(a)-this.y0+3,this.nz=Math.ceil(o)-this.z0+3,this.v=new Uint8Array(this.nx*this.ny*this.nz);for(let t of e.boxes)this.fill(t,null);for(let t of e.ramps)this.fill(t,t)}fill(e,t){let n=Math.max(0,Math.ceil(e.min[0]-.5-this.x0)),r=Math.min(this.nx-1,Math.floor(e.max[0]-.5-this.x0)),i=Math.max(0,Math.ceil(e.min[1]-.5-this.y0)),a=Math.min(this.ny-1,Math.floor(e.max[1]-.5-this.y0)),o=Math.max(0,Math.ceil(e.min[2]-.5-this.z0)),s=Math.min(this.nz-1,Math.floor(e.max[2]-.5-this.z0));for(let c=n;c<=r;c++)for(let n=o;n<=s;n++){let r=e.max[1];t&&(r=d_(t,this.x0+c+.5,this.z0+n+.5));for(let e=i;e<=a&&!(this.y0+e+.5>r);e++)this.v[(e*this.nz+n)*this.nx+c]=1}}solid(e,t,n){let r=Math.floor(e-this.x0),i=Math.floor(t-this.y0),a=Math.floor(n-this.z0);return r<0||i<0||a<0||r>=this.nx||i>=this.ny||a>=this.nz?!1:this.v[(i*this.nz+a)*this.nx+r]===1}};function d_(e,t,n){let[r,i,a]=e.min,[o,s,c]=e.max,l;switch(e.rise){case`+x`:l=(t-r)/(o-r);break;case`-x`:l=(o-t)/(o-r);break;case`+z`:l=(n-a)/(c-a);break;default:l=(c-n)/(c-a)}return i+(s-i)*Math.min(1,Math.max(0,l))}var f_=class{pos=[];nrm=[];kind=[];ao=[];idx=[]};function p_(e){let t=new u_(e),n=new Map,r=(e,t)=>{let r=Math.floor(e/32),i=Math.floor(t/32),a=`${r},${i}`,o=n.get(a);return o||(o=Object.assign(new f_,{cx:r,cz:i}),n.set(a,o)),o},i=(e,n)=>{let r=Math.abs(n[1])>.9?[1,0,0]:[0,1,0],i=n[1]*r[2]-n[2]*r[1],a=n[2]*r[0]-n[0]*r[2],o=n[0]*r[1]-n[1]*r[0],s=a*n[2]-o*n[1],c=o*n[0]-i*n[2],l=i*n[1]-a*n[0],u=0,d=0;for(let r of[.55,1.3]){let f=r*.9;for(let[p,m]of[[0,0],[f,0],[-f,0],[0,f],[0,-f]]){if(r>1&&p===0&&m===0)continue;let f=e[0]+n[0]*r+i*p+s*m,h=e[1]+n[1]*r+a*p+c*m,g=e[2]+n[2]*r+o*p+l*m;d++,t.solid(f,h,g)&&u++}}return u/d},a=(e,t,n,r)=>{let a=e.pos.length/3;e.pos.push(t[0],t[1],t[2]),e.nrm.push(n[0],n[1],n[2]),e.kind.push(r);let o=r===Rl.Trim||r===Rl.Accent||r===Rl.Hazard;return e.ao.push(o?1:1-.6*i(t,n)),a},o=(e,t,n,i,o)=>{let s=h_(e,t,n),c=[(e[0]+n[0])/2,(e[1]+n[1])/2,(e[2]+n[2])/2],l=r(c[0],c[2]),u=m_(e,t),d=m_(e,i),f=Math.max(1,Math.min(24,Math.ceil(u/l_))),p=Math.max(1,Math.min(24,Math.ceil(d/l_))),m=[];for(let r=0;r<=p;r++){let c=r/p;for(let r=0;r<=f;r++){let u=r/f,d=[0,0,0];for(let r=0;r<3;r++)d[r]=(1-u)*(1-c)*e[r]+u*(1-c)*t[r]+u*c*n[r]+(1-u)*c*i[r];m.push(a(l,d,s,o))}}for(let e=0;e<p;e++)for(let t=0;t<f;t++){let n=m[e*(f+1)+t],r=n+1,i=m[(e+1)*(f+1)+t],a=i+1;l.idx.push(n,r,a,n,a,i)}},s=(e,t,n,i)=>{let o=h_(e,t,n),s=r((e[0]+t[0]+n[0])/3,(e[2]+t[2]+n[2])/3),c=a(s,e,o,i),l=a(s,t,o,i),u=a(s,n,o,i);s.idx.push(c,l,u)};for(let t of e.boxes){let[n,r,i]=t.min,[a,s,c]=t.max,l=t.kind??Rl.Block;o([n,s,i],[n,s,c],[a,s,c],[a,s,i],l),r>e.killY&&o([n,r,i],[a,r,i],[a,r,c],[n,r,c],l),o([n,r,c],[a,r,c],[a,s,c],[n,s,c],l),o([a,r,i],[n,r,i],[n,s,i],[a,s,i],l),o([a,r,c],[a,r,i],[a,s,i],[a,s,c],l),o([n,r,i],[n,r,c],[n,s,c],[n,s,i],l)}for(let t of e.ramps){let[e,n,r]=t.min,[i,a,c]=t.max,l=(n,a,o)=>{switch(t.rise){case`+x`:return[e+(i-e)*n,a,r+(c-r)*o];case`-x`:return[i-(i-e)*n,a,c-(c-r)*o];case`+z`:return[i-(i-e)*o,a,r+(c-r)*n];case`-z`:return[e+(i-e)*o,a,c-(c-r)*n]}},u=Rl.Ramp,d=l(0,n,0),f=l(0,n,1),p=l(1,n,0),m=l(1,n,1),h=l(1,a,0),g=l(1,a,1);o(d,f,g,h,u),o(d,p,m,f,u),o(p,h,g,m,u),s(d,h,p,u),s(f,m,g,u)}let c=[],l=[...n.keys()].sort();for(let e of l){let t=n.get(e);c.push({cx:t.cx,cz:t.cz,position:new Float32Array(t.pos),normal:new Float32Array(t.nrm),kind:new Float32Array(t.kind),ao:new Float32Array(t.ao),index:new Uint32Array(t.idx)})}return c}function m_(e,t){return Math.hypot(t[0]-e[0],t[1]-e[1],t[2]-e[2])}function h_(e,t,n){let r=t[0]-e[0],i=t[1]-e[1],a=t[2]-e[2],o=n[0]-e[0],s=n[1]-e[1],c=n[2]-e[2],l=i*c-a*s,u=a*o-r*c,d=r*s-i*o,f=Math.hypot(l,u,d)||1;return[l/f,u/f,d/f]}var g_=4/3,__=class{nodes=[];nodeSpace=[];nodeNy=[];edges=[];cost=[];out=[];cols={byCol:new Map,surfaces:new Map};get count(){return this.nodeSpace.length}x(e){return this.nodes[e*3]}y(e){return this.nodes[e*3+1]}z(e){return this.nodes[e*3+2]}addEdge(e,t,n,r){this.edges.push(e,t,n),this.cost.push(r)}finalize(){this.out=Array.from({length:this.count},()=>[]);for(let e=0;e<this.cost.length;e++)this.out[this.edges[e*3]].push(e)}nearest(e,t,n,r=2,i=1.2){let a=-1,o=1/0,s=Math.floor(e/g_),c=Math.floor(n/g_),l=Math.ceil(r/g_)+1;for(let u=-l;u<=l;u++)for(let d=-l;d<=l;d++){let l=this.cols.byCol.get(v_(s+u,c+d));if(l)for(let s of l){let c=Math.abs(this.y(s)-t);if(c>i)continue;let l=Math.hypot(this.x(s)-e,this.z(s)-n);if(l>r)continue;let u=l+c*2;u<o&&(o=u,a=s)}}return a}toData(){return{nodes:this.nodes,nodeSpace:this.nodeSpace,edges:this.edges,cost:this.cost}}},v_=(e,t)=>(e+32768)*65536+(t+32768);function y_(e,t,n=!1,r,i){let a=e.count,o=new Float64Array(a).fill(1/0),s=Math.max(64,t.length*4),c=new Int32Array(s),l=new Float64Array(s),u=0,d=(e,t)=>{if(u===s){s*=2;let e=new Int32Array(s);e.set(c),c=e;let t=new Float64Array(s);t.set(l),l=t}let n=u++;for(;n>0;){let e=n-1>>1;if(l[e]<=t)break;c[n]=c[e],l[n]=l[e],n=e}c[n]=e,l[n]=t},f=e.edges,p=e.cost;for(let e of t)o[e]=0,d(e,0);let m=n?r:e.out;for(;u>0;){let e=c[0],t=l[0];if(u--,u>0){let e=c[u],t=l[u],n=0;for(;;){let e=n*2+1;if(e>=u)break;let r=e+1,i=r<u&&l[r]<l[e]?r:e;if(l[i]>=t)break;c[n]=c[i],l[n]=l[i],n=i}c[n]=e,l[n]=t}if(t>o[e])continue;let r=m[e];for(let e=0;e<r.length;e++){let a=r[e],s=n?f[a*3]:f[a*3+1],c=t+p[a];c<o[s]&&(!i||c<i[s])&&(o[s]=c,d(s,c))}}return o}var b_={weapon:0xffd23a,powerup:0xff3af0,mega:0xffffff,health:4915066,armor:3844351,ammo:0xffa23a},x_=[3828314,0xffe24a,3836671,2291455,0xff4af0,0xffffff];function S_(e){let t=new __;return t.nodes=e.nav.nodes,t.nodeSpace=e.nav.nodeSpace,t.edges=e.nav.edges,t.cost=e.nav.cost,t.finalize(),t}var C_=class{root=new Cn;spawnRoot=new Cn;spinners=[];itemMeshes=[];constructor(e,t){this.root.add(this.spawnRoot),this.spawnRoot.visible=!1;let n={weapon:new Bi(1.1,.3,.3),powerup:new Ki(.45),mega:new Ki(.6,1),health:new Bi(.45,.45,.45),armor:new qi(.4),ammo:new Hi(.2,.2,.45,10)},r=new Map,i=new Hi(.75,.85,.08,20),a=new la({color:1382175,roughness:.6}),o=new Map;for(let s of e.items){let e=r.get(s.kind);if(e||(e=new la({color:0,emissive:b_[s.kind],emissiveIntensity:1.6}),r.set(s.kind,e)),s.kind===`weapon`&&t){let n=t(s.slot),r=o.get(n);r||(r=new la({color:0,emissive:n,emissiveIntensity:1.8}),o.set(n,r)),e=r}let c=new Xr(n[s.kind],e);c.position.set(s.pos[0],s.pos[1]+.9,s.pos[2]),c.userData.kind=s.kind;let l=new Xr(i,a);l.position.set(s.pos[0],s.pos[1]+.04,s.pos[2]),this.root.add(c,l),this.spinners.push(c),this.itemMeshes.push(c)}let s=new Yi(.5,.62,24),c=new Ui(.18,.5,8);for(let t of e.spawns){let e=new Rr({color:t.team===0?0xff5a4a:t.team===1?4892927:0x9aa4b8,transparent:!0,opacity:.55,side:2,depthWrite:!1}),n=new Xr(s,e);n.rotation.x=-Math.PI/2,n.position.set(t.pos[0],t.pos[1]+.03,t.pos[2]);let r=new Xr(c,e);r.rotation.set(-Math.PI/2,0,0);let i=new Cn;i.add(r),r.position.z=-.7,i.position.set(t.pos[0],t.pos[1]+.05,t.pos[2]),i.rotation.y=t.yaw,this.spawnRoot.add(n,i)}let l=new Xr(new qi(2.4),new Rr({color:0xffffff}));l.position.set(e.landmark[0],e.landmark[1],e.landmark[2]),l.userData.crown=!0,this.root.add(l),this.spinners.push(l)}baseCount=-1;tempGeo=null;setTemp(e,t,n,r,i,a=0xffffff){this.baseCount<0&&(this.baseCount=this.itemMeshes.length);let o=this.itemMeshes[e];if(!o){if(!i)return;this.tempGeo??=new qi(.7),o=new Xr(this.tempGeo,new la({color:0,emissive:0xffffff,emissiveIntensity:2}));let t=new Xr(new Hi(.12,.12,30,8,1,!0),new Rr({color:0xfff27a,transparent:!0,opacity:.35,depthWrite:!1}));t.position.y=15,o.add(t),this.root.add(o),this.spinners.push(o),this.itemMeshes[e]=o}o.visible=i,i&&(o.position.set(t,n+.9,r),o.userData.color!==a&&(o.userData.color=a,o.material.emissive.setHex(a),o.children[0].material.color.setHex(a)))}setAvailable(e,t){let n=this.itemMeshes[e];n&&(n.visible=t)}update(e){for(let t of this.spinners)t.rotation.y=e*(t.userData.crown?.4:1.6),t.userData.crown||(t.position.y+=Math.sin(e*2.4+t.position.x)*.002)}},w_=class{nav=new Cn;heatmap=new Cn;sightlines=new Cn;root=new Cn;constructor(e){this.root.add(this.nav,this.heatmap,this.sightlines);let t=S_(e),n=[],r=[],i=new B;for(let e=0;e<t.cost.length;e++){let a=t.edges[e*3],o=t.edges[e*3+1],s=t.edges[e*3+2];i.setHex(x_[s]??0xffffff);let c=s===iu.Walk?.08:.25;n.push(t.x(a),t.y(a)+c,t.z(a),t.x(o),t.y(o)+c,t.z(o)),r.push(i.r,i.g,i.b,i.r,i.g,i.b)}let a=new Er;a.setAttribute(`position`,new mr(n,3)),a.setAttribute(`color`,new mr(r,3));let o=new Di(a,new hi({vertexColors:!0,fog:!1}));o.frustumCulled=!1,this.nav.add(o);let s=y_(t,e.items.map(e=>e.node)),c=0;for(let e=0;e<t.count;e++)s[e]<1/0&&(c=Math.max(c,s[e]));let l=[],u=[];for(let e=0;e<t.count;e++){let n=s[e]<1/0?s[e]/(c||1):1;s[e]===1/0?i.setHex(5592405):i.setHSL(.6-.6*n,1,.5),l.push(t.x(e),t.y(e)+.12,t.z(e)),u.push(i.r,i.g,i.b)}let d=new Er;d.setAttribute(`position`,new mr(l,3)),d.setAttribute(`color`,new mr(u,3));let f=new Ni(d,new Oi({size:.55,vertexColors:!0,fog:!1}));f.frustumCulled=!1,this.heatmap.add(f);let p=[];for(let t of e.sightlines)p.push(...t.a,...t.b);let m=new Er;m.setAttribute(`position`,new mr(p,3));let h=new Di(m,new hi({color:5963642,fog:!1}));h.frustumCulled=!1,this.sightlines.add(h),this.set({nav:!1,heatmap:!1,sightlines:!1})}set(e){this.nav.visible=e.nav,this.heatmap.visible=e.heatmap,this.sightlines.visible=e.sightlines}},T_=class{root=new Cn;prisms=[];coolantMat=new Rr({color:3866576,transparent:!0,opacity:.32,depthWrite:!1,toneMapped:!1});bounceMat=new Rr({color:0xff7ad8,transparent:!0,opacity:.22,depthWrite:!1,toneMapped:!1});prismMat=new la({color:0,emissive:0xff4ad8,emissiveIntensity:1.8,transparent:!0,opacity:.85});strikeMat=new Rr({color:0xffe25a,transparent:!0,opacity:.25,depthWrite:!1,toneMapped:!1,side:2});geos=[];moverMeshes=[];movers=[];moverMats=[];constructor(e,t=[],n=8255999){let r=new Ji(1,1).rotateX(-Math.PI/2),i=new qi(.8),a=new Yi(.9,1,32).rotateX(-Math.PI/2);this.geos.push(r,i,a);for(let t of e.zones??[]){if(!t.coolant&&!t.bounce)continue;let e=new Xr(r,t.coolant?this.coolantMat:this.bounceMat),n=t.min[1]+.3;e.position.set((t.min[0]+t.max[0])/2,n+(t.coolant?.3:.03),(t.min[2]+t.max[2])/2),e.scale.set(t.max[0]-t.min[0],1,t.max[2]-t.min[2]),this.root.add(e)}for(let t of e.prisms??[]){let e=new Xr(i,this.prismMat);e.position.set(t[0],t[1],t[2]),this.prisms.push(e),this.root.add(e)}this.movers=t,this.unit=new Bi(1,1,1),this.geos.push(this.unit),this.kinds=e.remix?.elements.map(e=>e.kind)??[],this.accent=n,this.addMeshes();for(let t of e.strikes??[]){let e=new Xr(a,this.strikeMat);e.position.set(t[0],t[1]+.05,t[2]),e.scale.setScalar(4),this.root.add(e)}}unit;kinds;accent;addMeshes(){for(let e=this.moverMeshes.length;e<this.movers.length;e++){let t=this.movers[e].gate??(e<this.kinds.length&&this.kinds[e]===Wl.Gate),n=new la({color:t?1052696:2764602,emissive:this.accent,emissiveIntensity:t?1.2:.25,roughness:.5});this.moverMats.push(n);let r=new Xr(this.unit,n);r.visible=!1,this.moverMeshes.push(r),this.root.add(r)}}update(e){this.moverMeshes.length<this.movers.length&&this.addMeshes();for(let t=0;t<this.prisms.length;t++){let n=this.prisms[t];n.rotation.y=e*.8+t,n.rotation.x=Math.sin(e*.6+t)*.3}for(let e=0;e<this.movers.length;e++){let t=this.movers[e],n=this.moverMeshes[e];n.visible=t.active,t.active&&(n.position.set((t.min[0]+t.max[0])/2,(t.min[1]+t.max[1])/2,(t.min[2]+t.max[2])/2),n.scale.set(Math.max(.01,t.max[0]-t.min[0]),Math.max(.01,t.max[1]-t.min[1]),Math.max(.01,t.max[2]-t.min[2])))}this.coolantMat.opacity=.28+.06*Math.sin(e*1.5),this.bounceMat.opacity=.18+.08*Math.sin(e*3)}dispose(){for(let e of this.geos)e.dispose();this.coolantMat.dispose(),this.bounceMat.dispose(),this.prismMat.dispose(),this.strikeMat.dispose();for(let e of this.moverMats)e.dispose()}},E_=null,D_=1,O_=new Map;function k_(e,t,n,r){E_||(E_=new Worker(new URL(new URL(`worker-CvBAPekj.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),E_.onmessage=e=>{let t=O_.get(e.data.id);t&&(O_.delete(e.data.id),e.data.ok?t.resolve(e.data):t.reject(Error(e.data.error)))});let i=D_++;return new Promise((a,o)=>{O_.set(i,{resolve:a,reject:o});let s={id:i,seed:e,mode:t,theme:n,cfg:r};E_.postMessage(s)})}var A_={modes:{duel:{size:`small`,players:[2,2],rooms:[4,5],spawns:6,weapons:3,powerups:1,health:5,armor:2,ammo:4},frenzy:{size:`medium`,players:[4,12],rooms:[6,7],spawns:12,weapons:6,powerups:2,health:8,armor:3,ammo:7},team:{size:`large`,players:[4,12],rooms:[8,9],spawns:16,weapons:8,powerups:3,health:10,armor:4,ammo:9},gauntlet:{size:`linear`,players:[1,1],rooms:[8,10],spawns:1,weapons:6,powerups:2,health:10,armor:3,ammo:8}},themes:[`neon-foundry`,`orbital-cathedral`,`glacier-relay`,`storm-spire`,`flooded-server-farm`,`candy-reactor`],maxAttempts:24,spaceMargin:2,forceIterations:160,maxSightline:60,spawnFairness:.15,landmarkVisibility:.5,minLayers:3},j_={"neon-foundry":{name:`NEON FOUNDRY`,kinds:[2761762,3813163,4404785,3878955,4863280,4602412,0xff8a2a,0xff4a10,0x9fe8ff,6048288,0xffd23a],line:0xff7a1a,fog:1707272,sky:1181701,crown:0xff9a3a,gameplay:`Conveyor floors carry you; molten pools burn.`},"orbital-cathedral":{name:`ORBITAL CATHEDRAL`,kinds:[2368058,3157070,3683162,2896982,3944544,3422806,0xc77dff,0xff3a6a,0x9fe8ff,3816026,8255999],line:0xb07cff,fog:789020,sky:328719,crown:0xd59cff,gameplay:`Low-gravity naves: jumps go higher in atriums and open spaces.`},"glacier-relay":{name:`GLACIER RELAY`,kinds:[2240570,2899530,3426904,2770518,3295836,3033682,8255999,0xff4a4a,9427199,3820122,0xffffff],line:6283519,fog:660508,sky:330256,crown:0xbff4ff,gameplay:`Ice floors: low friction, slide to keep your speed.`},"storm-spire":{name:`STORM SPIRE`,kinds:[1975344,2633792,3028552,2765894,3291728,2896964,0xffe25a,0xff4a4a,0x9fe8ff,3816010,0xbfd4ff],line:0xffe25a,fog:790552,sky:395278,crown:0xfff2a0,gameplay:`Lightning strikes open floors: watch for the warning ring.`},"flooded-server-farm":{name:`FLOODED SERVER FARM`,kinds:[1451562,1978934,2243134,1848376,2375742,1980470,3866506,0xff4a4a,9427199,2767418,3866576],line:3866506,fog:397840,sky:198662,crown:9109440,gameplay:`Coolant pools slow you and conduct Arc Lance shocks.`},"candy-reactor":{name:`CANDY REACTOR`,kinds:[3416122,4467274,4992594,4074064,5386330,4861512,0xff7ad8,0xff4a4a,0x9fe8ff,5913162,0xfff07a],line:0xff7ad8,fog:1575448,sky:918798,crown:0xffb0ea,gameplay:`Bouncy floors: big drops rebound you; crouch to land softly.`}},M_={name:`MOVEMENT LAB`,kinds:[2501432,3422794,3883606,3099226,4208719,4016698,2287359,0xff4a10,0x9fe8ff,6048288,2287359],line:2287359,fog:461076,sky:329228,crown:2287359,gameplay:`Hand-built test map for every movement mechanic.`},N_=`ACORN.AMBER.ANVIL.ARCADE.ARROW.ATLAS.AXLE.BADGE.BANJO.BEACON.BISON.BLADE.BLAZE.BOLT.BONGO.BRASS.BRICK.BRIDGE.BUBBLE.CACTUS.CANDY.CANYON.CARGO.CASTLE.CEDAR.CHROME.CIRCUS.CLOUD.COBALT.COMET.COPPER.CORAL.CRANE.CRATER.CRYSTAL.CYCLONE.DELTA.DIESEL.DOLPHIN.DRAGON.DYNAMO.ECHO.EMBER.ENGINE.FALCON.FERRY.FIESTA.FLARE.FOREST.FOSSIL.FROST.GALAXY.GARNET.GEYSER.GLACIER.GOBLIN.GRANITE.GRAVITY.HARBOR.HAWK.HELIX.HORIZON.HYDRA.IGLOO.IRON.JACKAL.JADE.JUNGLE.KAYAK.KETTLE.KOALA.LAGOON.LANTERN.LASER.LEMON.LOTUS.MAGNET.MAPLE.MARBLE.MESA.METEOR.MOSAIC.NEON.NEBULA.NOMAD.OASIS.OCEAN.ONYX.ORBIT.OTTER.PANDA.PEBBLE.PEPPER.PIXEL.PLASMA.POLAR.PRISM.PULSAR.QUARTZ.RADAR.RAPTOR.RAVEN.REACTOR.ROCKET.RUBY.SABER.SAFARI.SIGNAL.SOLAR.SPARK.SPHINX.STORM.SUMMIT.TANGO.THUNDER.TIGER.TITAN.TORNADO.TUNDRA.TURBO.VALLEY.VAPOR.VECTOR.VELVET.VOLCANO.VORTEX.WALRUS.ZENITH`.split(`.`);function P_(e){return e.trim().toUpperCase().replace(/[\s_]+/g,`-`).replace(/-+/g,`-`).replace(/^-|-$/g,``)}function F_(e){return`${e.pick(N_)}-${e.pick(N_)}-${e.pick(N_)}-${e.int(0,99)}`}function I_(){let e=new Uint32Array(4);return globalThis.crypto.getRandomValues(e),F_(new oh(e[0]??1,e[1]??2,e[2]??3,e[3]??4))}function L_(e=new Date){let[t,n,r,i]=ah(`hyperspire-daily|${e.toISOString().slice(0,10)}`);return F_(new oh(t,n,r,i))}var R_=`hyperspire.recentSeeds`,z_=[`frenzy`,`duel`,`team`,`gauntlet`],B_=[``,`neon-foundry`,`orbital-cathedral`,`glacier-relay`,`storm-spire`,`flooded-server-farm`,`candy-reactor`];function V_(e){let t=new URLSearchParams(location.search);return t.delete(`map`),t.set(`seed`,e.seed),t.set(`mode`,e.mode),e.theme?t.set(`theme`,e.theme):t.delete(`theme`),`${location.pathname}?${t.toString()}`}function H_(){try{let e=JSON.parse(localStorage.getItem(R_)??`[]`);return Array.isArray(e)?e.filter(e=>typeof e==`string`).slice(0,8):[]}catch{return[]}}function U_(e){try{localStorage.setItem(R_,JSON.stringify([e,...H_().filter(t=>t!==e)].slice(0,8)))}catch{}}var W_=class{current;go;el;input;mode;theme;recent;status;constructor(e,t,n){this.current=t,this.go=n,this.el=document.createElement(`div`),this.el.className=`seed-screen`,this.el.innerHTML=`
      <div class="seed-card" role="dialog" aria-label="Choose a seed">
        <h2>SEED</h2>
        <input class="seed-input" type="text" spellcheck="false" autocomplete="off" aria-label="Seed" />
        <div class="seed-row">
          <button data-a="random">Random</button>
          <button data-a="daily">Daily</button>
          <button data-a="copy">Copy link</button>
        </div>
        <div class="seed-row">
          <label>Mode <select class="seed-mode">${z_.map(e=>`<option value="${e}">${e.toUpperCase()}</option>`).join(``)}</select></label>
          <label>Theme <select class="seed-theme">${B_.map(e=>`<option value="${e}">${e?e.replace(`-`,` `).toUpperCase():`FROM SEED`}</option>`).join(``)}</select></label>
        </div>
        <div class="seed-recent"></div>
        <div class="seed-row">
          <button data-a="go" class="primary">Generate</button>
          <button data-a="close">Close (Esc)</button>
        </div>
        <div class="seed-status"></div>
      </div>`,e.appendChild(this.el);let r=e=>this.el.querySelector(e);this.input=r(`.seed-input`),this.mode=r(`.seed-mode`),this.theme=r(`.seed-theme`),this.recent=r(`.seed-recent`),this.status=r(`.seed-status`),this.el.addEventListener(`click`,e=>{let t=e.target.dataset.a;t===`random`?this.input.value=I_():t===`daily`?this.input.value=L_():t===`copy`?this.copy():t===`go`?this.submit():t===`close`?this.toggle(!1):t===`recent`&&(this.input.value=e.target.textContent??``)}),this.input.addEventListener(`keydown`,e=>{e.stopPropagation(),e.key===`Enter`&&this.submit(),e.key===`Escape`&&this.toggle(!1)}),this.el.addEventListener(`keydown`,e=>{e.key===`Escape`&&this.toggle(!1)})}get open(){return this.el.classList.contains(`open`)}toggle(e=!this.open){if(this.el.classList.toggle(`open`,e),!e)return;document.pointerLockElement&&document.exitPointerLock();let t=this.current();this.input.value=t.seed,this.mode.value=t.mode,this.theme.value=t.theme??``,this.recent.innerHTML=H_().map(e=>`<button data-a="recent">${e}</button>`).join(``),this.status.textContent=``,this.input.focus(),this.input.select()}choice(){return{seed:P_(this.input.value)||I_(),mode:this.mode.value,theme:this.theme.value||void 0}}submit(){this.go(this.choice())}async copy(){let e=new URL(V_(this.choice()),location.href).toString();try{await navigator.clipboard.writeText(e),this.status.textContent=`Link copied.`}catch{this.status.textContent=e}}};function G_(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new Er;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=K_(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=K_(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function K_(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new dr(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var q_=[U.Bolt,U.Saw,U.Orb,U.Shard,U.Knot,U.Rocket,U.Grenade,U.Warhead],J_=24,Y_=16,X_=[2287359,0xff5a3a,0xffd23a,0x9aff4a,0xff4ad8,4885759,0xff9a2a,3866560,0xc07aff,0xffffff,0xff3a7a,8060906],Z_=[0xff3a3a,3836671];function Q_(e){return e.team>=0?Z_[e.team]:X_[e.id%X_.length]}var Z=(e,t,n,r,i,a)=>new Bi(e,t,n).translate(r,i,a);function $_(){return G_([Z(.2,.8,.24,-.14,.4,0),Z(.2,.8,.24,.14,.4,0),Z(.62,.62,.36,0,1.12,0),Z(.86,.18,.4,0,1.4,0),Z(.16,.56,.18,-.4,1.12,-.04),Z(.16,.56,.18,.4,1.12,-.04),Z(.38,.34,.36,0,1.64,0),Z(.12,.12,.6,.3,1,-.36)])}function e1(){return G_([Z(.32,.09,.04,0,1.66,-.19),Z(.1,.36,.04,0,1.14,-.19),Z(.06,.06,.42,-.4,1.46,0),Z(.06,.06,.42,.4,1.46,0),Z(.08,.08,.06,.3,1,-.68)])}var t1=[0xffd23a,0xff8a2a,0xff3a3a,0xb06aff,5955839,8257386,0xff3af0],n1=(e,t,n,r,i,a,o=10)=>new Hi(e,t,n,o).translate(r,i,a),r1=e=>G_(e.map(e=>e.index?e.toNonIndexed():e));function i1(e){switch(e){case 0:return[r1([new qi(.45).translate(0,.45,0),Z(1.1,.06,.12,0,.45,0),Z(.12,.06,1.1,0,.45,0)]),new Xi(.16,10,8).translate(0,.45,-.38)];case 1:return[r1([n1(.7,.85,.6,0,.3,0,12),new Xi(.6,12,8,0,Math.PI*2,0,Math.PI/2).translate(0,.6,0),Z(.18,.18,1.1,0,1,-.7)]),r1([Z(.5,.08,.05,0,1,-.56),Z(.1,.1,.06,0,1,-1.26)])];case 2:return[r1([Z(.34,.95,.34,-.22,.48,0),Z(.34,.95,.34,.22,.48,0),Z(1,.85,.6,0,1.38,0),Z(1.3,.24,.66,0,1.86,0),Z(.46,.4,.46,0,2.1,0),Z(1.2,1.7,.12,0,1.25,-.6)]),r1([Z(.36,.09,.04,0,2.12,-.24),Z(1,.08,.04,0,1.95,-.67),Z(.08,1.4,.04,0,1.25,-.67)])];case 3:return[r1([Z(.14,.85,.18,-.1,.43,0),Z(.14,.85,.18,.1,.43,0),Z(.4,.7,.26,0,1.18,.06).rotateX(.25),Z(.26,.3,.4,0,1.6,-.12),Z(.06,.06,.9,-.3,1.1,-.3),Z(.06,.06,.9,.3,1.1,-.3)]),r1([Z(.22,.05,.04,0,1.62,-.33),Z(.04,.04,.9,-.3,1.16,-.3),Z(.04,.04,.9,.3,1.16,-.3)])];case 4:return[r1([n1(.6,.8,.4,0,.2,0,8),n1(.12,.35,2.4,0,1.6,0,8),Z(.14,.14,1.4,0,2.7,-.5)]),r1([new Xi(.22,12,8).translate(0,2.8,0),Z(.06,.06,.06,0,2.7,-1.22)])];case 5:return[r1([Z(1.3,.5,1,0,.7,0),Z(.1,.6,.1,-.6,.3,-.4),Z(.1,.6,.1,.6,.3,-.4),Z(.1,.6,.1,-.6,.3,.4),Z(.1,.6,.1,.6,.3,.4),n1(.3,.3,.3,0,1.08,.2)]),r1([Z(.6,.08,.04,0,.78,-.52),n1(.2,.2,.06,0,1.25,.2)])];default:return[r1([Z(1.6,5,1.8,-1.6,2.5,0),Z(1.6,5,1.8,1.6,2.5,0),Z(5.6,3.6,3.4,0,6.6,0),Z(7,.8,3.6,0,8.6,0),Z(2.2,1.8,2.2,0,9.9,0),Z(.9,.9,4.4,-3.4,7.4,-1.4),Z(1.6,1.6,1.6,3.4,9.4,.4)]),r1([Z(1.8,1.8,.2,0,6.8,-1.75),Z(1.4,.3,.1,0,10,-1.12),Z(.5,.5,.2,-3.4,7.4,-3.65),Z(1.2,1.2,.1,3.4,9.4,-.42)])]}}var a1=160,o1=400,s1=900,c1=128,l1=240,u1=class{sys;viewer;root=new Cn;vis=[];bodyGeo=$_();glowGeo=e1();tracers=[];tracerMesh;sparks=[];sparkMesh;cubes=[];cubeMesh;lightningMesh;projMeshes={};storms=[];areaMats=[];rings=[];ringMesh;ropeMesh;lights=[];lightIdx=0;m=new Jt;q=new wt;v=new z;s=new z;up=new z(0,0,1);col=new B;seed=1;onStep=null;constructor(e,t){this.sys=e,this.viewer=t;for(let t of e.fighters)this.vis.push(this.makeFighter(t));let n=new Rr({color:0xffffff,blending:2,transparent:!0,depthWrite:!1,toneMapped:!1});this.tracerMesh=new ci(new Bi(1,1,1).translate(0,0,.5),n,a1),this.sparkMesh=new ci(new Bi(1,1,1),n,o1),this.lightningMesh=new ci(new Bi(1,1,1).translate(0,0,.5),n,l1);let r=new Rr({color:0xffffff,toneMapped:!1});this.cubeMesh=new ci(new Bi(1,1,1),r,s1);for(let e of[this.tracerMesh,this.sparkMesh,this.lightningMesh,this.cubeMesh])e.instanceMatrix.setUsage($e),e.setColorAt(0,this.col.set(0xffffff)),e.count=0,e.frustumCulled=!1,this.root.add(e);for(let e=0;e<a1;e++)this.tracers.push({life:0,max:1,ax:0,ay:0,az:0,bx:0,by:0,bz:0,width:.03,color:new B});for(let e=0;e<o1;e++)this.sparks.push({life:0,max:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,floor:-1e9,size:.06,color:new B});for(let e=0;e<s1;e++)this.cubes.push({life:0,max:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,floor:-1e9,size:.16,color:new B});let i={[U.Bolt]:new Bi(.07,.07,.7),[U.Saw]:new Hi(.28,.28,.04,12),[U.Orb]:new Ki(.32,1),[U.Shard]:new qi(.22).scale(.7,1.4,.7),[U.Knot]:new Qi(.22,.07,32,6),[U.Rocket]:new Ui(.09,.5,6).rotateX(Math.PI/2),[U.Grenade]:new Gi(.2),[U.Warhead]:new Ui(.35,1.6,8).rotateX(Math.PI/2)},a={[U.Bolt]:Kl[H.Tally].color,[U.Saw]:Kl[H.Buzzhound].color,[U.Orb]:Kl[H.ArcLance].color,[U.Shard]:Kl[H.PrismRail].color,[U.Knot]:Kl[H.GravityKnot].color,[U.Rocket]:Kl[H.SwarmHive].color,[U.Grenade]:Kl[H.ChronoMortar].color,[U.Warhead]:0xffffff};for(let e of q_){let t=new Rr({color:a[e],toneMapped:!1}),n=new ci(i[e],t,e===U.Bolt?c1:48);n.instanceMatrix.setUsage($e),n.count=0,n.frustumCulled=!1,this.projMeshes[e]=n,this.root.add(n)}let o=new Rr({color:9084159,wireframe:!0,transparent:!0,opacity:.55,blending:2,depthWrite:!1,toneMapped:!1}),s=new Rr({color:Kl[H.GravityKnot].color,wireframe:!0,transparent:!0,opacity:.7,blending:2,depthWrite:!1,toneMapped:!1}),c=new Rr({color:3866544,transparent:!0,opacity:.13,side:2,blending:2,depthWrite:!1,toneMapped:!1}),l=new Rr({color:0xffa23a,transparent:!0,opacity:.13,side:2,blending:2,depthWrite:!1,toneMapped:!1});this.areaMats[eu.Storm]=o,this.areaMats[eu.Singularity]=s,this.areaMats[eu.SlowDome]=c,this.areaMats[eu.HasteDome]=l;for(let t=0;t<e.areas.length;t++){let e=new Xr(new Ki(1,2),o);e.visible=!1,this.storms.push(e),this.root.add(e)}this.ringMesh=new ci(new Yi(.9,1,40),new Rr({color:0xffffff,side:2,blending:2,transparent:!0,depthWrite:!1,toneMapped:!1}),J_),this.ropeMesh=new ci(new Bi(1,1,1).translate(0,0,.5),n,Y_);for(let e of[this.ringMesh,this.ropeMesh])e.instanceMatrix.setUsage($e),e.setColorAt(0,this.col.set(0xffffff)),e.count=0,e.frustumCulled=!1,this.root.add(e);for(let e=0;e<J_;e++)this.rings.push({life:0,max:1,x:0,y:0,z:0,r:1,nx:0,ny:1,nz:0,color:new B});for(let e=0;e<3;e++){let e=new Ja(0xffffff,0,9,2);this.lights.push(e),this.root.add(e)}}enemyGeos=new Map;enemyGeo(e){let t=this.enemyGeos.get(e);return t||(t=i1(e),this.enemyGeos.set(e,t)),t}reshape(e,t){let[n,r]=this.enemyGeo(t);e.body.geometry=n,e.glow.geometry=r,e.mark.geometry=n,e.bodyMat.emissive.setHex(t1[t]??0xff3a3a),e.bodyMat.emissiveIntensity=t===6?.1:.3,e.body.rotation.y=0,e.enemy=t}makeFighter(e){let t=e.enemy>=0?t1[e.enemy]??0xff3a3a:Q_(e),n=new Cn,r=e.enemy>=0?this.enemyGeo(e.enemy):void 0,i=new la({color:5922936,roughness:.5,metalness:.2,emissive:t,emissiveIntensity:.18,transparent:!0}),a=new Rr({color:t,toneMapped:!1,transparent:!0}),o=new Xr(r?r[0]:this.bodyGeo,i),s=new Xr(r?r[1]:this.glowGeo,a);r&&(i.emissiveIntensity=e.enemy===6?.1:.3);let c=new Rr({color:0xff3af0,transparent:!0,opacity:.45,depthTest:!1,depthWrite:!1,toneMapped:!1}),l=new Xr(r?r[0]:this.bodyGeo,c);l.renderOrder=10,l.visible=!1;let u=new Rr({color:Kl[H.Buzzhound].color,transparent:!0,opacity:.6,side:2,blending:2,depthWrite:!1,toneMapped:!1}),d=new Xr(new Yi(.15,.75,20),u);d.position.set(0,1.2,-.75),d.visible=!1,n.add(o,s,l,d),n.visible=!1,this.root.add(n);let f=new Rr({color:Kl[H.EchoRepeater].color,transparent:!0,opacity:.3,blending:2,depthWrite:!1,toneMapped:!1}),p=new Xr(this.bodyGeo,f);return p.visible=!1,this.root.add(p),{enemy:e.enemy,root:n,body:o,glow:s,bodyMat:i,glowMat:a,mark:l,shield:d,echo:p,stepT:0}}onEvent(e){let t=Kl[e.weapon];switch(e.type){case W.Tracer:{let n=e.weapon===H.PrismRail;this.tracer(e.x,e.y-(e.a===this.viewer?.18:0),e.z,e.x2,e.y2,e.z2,t?.color??0xffffff,n?.09:.025,n?.6:.12),n&&this.tracer(e.x,e.y-(e.a===this.viewer?.18:0),e.z,e.x2,e.y2,e.z2,0xffffff,.025,.35);break}case W.Impact:this.burst(e.x,e.y,e.z,t?.color??0xffffff,e.weapon===H.ArcLance&&e.value===2?26:8,e.weapon===H.ArcLance&&e.value===2?7:4);break;case W.Bounce:this.burst(e.x,e.y,e.z,0xffffff,5,5);break;case W.Hit:e.a>=0&&this.burst(e.x,e.y,e.z,0xff3a3a,4,3);break;case W.Shot:e.weapon!==H.Gauntlet&&e.value!==-1&&this.flash(e.x,e.y,e.z,t?.color??0xffffff);break;case W.Frag:this.shatter(this.sys.fighters[e.b]);break;case W.Split:this.burst(e.x,e.y,e.z,0xffffff,30,6),this.flash(e.x,e.y,e.z,0xff4ad8,2);break;case W.Overload:this.burst(e.x,e.y,e.z,0x9aa8ff,50,9),this.flash(e.x,e.y,e.z,9084159,3);break;case W.Parry:this.burst(e.x,e.y,e.z,0xffb03a,14,6);break;case W.Block:case W.ShieldBreak:this.burst(e.x,e.y,e.z,0xff6a2a,10,5);break;case W.ShotgunJump:case W.FloorLaunch:this.burst(e.x,e.y+.1,e.z,0xffe25a,16,4);break;case W.Respawn:this.burst(e.x,e.y+1,e.z,0xffffff,18,3);break;case W.Knot:e.value===1?this.ring(e.x,e.y,e.z,0,1,0,this.sys.t.knot.radius,0xa06bff,.4):(this.ring(e.x,e.y,e.z,0,1,0,e.value===3?this.sys.t.knot.repulseRadius:this.sys.t.knot.collapseRadius,0xd0b0ff,.45),this.burst(e.x,e.y,e.z,0xa06bff,40,9),this.flash(e.x,e.y,e.z,0xa06bff,2));break;case W.Dome:this.ring(e.x,e.y,e.z,0,1,0,this.sys.t.mortar.domeRadius,e.value?0xffa23a:3866544,.5);break;case W.Beat:this.ring(e.x+e.x2*2,e.y+e.y2*2,e.z+e.z2*2,e.x2,e.y2,e.z2,this.sys.t.drop.range*.35*e.value,e.flags&2?0xffffff:e.flags&1?0xffd23a:0xff3a6a,.3),e.flags&2&&this.ring(e.x,e.y-1.4,e.z,0,1,0,this.sys.t.drop.dropRange,0xffffff,.8);break;case W.Hook:(e.value===1||e.value===2)&&this.tracer(e.x,e.y-.3,e.z,e.x2,e.y2,e.z2,0x9aa8c8,.03,.25);break;case W.Lock:this.ring(e.x,e.y,e.z,0,1,0,.9,0xff8a3a,.25);break;case W.Lightning:e.value===0?this.ring(e.x,e.y+.1,e.z,0,1,0,e.x2,0xffe25a,this.sys.t.themes.strikeWarn):(this.tracer(e.x,e.y+60,e.z,e.x,e.y,e.z,0xfff6c0,.35,.25),this.burst(e.x,e.y+.3,e.z,0xffe25a,40,10),this.flash(e.x,e.y+1,e.z,0xfff2a0,5));break;case W.Echo:this.burst(e.x,e.y+1,e.z,7000319,16,3);break;case W.Super:e.value===4&&(this.ring(e.x,e.y,e.z,0,1,0,this.sys.t.lastLight.radius,0xffffff,.9),this.burst(e.x,e.y,e.z,0xffffff,80,16),this.flash(e.x,e.y,e.z,0xffffff,6));break;case W.Mod:this.burst(e.x,e.y+1,e.z,3866544,24,4);break;case W.Remix:this.burst(e.x,e.y,e.z,0xffd23a,12,3)}}rand(){return this.seed=this.seed*1664525+0x3c6ef35f>>>0,this.seed/4294967296}tracer(e,t,n,r,i,a,o,s,c){let l=this.tracers.find(e=>e.life<=0);l||=this.tracers[0],Object.assign(l,{ax:e,ay:t,az:n,bx:r,by:i,bz:a,width:s,life:c,max:c}),l.color.set(o)}burst(e,t,n,r,i,a){for(let o=0;o<i;o++){let i=this.sparks.find(e=>e.life<=0);i||=this.sparks[this.rand()*o1|0];let o=this.rand()*Math.PI*2,s=this.rand()*2-1,c=Math.sqrt(1-s*s),l=a*(.4+this.rand()*.8);Object.assign(i,{x:e,y:t,z:n,vx:Math.cos(o)*c*l,vy:s*l+a*.3,vz:Math.sin(o)*c*l,life:.35+this.rand()*.3,floor:-1e9,size:.05+this.rand()*.05}),i.max=i.life,i.color.set(r)}}shatter(e){let t=Q_(e),n=e.s.y;for(let r=0;r<46;r++){let i=this.cubes.find(e=>e.life<=0);i||=this.cubes[this.rand()*s1|0];let a=this.rand()*1.75,o=this.rand()*Math.PI*2,s=this.rand()*.35,c=2+this.rand()*4;Object.assign(i,{x:e.s.x+Math.cos(o)*s,y:e.s.y+a,z:e.s.z+Math.sin(o)*s,vx:Math.cos(o)*c+e.s.vx*.3,vy:2+this.rand()*5,vz:Math.sin(o)*c+e.s.vz*.3,life:2,max:2,floor:n,size:.12+this.rand()*.12}),i.color.set(r%4==0?0xffffff:r%2==0?t:3818072)}}ring(e,t,n,r,i,a,o,s,c){let l=this.rings.find(e=>e.life<=0);l||=this.rings[0],Object.assign(l,{x:e,y:t,z:n,nx:r,ny:i,nz:a,r:o,life:c,max:c}),l.color.set(s)}flash(e,t,n,r,i=1){let a=this.lights[this.lightIdx++%this.lights.length];a.position.set(e,t,n),a.color.set(r),a.intensity=30*i,a.userData.decay=30*i}update(e,t,n){let r=this.sys,i=0;for(let i=0;i<r.fighters.length;i++){let a=r.fighters[i],o=this.vis[i];if(a.id===this.viewer||!a.alive){o.root.visible=!1;continue}o.root.visible=!0;let s=a.prev,c=a.s;if(o.root.position.set(s.x+(c.x-s.x)*e,s.y+(c.y-s.y)*e,s.z+(c.z-s.z)*e),o.root.rotation.y=c.yaw,a.enemy!==o.enemy&&a.enemy>=0&&this.reshape(o,a.enemy),o.enemy>=0){o.root.scale.set(1,1,1),o.enemy===0&&(o.root.position.y+=Math.sin(t*5+i)*.08,o.body.rotation.y=t*6),o.glowMat.color.set(a.charge>=0&&Math.sin(t*30)>0?0xffffff:t1[o.enemy]),o.mark.visible=a.markT>0&&a.markBy===this.viewer;continue}o.root.scale.y=c.height/1.8;let l=a.cloak>0,u=a.protectT>0&&Math.sin(t*30)>0;o.bodyMat.opacity=l?.07:1,o.glowMat.opacity=l?.12:u?.35:1,o.glowMat.color.set(a.fury>0&&Math.sin(t*12)>0?0xff2a2a:Q_(a)),o.mark.visible=a.markT>0&&a.markBy===this.viewer,o.shield.visible=a.shield,o.root.scale.x=o.root.scale.z=a.heavy?1.5:1,a.shield&&(o.shield.rotation.z=t*25);let d=Math.hypot(c.vx,c.vz);c.grounded&&d>3&&!l&&(o.stepT-=d/9*n,o.stepT<=0&&(o.stepT=.34,this.onStep?.(c.x,c.y,c.z,a.id)))}for(let e=0;e<r.fighters.length;e++){let n=r.fighters[e],i=this.vis[e].echo;i.visible=n.echo.active,i.visible&&(i.position.set(n.echo.x,n.echo.y,n.echo.z),i.rotation.y=n.echo.yaw,i.material.opacity=.22+.1*Math.sin(t*18))}for(let e of q_)this.projMeshes[e].count=0;for(let n of r.projectiles){if(!n.active)continue;let r=this.projMeshes[n.kind];if(!r||r.count>=r.instanceMatrix.count)continue;let i=n.px+(n.x-n.px)*e,a=n.py+(n.y-n.py)*e,o=n.pz+(n.z-n.pz)*e;this.v.set(n.vx,n.vy,n.vz);let s=this.v.length();(n.kind===U.Bolt||n.kind===U.Rocket||n.kind===U.Warhead)&&s>0?this.q.setFromUnitVectors(this.up,this.v.multiplyScalar(1/s)):n.kind===U.Saw?this.q.setFromAxisAngle(this.v.set(0,1,0),t*30):this.q.setFromAxisAngle(this.v.set(0,1,0),t*3);let c=n.mod&16?2.5:1,l=(n.kind===U.Orb||n.kind===U.Knot?1+Math.sin(t*20)*.15:1)*c;this.m.compose(this.s.set(i,a,o),this.q,this.v.set(l,l,l)),r.setMatrixAt(r.count++,this.m)}for(let e of q_)this.projMeshes[e].instanceMatrix.needsUpdate=!0;i=0;for(let e of r.fighters)!e.alive||!e.s.harpoon||e.id===this.viewer||i>=Y_||this.segment(this.ropeMesh,i++,e.s.x,e.s.y+1.2,e.s.z,e.s.hax,e.s.hay,e.s.haz,.03,this.col.set(0x9aa8c8));this.ropeMesh.count=i,this.ropeMesh.instanceMatrix.needsUpdate=!0,this.ropeMesh.instanceColor&&(this.ropeMesh.instanceColor.needsUpdate=!0),i=0;for(let e of this.rings){if(e.life<=0||(e.life-=n,e.life<=0))continue;let t=1-e.life/e.max,r=e.r*(1-(1-t)*(1-t));this.q.setFromUnitVectors(this.up,this.v.set(e.nx,e.ny,e.nz)),this.m.compose(this.s.set(e.x,e.y,e.z),this.q,this.v.setScalar(Math.max(.01,r))),this.ringMesh.setMatrixAt(i,this.m),this.ringMesh.setColorAt(i,this.col.copy(e.color).multiplyScalar(1.6*(1-t))),i++}this.ringMesh.count=i,this.ringMesh.instanceMatrix.needsUpdate=!0,this.ringMesh.instanceColor&&(this.ringMesh.instanceColor.needsUpdate=!0),i=0;for(let e of this.tracers){if(e.life<=0||(e.life-=n,e.life<=0))continue;let t=e.life/e.max;this.segment(this.tracerMesh,i++,e.ax,e.ay,e.az,e.bx,e.by,e.bz,e.width*(.4+.6*t),this.col.copy(e.color).multiplyScalar(t*1.6))}this.tracerMesh.count=i,this.tracerMesh.instanceMatrix.needsUpdate=!0,this.tracerMesh.instanceColor&&(this.tracerMesh.instanceColor.needsUpdate=!0),i=0;for(let e of r.fighters){if(!e.beam||!e.alive)continue;let t=e.id===this.viewer,n=e.s.x+Math.cos(e.s.yaw)*(t?.2:.3),a=e.s.y+e.s.height-(t?.45:.8),o=e.s.z-Math.sin(e.s.yaw)*(t?.2:.3);i=this.bolt(i,n,a,o,e.beamX,e.beamY,e.beamZ,9084159),n=e.beamX,a=e.beamY,o=e.beamZ;for(let t=1;t<e.chainCount;t++){let s=r.fighters[e.chain[t]];i=this.bolt(i,n,a,o,s.s.x,s.s.y+1.1,s.s.z,0xc8d0ff),n=s.s.x,a=s.s.y+1.1,o=s.s.z}}this.lightningMesh.count=i,this.lightningMesh.instanceMatrix.needsUpdate=!0,this.lightningMesh.instanceColor&&(this.lightningMesh.instanceColor.needsUpdate=!0),i=0;for(let e of this.sparks){if(e.life<=0||(e.life-=n,e.life<=0))continue;e.vy-=14*n,e.x+=e.vx*n,e.y+=e.vy*n,e.z+=e.vz*n;let t=e.life/e.max;this.m.compose(this.s.set(e.x,e.y,e.z),this.q.identity(),this.v.setScalar(e.size*t+.01)),this.sparkMesh.setMatrixAt(i,this.m),this.sparkMesh.setColorAt(i,this.col.copy(e.color).multiplyScalar(1.5*t)),i++}this.sparkMesh.count=i,this.sparkMesh.instanceMatrix.needsUpdate=!0,this.sparkMesh.instanceColor&&(this.sparkMesh.instanceColor.needsUpdate=!0),i=0;for(let e of this.cubes){if(e.life<=0||(e.life-=n,e.life<=0))continue;e.vy-=16*n,e.x+=e.vx*n,e.y+=e.vy*n,e.z+=e.vz*n,e.y<e.floor+e.size*.5&&(e.y=e.floor+e.size*.5,e.vy=Math.abs(e.vy)*.3,e.vx*=.6,e.vz*=.6);let t=Math.min(1,e.life/.8);this.q.setFromAxisAngle(this.v.set(.6,1,.3).normalize(),(2-e.life)*6+e.size*40),this.m.compose(this.s.set(e.x,e.y,e.z),this.q,this.v.setScalar(e.size*t)),this.cubeMesh.setMatrixAt(i,this.m),this.cubeMesh.setColorAt(i,this.col.copy(e.color).multiplyScalar(.6+.8*t)),i++}this.cubeMesh.count=i,this.cubeMesh.instanceMatrix.needsUpdate=!0,this.cubeMesh.instanceColor&&(this.cubeMesh.instanceColor.needsUpdate=!0);for(let e=0;e<r.areas.length;e++){let n=r.areas[e],i=this.storms[e];i.visible=n.active,n.active&&(i.material=this.areaMats[n.kind]??this.areaMats[0],i.position.set(n.x,n.y,n.z),n.kind===eu.Storm?(i.scale.setScalar(n.radius*(.9+.1*Math.sin(t*40+e))),i.rotation.set(t*3,t*5,0)):n.kind===eu.Singularity?(i.scale.setScalar(this.sys.t.knot.coreRadius*(1+.25*Math.sin(t*9))),i.rotation.set(t*7,t*11,0)):(i.scale.setScalar(n.radius*Math.min(1,n.age/.25)*(1+.01*Math.sin(t*4+e))),i.rotation.set(0,t*.4,0)))}for(let e of this.lights)e.intensity<=0||(e.intensity=Math.max(0,e.intensity-e.userData.decay*n*14))}bolt(e,t,n,r,i,a,o,s){let c=Math.hypot(i-t,a-n,o-r),l=Math.min(.5,c*.06),u=t,d=n,f=r;for(let c=1;c<=6&&e<l1;c++){let p=c/6,m=c===6,h=t+(i-t)*p+(m?0:(this.rand()-.5)*l*2),g=n+(a-n)*p+(m?0:(this.rand()-.5)*l*2),_=r+(o-r)*p+(m?0:(this.rand()-.5)*l*2);this.segment(this.lightningMesh,e++,u,d,f,h,g,_,.05,this.col.set(s).multiplyScalar(1.8)),u=h,d=g,f=_}return e}segment(e,t,n,r,i,a,o,s,c,l){this.v.set(a-n,o-r,s-i);let u=this.v.length();u<1e-4?this.m.makeScale(0,0,0):(this.q.setFromUnitVectors(this.up,this.v.multiplyScalar(1/u)),this.m.compose(this.s.set(n,r,i),this.q,this.v.set(c,c,u))),e.setMatrixAt(t,this.m),e.setColorAt(t,l)}dispose(){this.root.traverse(e=>{let t=e;t.geometry&&t.geometry!==this.bodyGeo&&t.geometry!==this.glowGeo&&t.geometry.dispose(),t.material?.dispose?.()}),this.bodyGeo.dispose(),this.glowGeo.dispose();for(let[e,t]of this.enemyGeos.values())e.dispose(),t.dispose()}},d1=(e,t,n,r,i,a)=>new Bi(e,t,n).translate(r,i,a),f1=(e,t,n,r,i)=>new Hi(e,e,t,10).rotateX(Math.PI/2).translate(n,r,i);function p1(e){switch(e){case H.Gauntlet:return[[d1(.13,.12,.16,0,0,-.06),d1(.1,.1,.18,0,-.01,.1),d1(.14,.04,.05,0,.07,-.13)],[d1(.15,.03,.03,0,.03,-.15),d1(.03,.08,.12,.075,0,-.04),d1(.03,.08,.12,-.075,0,-.04)]];case H.Tally:return[[d1(.05,.07,.22,0,0,-.06),d1(.045,.1,.06,0,-.07,.03)],[d1(.02,.02,.18,0,.045,-.07),f1(.012,.03,0,0,-.18)]];case H.Doorbreaker:return[[f1(.035,.42,0,.02,-.16),f1(.035,.42,0,-.045,-.16),d1(.09,.12,.2,0,-.03,.08),d1(.06,.12,.06,0,-.12,.12)],[d1(.1,.02,.06,0,.065,-.05),d1(.1,.02,.06,0,.065,-.2)]];case H.Buzzhound:return[[d1(.12,.08,.34,0,0,-.06),f1(.06,.12,0,.07,.04),d1(.05,.11,.06,0,-.08,.06)],[new Hi(.11,.11,.015,14).translate(0,.06,-.18),d1(.13,.02,.02,0,.05,.08)]];case H.ArcLance:return[[d1(.08,.09,.38,0,0,-.07),d1(.05,.1,.06,0,-.08,.07),f1(.025,.12,0,0,-.3)],[new Zi(.045,.012,6,14).translate(0,0,-.2),new Zi(.045,.012,6,14).translate(0,0,-.27),d1(.02,.02,.3,0,.055,-.05)]];case H.PrismRail:return[[d1(.07,.08,.56,0,0,-.14),d1(.05,.12,.07,0,-.09,.08),d1(.03,.05,.18,0,.065,.02)],[d1(.012,.012,.5,.04,.02,-.16),d1(.012,.012,.5,-.04,.02,-.16),new qi(.03).translate(0,.1,.02)]];case H.GravityKnot:return[[d1(.1,.1,.26,0,0,-.02),f1(.05,.12,0,.01,-.2),d1(.05,.11,.06,0,-.08,.06)],[new Qi(.035,.012,24,5).translate(0,.01,-.28),new Zi(.06,.01,6,16).translate(0,.01,-.26)]];case H.SwarmHive:return[[d1(.16,.12,.28,0,.02,-.06),d1(.05,.1,.06,0,-.08,.06)],[f1(.02,.04,-.045,.045,-.21),f1(.02,.04,.045,.045,-.21),f1(.02,.04,0,.02,-.21),f1(.02,.04,-.045,-.005,-.21),f1(.02,.04,.045,-.005,-.21)]];case H.ChronoMortar:return[[f1(.06,.3,0,.01,-.1),d1(.05,.11,.06,0,-.08,.06)],[new Zi(.07,.01,6,20).translate(0,.01,-.2),d1(.01,.05,.01,0,.035,-.205),d1(.035,.01,.01,.015,.01,-.205)]];case H.MagnetHarpoon:return[[d1(.05,.06,.5,0,0,-.12),d1(.05,.11,.06,0,-.08,.06),d1(.12,.03,.03,0,0,-.37)],[d1(.02,.06,.03,-.05,.025,-.38),d1(.02,.06,.03,.05,.025,-.38),d1(.012,.012,.4,0,.04,-.12)]];case H.EchoRepeater:return[[d1(.07,.08,.32,0,0,-.07),d1(.045,.12,.05,0,-.08,.04),d1(.03,.09,.04,0,-.07,-.12)],[d1(.005,.07,.2,0,.075,-.05),f1(.015,.05,0,0,-.25)]];case H.DropCannon:return[[d1(.14,.14,.22,0,0,0),new Hi(.1,.06,.14,14).rotateX(-Math.PI/2).translate(0,0,-.18),d1(.05,.11,.06,0,-.1,.06)],[new Zi(.095,.012,6,20).translate(0,0,-.25),new Vi(.035,12).translate(0,0,-.2)]];case H.LastLight:return[[f1(.075,.6,0,.02,-.1),d1(.05,.11,.06,0,-.1,.06)],[new Ui(.06,.16,10).rotateX(-Math.PI/2).translate(0,.02,-.44),new Zi(.08,.01,6,20).translate(0,.02,.15)]];default:return[[d1(.01,.01,.01,0,0,0)],[d1(.01,.01,.01,0,0,0)]]}}var m1=class{root=new Cn;models=new Map;current=-1;recoil=0;raise=0;bobT=0;swayX=0;swayY=0;lastYaw=0;lastPitch=0;tmp=new B;fury=new B(0xff2a2a);tmp2=new B;constructor(){let e=new la({color:3422796,roughness:.35,metalness:.7});for(let t of[...Gl,H.LastLight]){let[n,r]=p1(t),i=new Rr({color:Kl[t].color,toneMapped:!1}),a=()=>{let t=new Cn,a=e=>G_(e.map(e=>e.index?e.toNonIndexed():e));return t.add(new Xr(a(n),e),new Xr(a(r),i)),t},o=a();o.position.set(.2,-.2,-.35);let s={root:o,glow:i};t===H.Tally&&(s.twin=a(),s.twin.position.set(-.4,0,0),o.add(s.twin)),o.visible=!1,this.root.add(o),this.models.set(t,s)}this.root.traverse(e=>e.frustumCulled=!1)}kick(e){this.recoil=Math.min(1,this.recoil+e)}update(e,t,n,r){let i=e.alive?e.switchTo:-1;if(i!==this.current&&(this.current>=0&&(this.models.get(this.current).root.visible=!1),this.current=i,this.raise=1),i<0)return;let a=this.models.get(i);if(!a)return;a.root.visible=!0,a.twin&&(a.twin.visible=e.twin);let o=e.s,s=o.grounded?Math.min(1,Math.hypot(o.vx,o.vz)/10):0;this.bobT+=t*(6+s*6);let c=o.yaw-this.lastYaw;c=Math.atan2(Math.sin(c),Math.cos(c));let l=o.pitch-this.lastPitch;this.lastYaw=o.yaw,this.lastPitch=o.pitch;let u=1-Math.exp(-10*t);this.swayX+=(Math.max(-.04,Math.min(.04,c*.6))-this.swayX)*u,this.swayY+=(Math.max(-.04,Math.min(.04,-l*.6))-this.swayY)*u,this.recoil=Math.max(0,this.recoil-t*6),this.raise=Math.max(0,this.raise-t*5);let d=+!r,f=Math.sin(this.bobT)*.012*s*d,p=Math.abs(Math.cos(this.bobT))*.012*s*d;a.root.position.set(.2+f+this.swayX*d,-.2-p+this.swayY*d-this.raise*.25,-.35+this.recoil*.08*d),a.root.rotation.set(this.recoil*.25*d,0,0);let m=this.tmp.set(Kl[i].color),h=1;e.charge>=0&&(h=1+Math.min(1,e.charge/.6)*2.5),e.beam&&(h=1.5+Math.sin(n*60)*.8),i===H.SwarmHive&&(h=1+e.lockCount*.5),e.modT>0&&e.modWeapon===i&&m.lerp(this.tmp2.set(3866544),.35+.35*Math.sin(n*6)),e.fury>0&&m.lerp(this.fury,.5+.5*Math.sin(n*10)),a.glow.color.copy(m).multiplyScalar(h)}},h1=[`RED`,`BLUE`],g1=e=>{let t=Math.max(0,Math.ceil(e));return`${Math.floor(t/60)}:${String(t%60).padStart(2,`0`)}`},_1=[`0`,`−`,`=`],v1=e=>`#${e.toString(16).padStart(6,`0`)}`,y1=e=>{let t=[`th`,`st`,`nd`,`rd`],n=e%100;return e+(t[(n-20)%10]??t[n]??t[0])},b1=class{onSlot;root;el={};last={};hitT=0;hitKind=``;bannerT=0;subT=0;feed=[];killer=``;killerWeapon=``;seat=()=>null;fightT=0;lastPhase=-1;constructor(e,t){this.onSlot=t;let n=document.createElement(`div`);n.className=`chud`,n.innerHTML=`
      <div class="ch-cross"><div class="ch-reticle"></div><div class="ch-charge"></div><div class="ch-beat"></div><div class="ch-locks"></div><div class="ch-hit"><i></i><i></i><i></i><i></i></div></div>
      <div class="ch-hurt"></div>
      <div class="ch-vitals">
        <div class="ch-hp"><b></b><div class="bar"><div></div></div></div>
        <div class="ch-ar"><b></b><div class="bar"><div></div></div></div>
        <div class="ch-pu"></div>
      </div>
      <div class="ch-weapon"><div class="ch-ammo"></div><div class="ch-wname"></div><div class="ch-slots"></div></div>
      <div class="ch-score"></div>
      <div class="ch-feed"></div>
      <div class="ch-banner"></div>
      <div class="ch-sub"></div>
      <div class="ch-status"></div>
      <div class="ch-dead"><div class="ch-dead-by"></div><div class="ch-dead-hint">Press fire to respawn</div></div>
      <div class="ch-board"></div>
      <div class="ch-match"><div class="ch-clock"></div><div class="ch-teams"></div><div class="ch-hype"><div class="bar"><div></div></div><span></span></div></div>
      <div class="ch-count"></div>
      <div class="ch-results"></div>
      <div class="ch-mod"></div>
      <div class="ch-muts"></div>
      <div class="ch-remix"></div>
      <div class="ch-white"></div>`,e.appendChild(n),this.root=n;for(let e of`cross.reticle.charge.hit.hurt.hp.ar.pu.ammo.wname.slots.score.feed.banner.sub.status.dead.dead-by.board.match.clock.teams.hype.count.results.beat.locks.mod.white.muts.remix`.split(`.`))this.el[e]=n.querySelector(`.ch-${e}`);this.el.slots.addEventListener(`pointerdown`,e=>{let t=e.target.closest(`[data-slot]`);t&&(e.preventDefault(),e.stopPropagation(),this.onSlot(Number(t.dataset.slot)))})}setMutators(e){this.el.muts.textContent=e.join(` · `)}setRemix(e){let t=e<0?``:e<.05?`REMIX`:`REMIX IN ${Math.ceil(e)}`;this.set(`remix`,t,()=>{this.el.remix.textContent=t,this.el.remix.classList.toggle(`on`,t!==``)})}whiteOut(e){let t=e.toFixed(2);this.set(`white`,t,()=>this.el.white.style.opacity=t)}setVisible(e){this.root.style.display=e?``:`none`}set(e,t,n){this.last[e]!==t&&(this.last[e]=t,n())}banner(e){let t=e.voice===`callout`?this.el.banner:this.el.sub;t.textContent=e.text,t.classList.remove(`show`),t.offsetWidth,t.classList.add(`show`),e.voice===`callout`?this.bannerT=1.6:this.subT=3.2}onEvent(e,t,n){if(e.type===W.Taunt){let n=t.fighters[e.a],r=n?this.seat(n.id)?.taunts[e.value]:void 0;n&&r&&(this.feed.unshift({html:`<div class="taunt"><span style="color:${v1(Q_(n))}">${n.name}</span> “${r}”</div>`,t:4}),this.feed.length>5&&(this.feed.length=5),this.last.feed=``)}else if(e.type===W.Hit&&e.a===n&&e.b!==n)this.hitT=.18,this.hitKind!==`frag`&&(this.hitKind=e.flags&tu.Head?`head`:`hit`);else if(e.type===W.Frag){let r=e.a>=0?t.fighters[e.a]:null,i=t.fighters[e.b],a=e=>`<span style="color:${v1(Q_(e))}">${e.id===n?`YOU`:e.name}</span>`,o=Kl[e.weapon]?.icon??``;e.flags&tu.Telefrag?o=`TELEFRAG`:e.flags&tu.Env&&(o=r&&r!==i?`KNOCK-OFF`:`FELL`),e.flags&tu.Head&&(o+=` ◎`),e.flags&tu.Air&&(o+=` ✈`);let s=r&&r!==i?`${a(r)} <i>${o}</i> ${a(i)}`:`${a(i)} <i>${o}</i>`;this.feed.unshift({html:`<div class="${e.a===n||e.b===n?`me`:``}">${s}</div>`,t:5}),this.feed.length>5&&(this.feed.length=5),this.last.feed=``,e.a===n&&e.b!==n&&(this.hitT=.4,this.hitKind=`frag`),e.b===n&&(this.killer=r&&r!==i?r.name:``,this.killerWeapon=e.flags&tu.Telefrag?`a telefrag`:e.flags&tu.Env?r&&r!==i?`a knock-off`:`gravity`:Kl[e.weapon]?.name??``)}}update(e,t,n,r){let i=e.t,a=Math.max(0,Math.ceil(t.s.health));this.set(`hp`,String(a),()=>{this.el.hp.querySelector(`b`).textContent=String(a),this.el.hp.querySelector(`.bar div`).style.width=`${Math.min(100,a/i.overchargeMax*100)}%`,this.el.hp.classList.toggle(`low`,a<=30),this.el.hp.classList.toggle(`over`,a>i.maxHealth)});let o=Math.ceil(t.armor);this.set(`ar`,String(o),()=>{this.el.ar.querySelector(`b`).textContent=String(o),this.el.ar.querySelector(`.bar div`).style.width=`${o/i.maxArmor*100}%`});let s=[];t.fury>0&&s.push(`<span class="fury">${Zl[0]} ${Math.ceil(t.fury)}</span>`),t.cloak>0&&s.push(`<span class="cloak">${Zl[1]} ${Math.ceil(t.cloak)}</span>`),t.jet>0&&s.push(`<span class="jet">${Zl[2]} ${Math.ceil(t.jet)} · ${t.s.airJumps}</span>`);let c=s.join(``);this.set(`pu`,c,()=>this.el.pu.innerHTML=c);let l=t.switchTo,u=Kl[l],d=u&&u.maxAmmo?String(Math.floor(t.ammo[l])):`∞`;this.set(`ammo`,d,()=>this.el.ammo.textContent=d);let f=u?`${u.name}${l===2&&t.twin?` ×2`:``}`:``;this.set(`wname`,f,()=>{this.el.wname.textContent=f,this.el.wname.style.color=u?v1(u.color):``});let p=(t.owned&1<<H.LastLight?[...Gl,H.LastLight]:Gl).map(e=>{let n=!!(t.owned&1<<e),r=Kl[e],i=r.maxAmmo&&e!==H.LastLight?Math.floor(t.ammo[e]):``,a=e<=9?String(e):_1[e-10]??`★`;return`<div data-slot="${e}" class="${n?`own`:``} ${e===l?`cur`:``}" style="--c:${v1(r.color)}"><b>${a}</b><small>${n?i:``}</small></div>`}).join(``);this.set(`slots`,p,()=>this.el.slots.innerHTML=p);let m=u?.crosshair??`dot`;this.set(`cross`,m,()=>this.el.reticle.dataset.style=m);let h=l===H.PrismRail?i.rail.chargeTime:l===H.DropCannon?i.drop.chargeBeats*e.beatLen:l===H.SwarmHive?1e9:i.gauntlet.chargeTime,g=t.charge>=0?Math.min(1,t.charge/h):0,_=g.toFixed(2);this.set(`charge`,_,()=>{this.el.charge.style.setProperty(`--p`,`${g*360}deg`),this.el.charge.classList.toggle(`on`,g>0),this.el.charge.classList.toggle(`full`,g>=1)});let v=l===H.DropCannon&&t.alive&&jm(e)?`1`:``;this.set(`beat`,v,()=>this.el.beat.classList.toggle(`on`,v===`1`));let y=l===H.SwarmHive&&t.charge>=0?`◆`.repeat(t.lockCount)+`◇`.repeat(Math.max(0,i.swarm.maxLocks-t.lockCount)):``;this.set(`locks`,y,()=>this.el.locks.textContent=y);let b=``;t.modT>0&&(b=`OVERCLOCK ${Jl[Math.log2(t.modMask)|0]??``} · ${Kl[t.modWeapon]?.icon??``} ${Math.ceil(t.modT)}`);let x=[];for(let e=0;e<t.perm.length;e++)t.perm[e]>0&&x.push(`${Jl[e]}${t.perm[e]>1?` ×`+t.perm[e]:``}`);x.length&&(b+=`${b?`  |  `:``}${x.join(` · `)}`),t.warhead>=0&&(b=`GUIDING LAST LIGHT · FIRE TO DETONATE`),this.set(`mod`,b,()=>this.el.mod.textContent=b),this.hitT=Math.max(0,this.hitT-n);let S=this.hitT>0?this.hitKind:``;S||(this.hitKind=``),this.set(`hit`,S,()=>this.el.hit.className=`ch-hit ${S}`);let C=t.hurtT>0&&t.alive;if(C){let e=Math.sin(t.s.yaw),n=Math.cos(t.s.yaw),r=-t.hurtX*e-t.hurtZ*n,i=t.hurtX*n-t.hurtZ*e,a=Math.atan2(i,r);this.el.hurt.style.transform=`rotate(${a*180/Math.PI}deg)`}this.el.hurt.style.opacity=C?String(Math.min(1,t.hurtT*1.5)):`0`;let w=e.fighters.slice().sort((e,t)=>t.frags-e.frags||e.deaths-t.deaths||e.id-t.id),T=w.indexOf(t)+1,E=w[0],D=`<b>${t.frags}</b> FRAGS · ${y1(T)} of ${e.fighters.length}${E===t?` · LEADING`:` · <span style="color:${v1(Q_(E))}">${E.name}</span> ${E.frags}`}`;this.set(`score`,D,()=>this.el.score.innerHTML=D);let O=e.fighters.some(e=>e.markT>0&&e.markBy===t.id),k=t.alive?Im(e,t.s.x,t.s.y+1,t.s.z):-1,A=t.protectT>0&&t.alive?`SPAWN PROTECTED`:t.freezeT>0?`FROZEN`:k===eu.SlowDome?`SLOW TIME`:k===eu.HasteDome?`HASTE`:O?`TARGET MARKED`:t.echo.active?`ECHO LIVE`:``;this.set(`status`,A,()=>this.el.status.textContent=A);for(let e of this.feed)e.t-=n;let j=this.feed.length;this.feed=this.feed.filter(e=>e.t>0),j!==this.feed.length&&(this.last.feed=``);let ee=this.feed.map(e=>e.html).join(``);this.set(`feed`,ee,()=>this.el.feed.innerHTML=ee),this.bannerT-=n,this.subT-=n,this.bannerT<=0&&this.el.banner.classList.remove(`show`),this.subT<=0&&this.el.sub.classList.remove(`show`);let M=!t.alive,te=this.killer?`FRAGGED BY <b>${this.killer}</b>${this.killerWeapon?` · ${this.killerWeapon}`:``}`:`FRAGGED${this.killerWeapon?` BY ${this.killerWeapon.toUpperCase()}`:``}`,ne=M?`${te}|${t.deadT>=i.respawnDelay}`:``;if(this.set(`dead`,ne,()=>{this.el.dead.classList.toggle(`show`,M),this.el[`dead-by`].innerHTML=te,this.el.dead.classList.toggle(`ready`,t.deadT>=i.respawnDelay)}),this.root.classList.toggle(`dead`,M),this.el.board.classList.toggle(`show`,r),r){let e=this.table(w,t,!0);this.set(`board`,e,()=>this.el.board.innerHTML=e)}}table(e,t,n){let r=e.map((e,r)=>{let i=this.seat(e.id),a=i?`<small>${i.role} · T${i.tier}</small>`:``,o=e.team>=0?`<td style="color:${v1(Q_(e))}">${h1[e.team]}</td>`:``;return`<tr class="${e===t?`me`:``}"><td>${r+1}</td><td style="color:${v1(Q_(e))}">${e.name} ${a}</td>${o}<td>${e.frags}</td><td>${e.deaths}</td>${n?`<td>${e.streak}</td>`:``}</tr>`}).join(``);return`<table><tr><th></th><th>CONTESTANT</th>${e.some(e=>e.team>=0)?`<th>TEAM</th>`:``}<th>FRAGS</th><th>DEATHS</th>${n?`<th>STREAK</th>`:``}</tr>${r}</table>`}updateMatch(e,t,n,r){let i=e.limits,a;a=e.phase===Hh.Warmup?`GET READY`:e.phase===Hh.Over?`MATCH OVER`:`${i.timeLimit>0?g1(e.remaining):g1(e.time)}${i.fragLimit>0?` · FIRST TO ${i.fragLimit}`:``}`,this.set(`clock`,a,()=>this.el.clock.textContent=a);let o=e.team?`<span class="t0 ${n.team===0?`mine`:``}">${h1[0]} ${e.teamScores[0]}</span><span class="t1 ${n.team===1?`mine`:``}">${e.teamScores[1]} ${h1[1]}</span>`:``;this.set(`teams`,o,()=>this.el.teams.innerHTML=o);let s=e.spectacle>=0,c=s?e.spectacleT/e.t.hype.spectacleTime*100:e.hype,l=`${s?e.spectacle:-1}|${Math.round(c)}|${e.t.hype.enabled}`;this.set(`hype`,l,()=>{this.el.hype.style.display=e.t.hype.enabled?``:`none`,this.el.hype.querySelector(`.bar div`).style.width=`${c}%`,this.el.hype.querySelector(`span`).textContent=s?`${Wh[e.spectacle]} ${Math.ceil(e.spectacleT)}`:`HYPE`,this.el.hype.classList.toggle(`spect`,s),this.el.hype.classList.toggle(`hot`,!s&&e.hype>=75)}),e.phase!==this.lastPhase&&(e.phase===Hh.Live&&this.lastPhase===Hh.Warmup&&(this.fightT=.9),this.lastPhase=e.phase),this.fightT=Math.max(0,this.fightT-r);let u=e.phase===Hh.Warmup?String(Math.max(1,Math.ceil(e.t.warmup-e.phaseT))):this.fightT>0?`FIGHT`:``;this.set(`count`,u,()=>{this.el.count.textContent=u,this.el.count.classList.remove(`pop`),this.el.count.offsetWidth,u&&this.el.count.classList.add(`pop`)});let d=e.phase===Hh.Over,f=d&&e.phaseT>=2,p=``;if(d){let r=e.standings(t).map(e=>t.fighters[e]),i;i=e.team?e.winner<0?`DRAW`:`${h1[e.winner]} TEAM WINS${n.team===e.winner?` · VICTORY`:``}`:e.winner<0?`DRAW`:e.winner===n.id?`VICTORY`:`${t.fighters[e.winner].name} WINS`;let a=r.indexOf(n)+1,o=e.team?`${h1[0]} ${e.teamScores[0]} · ${e.teamScores[1]} ${h1[1]}`:`You placed ${y1(a)} of ${r.length}`;p=`<h1>${i}</h1><h2>${o}</h2>${this.table(r,n,!1)}<div class="hint">${f?`FIRE / ENTER: REMATCH · G: NEW ARENA`:``}</div>`}this.set(`results`,p,()=>{this.el.results.innerHTML=p,this.el.results.classList.toggle(`show`,d)}),this.root.classList.toggle(`over`,d)}};function x1(e){let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)/4294967296*2-1)}function S1(e){return(e.delay??0)+(e.attack??0)+(e.sustain??0)+e.decay}function C1(e,t){let n=Math.max(...e.voices.map(S1)),r=Math.max(1,Math.ceil(n*t)),i=new Float32Array(r),a=1;for(let n of e.voices)w1(n,t,i,a++);let o=e.volume??1,s=0;for(let e=0;e<r;e++)s=Math.max(s,Math.abs(i[e]));let c=s>1?1/s:1;for(let e=0;e<r;e++)i[e]=i[e]*c*o;if(e.loop){let e=Math.floor(r*.15);for(let t=0;t<e;t++){let n=t/e;i[t]=i[t]*n+i[r-e+t]*(1-n)}return i.subarray(0,r-e)}return i}function w1(e,t,n,r){let i=x1(r*7919),a=Math.floor((e.delay??0)*t),o=e.attack??.002,s=e.sustain??0,c=e.decay,l=o+s+c,u=Math.floor(l*t),d=e.freq,f=e.freqEnd??e.freq,p=e.volume??1,m=e.duty??.5,h=0,g=0,_=0,v=0,y=0,b=0;for(let r=0;r<u&&a+r<n.length;r++){let u=r/t,x=u/l,S=d*(f/d)**+x;e.vibratoHz&&(S*=1+Math.sin(u*Math.PI*2*e.vibratoHz)*(e.vibratoDepth??.05)),h+=S/t,h>=1&&(h-=Math.floor(h));let C;switch(e.wave){case`square`:C=h<m?1:-1;break;case`saw`:C=h*2-1;break;case`sine`:C=Math.sin(h*Math.PI*2);break;case`triangle`:C=h<.5?h*4-1:3-h*4;break;case`noise`:b+=S/t,b>=1&&(b-=Math.floor(b),y=i()),C=y}let w;if(w=u<o?u/o:u<o+s?1:Math.max(0,1-(u-o-s)/c),w*=w,C*=w*p,e.lowpass){let n=e.lowpass*((e.lowpassEnd??e.lowpass)/e.lowpass)**+x,r=1-Math.exp(-2*Math.PI*n/t);g+=(C-g)*r,C=g}if(e.highpass){let n=1/(2*Math.PI*e.highpass);v=n/(n+1/t)*(v+C-_),_=C,C=v}n[a+r]=n[a+r]+C*.5}}var T1={gauntlet:{voices:[{wave:`noise`,freq:900,decay:.12,lowpass:900,lowpassEnd:200},{wave:`sine`,freq:140,freqEnd:60,decay:.14}]},gauntletCharged:{voices:[{wave:`noise`,freq:2e3,decay:.25,lowpass:3e3,lowpassEnd:300},{wave:`sine`,freq:110,freqEnd:40,decay:.3,volume:1.4}]},floorLaunch:{voices:[{wave:`sine`,freq:90,freqEnd:300,decay:.3,volume:1.2},{wave:`noise`,freq:1500,decay:.2,lowpass:1200}]},tally:{voices:[{wave:`square`,freq:1100,freqEnd:520,decay:.07,duty:.3,volume:.6},{wave:`sine`,freq:2200,freqEnd:1400,decay:.04,volume:.4}]},tallyBurst:{voices:[{wave:`square`,freq:1500,freqEnd:700,decay:.06,duty:.2,volume:.6},{wave:`triangle`,freq:3e3,decay:.05,volume:.3}]},shotgun:{voices:[{wave:`noise`,freq:4e3,decay:.32,lowpass:5e3,lowpassEnd:400,volume:1.3},{wave:`sine`,freq:95,freqEnd:45,decay:.25,volume:1.3}]},slug:{voices:[{wave:`noise`,freq:6e3,decay:.08,highpass:800},{wave:`square`,freq:220,freqEnd:80,decay:.18,duty:.2},{wave:`sine`,freq:3e3,freqEnd:2400,delay:.05,decay:.2,volume:.25}]},saw:{voices:[{wave:`saw`,freq:300,freqEnd:700,decay:.22,lowpass:2500,volume:.7},{wave:`noise`,freq:3e3,decay:.12,highpass:1500,volume:.4}]},sawBounce:{voices:[{wave:`triangle`,freq:2600,freqEnd:1800,decay:.09,volume:.5},{wave:`square`,freq:5200,decay:.03,duty:.1,volume:.2}]},shieldLoop:{voices:[{wave:`saw`,freq:180,sustain:.5,decay:.01,lowpass:1600,volume:.6,vibratoHz:30,vibratoDepth:.06}],loop:!0,volume:.5},arcLoop:{voices:[{wave:`saw`,freq:110,sustain:.6,decay:.01,lowpass:2200,volume:.6,vibratoHz:17,vibratoDepth:.1},{wave:`noise`,freq:6e3,sustain:.6,decay:.01,highpass:2e3,volume:.5}],loop:!0,volume:.6},crowd:{voices:[{wave:`noise`,freq:900,sustain:2,decay:.01,lowpass:1400,highpass:250,volume:.6,vibratoHz:.7,vibratoDepth:.3}],loop:!0,volume:.5},arcOrb:{voices:[{wave:`sine`,freq:300,freqEnd:700,decay:.3,vibratoHz:25,vibratoDepth:.08}]},arcBoom:{voices:[{wave:`noise`,freq:2500,decay:.45,lowpass:3e3,lowpassEnd:300,volume:1.2},{wave:`saw`,freq:160,freqEnd:50,decay:.4,lowpass:900}]},overload:{voices:[{wave:`noise`,freq:7e3,sustain:.3,decay:1.2,highpass:1200,volume:1},{wave:`saw`,freq:70,freqEnd:40,sustain:.4,decay:1,lowpass:600,volume:1.2},{wave:`square`,freq:880,freqEnd:220,decay:.6,duty:.15,volume:.3}]},railCharge:{voices:[{wave:`sine`,freq:300,freqEnd:1400,attack:.05,sustain:.45,decay:.1,volume:.35,vibratoHz:40,vibratoDepth:.02}]},rail:{voices:[{wave:`sine`,freq:160,freqEnd:50,decay:.5,volume:1.4},{wave:`noise`,freq:9e3,decay:.2,highpass:3e3,volume:.6},{wave:`triangle`,freq:2600,freqEnd:2900,decay:.6,volume:.25,delay:.02}]},knot:{voices:[{wave:`sine`,freq:520,freqEnd:180,decay:.22,volume:.7,vibratoHz:12,vibratoDepth:.08},{wave:`noise`,freq:1200,decay:.08,lowpass:1500,volume:.3}]},knotOpen:{voices:[{wave:`saw`,freq:60,freqEnd:30,sustain:.3,decay:.6,lowpass:500,volume:1.2},{wave:`sine`,freq:900,freqEnd:120,decay:.5,volume:.4}]},knotBurst:{voices:[{wave:`noise`,freq:3e3,decay:.4,lowpass:2500,lowpassEnd:200,volume:1.2},{wave:`sine`,freq:60,freqEnd:180,decay:.3,volume:1.2}]},rocket:{voices:[{wave:`noise`,freq:2e3,decay:.18,lowpass:2500,lowpassEnd:600,volume:.6},{wave:`saw`,freq:240,freqEnd:90,decay:.16,lowpass:1200,volume:.4}]},lock:{voices:[{wave:`square`,freq:1760,decay:.05,duty:.25,volume:.35}]},mortar:{voices:[{wave:`sine`,freq:180,freqEnd:90,decay:.2,volume:.9},{wave:`noise`,freq:1500,decay:.1,lowpass:1200,volume:.4}]},dome:{voices:[{wave:`triangle`,freq:880,freqEnd:220,decay:.8,volume:.4,vibratoHz:6,vibratoDepth:.05},{wave:`sine`,freq:110,decay:.6,volume:.6}]},haste:{voices:[{wave:`triangle`,freq:220,freqEnd:1320,decay:.6,volume:.4},{wave:`sine`,freq:110,freqEnd:220,decay:.5,volume:.5}]},hook:{voices:[{wave:`square`,freq:600,freqEnd:1800,decay:.1,duty:.15,volume:.4},{wave:`noise`,freq:4e3,decay:.06,highpass:2e3,volume:.3}]},yank:{voices:[{wave:`saw`,freq:900,freqEnd:140,decay:.25,lowpass:2500,volume:.7}]},echo:{voices:[{wave:`square`,freq:880,freqEnd:760,decay:.05,duty:.4,volume:.45},{wave:`noise`,freq:6e3,decay:.03,highpass:3e3,volume:.25}]},echoCast:{voices:[0,1,2].map(e=>({wave:`triangle`,freq:660*1.5**e,decay:.35,delay:e*.08,volume:.35/(e+1)}))},drop:{voices:[{wave:`sine`,freq:70,freqEnd:35,decay:.35,volume:1.4},{wave:`noise`,freq:1800,decay:.15,lowpass:1400,volume:.7}]},dropOnBeat:{voices:[{wave:`sine`,freq:55,freqEnd:30,decay:.5,volume:1.6},{wave:`noise`,freq:2400,decay:.2,lowpass:2e3,volume:.8},{wave:`square`,freq:1320,decay:.12,duty:.3,volume:.25}]},superLaunch:{voices:[{wave:`noise`,freq:2e3,sustain:.5,decay:.6,lowpass:1800,volume:1},{wave:`saw`,freq:80,freqEnd:160,sustain:.4,decay:.4,lowpass:900,volume:.8}]},superBoom:{voices:[{wave:`noise`,freq:6e3,sustain:.4,decay:1.8,lowpass:5e3,lowpassEnd:120,volume:1.6},{wave:`sine`,freq:50,freqEnd:22,sustain:.3,decay:1.6,volume:1.8}]},crate:{voices:[392,523,659,784,1047].map((e,t)=>({wave:`square`,freq:e,decay:.15,delay:t*.035,duty:.3,volume:.35}))},mKick:{voices:[{wave:`sine`,freq:150,freqEnd:45,decay:.32,volume:1.4},{wave:`noise`,freq:4e3,decay:.012,highpass:1500,volume:.25}]},mKickDrop:{voices:[{wave:`sine`,freq:170,freqEnd:38,decay:.45,volume:1.6},{wave:`square`,freq:90,freqEnd:40,decay:.08,duty:.5,lowpass:800,volume:.5}]},mClap:{voices:[0,1,2].map(e=>({wave:`noise`,freq:2e3,decay:e===2?.16:.012,delay:e*.011,lowpass:3200,highpass:900,volume:.6}))},mHat:{voices:[{wave:`noise`,freq:9e3,decay:.035,highpass:7e3,volume:.35}]},mOpenHat:{voices:[{wave:`noise`,freq:9e3,decay:.16,highpass:6500,volume:.3}]},mBass:{voices:[{wave:`saw`,freq:55,attack:.004,decay:.22,lowpass:420,lowpassEnd:160,volume:.9},{wave:`sine`,freq:55,decay:.22,volume:.7}]},mBassDrop:{voices:[{wave:`saw`,freq:55,attack:.004,sustain:.08,decay:.2,lowpass:1600,lowpassEnd:250,volume:1},{wave:`square`,freq:55.4,decay:.28,duty:.3,lowpass:900,volume:.6},{wave:`sine`,freq:55,decay:.3,volume:.8}]},mPad:{voices:[{wave:`saw`,freq:220,attack:.35,sustain:1.1,decay:.9,lowpass:900,lowpassEnd:500,vibratoHz:4.5,vibratoDepth:.003,volume:.35},{wave:`saw`,freq:220.9,attack:.35,sustain:1.1,decay:.9,lowpass:900,volume:.3}]},mArp:{voices:[{wave:`square`,freq:440,decay:.12,duty:.25,lowpass:3e3,lowpassEnd:900,volume:.35}]},mLead:{voices:[{wave:`saw`,freq:440,attack:.005,sustain:.1,decay:.25,lowpass:4200,lowpassEnd:1200,volume:.45},{wave:`saw`,freq:442.5,sustain:.1,decay:.25,lowpass:3500,volume:.35}]},mRiser:{voices:[{wave:`noise`,freq:3e3,attack:1.8,decay:.15,lowpass:600,lowpassEnd:9e3,volume:.6}]},remixWarn:{voices:[0,1,2].map(e=>({wave:`square`,freq:440,decay:.12,delay:e*.22,duty:.5,volume:.4}))},remix:{voices:[{wave:`saw`,freq:55,freqEnd:110,sustain:.8,decay:.5,lowpass:600,volume:1},{wave:`noise`,freq:900,sustain:.8,decay:.4,lowpass:700,volume:.6}]},thunder:{voices:[{wave:`noise`,freq:8e3,decay:.08,highpass:3e3,volume:1.2},{wave:`noise`,freq:3e3,sustain:.2,decay:1.4,lowpass:2500,lowpassEnd:150,volume:1.4},{wave:`sine`,freq:60,freqEnd:30,decay:1.2,volume:1.2}]},shard:{voices:[{wave:`triangle`,freq:1800,freqEnd:2600,decay:.12,volume:.5}]},split:{voices:[0,1,2,3,4].map(e=>({wave:`triangle`,freq:1320*1.26**e,decay:.5,delay:e*.025,volume:.35}))},parry:{voices:[{wave:`square`,freq:700,freqEnd:1600,decay:.12,duty:.25,volume:.6},{wave:`noise`,freq:5e3,decay:.08,highpass:2e3,volume:.4}]},block:{voices:[{wave:`noise`,freq:3e3,decay:.08,highpass:1500,volume:.6},{wave:`triangle`,freq:1900,decay:.08,volume:.4}]},dry:{voices:[{wave:`square`,freq:1800,decay:.025,duty:.1,volume:.4}]},switch:{voices:[{wave:`noise`,freq:2500,decay:.05,highpass:1e3,volume:.4},{wave:`square`,freq:400,decay:.03,delay:.06,duty:.2,volume:.3}]},impact:{voices:[{wave:`noise`,freq:4e3,decay:.06,highpass:600,volume:.5}]},hit:{voices:[{wave:`sine`,freq:1500,decay:.045,volume:.6}]},hitHead:{voices:[{wave:`sine`,freq:2100,decay:.04,volume:.6},{wave:`sine`,freq:2800,decay:.05,delay:.045,volume:.6}]},fragMarker:{voices:[{wave:`sine`,freq:180,freqEnd:90,decay:.18,volume:1},{wave:`triangle`,freq:1760,decay:.3,delay:.03,volume:.4},{wave:`triangle`,freq:2640,decay:.3,delay:.08,volume:.3}]},hurt:{voices:[{wave:`noise`,freq:800,decay:.12,lowpass:900,volume:.6},{wave:`sine`,freq:90,decay:.1}]},death:{voices:[{wave:`saw`,freq:400,freqEnd:40,decay:.7,lowpass:2e3,lowpassEnd:200,volume:.9}]},shatter:{voices:[{wave:`noise`,freq:9e3,decay:.4,highpass:2500,volume:.6},{wave:`triangle`,freq:1200,freqEnd:300,decay:.35,volume:.3}]},respawn:{voices:[{wave:`sine`,freq:200,freqEnd:900,decay:.4,volume:.6},{wave:`noise`,freq:3e3,decay:.3,highpass:2e3,volume:.2}]},health:{voices:[523,659,784].map((e,t)=>({wave:`triangle`,freq:e,decay:.12,delay:t*.05,volume:.6}))},mega:{voices:[523,659,784,1047].map((e,t)=>({wave:`square`,freq:e,decay:.2,delay:t*.06,duty:.25,volume:.45}))},armor:{voices:[{wave:`square`,freq:330,freqEnd:660,decay:.2,duty:.2,volume:.5},{wave:`noise`,freq:6e3,decay:.1,highpass:3e3,volume:.25}]},ammo:{voices:[{wave:`noise`,freq:2500,decay:.05,highpass:900,volume:.5},{wave:`noise`,freq:2e3,decay:.06,delay:.08,highpass:900,volume:.5}]},weapon:{voices:[{wave:`noise`,freq:2e3,decay:.07,highpass:700,volume:.6},{wave:`square`,freq:220,decay:.08,delay:.09,duty:.3,volume:.5},{wave:`triangle`,freq:880,decay:.2,delay:.12,volume:.4}]},powerup:{voices:[262,330,392,523,659].map((e,t)=>({wave:`saw`,freq:e,sustain:.1,decay:.4,delay:t*.04,lowpass:3e3,volume:.35}))},jump:{voices:[{wave:`sine`,freq:220,freqEnd:420,decay:.08,volume:.25}]},land:{voices:[{wave:`noise`,freq:600,decay:.08,lowpass:500,volume:.5}]},dodge:{voices:[{wave:`noise`,freq:3e3,decay:.16,lowpass:4e3,lowpassEnd:800,volume:.45}]},pad:{voices:[{wave:`sine`,freq:140,freqEnd:600,decay:.3,volume:.6},{wave:`triangle`,freq:600,freqEnd:1200,decay:.2,volume:.2}]},teleport:{voices:[{wave:`saw`,freq:1800,freqEnd:120,decay:.3,lowpass:3e3,volume:.5}]},step:{voices:[{wave:`noise`,freq:1200,decay:.05,lowpass:900,volume:.6},{wave:`sine`,freq:75,decay:.05,volume:.6}]},squelch:{voices:[{wave:`noise`,freq:8e3,decay:.14,highpass:1500,lowpass:4e3,volume:.5},{wave:`square`,freq:1400,decay:.05,duty:.5,volume:.15}]}},E1={master:.8,sfx:.8,announcer:1,voice:!0,music:.45},D1=class{t;hrtf;ctx=null;master;sfx;music;buffers=new Map;lastPlay=new Map;constructor(e,t){this.t=e,this.hrtf=t;let n=()=>{this.ensure(),this.ctx?.resume()};for(let e of[`pointerdown`,`keydown`,`touchstart`,`gamepadconnected`])window.addEventListener(e,n,{passive:!0})}ensure(){if(this.ctx)return!0;let e=window.AudioContext??window.webkitAudioContext;if(!e)return!1;let t=new e;this.ctx=t,this.master=t.createGain(),this.master.connect(t.destination),this.sfx=t.createGain(),this.sfx.connect(this.master),this.music=t.createGain(),this.music.connect(this.master);for(let[e,n]of Object.entries(T1)){let r=C1(n,t.sampleRate),i=t.createBuffer(1,r.length,t.sampleRate);i.copyToChannel(new Float32Array(r),0),this.buffers.set(e,i)}return!0}get running(){return this.ctx?.state===`running`}listener(e,t,n,r,i){let a=this.ctx;if(!a)return;this.master.gain.value=this.t.master,this.sfx.gain.value=this.t.sfx,this.music.gain.value=this.t.music;let o=a.listener,s=Math.cos(i),c=-Math.sin(r)*s,l=Math.sin(i),u=-Math.cos(r)*s;o.positionX?(o.positionX.value=e,o.positionY.value=t,o.positionZ.value=n,o.forwardX.value=c,o.forwardY.value=l,o.forwardZ.value=u,o.upX.value=0,o.upY.value=1,o.upZ.value=0):(o.setPosition(e,t,n),o.setOrientation(c,l,u,0,1,0))}panner(e,t,n){let r=this.ctx.createPanner();return r.panningModel=this.hrtf?`HRTF`:`equalpower`,r.distanceModel=`inverse`,r.refDistance=4,r.maxDistance=120,r.rolloffFactor=1.2,r.positionX.value=e,r.positionY.value=t,r.positionZ.value=n,r}play(e,t=1,n=1,r){let i=this.ctx;if(!i||i.state!==`running`)return;let a=this.buffers.get(e);if(!a)return;let o=i.currentTime;if(o-(this.lastPlay.get(e)??-1)<.025)return;this.lastPlay.set(e,o);let s=i.createBufferSource();s.buffer=a,s.playbackRate.value=n;let c=i.createGain();if(c.gain.value=t,s.connect(c),r){let e=this.panner(r.x,r.y,r.z);c.connect(e),e.connect(this.sfx)}else c.connect(this.sfx);s.start()}playAt(e,t,n=1,r=1){let i=this.ctx;if(!i||i.state!==`running`||this.t.music<=0)return;let a=this.buffers.get(e);if(!a)return;let o=i.createBufferSource();o.buffer=a,o.playbackRate.value=r;let s=i.createGain();s.gain.value=n,o.connect(s),s.connect(this.music),o.start(Math.max(t,i.currentTime))}loop(e,t=1,n){let r=this.ctx;if(!r||r.state!==`running`)return null;let i=this.buffers.get(e);if(!i)return null;let a=r.createBufferSource();a.buffer=i,a.loop=!0;let o=r.createGain();o.gain.value=t,a.connect(o);let s=null;return n?(s=this.panner(n.x,n.y,n.z),o.connect(s),s.connect(this.sfx)):o.connect(this.sfx),a.start(),{source:a,gain:o,panner:s}}moveLoop(e,t,n,r){e.panner&&(e.panner.positionX.value=t,e.panner.positionY.value=n,e.panner.positionZ.value=r)}stopLoop(e){e&&this.ctx&&(e.gain.gain.setTargetAtTime(0,this.ctx.currentTime,.02),e.source.stop(this.ctx.currentTime+.1))}},O1={2:`DOUBLE TAP`,3:`HAT TRICK`,4:`OVERCLOCKED`},k1={5:`ON A TEAR`,10:`UNTOUCHABLE`,15:`APEX`,20:`MYTHIC`};function A1(e,t){if(e.type===W.Spectacle)return e.flags&1?[{text:N1[e.value]??`SPECTACLE`,voice:`callout`,priority:5},{text:P1[e.value]??`The crowd demands more.`,voice:`foreman`,priority:0}]:[{text:`The Foreman restores standard conditions.`,voice:`foreman`,priority:0}];if(e.type===W.MatchPhase)return e.value===2?[{text:!(e.flags&1)&&e.a===t?`The Foreman declares you champion of this spire.`:`The Foreman calls time. Contestants, stand down.`,voice:`foreman`,priority:0}]:[];if(e.type===W.Super)return e.value===0?[{text:`LAST LIGHT`,voice:`callout`,priority:5},{text:`The Foreman has lit the Last Light. Middle of the map.`,voice:`foreman`,priority:0}]:e.value===1?[{text:e.a===t?`You carry the Last Light. Make it count.`:`A contestant holds the Last Light. Find cover.`,voice:`foreman`,priority:0}]:e.value===2&&e.a!==t?[{text:`INCOMING`,voice:`callout`,priority:4}]:[];if(e.type===W.Mutator)return e.value===7?[{text:`MIRROR: ${Kl[e.weapon]?.name.toUpperCase()??``}`,voice:`callout`,priority:3}]:e.value===5?[{text:`THE FLOOR IS LAVA`,voice:`callout`,priority:4},{text:`The Foreman has opened the furnace. Seek higher ground.`,voice:`foreman`,priority:0}]:[];if(e.type===W.Remix)return e.value===0?[{text:`REMIX IN ${Math.round(e.x)}`,voice:`callout`,priority:3},{text:`The Foreman is rearranging the furniture.`,voice:`foreman`,priority:0}]:[{text:`REMIX`,voice:`callout`,priority:3}];if(e.type===W.Gauntlet){switch(e.value){case 0:return e.weapon>0?[{text:`ROOM ${e.weapon+1}`,voice:`callout`,priority:2}]:[{text:`Run the Gauntlet. The clock is already ticking.`,voice:`foreman`,priority:0}];case 1:return[{text:`ROOM CLEAR`,voice:`callout`,priority:3},{text:I1[e.weapon%I1.length],voice:`foreman`,priority:0}];case 8:return e.flags>1?[{text:`WAVE ${e.flags}`,voice:`callout`,priority:2}]:[];case 9:return[{text:`THE CONSTRUCT`,voice:`callout`,priority:4},{text:`Meet my finest work. Do try not to scratch it.`,voice:`foreman`,priority:0}];case 6:return[{text:`PHASE ${e.flags+1}`,voice:`callout`,priority:3},{text:e.flags>=2?`Oh, now you have made it angry.`:`It is adapting. So should you.`,voice:`foreman`,priority:0}];case 7:return[{text:`GAUNTLET CLEARED`,voice:`callout`,priority:5},{text:`Remarkable. Same time tomorrow?`,voice:`foreman`,priority:0}];case 2:return e.b===t?[{text:`BEHIND YOU`,voice:`callout`,priority:2}]:[]}return[]}if(e.type===W.Mod)return e.a===t?[{text:`OVERCLOCK: ${j1[e.value]??``}`,voice:`callout`,priority:2}]:[];if(e.type===W.Beat)return e.a===t&&e.flags&2?[{text:`DROP THE BASS`,voice:`callout`,priority:2}]:[];if(e.type!==W.Frag)return[];let n=[];if(e.a===t&&!(e.flags&tu.Suicide)){e.flags&tu.Telefrag&&n.push({text:`WRONG PLACE, WRONG TIME`,voice:`callout`,priority:5});let t=e.value;t>=5?n.push({text:`SUPERNOVA`,voice:`callout`,priority:4}):O1[t]&&n.push({text:O1[t],voice:`callout`,priority:4});let r=e.x2;k1[r]&&n.push({text:k1[r],voice:`callout`,priority:3}),e.flags&tu.Air&&n.push({text:`AIR MAIL`,voice:`callout`,priority:2}),e.weapon===12&&e.flags&tu.Power&&n.push({text:`ON THE ONE`,voice:`callout`,priority:2})}return e.flags&tu.First&&n.push({text:`OPENING ACT`,voice:`callout`,priority:1}),e.b===t&&e.flags&tu.Suicide&&e.flags&tu.Env&&n.push({text:M1[Math.abs(Math.floor(e.x*7+e.z*13))%M1.length],voice:`foreman`,priority:0}),n.sort((e,t)=>t.priority-e.priority)}var j1=[`RICOCHET`,`SPLIT SHOT`,`VAMPIRIC`,`FREEZE`,`GIANT`,`HOMING`,`CHAIN REACTION`,`RUBBER`],M1=[`The Foreman notes that the floor was optional.`,`Gravity remains undefeated.`,`The Foreman thanks you for testing the lower decks.`,`A bold route. A short one.`],N1=[`LOW GRAVITY`,`SUPPLY DROP`,`THE DROP`,`ARENA FLIP`],P1=[`The crowd voted. Gravity lost.`,`The Foreman is feeling generous. Check the middle.`,`Hold on to something. Here it comes.`,`Rearranging the arena. Mind the gaps.`],F1=[`Fury Core is live.`,`A contestant has gone Phase Cloak.`,`Jet Boots are in play.`,`Overshield secured.`],I1=[`Adequate. Next room.`,`The door is open. Do keep up.`,`My cleaning crew thanks you.`,`Faster, contestant. The audience is ageing.`,`That one cost me money.`],L1=class{audio;subtitle;queue=[];busyUntil=0;voices=[];constructor(e,t){if(this.audio=e,this.subtitle=t,typeof speechSynthesis<`u`){let e=()=>{this.voices=speechSynthesis.getVoices()};e(),speechSynthesis.addEventListener?.(`voiceschanged`,e)}}onEvent(e,t){let n=A1(e,t);n.length&&(this.push(n[0]),n[1]&&n[1].priority!==n[0].priority&&n[1].priority>=2&&this.push(n[1]))}say(e,t=`foreman`){this.push({text:e,voice:t,priority:0})}push(e){this.queue.push(e),this.queue.length>2&&this.queue.splice(0,this.queue.length-2)}update(e){if(!this.queue.length||e<this.busyUntil)return;let t=this.queue.shift();this.subtitle(t),this.busyUntil=e+(t.voice===`callout`?1.1:2.2);let n=this.audio.t;if(this.audio.play(`squelch`,.5*n.announcer),!n.voice||typeof speechSynthesis>`u`||n.announcer<=0)return;let r=new SpeechSynthesisUtterance(t.voice===`callout`?t.text.toLowerCase():t.text);r.rate=t.voice===`callout`?1.1:1,r.pitch=t.voice===`callout`?.75:.45,r.volume=Math.min(1,n.announcer*n.master);let i=this.voices.find(e=>e.lang.startsWith(`en`));i&&(r.voice=i),speechSynthesis.cancel(),speechSynthesis.speak(r)}},R1=document.getElementById(`app`),z1=Pg(),B1=new URLSearchParams(location.search),V1=B1.get(`quality`);(V1===`low`||V1===`medium`||V1===`high`)&&(Gp.render.quality=V1);var H1=new Dg(R1,Gp.render);H1.setupEnvironment();var U1=structuredClone(fp),Q,W1,G1=null,K1=null,q1=new Vp,J1=!1,Y1=3,X1=Y1,Z1=()=>{X1<Y1&&(X1=Y1,W1.intro(1))};window.addEventListener(`pointerdown`,Z1);var Q1=null,$1=null,e0=null,t0=null,n0=new m1;H1.scene.add(H1.camera),H1.camera.add(n0.root);var $=new D1(E1,!z1.touchFirst),r0=new s($),i0={shots:0,hits:0,frags:0,deaths:0,pickups:0,events:0},a0=0,o0=0,s0=0,c0=!1,l0=[`duel`,`frenzy`,`team`,`gauntlet`],u0=Object.keys(j_),d0=B1.get(`mode`);B1.has(`bots`)&&(gh.count=Math.max(0,Math.min(11,Number(B1.get(`bots`))||0)));var f0={mask:Xh(B1.get(`mut`))};B1.has(`tier`)&&(gh.tier=Math.max(1,Math.min(8,Number(B1.get(`tier`))||4)));var p0=B1.get(`theme`),m0={seed:P_(B1.get(`seed`)??``)||L_(),mode:d0&&l0.includes(d0)?d0:`frenzy`,theme:p0&&u0.includes(p0)?p0:void 0},h0=new $p(Jp(),Gp.input),g0=new nm(h0,H1.canvas),_0=new em(h0),v0=new am(h0,H1.canvas,R1),y0=new ig,b0=null,x0=null,S0=null;function C0(){S0=null,y0.begin(Q.level.name,Q.snapshot())}function w0(){let e=y0.end();e&&(b0=e)}function T0(){w0(),b0&&(Q.setNoclip(!1),B0.noclip=!1,Object.assign(Q.player,b0.start),Object.assign(Q.prev,b0.start),x0=null,S0=new ag(b0))}function E0(){if(!b0)return;let e=new Blob([JSON.stringify(b0)],{type:`application/json`}),t=document.createElement(`a`);t.href=URL.createObjectURL(e),t.download=`hyperspire-replay-${Date.now()}.json`,t.click(),URL.revokeObjectURL(t.href)}var D0=new Up(Gp.loop),O0=au(),k0=au(),A0=0,j0=0,M0=0;function N0(e=!1){if(S0=null,Q.setNoclip(!1),B0.noclip=!1,Q.combat){let e=Q.combat.fighters[0];Q.combat.respawn(e)}else{if(e&&e0&&e0.spawns.length){s0=(s0+1)%e0.spawns.length;let e=e0.spawns[s0];Q.level.spawn={pos:[e.pos[0],e.pos[1],e.pos[2]],yaw:e.yaw}}Q.controller.respawn(Q.player),Object.assign(Q.prev,Q.player)}}function P0(e){S0?(h0.sampleTick(e,k0),S0.next(O0)||(S0=null,x0=Q.snapshot(),h0.sampleTick(e,O0))):h0.sampleTick(e,O0),y0.recording&&y0.record(O0),!S0&&!Q.combat&&lu(O0,K.WeaponWheel)&&N0(),Q.step(O0,e),J0();let t=Q.player;A0|=t.events,t.events&vp.Land&&(j0=Math.max(j0,t.landSpeed)),t.events&vp.StepUp&&(M0+=t.stepUp)}var F0=new c_(R1),I0=new b1(R1,e=>h0.selectWeapon(e)),L0=new Rp(R1),R0=new L1($,e=>I0.banner(e)),z0=new Ig(R1,Ng[z1.id]),B0={respawn:()=>N0(),noclip:!1,record:C0,stopRecord:w0,play:T0,exportReplay:E0,resetMovement:()=>{Object.assign(fp,structuredClone(U1)),H0.gui.controllersRecursive().forEach(e=>e.updateDisplay())}},V0={regenerate:()=>void hv(m0),newSeed:()=>void hv({...m0,seed:I_()}),seedScreen:()=>U0.toggle(),exportJson:W0,nav:!1,heatmap:!1,sightlines:!1,onOverlay:()=>$1?.set(V0)},H0=new e_(Gp,fp,B0,e=>Q.setNoclip(e),{actions:V0,gen:A_},{combat:Yl,bots:gh,match:Gh,audio:E1,restart:()=>K0&&q0(...K0),mutators:f0,remix:nu,remixNow:()=>Q.remix?.soon(),gauntlet:kp,skipSegment:()=>Q.gauntlet?.skipSegment()}),U0=new W_(R1,()=>m0,e=>{U0.toggle(!1),hv(e)});function W0(){if(!e0)return;let e=new Blob([JSON.stringify(e0)],{type:`application/json`}),t=document.createElement(`a`);t.href=URL.createObjectURL(e),t.download=`hyperspire-${e0.seed}-${e0.blueprint.mode}.json`,t.click(),URL.revokeObjectURL(t.href)}var G0=document.createElement(`div`);G0.className=`loading`,R1.appendChild(G0);var K0=null;function q0(e,t,n,r,i){K0=[e,t,n,r,i],W1&&(H1.scene.remove(W1.root),W1.dispose()),Q1&&H1.scene.remove(Q1.root),$1&&H1.scene.remove($1.root),t0&&=(H1.scene.remove(t0.root),t0.dispose(),null),lv(),r0.reset(),S0=null;let a=r?{spawns:r.spawns,items:r.items,team:r.blueprint.mode===`team`,combatTunables:Yl,bots:gh,match:Gh,mode:r.blueprint.mode,players:r.blueprint.players,nav:S_(r),goals:[...r.items.map(e=>e.node),...r.spawns.map(e=>e.node)],seed:r.seed,mutators:f0.mask,gauntlet:r.blueprint.mode===`gauntlet`?{spaces:r.spaces,connectors:r.connectors,nodeSpace:r.nav.nodeSpace}:void 0,gauntletTunables:kp}:null;Q=new rg(structuredClone(e),fp,Gp.flyer,a),Z0&&=(H1.scene.remove(Z0),Z0.geometry.dispose(),null),Q.mutators&&Zh(Q.mutators.mask,qh.FloorIsLava)&&(Z0=new Xr(new Ji(600,600).rotateX(-Math.PI/2),Q0),Z0.visible=!1,H1.scene.add(Z0)),I0.setMutators(Q.mutators?Jh.filter((e,t)=>Q.mutators.mask&1<<t).map(e=>e.name):[]),K1&&=(H1.scene.remove(K1.root),K1.dispose(),null),Q.gauntlet&&(K1=new Fp(Q.gauntlet),H1.scene.add(K1.root)),J1=!1,L0.setVisible(!!Q.gauntlet),L0.hideEnd(),I0.root.classList.toggle(`gauntlet`,!!Q.gauntlet),Q.combat&&(t0=new u1(Q.combat,0),t0.onStep=(e,t,n)=>$.play(`step`,.35,.9+e*13%1*.2,{x:e,y:t,z:n}),H1.scene.add(t0.root));let o=new Map;for(let e of Q.brains)o.set(e.f.id,{role:e.personality.role,tier:e.tier,taunts:e.personality.taunts});I0.seat=e=>o.get(e)??null,I0.setVisible(!!Q.combat),F0.setCombat(!!Q.combat),n0.root.visible=!!Q.combat,B0.noclip=!1,W1=new kg(e,t,fp.gravity,n),G1&&(H1.scene.remove(G1.root),G1.dispose()),G1=new T_(Q.level,Q.world.movers,n.line),X1=r?0:Y1,W1.intro(X1/Y1),H1.scene.add(G1.root),H1.scene.add(W1.root),Q1=r?new C_(r,e=>Kl[e===1?H.Tally:e]?.color??0xffd23a):null,$1=r?new w_(r):null,Q1&&H1.scene.add(Q1.root),$1&&(H1.scene.add($1.root),$1.set(V0)),H1.scene.background=new B(n.sky),H1.scene.fog instanceof jn&&H1.scene.fog.color.setHex(n.fog),e0=r,s0=0,F0.setMap(i),Q.gauntlet?R0.say(`Welcome to the Gauntlet, contestant. ${Q.gauntlet.segmentCount} rooms. Par is ${Math.round(Q.gauntlet.par/60)} minutes.`):Q.combat&&R0.say(`The Foreman welcomes ${Q.fighters.length} contestants to ${r?r.seed.replace(/-/g,` `):`the arena`}.`)}function J0(){let e=Q.combat;if(e)for(let t=0;t<e.eventCount;t++){let n=e.events[t];switch(i0.events++,t0?.onEvent(n),K1?.onEvent(n),I0.onEvent(n,e,0),R0.onEvent(n,0),iv(n,e,0),n.type){case W.Shot:n.a===0&&(i0.shots++,n0.kick(Y0[n.weapon]??.2),(n.weapon===H.Doorbreaker||n.weapon===H.PrismRail||n.weapon===H.DropCannon)&&tv(.35));break;case W.Hit:n.a===0&&n.b!==0&&i0.hits++,n.b===0&&n.a!==0&&n.value>.5&&tv(Math.min(1,n.value/40));break;case W.Frag:n.a===0&&n.b!==0&&(i0.frags++,n.flags&tu.Power&&(a0=.03)),n.b===0&&i0.deaths++;break;case W.Super:if(n.value===4){let t=Math.hypot(n.x-xv.x,n.y-xv.y,n.z-xv.z);X0=Math.max(X0,Math.max(0,1-t/(e.t.lastLight.radius*4))),tv(nv(n,e.t.lastLight.radius*2)?1:.3)}break;case W.Overload:case W.Split:tv(nv(n,14)?.6:0);break;case W.Lightning:n.value===1&&tv(nv(n,20)?.9:.15);break;case W.ShotgunJump:case W.FloorLaunch:n.a===0&&tv(.4);break;case W.Pickup:n.a===0&&(i0.pickups++,n.value===G.Powerup&&R0.say(F1[n.flags]??``))}}}var Y0={[H.Gauntlet]:.5,[H.Tally]:.2,[H.Doorbreaker]:.75,[H.Buzzhound]:.3,[H.ArcLance]:.15,[H.GravityKnot]:.45,[H.SwarmHive]:.25,[H.ChronoMortar]:.55,[H.PrismRail]:.9,[H.MagnetHarpoon]:.3,[H.EchoRepeater]:.12,[H.DropCannon]:.8,[H.LastLight]:1},X0=0,Z0=null,Q0=new Rr({color:0xff4a1a,transparent:!0,opacity:.85,toneMapped:!1});function $0(e,t){return e===G.Super?0xffffff:e===G.Crate?3866544:e===G.Weapon?Kl[t]?.color??0xfff27a:0xfff27a}var ev=()=>Q.combat??null;function tv(e){o0=Math.min(1,o0+e)}function nv(e,t){let n=Q.player;return Math.hypot(e.x-n.x,e.y-n.y,e.z-n.z)<t}var rv={[G.Weapon]:`weapon`,[G.Health]:`health`,[G.Mega]:`mega`,[G.Armor]:`armor`,[G.Ammo]:`ammo`,[G.Powerup]:`powerup`};function iv(e,t,n){if(!$.running)return;let r={x:e.x,y:e.y,z:e.z},i=e.a===n,a=i?void 0:r;switch(e.type){case W.Shot:{let t=e.weapon,n=t===H.Gauntlet?e.value?`gauntletCharged`:`gauntlet`:t===H.Tally?e.value?`tallyBurst`:`tally`:t===H.Doorbreaker?e.value?`slug`:`shotgun`:t===H.Buzzhound?`saw`:t===H.ArcLance?e.value?`arcOrb`:``:t===H.GravityKnot?`knot`:t===H.SwarmHive?`rocket`:t===H.ChronoMortar?`mortar`:t===H.MagnetHarpoon?`hook`:t===H.EchoRepeater?`echo`:t===H.DropCannon?e.flags?`dropOnBeat`:`drop`:t===H.LastLight?``:e.value===-1?`shard`:`rail`;n&&$.play(n,i?.7:1,1,a);break}case W.Impact:e.weapon===H.ArcLance&&e.value===2?$.play(`arcBoom`,1,1,r):$.play(`impact`,.4,.8+e.weapon%3*.15,r);break;case W.Knot:$.play(e.value===1?`knotOpen`:`knotBurst`,1,1,r),e.value!==1&&nv(e,12)&&tv(.5);break;case W.Lock:i&&$.play(`lock`,.6,1+e.value*.08);break;case W.Dome:$.play(e.value?`haste`:`dome`,1,1,r);break;case W.Hook:e.value===1&&$.play(`yank`,.9,1,a);break;case W.Echo:e.value===1&&$.play(`echoCast`,.8,1,a);break;case W.Super:e.value===2?$.play(`superLaunch`,1,1,a):e.value===4&&$.play(`superBoom`,1.2,1,r);break;case W.Mod:i&&$.play(`crate`,.8);break;case W.Bounce:$.play(`sawBounce`,.6,1+e.value*.06,r);break;case W.Hit:i&&e.b!==n?$.play(e.flags&tu.Head?`hitHead`:`hit`,.7):e.b===n&&e.a!==n&&$.play(`hurt`,.6);break;case W.Frag:i&&e.b!==n&&$.play(`fragMarker`,.9),e.b===n&&$.play(`death`,.8),$.play(`shatter`,.8,1,r);break;case W.Pickup:$.play(rv[e.value]??`ammo`,i?.7:.3,1,a);break;case W.Respawn:$.play(`respawn`,i?.5:.4,1,a);break;case W.Parry:$.play(`parry`,.9,1,a);break;case W.Split:$.play(`split`,1,1,r);break;case W.Remix:$.play(e.value===1?`remix`:`remixWarn`,1,1);break;case W.Gauntlet:e.value===1?$.play(`remix`,.8,1.2):e.value===8||e.value===0?$.play(`remixWarn`,.5,.8):e.value===2?$.play(`railCharge`,.8,1.6,r):e.value===3?$.play(`teleport`,.7,1.3,r):e.value===4?$.play(`lock`,.5,1.4,r):e.value===5?$.play(`rocket`,1,.8,r):e.value===6||e.value===9?$.play(`superBoom`,.7,.6,r):e.value===7&&$.play(`superLaunch`,1,1);break;case W.Lightning:$.play(e.value===1?`thunder`:`lock`,e.value===1?1:.6,e.value===1?1:.7,r);break;case W.Overload:$.play(`overload`,1,1,r);break;case W.Block:case W.ShieldBreak:$.play(`block`,.8,1,r);break;case W.Dry:i&&$.play(`dry`,.6);break;case W.Switch:i&&$.play(`switch`,.5);break;case W.ShotgunJump:case W.FloorLaunch:$.play(`floorLaunch`,i?.7:.9,1,a)}}var av=new Map,ov=new Map,sv=-1;function cv(){let e=Q.combat;if(!e||!$.running)return;for(let t of e.fighters){let e=t.id===0?void 0:{x:t.s.x,y:t.s.y+1.2,z:t.s.z};for(let[n,r,i]of[[av,t.beam&&t.alive,`arcLoop`],[ov,t.shield&&t.alive,`shieldLoop`]]){let a=n.get(t.id)??null;r&&!a?n.set(t.id,$.loop(i,t.id===0?.5:.8,e)):!r&&a?($.stopLoop(a),n.set(t.id,null)):r&&a&&e&&$.moveLoop(a,e.x,e.y,e.z)}}let t=e.fighters[0],n=t.alive&&t.weapon===H.PrismRail&&t.charge>=0;n&&sv<0&&$.play(`railCharge`,.6),sv=n?t.charge:-1}function lv(){for(let e of[av,ov]){for(let t of e.values())$.stopLoop(t);e.clear()}$.stopLoop(uv),uv=null}var uv=null,dv=0;function fv(e){let t=Q.matchState;if(!t||!$.running||(uv??=$.loop(`crowd`,0),!uv))return;let n=t.phase===Hh.Over?.5:t.spectacle>=0?.55:.06+t.hype/100*.34;dv+=(n-dv)*(1-Math.exp(-2*e)),uv.gain.gain.value=dv}function pv(){K0&&q0(...K0)}var mv=0;async function hv(e,t=!0){let n=++mv;m0=e,c0=!1,G0.style.display=`flex`,G0.innerHTML=`GENERATING<small>${e.seed} · ${e.mode.toUpperCase()}</small>`,t&&history.replaceState(null,``,V_(e));try{let t=await k_(e.seed,e.mode,e.theme,structuredClone(A_));if(n!==mv)return;let r=t.map,i=j_[r.blueprint.theme];q0(r.level,t.chunks,i,r,`${r.seed} · ${r.blueprint.mode.toUpperCase()} · ${i.name}`),r.stats.totalMs=t.genMs,gv={genMs:t.genMs,meshMs:t.meshMs},U_(r.seed),G0.style.display=`none`,c0=!0}catch(e){if(n!==mv)return;G0.innerHTML=`GENERATION FAILED<small>${e instanceof Error?e.message:String(e)} · loading MOVEMENT LAB</small>`,_v(),setTimeout(()=>G0.style.display=`none`,2500)}}var gv={genMs:0,meshMs:0};function _v(){q0(dg,p_(dg),M_,null,`MAP MOVEMENT LAB`),c0=!0}window.addEventListener(`keydown`,e=>{if(!(e.target instanceof HTMLInputElement)){if(Z1(),e.code===`F3`)e.preventDefault(),z0.toggle();else if(e.code===`F1`||e.code===`Backquote`)e.preventDefault(),H0.toggle();else if(e.repeat)return;else if(U0.open)return;else if(e.code===`Enter`&&Q.matchState?.phase===Hh.Over)pv();else if(e.code===`KeyR`)N0(!0);else if(e.code===`KeyG`)hv({...m0,seed:I_()});else if(e.code===`KeyM`)e.preventDefault(),U0.toggle();else if(e.code===`F6`||e.code===`F7`||e.code===`F8`){e.preventDefault();let t=e.code===`F6`?`nav`:e.code===`F7`?`heatmap`:`sightlines`;V0[t]=!V0[t],$1?.set(V0),Q1&&(Q1.spawnRoot.visible=V0.nav)}else e.code===`KeyN`?(B0.noclip=!B0.noclip,Q.setNoclip(B0.noclip)):e.code===`KeyH`&&F0.toggleHints()}});var vv={x:0,y:0,z:0,yaw:0,pitch:0,fovKick:0},yv=cm(),bv={yaw:0,pitch:0},xv=new z,Sv=89*Math.PI/180,Cv=fp.eyeStand,wv=0,Tv=0,Ev=0,Dv=0,Ov=0,kv=0;function Av(e,t){$.running&&Q.combat&&(e&(vp.Jump|vp.DoubleJump)&&$.play(`jump`,.6,e&vp.DoubleJump?1.3:1),e&(vp.Dodge|vp.WallDodge)&&$.play(`dodge`,.6),e&vp.Land&&t>6&&$.play(`land`,Math.min(1,t/20)),e&vp.Pad&&$.play(`pad`,.7),e&(vp.Teleport|vp.BlinkTeleport)&&$.play(`teleport`,.6))}var jv=!1;function Mv(e,t,n){return e+(t-e)*n}function Nv(){let e=Q.player;return Q.noclip?`NOCLIP`:e.mantling?`MANTLE`:e.harpoon?`HARPOON`:e.sliding?`SLIDE`:e.grounded?e.crouched?`CROUCH`:`GROUND`:`AIR`}var Pv=new Wp((e,t)=>{_0.poll(),h0.padButtons&1<<qp.View?(Ov+=e,Ov>=Gp.input.viewHoldForOverlay&&!jv&&(z0.toggle(),jv=!0)):(Ov=0,jv=!1),Pv.renderCapFps=Gp.render.renderCapFps;let n;a0>0?(a0-=e,n={steps:0,alpha:kv}):n=D0.advance(e,P0),kv=n.alpha;let r=Q.player,i=n.alpha,a=fp,o=Gp.render,s=!o.reducedMotion,c=r.crouched||r.sliding?a.eyeCrouch:a.eyeStand;Cv=Mv(Cv,c,1-Math.exp(-18*e)),M0&&=(wv-=M0,0),wv*=Math.exp(-14*e),j0>0&&s&&o.landingDip&&(Ev-=Math.min(j0,22)*.025);let l=j0;j0=0,Ev+=(-160*Tv-2*Math.sqrt(160)*Ev)*e,Tv=Math.max(-.35,Tv+Ev*e),s&&o.landingDip||(Tv=Ev=0);let u=Math.hypot(r.vx,r.vz),d=s?Math.min(1,Math.max(0,(u-9.5)/(o.fovKickFullSpeed-9.5)))*o.fovKickMax:0;if(Dv=Mv(Dv,d,1-Math.exp(-6*e)),Av(A0,l),A0=0,h0.pendingLook(bv),Q.noclip)Q.flyer.lerp(i,yv),Object.assign(vv,{x:yv.x,y:yv.y,z:yv.z}),vv.yaw=Q.flyer.cur.yaw+bv.yaw,vv.pitch=Q.flyer.cur.pitch+bv.pitch,vv.fovKick=0;else{let e=Q.prev;vv.x=Mv(e.x,r.x,i),vv.y=Mv(e.y,r.y,i)+Cv+wv+Tv,vv.z=Mv(e.z,r.z,i),vv.yaw=r.yaw+(S0?0:bv.yaw),vv.pitch=r.pitch+(S0?0:bv.pitch),vv.fovKick=Dv}let f=Q.me;if(f&&!f.alive&&!Q.noclip&&(vv.y+=Math.min(2.5,f.deadT*2),vv.pitch=Math.max(-.9,vv.pitch-Math.min(.5,f.deadT*.4))),f&&f.warhead>=0&&ev()){let e=ev().projectiles[f.warhead];if(e?.active){vv.x=Mv(e.px,e.x,i),vv.y=Mv(e.py,e.y,i),vv.z=Mv(e.pz,e.z,i);let t=Math.hypot(e.vx,e.vy,e.vz)||1;vv.yaw=Math.atan2(-e.vx,-e.vz),vv.pitch=Math.asin(Math.max(-1,Math.min(1,e.vy/t)))}}X0=Math.max(0,X0-e/1.2),I0.whiteOut(X0*X0*(s?1:.4)),o0*=Math.exp(-9*e);let p=s?o0*o.screenShake:0;p>.001&&(vv.yaw+=(Math.random()-.5)*p*.035,vv.pitch+=(Math.random()-.5)*p*.035,vv.y+=(Math.random()-.5)*p*.05),vv.pitch=Math.max(-Sv,Math.min(Sv,vv.pitch)),xv.set(vv.x,vv.y,vv.z);let m=Q.noclip?-1:Q.controller.harpoonTarget(r);{let e=Q.combat?Q.combat.time:Q.tick/60,t=60/(Q.combat?Q.combat.t.bpm:Yl.bpm),n=Q.matchState,r=0,i=Q.gauntlet;if(i&&n?.live){let e=i.alive;r=i.boss?.alive?4:e===0?1:e<5?2:3}else n?.live&&(r=1+ +(n.hype>=20)+ +(n.hype>=55||n.spectacle>=0),Q.combat.dropT>0&&(r=4));r0.level=r,r0.hype=n?.live?n.hype:0,r0.update(e,t),W1.setBeat((e/t%1+1)%1)}W1.update(r,xv,t/1e3,m),X1<Y1&&(X1=Math.min(Y1,X1+e),W1.intro(X1/Y1)),Q1?.update(t/1e3),G1?.update(t/1e3),K1?.update(t/1e3,e);let h=Q.gauntlet;if(h&&(L0.update(h),h.done&&!J1)){J1=!0;let e={seed:e0?.seed??Q.level.name,score:h.score,time:h.time,par:h.par,kills:h.kills,deaths:h.deaths,at:Date.now(),name:`YOU`},t=h.assisted?-1:q1.submit(e);L0.showEnd(e,q1.list(e.seed),t,!0)}let g=Q.combat;if(g&&Q1)for(let e=0;e<g.items.length;e++){let t=g.items[e];t.temp?Q1.setTemp(e,t.x,t.y,t.z,t.respawnT<=0,$0(t.code,t.sub)):Q1.setAvailable(e,t.respawnT<=0)}if(t0?.update(i,t/1e3,e),Z0&&Q.mutators){let e=Q.mutators.lavaY;Z0.visible=Number.isFinite(e),Z0.visible&&(Z0.position.y=e),Q0.color.setHSL(.03,1,.5+.08*Math.sin(t/300))}f&&n0.update(f,e,t/1e3,o.reducedMotion),n0.root.visible=!!f&&f.alive&&!Q.noclip,$.listener(vv.x,vv.y,vv.z,vv.yaw,vv.pitch),cv(),R0.update(t/1e3),H1.render(vv);let _=Q.matchState;if(g&&f){let t=_?.phase===Hh.Over;I0.update(g,f,e,!t&&(h0.heldActions()&su(K.Scores))!==0),_&&I0.updateMatch(_,g,f,e);let n=Q.remix;I0.setRemix(n&&_?.live?n.untilNext<=n.tun.warn?n.untilNext:n.moving>0?0:-1:-1),t&&_.phaseT>=2&&h0.heldActions()&su(K.Fire)&&pv()}fv(e);let v=h0.lastDevice;v===`touch`&&v0.setVisible(!0),F0.updateDevice(v,h0.getBindings()),F0.setPrompt(v===`kbm`&&!g0.locked&&!z1.touchFirst&&Q.matchState?.phase!==Hh.Over),F0.update({speed:u,state:Nv(),health:r.health,dodgeReady:r.dodgeCooldownT<=0,doubleJump:!r.doubleJumpUsed,wallDodge:!r.wallDodgeUsed,blink:r.blink===0?r.blinkCooldownT>0?`cooldown`:`ready`:`out`,harpoonTarget:m>=0,variant:`dodge ${a.dodgeVariant} · air ${a.airVariant}`,replay:S0?`▶ REPLAY ${Math.round(S0.progress*100)}%`:y0.recording?`● REC ${(y0.length/Gp.loop.stepHz).toFixed(1)} s`:``});let y=H1.stats;z0.record({frameMs:e*1e3,simSteps:n.steps,calls:y.calls,triangles:y.triangles,geometries:y.geometries,textures:y.textures,width:y.width,height:y.height,device:v},t)});B1.get(`map`)===`lab`?_v():await hv(m0),G0.style.display=c0&&e0?`none`:G0.style.display,Pv.start(),B1.has(`perf`)&&z0.toggle(!0),Object.assign(window,{__HYPERSPIRE__:{get tick(){return D0.tick},get player(){return Q.snapshot()},get camera(){return{...vv}},get device(){return h0.lastDevice},get stats(){return{...H1.stats,...z0.summary()}},platform:z1,config:Gp,tunables:fp,respawn:()=>N0(),get sim(){return Q},get ready(){return c0},get map(){let e=e0;return e?{seed:e.seed,mode:e.blueprint.mode,theme:e.blueprint.theme,hash:e.hash,attempt:e.attempt,stats:e.stats,items:e.items.length,spawns:e.spawns.length,...gv}:null},loadMap:e=>hv(e),get combat(){let e=Q.combat;return e?{fighters:e.fighters.map(e=>({name:e.name,alive:e.alive,health:e.s.health,armor:e.armor,frags:e.frags,deaths:e.deaths,weapon:e.weapon,owned:e.owned,x:e.s.x,y:e.s.y,z:e.s.z})),stats:{...i0}}:null},get match(){let e=Q.matchState,t=Q.combat;return!e||!t?null:{mode:e.mode,phase:e.phase,time:e.time,remaining:e.remaining,hype:e.hype,spectacle:e.spectacle,teamScores:[...e.teamScores],winner:e.winner,standings:e.standings(t),bots:Q.brains.map(e=>({name:e.f.name,tier:e.tier,personality:e.personality.id,goal:e.goal,stats:{...e.stats}}))}},rematch:pv,selectWeapon:e=>h0.selectWeapon(e),startRecording:C0,stopRecording:w0,playReplay:T0,get lastReplay(){return b0},get playbackEnd(){return x0}}});
//# sourceMappingURL=index-Ce7ZqTsc.js.map