import { emptyVisual, type VisualData } from './visual-model';
import filmData from './films.json';
import references from './references.json';
import portrait from '@/assets/portrait.asset.json';
import mountain from '@/assets/mountain.asset.json';
import river from '@/assets/river.asset.json';

export interface Resource { label: string; url: string; type: 'image' | 'video' | 'audio' | 'link' }
export interface Film { id: string; title: string; director: string; year: string; country: string; kind: string; synopsis: string; context: string; characters: string[]; violence: string[]; power: string; intersection: string; resistance: string; question: string; sources: string[]; notes: string[]; image: string; resources: Resource[] }
export interface Block { id: string; title: string; body: string; image: string; x: number; y: number; z: number; width: number; action: 'info' | 'film' | 'room' | 'link'; target: string }
export interface RoomFeatures { reflections: boolean; powerMap: boolean; colombianSources: boolean; shareButton: boolean }
export interface Room { id: string; title: string; short: string; description: string; question: string; topics: string[]; blocks: Block[]; filmIds: string[]; resources: Resource[]; features: RoomFeatures; hidden: boolean; wall: string; image: string }
export interface Reference { tipo_registro: string; autor: string; anio: number | string; titulo: string; aporte: string; url: string }
export interface Theme { wall: string; floor: string; accent: string; font: string; lighting: number; transition: number; background: string; text: string; highlight: string; bodyFont: string; titleSize: number; textSize: number; artworkScale: number; showFloorMarkers: boolean; showBench: boolean; showWallTexture: boolean }
export interface Exhibition { title: string; subtitle: string; introduction: string; rooms: Room[]; films: Film[]; theme: Theme; ui: Record<UiKey, string>; references: Reference[]; heroImage: string; visual: VisualData }
export const conceptImages = [portrait.url, mountain.url, river.url];
const roomInfo = [
 ['Umbral','Bienvenidos fuera de cuadro','El cine no solamente cuenta historias: abre un espacio para cuestionar las estructuras que determinan cómo viven, deciden, resisten y habitan el mundo las mujeres. Esta exposición propone mirar de nuevo, escuchar y reconocer la capacidad de transformar la realidad.','¿Qué historias han quedado fuera de nuestra mirada?',['Cine','Cuerpos','Resistencias']],
 ['Diez historias, diez miradas','Diez historias, diez miradas','Diez obras de ficción y documentales dialogan sin borrar sus diferencias. Las ficciones construyen personajes; los documentales registran experiencias de personas reales. Cada película es una entrada a las relaciones entre cuerpo, poder y resistencia.','¿Quién mira, quién habla y quién queda fuera del cuadro?',['Ficción','Documental','Miradas']],
 ['El cuerpo como territorio','El cuerpo como territorio','Las violencias no son hechos aislados: las sostienen relaciones de poder. En Te doy mis ojos el control de pareja limita la autonomía; en Ellas hablan la violencia sexual se relaciona con una autoridad religiosa; en Chocó la desigualdad material hace visible la distribución injusta del trabajo y el cuidado.','¿Qué violencias hemos aprendido a considerar normales?',['Física','Sexual','Psicológica','Simbólica','Económica','Institucional','Estructural']],
 ['Las estructuras del poder','Las estructuras del poder','La familia, el Estado, la justicia, la religión y el mercado laboral pueden proteger derechos o reproducir desigualdad. En tierra de hombres cuestiona el acoso y las barreras judiciales; Las hermanas de la Magdalena confronta el encierro y la explotación legitimados como corrección moral. El patriarcado organiza jerarquías, no solo actitudes individuales.','¿Qué instituciones protegen y cuáles silencian?',['Familia','Estado','Justicia','Religión','Comunidad','Mercado laboral','Sociedad','Normas culturales']],
 ['Los cuerpos no son iguales','Los cuerpos no son iguales','La interseccionalidad, formulada por Kimberlé Crenshaw (1989), cuestiona los análisis que separan género y racismo. Chocó y El color púrpura permiten examinar desigualdades articuladas. Señorita María añade territorio y normas de género; Biabu Chupea exige una mirada situada que no estigmatice a los pueblos indígenas.','¿Quién tiene recursos, reconocimiento y posibilidades de decidir?',['Género','Raza','Clase social','Sexualidad','Identidad de género','Edad','Territorio','Condiciones económicas']],
 ['Las resistencias','Otras formas de habitar el mundo','Las mujeres no son únicamente víctimas. La deliberación colectiva de Ellas hablan, la organización por la paz en Cuando las aguas se juntan y la persistencia cotidiana de María expresan agencia. Resistir no es una obligación ni una medida del valor de una víctima: requiere condiciones materiales, vínculos y reconocimiento.','¿Qué cambia cuando la resistencia deja de ser solitaria?',['Solidaridad','Organización colectiva','Autonomía','Denuncia','Memoria','Defensa del territorio','Construcción de identidad','Ruptura de mandatos']],
 ['Colombia en el cuadro','El cine frente a nuestra realidad','Mi cuerpo es la verdad (Comisión de la Verdad, 2022) documenta impactos diferenciados de la guerra y resistencias de mujeres y personas LGBTIQ+. La guerra inscrita en el cuerpo (CNMH, 2017) analiza la violencia sexual en el conflicto. Cuando las aguas se juntan dialoga directamente con estos procesos; Chocó, Señorita María y Biabu Chupea abren preguntas sobre desigualdad territorial, ruralidad, racialización y autonomía. Las conexiones no equivalen a afirmar que todos los casos narrados corresponden al conflicto armado.','¿Cómo reconocer diferencias sin convertirlas en desigualdades?',['Conflicto armado','Mujeres rurales','Mujeres afrocolombianas','Mujeres indígenas','Defensoras del territorio','Violencias domésticas','Identidad de género']],
 ['Archivo de voces','Las preguntas que nos quedan','Un archivo vivo de miradas y preguntas. Puedes compartir una reflexión sin dar tu nombre. Las contribuciones se revisan antes de aparecer en el muro para proteger este espacio de escucha. Evita incluir datos personales o testimonios de otras personas sin su consentimiento.','¿Qué formas de resistencia reconoces en tu vida cotidiana?',['Escucha','Memoria','Reflexión colectiva']],
 ['Salir de la pantalla','Salir de la pantalla','El cine es una herramienta de memoria, denuncia y reconocimiento, no un sustituto de la acción. Mirar críticamente implica interrogar nuestros vínculos, las instituciones y las condiciones que sostienen la violencia. Salimos del museo con una responsabilidad compartida: no volver invisible lo que hemos aprendido a reconocer.','Después de mirar estas historias, ¿qué cosas ya no podemos seguir considerando normales?',['Memoria','Reconocimiento','Transformación social']],
] as const;
export const uiDefaults = {
 brandMark:'fc', brandName:'FUERA DE CUADRO', brandTagline:'EXPOSICIÓN CINEMATOGRÁFICA',
 navTour:'Recorrido', navFilms:'Las películas', navVoices:'Archivo de voces', navAbout:'Sobre la exposición',
 entranceLabel:'CINE, CUERPOS Y RESISTENCIAS / 2026', entranceDescription:'Una exposición sobre los cuerpos, las violencias, las relaciones de poder y las resistencias de las mujeres.', enterButton:'Entrar a la exposición', sensitiveNote:'Contiene relatos de violencia de género. Recorre a tu ritmo.',
 captionNumber:'01 / 10', captionText:'Las historias que merecen estar en el cuadro.', captionNote:'Fotografía conceptual original · No es un fotograma',
 roomEyebrow:'CINE, CUERPOS Y RESISTENCIAS', filmEyebrow:'UNIVERSO CINEMATOGRÁFICO', exploreRoom:'Explorar esta sala', closeReading:'Cerrar lectura', backToMuseum:'Volver al museo',
 panoramaLabel:'RECORRIDO 360°', panoramaFree:'EXPLORACIÓN LIBRE', panoramaVirtual:'MUSEO VIRTUAL', mapButton:'Mapa del museo', mapTitle:'PLANO DEL MUSEO',
 readingRoom:'LECTURA CURATORIAL', readingFilm:'ARCHIVO CINEMATOGRÁFICO', imageDisclaimer:'Imagen conceptual original, no es un póster ni un fotograma.', analysisNote:'Lectura curatorial fundamentada; no son citas textuales ni descripciones de escenas no verificadas.', sourcesNote:'Investigación documental web. No se atribuye visionado integral de las diez obras. Consulta: diciembre de 2026.', leaveReflection:'Dejar una reflexión',
 powerMapTitle:'CUERPO Y AUTONOMÍA', reflectionTitle:'Deja una voz en el archivo', reflectionPlaceholder:'Lo que estas historias me hicieron mirar…', reflectionButton:'Compartir reflexión', reflectionSent:'Tu reflexión está guardada y pendiente de revisión.', wallTitle:'Muro de reflexiones', wallEmpty:'El archivo espera sus primeras voces.', shareButton:'Compartir lo que me llevo',
 railLabel:'EL RECORRIDO', colophon:'UNA EXPOSICIÓN PARA MIRAR DE NUEVO.', editLink:'EDITAR EXPOSICIÓN',
 filmsTitle:'Diez historias, diez miradas', sourcesTitle:'Bibliografía y fuentes', sourcesIntro:'Se distinguen los hechos documentados de la interpretación curatorial. No se incluyen diálogos inventados ni imágenes presentadas como fotogramas oficiales.',
 aboutTitle:'Fuera de cuadro', aboutLead:'Las historias que el cine nos obliga a mirar.', aboutHeading1:'Cine, cuerpos y resistencias', aboutBody1:'Exposición universitaria de enfoque crítico, feminista, interseccional y territorial. Diez películas dialogan sobre las violencias, las relaciones de poder y la capacidad de las mujeres para transformar sus mundos.', aboutHeading2:'Cuidado y derechos de imagen', aboutBody2:'Se abordan violencia sexual, doméstica, institucional, racismo y mutilación genital. Las imágenes de esta exposición son obras conceptuales originales, no representan personajes ni participantes reales de las películas.', aboutButton:'Entrar al museo',
 wallLabelTitle:'FUERA DE CUADRO', artworkLabel:'Obra conceptual · No es un fotograma',
};
export type UiKey = keyof typeof uiDefaults;
export const themeDefaults: Theme = {wall:'#302c2b',floor:'#34312f',accent:'#9a343e',font:'Georgia',lighting:1,transition:0.8,background:'#141210',text:'#ece5d8',highlight:'#ece5d8',bodyFont:'Arial',titleSize:88,textSize:14,artworkScale:1,showFloorMarkers:true,showBench:true,showWallTexture:true};
const defaultFilmIds=(i:number,ids:string[])=>i===0?ids.filter((_,j)=>j%3===0).slice(0,3):i===1?ids:ids.filter((_,j)=>j%3===i%3).slice(0,3);
const defaultFeatures=(i:number):RoomFeatures=>({reflections:i===7,powerMap:i===3,colombianSources:i===6,shareButton:i===8});
const filmIds=filmData.map(f=>f.id);
/** Fill every missing field so older saved exhibitions keep working with the full editor. */
export function normalizeExhibition(raw:Partial<Exhibition>):Exhibition{
 const films=(raw.films??[]).map(f=>({...f,resources:f.resources??[],characters:f.characters??[],violence:f.violence??[],sources:f.sources??[],notes:f.notes??[]}));
 const ids=films.map(f=>f.id);
 const rooms=(raw.rooms??[]).map((r,i)=>({...r,blocks:r.blocks??[],topics:r.topics??[],filmIds:r.filmIds??defaultFilmIds(i,ids),resources:r.resources??[],features:{...defaultFeatures(i),...(r.features??{})},hidden:r.hidden??false,wall:r.wall??'',image:r.image??''}));
 return {title:raw.title??'FUERA DE CUADRO',subtitle:raw.subtitle??'',introduction:raw.introduction??'',films,rooms,theme:{...themeDefaults,...(raw.theme??{})},ui:{...uiDefaults,...(raw.ui??{})},references:raw.references??(references as Reference[]),heroImage:raw.heroImage??'',visual:{...emptyVisual(),...raw.visual}};
}
export const initialExhibition: Exhibition = normalizeExhibition({
 title:'FUERA DE CUADRO', subtitle:'las historias que el cine nos obliga a mirar',
 introduction:roomInfo[0][2],
 films:filmData.map((f,i)=>({...f, image:conceptImages[i % 3] ?? portrait.url, resources:[]})),
 rooms:roomInfo.map((r,i)=>({id:String(i),short:r[0],title:r[1],description:r[2],question:r[3],topics:[...r[4]],blocks:[],filmIds:defaultFilmIds(i,filmIds),resources:[],features:defaultFeatures(i),hidden:false,wall:'',image:''})),
 theme:themeDefaults
});
export { references };
export function nextRoom(index:number,length:number,direction:number) {return Math.max(0,Math.min(length-1,index+direction));}
export function validReflection(body:string){return body.trim().length>=10 && body.trim().length<=1200;}
