// Read only the photographic EXIF tags we display. Never publish GPS or infer dates from file timestamps.
export function photographyMetadata(exif) {
  if (!Buffer.isBuffer(exif)) return {};
  try {
    const b = exif.subarray(exif.subarray(0, 6).toString() === 'Exif\0\0' ? 6 : 0);
    const little = b.subarray(0, 2).toString() === 'II';
    if (!little && b.subarray(0, 2).toString() !== 'MM') return {};
    const u16 = o => little ? b.readUInt16LE(o) : b.readUInt16BE(o);
    const u32 = o => little ? b.readUInt32LE(o) : b.readUInt32BE(o);
    const i32 = o => little ? b.readInt32LE(o) : b.readInt32BE(o);
    if (u16(2) !== 42) return {};
    const values = new Map();
    const tags = new Set([0x10f,0x110,0x8769,0x9003,0x9011,0x829a,0x829d,0x8827,0x9204,0x920a,0xa434]);
    const sizes = {1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8};
    const directory = offset => {
      if (offset < 8 || offset + 2 > b.length) return;
      const count = u16(offset);
      if (count > 512 || offset + 2 + count * 12 > b.length) return;
      for (let n=0;n<count;n++) {
        const entry=offset+2+n*12, tag=u16(entry), type=u16(entry+2), length=u32(entry+4);
        if (!tags.has(tag) || !sizes[type] || !length || length>4096) continue;
        const bytes=length*sizes[type], at=bytes<=4?entry+8:u32(entry+8);
        if (at<0 || at+bytes>b.length) continue;
        let value;
        if(type===2)value=b.subarray(at,at+bytes).toString('utf8').replace(/\0.*$/s,'').trim();
        else if(type===3)value=u16(at);
        else if(type===4)value=u32(at);
        else if(type===5||type===10){const denominator=type===10?i32(at+4):u32(at+4);if(denominator)value=(type===10?i32(at):u32(at))/denominator;}
        if(value!==undefined)values.set(tag,value);
      }
    };
    directory(u32(4));
    if(Number.isInteger(values.get(0x8769)))directory(values.get(0x8769));
    const text=tag=>typeof values.get(tag)==='string'?values.get(tag):undefined;
    const positive=tag=>typeof values.get(tag)==='number'&&values.get(tag)>0&&Number.isFinite(values.get(tag))?values.get(tag):undefined;
    const camera={},round=n=>String(Math.round(n*100)/100);
    if(text(0x110))camera.body=text(0x110);
    if(text(0xa434))camera.lens=text(0xa434);
    if(positive(0x920a))camera.focalLength=round(positive(0x920a))+'mm';
    if(positive(0x829d))camera.aperture='f/'+round(positive(0x829d));
    if(positive(0x829a)){const seconds=positive(0x829a);const inverse=Math.round(1/seconds);camera.shutter=seconds<1&&Math.abs(1/inverse-seconds)/seconds<.02?'1/'+inverse:round(seconds)+'s';}
    if(positive(0x8827))camera.iso=positive(0x8827);
    if(typeof values.get(0x9204)==='number'&&Number.isFinite(values.get(0x9204)))camera.exposureCompensation=round(values.get(0x9204));
    const result=Object.keys(camera).length?{camera}:{};
    const date=text(0x9003)?.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})$/);
    if(date){
      const [,year,month,day,hour,minute,second]=date;
      const iso=`${year}-${month}-${day}T${hour}:${minute}:${second}`;
      const parsed=new Date(iso+'Z');
      if(Number(year)>=1900&&Number(year)<=9999&&Number.isFinite(parsed.valueOf())&&parsed.toISOString().slice(0,19)===iso){
        const offset=text(0x9011);
        result.takenAt=iso+(offset&&/^[+-](?:0\d|1[0-4]):[0-5]\d$/.test(offset)?offset:'');
      }
    }
    return result;
  } catch { return {}; }
}
