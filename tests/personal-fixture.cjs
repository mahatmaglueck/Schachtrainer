// Kleine Nextcloud-Hülle mit den statischen Feldern der persönlichen Einstellungen.
const fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const template=read('templates/personal.php')
const duration='<label for="stp-minutes"></label><select id="stp-minutes" data-k="planMinutes" data-saved="10">'+[0,5,10,20].map(n=>'<option value="'+n+'">'+n+'</option>').join('')+'</select>'
const html='<html lang="de"><body><div id="schachtrainer-personal">'+
 duration+
 '<select id="stp-lang"><option value="de">Deutsch</option></select>'+
 '<select id="stp-coach"><option value="erna">Oma Erna</option><option value="fridolin">Fridolin</option></select>'+
 '<input type="checkbox" id="stp-zen" data-k="zen" checked><label for="stp-zen"></label>'+
 '<select id="stp-pieces" data-k="pieces"><option value="geschnitzt">Geschnitzt</option><option value="klar">Klar</option></select><label for="stp-pieces"></label>'+
 '<input type="checkbox" id="stp-sound" data-k="sound" checked><label for="stp-sound"></label>'+
 template.match(/<p>\s*<input id="stp-motion"[\s\S]*?<\/p>/)[0]+
 template.match(/<details id="bellSettings">[\s\S]*?<\/details>/)[0]+'<p id="stp-msg"></p></div></body></html>'
module.exports={html,css:read('css/settings.css'),scripts:['js/l10n-texts.js','js/personal.js'].map(read)}
