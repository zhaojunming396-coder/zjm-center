import test from 'node:test';
import assert from 'node:assert/strict';
import { photographyMetadata } from './lib/photography-metadata.mjs';
function fixture(little=true, date='2026:12:03 14:22:30') {
  const b=Buffer.alloc(2048);b.write(little?'II':'MM');
  const u16=(n,o)=>little?b.writeUInt16LE(n,o):b.writeUInt16BE(n,o);
  const u32=(n,o)=>little?b.writeUInt32LE(n,o):b.writeUInt32BE(n,o);
  u16(42,2);u32(8,4);let payload=1024;
  function ifd(at,entries){u16(entries.length,at);for(const [n,[tag,type,value]] of entries.entries()){
    const e=at+2+n*12;u16(tag,e);u16(type,e+2);
    if(type===2){const bytes=Buffer.from(value+'\0');u32(bytes.length,e+4);if(bytes.length<=4)bytes.copy(b,e+8);else{u32(payload,e+8);bytes.copy(b,payload);payload+=bytes.length;}}
    else if(type===5){u32(1,e+4);u32(payload,e+8);u32(value[0],payload);u32(value[1],payload+4);payload+=8;}
    else {u32(1,e+4);if(type===3)u16(value,e+8);else u32(value,e+8);}
  }}
  ifd(8,[[0x110,2,'Test Camera'],[0x8769,4,128]]);
  ifd(128,[[0x9003,2,date],[0x9011,2,'+08:00'],[0xa434,2,'24-70mm Lens'],[0x829a,5,[1,250]],[0x829d,5,[28,10]],[0x920a,5,[50,1]],[0x8827,3,400]]);
  return Buffer.concat([Buffer.from('Exif\0\0'),b.subarray(0,payload)]);
}
for(const little of [true,false])test(`EXIF fields (${little?'LE':'BE'})`,()=>{
  assert.deepEqual(photographyMetadata(fixture(little)),{takenAt:'2026-12-03T14:22:30+08:00',camera:{body:'Test Camera',lens:'24-70mm Lens',focalLength:'50mm',aperture:'f/2.8',shutter:'1/250',iso:400}});
});
test('missing, malformed and truncated EXIF never invents fields',()=>{
  for(const value of [undefined,Buffer.alloc(0),Buffer.from('invalid'),fixture().subarray(0,18)])assert.deepEqual(photographyMetadata(value),{});
});
test('invalid date omitted while camera survives',()=>{
  const result=photographyMetadata(fixture(true,'2026:02:31 14:22:30'));assert.equal(result.takenAt,undefined);assert.equal(result.camera.iso,400);
});
test('modification date is not capture date',()=>{
  const value=fixture();value.writeUInt16LE(0x132,6+128+2);assert.equal(photographyMetadata(value).takenAt,undefined);
});
test('raw TIFF accepted',()=>assert.equal(photographyMetadata(fixture().subarray(6)).camera.shutter,'1/250'));

test('new-series import reads EXIF while repeat import preserves editorial values',async()=>{
  const {mkdtemp,mkdir,readFile,writeFile,rm}=await import('node:fs/promises');
  const {tmpdir}=await import('node:os');const {default:path}=await import('node:path');
  const {default:sharp}=await import('sharp');const {importPhotography}=await import('./lib/photography-import.mjs');
  const root=await mkdtemp(path.join(tmpdir(),'photo-exif-'));
  try {
    const folder=path.join(root,'public/photography/new-series');await mkdir(folder,{recursive:true});
    await sharp({create:{width:32,height:24,channels:3,background:'#888'}}).withExif({IFD0:{Model:'Test Camera'},IFD2:{DateTimeOriginal:'2026:12:03 14:22:30',LensModel:'Test Lens'}}).jpeg().toFile(path.join(folder,'01.jpg'));
    await importPhotography({root,log:()=>{}});
    const file=path.join(root,'content/photography/new-series.json');const data=JSON.parse(await readFile(file,'utf8'));
    assert.equal(data.images[0].camera.lens,'Test Lens');assert.match(data.images[0].takenAt,/^2026-12-03T14:22:30/);
    data.images[0].camera.body='Editorial value';await writeFile(file,JSON.stringify(data));
    await importPhotography({root,log:()=>{}});assert.equal(JSON.parse(await readFile(file,'utf8')).images[0].camera.body,'Editorial value');
  } finally {await rm(root,{recursive:true,force:true});}
});
