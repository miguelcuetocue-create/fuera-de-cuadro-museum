import { supabase } from '@/integrations/supabase/client';
import { normalizeExhibition, type Exhibition } from './model';
import type { Json } from '@/integrations/supabase/types';
export async function readExhibition(draft=false):Promise<Exhibition|null>{
 const {data,error}=await supabase.from('exhibitions').select('content').eq('id',draft?'draft':'published').maybeSingle();if(error)throw error;
 const c=data?.content;if(c&&typeof c==='object'&&!Array.isArray(c)&&'rooms' in c&&'films' in c)return normalizeExhibition(c as unknown as Partial<Exhibition>);return null;
}
export async function saveExhibition(exhibition:Exhibition,publish=false,versioned=true){
 const content=JSON.parse(JSON.stringify(exhibition)) as NonNullable<Json>;
 if(versioned){const version=await supabase.from('exhibition_versions').insert({content});if(version.error)throw version.error;}
 const result=await supabase.from('exhibitions').upsert({id:publish?'published':'draft',content,published:publish,updated_at:new Date().toISOString()});if(result.error)throw result.error;
}
export async function mediaUpload(file:File){
 const path=crypto.randomUUID()+'/'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_');
 const uploaded=await supabase.storage.from('exhibition-media').upload(path,file);if(uploaded.error)throw uploaded.error;
 return 'storage:'+path;
}
export async function resolveMedia(exhibition:Exhibition){
 const copy=structuredClone(exhibition);const paths=new Set<string>();[copy.heroImage,...copy.rooms.map(r=>r.image),...copy.rooms.flatMap(r=>r.resources.map(x=>x.url))].forEach(u=>{if(u.startsWith('storage:'))paths.add(u.slice(8));});copy.films.forEach(f=>{if(f.image.startsWith('storage:'))paths.add(f.image.slice(8));f.resources.forEach(r=>{if(r.url.startsWith('storage:'))paths.add(r.url.slice(8));});});copy.rooms.forEach(r=>r.blocks.forEach(b=>{if(b.image.startsWith('storage:'))paths.add(b.image.slice(8));}));
 copy.visual.blocks.forEach(b=>{if(b.image.startsWith('storage:'))paths.add(b.image.slice(8));});
 if(!paths.size)return copy;
 const signed=await supabase.storage.from('exhibition-media').createSignedUrls([...paths],3600);if(signed.error)throw signed.error;const urls=new Map(signed.data.map(d=>[d.path,d.signedUrl]));
 const url=(s:string)=>s.startsWith('storage:')?(urls.get(s.slice(8))??''):s;
 copy.films.forEach(f=>{f.image=url(f.image);f.resources.forEach(r=>r.url=url(r.url));});copy.rooms.forEach(r=>{r.image=url(r.image);r.resources.forEach(x=>x.url=url(x.url));r.blocks.forEach(b=>b.image=url(b.image));});copy.heroImage=url(copy.heroImage);copy.visual.blocks.forEach(b=>b.image=url(b.image));return copy;
}
