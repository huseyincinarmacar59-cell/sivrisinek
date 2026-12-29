// Görüntü katmanı: düzlemsel yansıma, malzeme yamaları, bloom + renk ayarı
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

/* Gerçek yansıma: sahneyi yüzeyin altından bir kez daha çizer.
   Yüzey, yerel +Z'si dışarı bakan bir PlaneGeometry olmalı. */
export class Yansima {
  constructor(mesh, boyut) {
    this.mesh = mesh;
    this.rt = new T.WebGLRenderTarget(boyut, boyut, {type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter});
    this.cam = new T.PerspectiveCamera();
    this.u = {tRef: {value: this.rt.texture}, texMat: {value: new T.Matrix4()}, refGuc: {value: 0}};
  }
  gorunur(frustum, cam) {
    const n = new T.Vector3(0, 0, 1).transformDirection(this.mesh.matrixWorld), p = new T.Vector3().setFromMatrixPosition(this.mesh.matrixWorld);
    if (cam.position.clone().sub(p).dot(n) <= 0) return false;
    if (!this.mesh.geometry.boundingSphere) this.mesh.geometry.computeBoundingSphere();
    return frustum.intersectsObject(this.mesh);
  }
  ciz(r, scene, cam) {
    const m = this.mesh, v = this.cam;
    const p = new T.Vector3().setFromMatrixPosition(m.matrixWorld), n = new T.Vector3(0, 0, 1).transformDirection(m.matrixWorld);
    const cp = new T.Vector3().setFromMatrixPosition(cam.matrixWorld), rot = new T.Matrix4().extractRotation(cam.matrixWorld);
    const view = p.clone().sub(cp).reflect(n).negate().add(p);
    const look = new T.Vector3(0, 0, -1).applyMatrix4(rot).add(cp);
    const tgt = p.clone().sub(look).reflect(n).negate().add(p);
    v.position.copy(view); v.up.set(0, 1, 0).applyMatrix4(rot).reflect(n); v.lookAt(tgt);
    v.near = cam.near; v.far = cam.far; v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix);
    this.u.texMat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    const pl = new T.Plane().setFromNormalAndCoplanarPoint(n, p).applyMatrix4(v.matrixWorldInverse);
    const c = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = v.projectionMatrix.elements;
    const q = new T.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    c.multiplyScalar(2 / c.dot(q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w;
    const o = r.getRenderTarget(), s = r.shadowMap.autoUpdate; m.visible = false; r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, v); r.setRenderTarget(o); r.shadowMap.autoUpdate = s; m.visible = true;
  }
  sil() { this.rt.dispose(); }
}

/* Damar: konulan noktanın çevresinde, derinin kendi gölgelendiricisinde çizilir; hortum yaklaşınca belirir */
export const damarU = {dMer: {value: new T.Vector3(0, -99, 0)}, dA: {value: new T.Vector3(1, 0, 0)}, dB: {value: new T.Vector3(0, 0, 1)}, dUc: {value: new T.Vector2()}, dSek: {value: new T.Vector4()}, dGuc: {value: 0}, dNab: {value: 0}, dAlt: {value: 0}, dGen: {value: .000042}};
export const damarUzak = (u, v, s) => { const c = Math.cos(s.x), k = Math.sin(s.x), w = u * c + v * k; return Math.abs(-u * k + v * c - s.y * Math.sin(w * 260 + s.z) - s.w); };

