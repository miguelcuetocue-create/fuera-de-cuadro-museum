import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Exhibition } from './model';
import { deviceForWidth, visualStyle, type Device } from './visual-model';
export interface SurfaceContext { exhibition: Exhibition; device: Device; editing: boolean; change?: (fn: (e: Exhibition)=>void)=>void }
const Context = createContext<SurfaceContext | null>(null);
export function VisualProvider({ value, children }: { value: SurfaceContext; children: ReactNode }) { return <Context.Provider value={value}>{children}</Context.Provider>; }
export function EditableText({ path, children }: { path: string; children: ReactNode }) {
 return <span data-edit-path={path} data-visual-id={`text:${path}`}>{children}</span>;
}
export function VisualBlocks({ scope }: { scope: string }) {
 const context=useContext(Context); if(!context)return null;
 return <div className="visual-block-layer" data-block-scope={scope}>{context.exhibition.visual.blocks.filter(b=>b.scope===scope).map(b=><div key={b.id} className="visual-free-block" data-visual-id={`block:${b.id}`} data-visual-scope={scope} style={visualStyle(context.exhibition.visual,`block:${b.id}`,context.device)}>{b.kind==='image'?<img src={b.image} alt={b.text} data-image-path={`visual/blocks/${context.exhibition.visual.blocks.indexOf(b)}/image`}/>:<EditableText path={`visual/blocks/${context.exhibition.visual.blocks.indexOf(b)}/text`}>{b.text}</EditableText>}</div>)}</div>;
}
/** Shared DOM decoration: both published museum and editing canvas use the same durable rules. */
export function useVisualSurface(root: React.RefObject<HTMLElement | null>, exhibition: Exhibition, forcedDevice?: Device) {
 const [device,setDevice]=useState<Device>(forcedDevice??'desktop');
 const applied=useRef(new Map<HTMLElement, string>());
 useLayoutEffect(()=>{
  const element=root.current;if(!element)return;
  const resize=new ResizeObserver(([entry])=>{if(entry&&!forcedDevice)setDevice(deviceForWidth(entry.contentRect.width));});resize.observe(element);
  if(forcedDevice)setDevice(forcedDevice);
  return()=>resize.disconnect();
 },[forcedDevice,root]);
 useEffect(()=>{
  const rootEl=root.current;if(!rootEl)return;
  const decorate=()=>{
   const scopes=[rootEl,...Array.from(document.querySelectorAll<HTMLElement>('.museum-dialog'))];
   for(const surface of scopes){
    surface.querySelectorAll<HTMLElement>('*').forEach(el=>{
     if(el.closest('[data-editor-ui]')||el.closest('svg')||['CANVAS','STYLE','SCRIPT','VIDEO','AUDIO','SOURCE','INPUT','TEXTAREA','OPTION','SELECT'].includes(el.tagName)||el.classList.contains('scene')||el.closest('.scene'))return;
     if(!el.dataset['visualId']){
      const scope=el.closest<HTMLElement>('[data-visual-scope]');
      const stop=scope??surface;const segments:string[]=[];let current:HTMLElement|null=el;
      while(current&&current!==stop){const tag=current.tagName.toLowerCase();const siblings=current.parentElement?Array.from(current.parentElement.children).filter(e=>e.tagName===current?.tagName):[];segments.unshift(`${tag}:${siblings.indexOf(current)}`);current=current.parentElement;}
      el.dataset['visualId']=`${scope?.dataset['visualScope']??'museum'}/${segments.join('/')}`;
     }
     const id=el.dataset['visualId'];if(!id)return;
     const rule=exhibition.visual.rules[id];
     if(applied.current.has(el))el.style.cssText=applied.current.get(el)??'';
     else applied.current.set(el,el.style.cssText);
     const css=visualStyle(exhibition.visual,id,device);
     for(const [key,value] of Object.entries(css)){if(value!==undefined)Reflect.set(el.style,key,typeof value==='number'&&!['opacity','zIndex','lineHeight'].includes(key)?`${value}px`:String(value));}
     if(rule?.text!==undefined&&!el.dataset['editPath']&&el.children.length===0&&el.textContent!==rule.text)el.textContent=rule.text;
    });
   }
  };
  decorate();let scheduled=false;
  const observer=new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;decorate();});});
  observer.observe(rootEl,{childList:true,subtree:true});
  const portalObserver=new MutationObserver(()=>{if(document.querySelector('.museum-dialog'))decorate();});portalObserver.observe(document.body,{childList:true});
  return()=>{observer.disconnect();portalObserver.disconnect();for(const el of applied.current.keys())if(!el.isConnected)applied.current.delete(el);};
 },[exhibition,device,root]);
 return device;
}
