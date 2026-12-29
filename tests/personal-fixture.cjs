// Kleine Nextcloud-Hülle mit den statischen Feldern der persönlichen Einstellungen.
const fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const template=read('templates/personal.php')
const duration='<label for="stp-minutes"></label><select id="stp-minutes" data-k="planMinutes" data-saved="10">'+[0,5,10,20].map(n=>'<option value="'+n+'">'+n+'</option>').join('')+'</select>'
// PHP läuft im Test nicht. Die Schleifen der Vorlage werden hier mit denselben Werten ausgeschrieben, das Gerüst kommt aus der Vorlage.
const block=re=>{const m=template.match(re);if(!m)throw Error('Vorlage geändert: '+re);return m[0]}
const PIECES=['geschnitzt','klar','bauernhain']
const one=block(/<label class="stp-look">[\s\S]*?<\/label>/)
const looks='<h3 id="stp-lookt"></h3>'+block(/<fieldset id="stp-looks"[^>]*>/)+PIECES.map((k,n)=>one
 .replace(/<\?php foreach \(\['b', 'w'\][\s\S]*?<\?php \} \} \?>/,['b','w'].flatMap((c,r)=>[...'kqrbnp'].map((p,i)=>`<i class="${(r+i)%2?'d':'l'}"><b class="${c} p${p}"></b></i>`)).join(''))
 .replaceAll('<?php p($k); ?>',k).replace(/<\?php if [\s\S]*?\} \?>/,n?'':'checked').replace(/<\?php p\(\$(name|about)\); \?>/g,'')).join('')+'</fieldset>'
const tones=['sound','voices'].map(k=>block(new RegExp('<p>\\s*<input id="stp-'+k+'"[\\s\\S]*?</p>')).replace(/<\?php p\([\s\S]*?\?>/g,'').replace(/<\?php if [\s\S]*?\} \?>/g,'checked')).join('')
const wahl=(k,L)=>block(new RegExp('<label for="stp-'+k+'">[\\s\\S]*?<\\/p>')).replace(/<\?php foreach[\s\S]*?<\?php \} \?>/,L.map(k=>`<option value="${k}"></option>`).join('')),hilfe=wahl('zughilfe',['auto','an','aus']),tiefe=wahl('zugtiefe',['an','zu'])
const stories=block(/<div id="stp-stories">[\s\S]*?<\/div>/)
const packs=block(/<div id="stp-packs">[\s\S]*?<\/div>/)
const help=block(/<div id="stp-help">[\s\S]*?<\/div>/)
if(/<\?php/.test(hilfe+tiefe+looks+tones+stories+packs+help))throw Error('Vorlage enthält unbekanntes PHP')
const html='<html lang="de"><body><div id="schachtrainer-personal">'+
 duration+
 '<select id="stp-lang"><option value="de">Deutsch</option></select>'+
 '<select id="stp-coach"><option value="erna">Oma Erna</option><option value="fridolin">Fridolin</option></select>'+
 '<input type="checkbox" id="stp-zen" data-k="zen" checked><label for="stp-zen"></label>'+
 '<p>'+hilfe+'<p>'+tiefe+tones+stories+packs+looks+help+
 template.match(/<p>\s*<input id="stp-motion"[\s\S]*?<\/p>/)[0]+
 template.match(/<details id="bellSettings">[\s\S]*?<\/details>/)[0]+'<p id="stp-msg"></p></div></body></html>'
// Die Verwaltung zeigt dieselbe Liste mit Knöpfen.
const verwaltung=html.replace(packs,/<div id="stp-packs" data-load>[\s\S]*?<\/div>/.exec(read('templates/admin.php'))[0])
module.exports={html,verwaltung,css:read('css/look.css')+read('css/settings.css'),scripts:['js/l10n-texts.js','js/packs.js','js/personal.js'].map(read)}