/* MeshStandardMaterial'e ek özellik: yansıma, oda köşesi gölgesi, su birikintisi, yakın deri dokusu */
export function yama(mat, o) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, o.ref?.u, o.oda && {odaA: {value: o.oda.min}, odaB: {value: o.oda.max}}, o.birikinti && {tBir: {value: o.birikinti}, zaman: o.zaman, tSu: {value: o.su}}, o.deri && {tDeri: {value: o.deri}, ...damarU});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec4 vRU;uniform mat4 texMat;')
      .replace('#include <project_vertex>', `#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;${o.ref ? 'vRU=texMat*vec4(vWP,1.);' : ''}`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP;varying vec4 vRU;float bir=0.;
      ${o.ref ? 'uniform sampler2D tRef;uniform float refGuc;' : ''}${o.oda ? 'uniform vec3 odaA,odaB;' : ''}
      ${o.birikinti ? 'uniform sampler2D tBir,tSu;uniform float zaman;' : ''}${o.deri ? 'uniform sampler2D tDeri;uniform vec3 dMer,dA,dB;uniform vec2 dUc;uniform vec4 dSek;uniform float dGuc,dNab,dAlt,dGen;' : ''}`);
    if (o.birikinti) f = f.replace('#include <map_fragment>', `#include <map_fragment>
        bir=smoothstep(.25,.6,texture2D(tBir,vWP.xz*.085).r);diffuseColor.rgb*=mix(.8,.32,bir);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor*.8,.04,bir);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {vec2 w=texture2D(tSu,vWP.xz*.6+zaman*.012).xy+texture2D(tSu,vWP.zx*.45-zaman*.01).xy-1.;
        normal=normalize(mix(normal,(viewMatrix*vec4(normalize(vec3(w.x*.035,1.,w.y*.035)),0.)).xyz,bir));}`);
    if (o.deri) f = f.replace('#include <map_fragment>', `#include <map_fragment>
        if(dGuc>0.){vec3 dd=vWP-dMer;if(dot(dd,dd)<.0016){vec2 q=vec2(dot(dd,dA),dot(dd,dB));float c=cos(dSek.x),k=sin(dSek.x),w=q.x*c+q.y*k,s=-q.x*k+q.y*c-dSek.y*sin(w*260.+dSek.z)-dSek.w;
        float gen=.0011*(1.+.22*dNab),dm=exp(-s*s/(gen*gen)),yan=exp(-s*s/(gen*gen*9.));float ac=exp(-dot(q-dUc,q-dUc)/dGen)*dGuc;
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.20,.13,.30),vec3(1.7,.95,.15),dAlt),dm*(ac*.78+(.05+.12*dAlt)*dGuc));diffuseColor.rgb*=mix(vec3(1.),vec3(.88,.74,.86),yan*ac);}}`);
    if (o.deri) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {float yk=1.-smoothstep(.05,.5,length(vViewPosition));if(yk>0.){vec2 d=texture2D(tDeri,vNormalMapUv*26.).xy*2.-1.;
        normal=normalize(normal+tbn*vec3(d*.3*yk,0.));}}`);
    if (o.deri) f = f.replace('#include <opaque_fragment>', `{float k=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=diffuseColor.rgb*vec3(.5,.13,.07)*k*.25*dot(outgoingLight,vec3(.4));}\n#include <opaque_fragment>`);
    if (o.oda) f = f.replace('#include <opaque_fragment>', `{vec3 wn=abs(inverseTransformDirection(normalize(vNormal),viewMatrix));vec3 a=max(vWP-odaA,0.),b=max(odaB-vWP,0.);
        vec3 k=1.-(1.-wn)*(.42*exp(-a*3.4)+.42*exp(-b*3.4));outgoingLight*=k.x*k.y*k.z;}\n#include <opaque_fragment>`);
    if (o.ref) f = f.replace('#include <opaque_fragment>', `{vec3 V=normalize(vViewPosition);vec2 uv=vRU.xy/vRU.w+normal.xz*0.;
        vec3 wn2=inverseTransformDirection(normal,viewMatrix);uv+=wn2.xz*${o.dag ?? '.03'};
        float fr=${o.ayna ? '.92' : '(.045+.955*pow(1.-saturate(dot(normal,V)),5.))'};float g=refGuc*${o.birikinti ? 'mix(.12,1.,bir)' : (o.guc ?? '1.')};
        vec3 rc=min(texture2D(tRef,uv,${o.birikinti ? 'mix(4.5,.0,bir)' : (o.bulanik ?? '2.2')}).rgb,vec3(6.));outgoingLight=mix(outgoingLight,rc,saturate(fr*g));}\n#include <opaque_fragment>`);
    s.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => 'y' + ['ref', 'oda', 'birikinti', 'deri', 'ayna'].map(k => o[k] ? 1 : 0).join('') + (o.dag ?? '') + (o.guc ?? '') + (o.bulanik ?? '');
  return mat;
}

