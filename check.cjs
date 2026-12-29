const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=__dirname,files=fs.readdirSync(root);
for(const f of files.filter(f=>f.endsWith('.js')))new vm.Script(fs.readFileSync(path.join(root,f),'utf8'),{filename:f});
for(const f of files.filter(f=>/\.(html|css)$/.test(f))){
 const s=fs.readFileSync(path.join(root,f),'utf8');
 const re=f.endsWith('.html')?/(?:src|href)="([^"]+)"/g:/url\(['"]?([^)'"]+)['"]?\)/g;
 for(const [,ref] of s.matchAll(re)){
  if(ref.startsWith('#')||ref.startsWith('data:'))continue;
  if(!files.includes(ref))throw Error(f+': missing or mismatched filename '+ref);
 }
}
console.log('JavaScript syntax and local asset paths OK');
