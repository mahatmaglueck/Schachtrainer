const acorn=require('acorn'),walk=require('acorn-walk'),fs=require('fs');
const root=process.argv[2];
const html=fs.readFileSync(root+'/src/trainer.html','utf8');const lines=html.split('\n');
const start=lines.indexOf('<script>',829),end=lines.lastIndexOf('</script></body></html>');
let js=lines.slice(start+1,end).join('\n').replace(/__L10N__|__DATA__|__NCCFG__/g,'null');
const APP=fs.readdirSync(root+'/src/app').filter(f=>f.endsWith('.js')).sort();js=js.replace('/*__APP__*/',()=>APP.filter(f=>!/held/.test(f)).map(f=>fs.readFileSync(root+'/src/app/'+f,'utf8')).join('')).replace(/__L10N__|__DATA__|__NCCFG__/g,'null');
const hero=APP.filter(f=>/held/.test(f)).map(f=>fs.readFileSync(root+'/src/app/'+f,'utf8')).join('');
const out=new Map();
function add(s,src){s=s.replace(/\s+/g,' ');for(let f of s.split(/<[^>]*>/)){const t=f.trim();if(!t||!/[A-Za-z]{2}/.test(t))continue;if(/^[\w$.\-#:\/]+$/.test(t)&&!/^[A-Z][a-z]{2,}/.test(t))continue;if(/[{};=<>]|=>|px\b|rgba/.test(t.replace(/\{\w+\}/g,'')))continue;if(!out.has(t))out.set(t,src)}}
function strs(node,src){walk.full(node,n=>{if(n.type==='Literal'&&typeof n.value==='string')add(n.value,src);if(n.type==='TemplateLiteral'){let s='';n.quasis.forEach((q,i)=>{s+=q.value.cooked;if(i<n.expressions.length)s+='{'+i+'}'});add(s,src)}})}
function scan(code,name){const ast=acorn.parse(code,{ecmaVersion:'latest',locations:true,allowReturnOutsideFunction:true});
 walk.fullAncestor(ast,(node,anc)=>{const ln=name+':'+node.loc.start.line;
  if(node.type==='Property'){const k=node.key&&(node.key.name||node.key.value);if(k==='en'||/_en$/.test(k||''))strs(node.value,ln)}
  if(node.type==='VariableDeclarator'&&/_EN$/.test(node.id.name||''))strs(node.init,ln);
  if(node.type==='CallExpression'&&(node.callee.name==='L2'||node.callee.name==='hjProT')&&node.arguments[1])strs(node.arguments[1],ln);
  if(node.type==='ConditionalExpression'&&/LANG|LDE|HJ_DE|L2/.test(code.slice(node.test.start,node.test.end)))strs(node.alternate,ln);
 })}
scan(js,'trainer');scan(hero,'hero');
const arr=[...out].map(([k,v])=>({k,v}));fs.writeFileSync('/tmp/i18n/en_src.json',JSON.stringify(arr));
console.log(arr.length,arr.reduce((a,b)=>a+b.k.length,0));
