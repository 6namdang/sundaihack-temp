// run the dashboard's view functions against the bundle with a minimal fake DOM, to catch runtime errors before deploy
const fs=require('fs'); const B=JSON.parse(fs.readFileSync('site/data/bundle.json','utf8'));
const els={}; const el=()=>({innerHTML:'',textContent:'',style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},querySelectorAll(){return[]},querySelector(){return el()},setAttribute(){},appendChild(){}});
global.document={getElementById:id=>els[id]||(els[id]=el()),querySelector:()=>el(),querySelectorAll:()=>[],addEventListener(){},createElement:()=>el(),body:el(),title:''};
global.window={addEventListener(){},scrollTo(){},location:{hash:process.argv[2]||'#glance'}}; global.location=window.location; global.localStorage={getItem(){return null},setItem(){}};
global.fetch=async()=>({ok:true,json:async()=>B}); global.history={replaceState(){}};
process.on('unhandledRejection',e=>{console.log('ERR',e&&e.stack.split('\n').slice(0,3).join(' | '));process.exit(1)});
try{ require(process.cwd()+'/site/app.js'); }catch(e){ console.log('ERR',e.stack.split('\n').slice(0,3).join(' | ')); process.exit(1); }
setTimeout(()=>{ console.log((els.main||{innerHTML:''}).innerHTML.slice(0,300)); const n=Object.values(els).map(e=>e.innerHTML.length).reduce((a,b)=>a+b,0); console.log(process.argv[2],'rendered chars',n); },300);
