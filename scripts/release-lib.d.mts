export interface ReleaseManifest { schemaVersion:number;sha:string;builtAt:string;entries:number;contentDigest:string;assets:Record<string,string> }
export function createManifest(dir:string,sha:string,builtAt:string,entries:number):Promise<ReleaseManifest>;
export function verifyRelease(expected:ReleaseManifest,base:string,fetcher?: (url:URL,options?:RequestInit)=>Promise<Response>):Promise<number>;
export function assetDigest(assets:Record<string,string>):string;
