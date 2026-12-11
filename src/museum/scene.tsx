import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, TransformControls, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { Exhibition, Film } from './model';
import type { Placement } from './visual-model';
import { conceptImages } from './model';

function paperTexture(kind:'wall'|'floor'|'label', text='') {
 const c=document.createElement('canvas');c.width=kind==='label'?1024:256;c.height=kind==='label'?512:256;
 const ctx=c.getContext('2d');if(!ctx)return new THREE.Texture();
 ctx.fillStyle=kind==='label'?'#ddd7cb':kind==='wall'?'#c0b9af':'#797773';ctx.fillRect(0,0,c.width,c.height);
 if(kind==='label'){ctx.fillStyle='#2c2926';ctx.font='36px Georgia';text.split('\n').forEach((line,i)=>ctx.fillText(line,42,80+i*65));}
 else for(let i=0;i<6500;i++){const n=(i*73)%255;ctx.fillStyle=`rgba(${n},${n},${n},0.09)`;ctx.fillRect((i*43)%256,(i*89)%256,2,2);}
 if(kind==='floor'){ctx.strokeStyle='#55524e';ctx.lineWidth=2;for(let i=0;i<256;i+=64){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,256);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(256,i);ctx.stroke();}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(kind!=='label'){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(kind==='floor'?10:5,kind==='floor'?10:3);}return t;
}
function Label({text,position,rotation=[0,0,0],width=2.3}:{text:string;position:[number,number,number];rotation?:[number,number,number];width?:number}){
 const texture=useMemo(()=>paperTexture('label',text),[text]);useEffect(()=>()=>texture.dispose(),[texture]);return <mesh position={position} rotation={rotation}><planeGeometry args={[width,width/2]}/><meshBasicMaterial map={texture}/></mesh>;
}
function Artwork({image,title,note,accent,position,rotation=[0,0,0],width=3.3,onClick,editing=false,onPlacement}:{image:string;title:string;note:string;accent:string;position:[number,number,number];rotation?:[number,number,number];width?:number;onClick:()=>void;editing?:boolean;onPlacement?:(p:Placement)=>void}){
 const group=useRef<THREE.Group>(null);const texture=useTexture(image);const artwork=<group ref={group} position={position} rotation={rotation}><mesh onClick={(e)=>{e.stopPropagation();onClick();}} onPointerOver={()=>{document.body.style.cursor='pointer';}} onPointerOut={()=>{document.body.style.cursor='auto';}}><boxGeometry args={[width+0.12,width/1.5+0.12,0.12]}/><meshStandardMaterial color="#151413" roughness={0.75}/></mesh><mesh position={[0,0,0.075]} onClick={(e)=>{e.stopPropagation();onClick();}}><planeGeometry args={[width,width/1.5]}/><meshBasicMaterial map={texture}/></mesh><Label text={note?title+'\n'+note:title} position={[0,-width/3-0.5,0.08]} width={Math.min(width,2.8)}/><mesh position={[width/2-0.1,-width/3+0.15,0.1]} onClick={(e)=>{e.stopPropagation();onClick();}}><circleGeometry args={[0.13,24]}/><meshBasicMaterial color={accent}/></mesh></group>;return editing?<TransformControls mode="translate" onMouseUp={()=>{const g=group.current;if(g&&onPlacement)onPlacement({x:g.position.x,y:g.position.y,z:g.position.z,width});}}>{artwork}</TransformControls>:artwork;
}
export interface Navigation {yaw:number;pitch:number;z:number;x:number;zoom:number;reset:number;focus:boolean}
function CameraRig({navigation,entered,onReady}:{navigation:Navigation;entered:boolean;onReady:()=>void;onArtwork?:(id:string,roomId:string)=>void;artworkId?:string;onPlacement?:(id:string,p:Placement)=>void}){
 const {camera,gl}=useThree();const keys=useRef(new Set<string>());const ready=useRef(false);
 useEffect(()=>{const down=(e:KeyboardEvent)=>{if((e.target as HTMLElement).matches('input,textarea,select,[contenteditable=true]'))return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();keys.current.add(e.code);}};const up=(e:KeyboardEvent)=>keys.current.delete(e.code);window.addEventListener('keydown',down);window.addEventListener('keyup',up);return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);};},[]);
 useEffect(()=>{camera.position.set(navigation.x,1.7,navigation.z);},[navigation.reset]);
 useFrame((_,delta)=>{const dt=Math.min(delta,0.05);camera.rotation.order='YXZ';camera.rotation.y=navigation.yaw;camera.rotation.x=navigation.pitch;
 const forward=new THREE.Vector3();camera.getWorldDirection(forward);forward.y=0;forward.normalize();const right=new THREE.Vector3().crossVectors(forward,camera.up).normalize();let f=0,s=0;if(keys.current.has('KeyW')||keys.current.has('ArrowUp'))f++;if(keys.current.has('KeyS')||keys.current.has('ArrowDown'))f--;if(keys.current.has('KeyD')||keys.current.has('ArrowRight'))s++;if(keys.current.has('KeyA')||keys.current.has('ArrowLeft'))s--;
 camera.position.addScaledVector(forward,f*dt*3).addScaledVector(right,s*dt*3);
 if(!f&&!s){camera.position.x=THREE.MathUtils.damp(camera.position.x,navigation.x,4,dt);camera.position.z=THREE.MathUtils.damp(camera.position.z,navigation.focus?-1.5:navigation.z,4,dt);}
 camera.position.x=THREE.MathUtils.clamp(camera.position.x,-7.1,7.1);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-5.8,9);
 if(camera instanceof THREE.PerspectiveCamera){camera.fov=THREE.MathUtils.damp(camera.fov,(entered?68:62)-navigation.zoom*5,4,dt);camera.updateProjectionMatrix();}
 if(!ready.current){ready.current=true;requestAnimationFrame(onReady);}gl.domElement.setAttribute('aria-label','Sala tridimensional del museo');
 });return null;
}
function Interior({exhibition,roomIndex,selected,onFilm,onInfo,onMove,onArtwork,artworkId,onPlacement}:{exhibition:Exhibition;roomIndex:number;selected:Film|null;onFilm:(f:Film)=>void;onInfo:(title:string,body:string)=>void;onMove:(x:number,z:number)=>void;onArtwork?:(id:string,roomId:string)=>void;artworkId?:string;onPlacement?:(id:string,p:Placement)=>void}){
 const wall=useMemo(()=>paperTexture('wall'),[]);const floor=useMemo(()=>paperTexture('floor'),[]);useEffect(()=>()=>{wall.dispose();floor.dispose();},[wall,floor]);
 const room=exhibition.rooms[roomIndex];if(!room)return null;
 const works=selected?[selected]:room.filmIds.map(id=>exhibition.films.find(f=>f.id===id)).filter((f):f is Film=>!!f);const t=exhibition.theme;const wallColor=room.wall||t.wall;const scale=t.artworkScale||1;
 const places:[number,number,number][]=[[3.8,3,-7.88],[-3.8,3,-7.88],[-7.88,3,-2],[7.88,3,-2],[-7.88,3,3],[7.88,3,3],[-3.8,3,10.88],[3.8,3,10.88],[-7.88,3,8],[7.88,3,8]];
 return <>
 <ambientLight intensity={0.65*exhibition.theme.lighting}/><hemisphereLight args={['#e8e4dc','#55504a',0.8]}/><directionalLight position={[0,8,2]} intensity={1.7*exhibition.theme.lighting} color="#faf0df"/>
 <Environment resolution={64}><Lightformer intensity={1.5} position={[0,6,0]} scale={[12,12,1]} rotation-x={Math.PI/2}/><Lightformer intensity={1} position={[0,3,8]} scale={[10,5,1]}/></Environment>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,1.5]}><planeGeometry args={[16,20]}/><meshStandardMaterial map={floor} color={exhibition.theme.floor} roughness={0.6} metalness={0.1}/></mesh>
 {[[0,3.5,-8,16,7,0.2],[0,3.5,11,16,7,0.2],[-8,3.5,1.5,0.2,7,19],[8,3.5,1.5,0.2,7,19],[0,7,1.5,16,0.15,19]].map((p,i)=><mesh key={i} position={[p[0]??0,p[1]??0,p[2]??0]}><boxGeometry args={[p[3]??1,p[4]??1,p[5]??1]}/><meshStandardMaterial color={wallColor} map={t.showWallTexture?wall:null} roughness={0.9}/></mesh>)}
 {[-6,-3,0,3,6].map(x=><group key={x}><mesh position={[x,6.95,1]}><boxGeometry args={[0.09,0.09,18]}/><meshBasicMaterial color="#181716"/></mesh><mesh position={[x,6.82,-4]} rotation={[0.4,0,0]}><cylinderGeometry args={[0.1,0.1,0.35,8]}/><meshStandardMaterial color="#171615"/></mesh><spotLight position={[x,6.7,-4]} angle={0.5} penumbra={0.7} intensity={12} color="#fff0d7" distance={15}/></group>)}
 <mesh position={[0,2.3,-7.8]}><boxGeometry args={[1.3,4.6,0.2]}/><meshStandardMaterial color="#151414"/></mesh>
 <Label text={exhibition.ui.wallLabelTitle.split(' ').join('\n')+'\n─────────\n'+String(roomIndex).padStart(2,'0')} position={[0,3,-7.65]} width={1.2}/>
 <Suspense fallback={null}>{works.map((film,i)=>{const saved=exhibition.visual.placements[`${room.id}:${film.id}`];const p:[number,number,number]|undefined=saved?[saved.x,saved.y,saved.z]:places[i];if(!p)return null;const rotation:[number,number,number]=p[0]<-7?[0,Math.PI/2,0]:p[0]>7?[0,-Math.PI/2,0]:p[2]>10?[0,Math.PI,0]:[0,0,0];return <Artwork key={film.id} image={film.image||conceptImages[i%3]||conceptImages[0]||''} title={film.title} note={exhibition.ui.artworkLabel} accent={t.accent} position={p} rotation={rotation} width={saved?.width??(selected?5:3.6)*scale} onClick={()=>onArtwork?onArtwork(film.id,room.id):onFilm(film)} editing={!!onArtwork&&artworkId===film.id} {...(onPlacement?{onPlacement:(p:Placement)=>onPlacement(film.id,p)}:{})}/>;})}
 {room.blocks.map(b=><Artwork key={b.id} image={b.image||conceptImages[0]||''} title={b.title} note="" accent={t.accent} position={[b.x,b.y,b.z]} width={b.width} onClick={()=>{if(b.action==='film'){const f=exhibition.films.find(f=>f.id===b.target);if(f)onFilm(f);}else if(b.action==='link'){if(/^https:\/\//.test(b.target))window.open(b.target,'_blank','noopener,noreferrer');}else onInfo(b.title,b.body);}}/>)}</Suspense>
 {t.showFloorMarkers&&[[0,3],[0,-2],[-4,0],[4,0]].map(([x,z],i)=><group key={i} position={[x??0,0.02,z??0]} rotation={[-Math.PI/2,0,0]}><mesh onClick={()=>onMove(x??0,z??0)}><ringGeometry args={[0.24,0.34,40]}/><meshBasicMaterial color="#ddd6ca" transparent opacity={0.7} side={THREE.DoubleSide}/></mesh><mesh onClick={()=>onMove(x??0,z??0)}><circleGeometry args={[0.23,32]}/><meshBasicMaterial color="#9a343e" transparent opacity={0.45}/></mesh></group>)}
 {t.showBench&&<mesh position={[0,0.35,7]}><boxGeometry args={[3,0.7,0.85]}/><meshStandardMaterial color="#58514b" map={wall}/></mesh>}
 </>;
}
export function MuseumScene({exhibition,roomIndex,selected,navigation,entered,onFilm,onInfo,onMove,onReady,onArtwork,artworkId,onPlacement}:{exhibition:Exhibition;roomIndex:number;selected:Film|null;navigation:Navigation;entered:boolean;onFilm:(f:Film)=>void;onInfo:(title:string,body:string)=>void;onMove:(x:number,z:number)=>void;onReady:()=>void;onArtwork?:(id:string,roomId:string)=>void;artworkId?:string;onPlacement?:(id:string,p:Placement)=>void}){
 return <Canvas dpr={[1,1.5]} camera={{position:[0,1.7,6],fov:62}} gl={{antialias:true,powerPreference:'low-power'}}><CameraRig navigation={navigation} entered={entered} onReady={onReady}/><Interior exhibition={exhibition} roomIndex={roomIndex} selected={selected} onFilm={onFilm} onInfo={onInfo} onMove={onMove} {...(onArtwork?{onArtwork}:{})} {...(artworkId?{artworkId}:{})} {...(onPlacement?{onPlacement}:{})}/></Canvas>;
}
