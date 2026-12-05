import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { photographyMetadata } from './lib/photography-metadata.mjs';
import { photoAssetFile } from './lib/photography-assets.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const write=process.argv.includes('--write'), jobs=[];
let photos=0,dates=0,lenses=0,changed=0;
// Complete the read/parse pass before writing; preserve existing fields and all curation decisions.
for(const name of (await readdir(path.join(root,'content/photography'))).filter(f=>f.endsWith('.json')).sort()){
  const file=path.join(root,'content/photography',name),data=JSON.parse(await readFile(file,'utf8'));let dirty=false;
  for(const photo of data.images.filter(p=>p.type==='photo')){
    photos++;
    const file=photoAssetFile(path.join(root,'public'),photo.fullSrc??photo.src,photo.id);
    const info=photographyMetadata((await sharp(file).metadata()).exif);
    if(!photo.takenAt&&info.takenAt){photo.takenAt=info.takenAt;dirty=true;}
    const camera={...info.camera,...photo.camera};
    if(Object.keys(camera).length&&JSON.stringify(camera)!==JSON.stringify(photo.camera)){photo.camera=camera;dirty=true;}
    if(photo.takenAt)dates++;if(photo.camera?.lens)lenses++;
  }
  if(dirty){jobs.push({file,data});changed++;}
}
if(write)for(const {file,data} of jobs)await writeFile(file,JSON.stringify(data,null,2)+'\n');
console.log(JSON.stringify({mode:write?'filled missing fields':'dry run',photos,withCaptureDate:dates,withLensModel:lenses,changedSeries:changed},null,2));
