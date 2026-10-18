import type { Kind } from './types';
const sections: Record<Kind,string>={venue:'dia-diem',song:'bai-hat',game:'tro-choi',activity:'hoat-dong'};
export const normalizeBase=(base='/')=>'/'+base.split('/').filter(Boolean).join('/')+(base.split('/').filter(Boolean).length?'/':'');
export const appHref=(route:string,base='/')=>normalizeBase(base)+'#/'+route;
export const pathForEntry=(e:{kind:Kind;id:string},base='/')=>normalizeBase(base)+sections[e.kind]+'/'+encodeURIComponent(e.id)+'/';
export function canonicalForEntry(e:{kind:Kind;id:string},site:string,base='/') {
 return new URL(pathForEntry(e,base),new URL(site).origin).href;
}
export function parseRoute(pathname:string,hash:string,base='/') {
 const prefix=normalizeBase(base);
 const [section,id]=pathname.startsWith(prefix)?pathname.slice(prefix.length).split('/'):[];
 if (id && Object.values(sections).includes(section)) return 'chi-tiet/'+id;
 return hash.startsWith('#/')?hash.slice(2):'';
}