const SON = {
  uniforms: {tDiffuse: {value: null}, ic: {value: 0}, tehlike: {value: 0}, zehir: {value: 0}, karart: {value: 0}, hiz: {value: 0}, isi: {value: 0}, t: {value: 0}, oran: {value: 1.6}, poz: {value: 1}, gun: {value: 0}, gz: {value: 0}, renk: {value: new T.Vector3()}},
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform float ic,tehlike,zehir,karart,hiz,isi,t,oran,poz,gun,gz;uniform vec3 renk;
  vec3 aces(vec3 x){x*=.62;mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(b*x,0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}
  void main(){vec2 c=u-.5;float r=dot(c*vec2(1.,.9),c);vec2 p=u;
    /* petek göz: sadece kenarlarda, ortayı temiz bırakır */
    float ke=smoothstep(.17,.46,r);vec2 hp=c*vec2(oran,1.)*34.,hs=vec2(1.,1.7320508);vec2 ha=mod(hp,hs)-hs*.5,hb=mod(hp-hs*.5,hs)-hs*.5;vec2 hc=dot(ha,ha)<dot(hb,hb)?ha:hb;vec2 ab2=abs(hc);float hd=.5-max(dot(ab2,hs*.5),ab2.x);
    p+=hc*vec2(1./oran,1.)/34.*ke*.55;
    if(zehir>0.)p+=vec2(sin(u.y*18.+t*3.),cos(u.x*16.+t*2.6))*.006*zehir;
    float ab=(.0012+.004*hiz)*r*4.;vec3 col=vec3(texture2D(tDiffuse,p+c*ab).r,texture2D(tDiffuse,p).g,texture2D(tDiffuse,p-c*ab).b);
    col=aces(col*poz);float l=dot(col,vec3(.2126,.7152,.0722));
    vec3 dis=mix(vec3(.80,.94,1.22),vec3(1.10,1.02,.90),smoothstep(.04,.6,l)),icr=mix(vec3(.94,.95,1.06),vec3(1.07,1.01,.90),smoothstep(.03,.5,l));
    dis=mix(dis,mix(vec3(.95,.98,1.07),vec3(1.05,1.01,.94),smoothstep(.05,.7,l)),gun);col*=mix(dis,icr,ic);l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,mix(1.12,1.1,ic));col=mix(col,col*col*(3.-2.*col),mix(.2,.12,gun));
    col=mix(col,vec3(l)*vec3(.8,1.15,.55),zehir*.55);if(gz>0.)col=mix(col,vec3(l)*vec3(.62,1.22,.66)*1.15,gz*.62);col+=renk*(.25+l)*(1.-r);
    col*=1.-smoothstep(.16,.62,r)*mix(.34,.12,gun);col=mix(col,vec3(.55,.02,.02)*(l+.35),smoothstep(.1,.42,r)*tehlike*.8);
    col*=1.-ke*.5*(1.-smoothstep(0.,.09,hd));col=pow(max(col,0.),vec3(1./2.2));col+=(h(u*900.+fract(t))-.5)*.018;gl_FragColor=vec4(col*(1.-karart),1.);}`
};
export class Boru {
  constructor(r, scene, cam, dusuk) {
    const s = r.getDrawingBufferSize(new T.Vector2());
    this.c = new EffectComposer(r, new T.WebGLRenderTarget(s.x, s.y, {type: T.HalfFloatType, samples: dusuk ? 2 : 4}));
    this.c.addPass(new RenderPass(scene, cam));
    this.bloom = new UnrealBloomPass(new T.Vector2(s.x / (dusuk ? 4 : 2), s.y / (dusuk ? 4 : 2)), .42, .65, 1.0); this.c.addPass(this.bloom);
    this.son = new ShaderPass(SON); this.c.addPass(this.son); this.u = this.son.uniforms;
  }
  boyut(w, h, pr) { this.c.setPixelRatio(pr); this.c.setSize(w, h); this.u.oran.value = w / h; }
  ciz(dt) { this.c.render(dt); }
}
