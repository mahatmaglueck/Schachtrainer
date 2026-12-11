/* ================= Heldenreise ================= */
const HJ_IMG=(window.__NC&&window.__NC.img)||'img/hero/';
const HJ={s:null,me:null,open:null,board:null,read:null,det:null};
const HJ_XP={tac:5,own:8,end:10,line:5};
const HJ_LVL=400,HJ_GOAL=3,HJ_DAY=864e5;
const HJ_DE=()=>LANG=='de';
const HL=(o,f)=>HJ_DE()?o[f]:trRaw(o[f+'_en']!=null?o[f+'_en']:o[f]);
/* Oberflächentexte der Reise: Deutsch, sonst Englisch */
const HJT_={
 de:{elo:'Elo',elobest:'Bestwert {n}',elolast:'letzte Partie {d}',elostart:'Startwert – spiel eine Partie',elowin:'Sieg gegen {n}',eloloss:'Niederlage gegen {n}',elodraw:'Remis gegen {n}',hero:'Held',appr:'Lehrling aus Bauernhain',lvl:'Stufe',xp:'EP',tonext:'noch {n} bis Stufe {l}',next:'Weiter: {t}',figs:'Die Figuren deiner Reise',
  chapter:'Kapitel',done:'geschafft',skipped:'übersprungen',here:'du bist hier',open:'offen',locked:'noch verschlossen',
  canskip:'Dein Rating ist hoch genug: Du kannst „{t}“ überspringen.',skip:'Kapitel überspringen',board:'Die Helden der Cloud',pub:'Meine Reise in der Rangliste zeigen',
  back:'← Zur Karte',duel:'⚔️ Duell gegen {n}',nextch:'Weiter: {t} →',fin:'Die Reise ist geschafft. Eine neue, schwerere Reise wartet.',
  trained:'{t}: Training geschafft!',win:'Sieg gegen {n}!',faced:'Du hast dich dem Meister gestellt.',played:'Partie gespielt – die Reise beginnt.',
  drawm:'Remis – fast! Versuch es noch einmal.',lost:'Verloren – aber jeder Meister hat mal verloren.',toj:'Zur Reise',close:'Schließen',
  duelto:'Zum Duell',tc:'Bedenkzeit {t} – vom Mentor festgelegt.',notc:'Ohne Uhr.',rlonly:'Die Rangliste gibt es in der Nextcloud-App.',load:'Lade …',
  alone:'Noch bist du allein unterwegs. Sobald jemand aus deiner Cloud die Heldenreise startet, erscheint er hier.',appr2:'Lehrling',finished:'Reise beendet',
  goal:'Tagesziel',goalx:'heute {n}/{g}',streak:'🔥 {n} Tag',streaks:'🔥 {n} Tage',goaldone:'Tagesziel geschafft!',streakmsg:'Serie: {n} Tage',
  req:'{m} rät: erst {l} – sonst gibt es höchstens zwei Sterne.',reqok:'Werte erfüllt.',requnk:'Deine Werte sind noch unbekannt – analysierte Partien machen sie sichtbar.',
  rev:'Revanche!',revtx:'{n} hat geübt und fordert dich heraus.',revgo:'Revanche annehmen',revwin:'Revanche gewonnen!',
  ngp:'Neue Reise beginnen ✦{n}',ngpq:'Die alten Gegner sind stärker geworden. Deine Erfahrung und dein Titel bleiben, die Kapitel beginnen von vorn.',ngpgo:'Neue Reise starten',ngpx:'Abbrechen',ngptag:'Reise ✦{n}',
  now:'Gerade',last:'Zuletzt aktiv',today:'heute',yday:'gestern',daysago:'vor {n} Tagen',stats:'Puzzles {t} · eigene Fehler {o} · Endspiele {e} · Eröffnungen {l}',
  lockedby:'🔒 Begegnest du in der Heldenreise – {w}',after:'nach {c}',later:'später'},
 en:{elo:'Elo',elobest:'Best {n}',elolast:'last game {d}',elostart:'Starting value – play a game',elowin:'Win against {n}',eloloss:'Loss against {n}',elodraw:'Draw against {n}',hero:'Hero',appr:'Apprentice from Pawnhollow',lvl:'Level',xp:'XP',tonext:'{n} to level {l}',next:'Next: {t}',figs:'The characters of your journey',
  chapter:'Chapter',done:'completed',skipped:'skipped',here:'you are here',open:'open',locked:'still locked',
  canskip:'Your rating is high enough: you may skip “{t}”.',skip:'Skip chapter',board:'Heroes of the cloud',pub:'Show my journey on the leaderboard',
  back:'← Back to the map',duel:'⚔️ Duel {n}',nextch:'Next: {t} →',fin:'The journey is complete. A new, harder journey awaits.',
  trained:'{t}: training complete!',win:'Victory over {n}!',faced:'You faced the master.',played:'Game played – the journey begins.',
  drawm:'A draw – so close! Try again.',lost:'Lost – but every master has lost before.',toj:'To the journey',close:'Close',
  duelto:'Start duel',tc:'Time control {t} – set by your mentor.',notc:'No clock.',rlonly:'The leaderboard is available in the Nextcloud app.',load:'Loading …',
  alone:'You are travelling alone so far. As soon as someone in your cloud starts the journey, they appear here.',appr2:'Apprentice',finished:'Journey complete',
  goal:'Daily goal',goalx:'today {n}/{g}',streak:'🔥 {n} day',streaks:'🔥 {n} days',goaldone:'Daily goal reached!',streakmsg:'Streak: {n} days',
  req:'{m} advises: first {l} – otherwise you can earn at most two stars.',reqok:'Requirements met.',requnk:'Your ratings are still unknown – analysed games make them visible.',
  rev:'Rematch!',revtx:'{n} has been practising and challenges you.',revgo:'Accept the rematch',revwin:'Rematch won!',
  ngp:'Begin a new journey ✦{n}',ngpq:'Your old opponents have grown stronger. Your experience and title stay; the chapters start over.',ngpgo:'Start new journey',ngpx:'Cancel',ngptag:'Journey ✦{n}',
  now:'Now',last:'Last active',today:'today',yday:'yesterday',daysago:'{n} days ago',stats:'Puzzles {t} · own mistakes {o} · endgames {e} · openings {l}',
  lockedby:'🔒 You meet them on the hero’s journey – {w}',after:'after {c}',later:'later'}};
function HJT(k,v){const d=HJ_DE()?HJT_.de:HJT_.en;let s=d[k]!=null?d[k]:(HJT_.de[k]||k);if(!HJ_DE())s=trRaw(s);if(v)s=s.replace(/\{(\w+)\}/g,(m,x)=>v[x]!=null?v[x]:m);return s}
function hjDef(){return{v:2,xp:0,title:'',done:{},stars:{},cnt:{tac:0,own:0,end:0,line:0},base:{},res:{},duel:null,pub:true,prof:false,q:'',skip:{},ngp:0,rev:{},day:{d:'',n:0},streak:{n:0,last:''}}}
function hjNorm(o){const s=Object.assign(hjDef(),o||{});s.cnt=Object.assign({tac:0,own:0,end:0,line:0},s.cnt||{});s.day=s.day||{d:'',n:0};s.streak=s.streak||{n:0,last:''};s.rev=s.rev||{};return s}
try{HJ.s=hjNorm(JSON.parse(ls.get('ot-hero','null')))}catch(e){HJ.s=hjDef()}
let hjSaveT=0;
function hjSave(){try{stgCalc()}catch(e){}try{HJ.s.ch=HCH.filter(hjChDone).length;HJ.s.st=Object.values(HJ.s.stars).reduce((a,b)=>a+b,0);const a=hjActive();HJ.s.cur=a?a.k:'';HJ.s.last=Date.now()}catch(e){stErr(e)}ls.set('ot-hero',JSON.stringify(HJ.s));if(window.__SERVER&&typeof api=='function'){clearTimeout(hjSaveT);hjSaveT=setTimeout(()=>api('/api/hero',{method:'PUT',body:JSON.stringify(HJ.s)}).catch(()=>{}),700)}}
async function hjSync(){
 if(!window.__SERVER||typeof api!='function')return;
 try{const j=await api('/api/hero');HJ.me=j.me||null;if(HJ.me&&HJ.me.name)ls.set('ot-hjname',HJ.me.name);const h=j.hero;
  const sx=s=>(s.ngp||0)*1e9+(s.xp||0)+(s.eloN||0);
  if(h&&typeof h=='object'&&((h.rst||0)>(HJ.s.rst||0)||sx(h)>sx(HJ.s))){HJ.s=hjNorm(h);hjFix();ls.set('ot-hero',JSON.stringify(HJ.s));try{stgInit();stgCalc();stgApply()}catch(e){stErr(e)}}
  else if(h&&typeof h=='object'&&typeof h.prof=='boolean'&&h.prof!==HJ.s.prof){HJ.s.prof=h.prof;ls.set('ot-hero',JSON.stringify(HJ.s))}
  else if(sx(HJ.s)>(h?sx(h):-1)&&(HJ.s.rst||0)>=((h&&h.rst)||0))hjSave()}catch(e){stErr(e)}
}
const hjName=()=>(HJ.me&&HJ.me.name)||(window.__NC&&window.__NC.name)||ls.get('ot-hjname','')||HJT('hero');
const hjNm=t=>String(t).replace(/\{n\}/g,esc(hjName()));
const hjLvl=()=>1+Math.floor((HJ.s.xp||0)/HJ_LVL);
const hjMentor=id=>COACHES.find(c=>c.id==id)||COACHES[0];
const hjToday=(o)=>{const d=new Date(Date.now()-(o||0)*HJ_DAY);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ---------- Die Geschichte ---------- */
const HCH=[
 {"id":"dorf","act":"Akt I","act_en":"Act I","t":"Aufbruch","t_en":"Departure","ico":"🏡","boss":"lotte","g":["#e9c98f","#9c6b3f"],"steps":[
  {"k":"dorf1","t":"Die gewohnte Welt","t_en":"The ordinary world","m":"gustav","story":["In Bauernhain gehen die Uhren langsamer. Abends, wenn die Laternen angehen, klappern im Wirtshaus „Zum Schwarzen Springer“ die Figuren auf den Holztischen. Man spielt hier, wie man Suppe isst: schnell, laut und ohne viel nachzudenken.","Auch {n} sitzt fast jeden Abend hier. Und fast jeden Abend wartet Lotte am Fenstertisch – das schnellste Mädchen im Dorf, berühmt dafür, ihre Dame schon im dritten Zug auf Reisen zu schicken.","In der Ecke, wo das Licht nicht hinreicht, sitzt der blinde Gustav. Er spielt nie mehr. Er hört nur zu. Manche sagen, früher sei er der Beste weit und breit gewesen. Gefragt hat ihn nie jemand.","„Na, {n}? Eine Runde?“ Lotte stellt die Figuren auf, noch bevor du geantwortet hast. „Ich bin heute unschlagbar!“"],"story_en":["In Pawnhollow the clocks tick slower. In the evening, when the lanterns are lit, pieces clatter on the wooden tables of the “Black Knight” inn. People here play the way they eat soup: fast, loud and without much thought.","{n} sits here almost every evening. And almost every evening Lotte is waiting at the window table – the fastest girl in the village, famous for sending her queen on a trip by move three.","In the corner where the light does not reach sits blind Gustav. He never plays any more. He only listens. Some say he was once the best for miles around. Nobody ever asked him.","“Well, {n}? One game?” Lotte sets up the pieces before you have even answered. “I’m unbeatable today!”"],"task":{"type":"duel","bot":"lotte","need":"play","tc":"off","say":"Spiel einfach drauflos. Ich hör zu – das Ergebnis ist heute egal.","say_en":"Just play. I’m listening – the result doesn’t matter today."},"out":"Die Figuren fallen um, die Partie ist vorbei. Lotte zählt schon die nächste. Aber in der dunklen Ecke hat jemand den Kopf gehoben – als hätte er einen Zug gehört, den er lange nicht mehr gehört hat.","out_en":"The pieces topple, the game is over. Lotte is already setting up the next one. But in the dark corner someone has raised his head – as if he had heard a move he had not heard in a long time."},
  {"k":"dorf2","t":"Der Ruf","t_en":"The call","m":"gustav","story":["Als die meisten gegangen sind, klopft Gustav mit dem Stock zweimal auf den Boden. Das heißt: Komm her. Du setzt dich zu ihm. Seine runde dunkle Brille spiegelt die Kerze.","„Dein elfter Zug vorhin“, sagt er leise. „Der war kein Zufall. Du hast etwas gesehen, das hier sonst keiner sieht.“","Dann erzählt er, was er noch nie erzählt hat. Von Turmalin, dem Meister im schwarzen Turm hinter den Nebelbergen, den niemand besiegt. Und davon, dass er selbst einmal oben war. Vor vierzig Jahren. Und mit leeren Händen zurückkam.","Er legt dir etwas in die Hand: einen kleinen Holzbauern mit einer Kerbe am Kopf. „Den hatte ich damals in der Tasche. Bring ihn zu Ende, was ich nicht zu Ende gebracht habe.“","{n} lacht unsicher. Der Turm? Man hat ja nicht einmal Lotte sicher im Griff. Gustav lächelt nur. „Jeder Meister hat einmal verloren. Komm. Ich bring dich zu jemandem, der dir zeigt, wie man es seltener tut.“"],"story_en":["When most people have left, Gustav taps his cane twice on the floor. It means: come here. You sit down next to him. The candle flickers in his round dark glasses.","“Your eleventh move earlier,” he says quietly. “That was no accident. You saw something nobody else here sees.”","Then he tells you what he has never told anyone. About Turmalin, the master in the black tower beyond the Misty Mountains, whom nobody beats. And that he was up there himself. Forty years ago. And came back empty-handed.","He presses something into your hand: a small wooden pawn with a notch on its head. “I had this in my pocket back then. Finish what I didn’t.”","{n} laughs nervously. The tower? You can’t even beat Lotte reliably. Gustav just smiles. “Every master has lost. Come. I’ll take you to someone who will teach you to lose less often.”"],"task":{"type":"read","btn":"Ich mache mich auf den Weg","btn_en":"I’m on my way","say":"Ich hatte damals Angst, als es darauf ankam. Du wirst keine haben.","say_en":"I was afraid back then, when it mattered. You won't be."}},
  {"k":"dorf3","t":"Die Mentorin","t_en":"The mentor","m":"erna","story":["Gustav hakt sich bei dir unter. Er braucht keinen Weg – er zählt die Schritte. Zweiundvierzig bis zum Brunnen, links am Bäcker vorbei, dann das Kopfsteinpflaster hinauf bis zum letzten Haus, wo es nach Apfelkuchen riecht.","Er klopft dreimal. Die Tür geht auf, bevor er die Hand gesenkt hat. „Du bringst mir um diese Zeit Besuch, Bruder?“ Oma Erna mustert dich über ihre Brille hinweg. Dann sieht sie den Holzbauern in deiner Hand – und wird ganz still.","„Er hat ihn dir gegeben“, sagt sie. Kein Fragen. „Dann komm rein, Kind. Und setz dich.“ Gustav bleibt in der Tür stehen. „Sie ist strenger als ich“, sagt er zum Abschied. „Darum ist sie besser.“","Auf dem Küchentisch steht ein Brett mit abgegriffenen Holzfiguren. Erna tippt dreimal darauf: „Drei Regeln. Erstens: Hol deine Figuren raus, bevor du angreifst. Zweitens: Bring deinen König in Sicherheit. Drittens –“ sie hebt den Zeigefinger – „lass nie, niemals eine Figur hängen.“","„Das klingt einfach“, sagst du. „Ist es auch“, sagt Erna. „Darum vergessen es alle. Auch mein Bruder hat es einmal vergessen. Ganz oben im Turm.“"],"story_en":["Gustav takes your arm. He needs no path – he counts the steps. Forty-two to the well, left past the bakery, then up the cobbles to the last house, the one that smells of apple cake.","He knocks three times. The door opens before he has lowered his hand. “Bringing me a visitor at this hour, brother?” Grandma Erna studies you over her glasses. Then she sees the wooden pawn in your hand – and goes very quiet.","“He gave it to you,” she says. Not a question. “Then come in, child. Sit down.” Gustav stays in the doorway. “She’s stricter than me,” he says as he leaves. “That’s why she’s better.”","On the kitchen table stands a board with worn wooden pieces. Erna taps it three times: “Three rules. First: bring your pieces out before you attack. Second: get your king to safety. Third –” she raises a finger – “never, ever leave a piece hanging.”","“That sounds easy,” you say. “It is,” says Erna. “That’s why everyone forgets. Even my brother forgot once. At the very top of the tower.”"],"task":{"type":"count","m":"line","n":1,"rep":0,"mode":"learn","go":"open","goT":"Zur Italienischen Partie","goT_en":"To the Italian Game","say":"Schau dir die Italienische Partie einmal an, mein Schatz – Zug für Zug, ich erkläre dir alles. Auswendig lernen musst du nichts. Merk dir nur drei Regeln: Mitte besetzen, Figuren raus, König in Sicherheit.","say_en":"Have a look at the Italian Game once, dear – move by move, I’ll explain everything. You don’t have to memorise anything. Just remember three rules: take the centre, develop, king to safety."},"out":"Erna nickt zufrieden und schiebt dir ein Stück Kuchen hin. „Morgen gehst du ins Wirtshaus und spielst gegen Lotte. Nicht, um zu gewinnen. Um zu sehen, ob die Regeln halten.“","out_en":"Erna nods, satisfied, and pushes a piece of cake towards you. “Tomorrow you go to the inn and play Lotte. Not to win. To see whether the rules hold.”"},
  {"k":"dorf4","t":"Die Schwelle","t_en":"The threshold","m":"erna","story":["Als du ins Wirtshaus kommst, wird es still. Es hat sich herumgesprochen: {n} war bei Gustav. Und bei Erna. Und trägt seitdem etwas in der Tasche, das niemand sehen darf.","Lotte sitzt am Fenstertisch, die Arme verschränkt. „Du willst also zum Turm.“ Sie stellt die Figuren auf, diesmal langsam. „Dann musst du erst an mir vorbei. Ich lass dich nicht gehen, nur weil der Alte dich mag.“","Das halbe Dorf drängt sich um den Tisch. Gustav sitzt in seiner Ecke und hat die Augen geschlossen, als würde er schlafen. Er schläft nicht.","Erste Regel, denkst du. Figuren raus."],"story_en":["When you walk into the inn, it goes quiet. Word has spread: {n} was at Gustav’s. And at Erna’s. And has carried something in a pocket ever since that nobody may see.","Lotte sits at the window table, arms folded. “So you want to go to the tower.” She sets up the pieces, slowly this time. “Then you have to get past me first. I won’t let you go just because the old man likes you.”","Half the village crowds around the table. Gustav sits in his corner with his eyes closed as if asleep. He is not asleep.","First rule, you think. Pieces out."],"task":{"type":"duel","bot":"lotte","need":"win","tc":"off","say":"Denk an die drei Regeln, Kind. Und wenn sie früh die Dame rausholt: Freu dich.","say_en":"Remember the three rules, child. And if she brings her queen out early: be glad."},"reward":"Wanderer","reward_en":"Wanderer","out":"Lotte starrt aufs Brett. Dann grinst sie und reicht dir die Hand. „Okay. Du darfst gehen. Aber du schreibst mir, wie der Turm von innen aussieht.“ Am nächsten Morgen bringt dich Erna bis zum Waldrand. Dort bleibt sie stehen. „Ab hier gehst du allein, Kind.“","out_en":"Lotte stares at the board. Then she grins and holds out her hand. “Okay. You can go. But you write and tell me what the tower looks like inside.” Next morning Erna walks you to the edge of the forest. There she stops. “From here you go alone, child.”"}]},
 {"id":"bruecke","act":"Akt II","act_en":"Act II","t":"Die Gambit-Brücke","t_en":"The Gambit Bridge","ico":"🌉","boss":"ben","g":["#b9a27a","#5a3e2b"],"steps":[
  {"k":"bru1","t":"Der Wächter der Brücke","t_en":"The keeper of the bridge","m":"erna","story":["Der Wald ist dichter, als er vom Dorf aus aussah. Nach einem halben Tag endet der Weg abrupt an einer Schlucht. Eine alte Holzbrücke schwankt im Wind. Davor steht ein Junge mit struppigen blonden Haaren, roter Weste und einem Holzschwert über der Schulter.","„Halt!“, ruft er. „Ich bin Ben, und das ist meine Brücke. Wer rüber will, muss meinen Angriff überstehen.“ Er grinst. „Bisher hat das keiner.“","Du greifst in die Tasche. Neben Gustavs Bauern knistert ein Zettel, den Erna dir heimlich eingesteckt hat: „Wer stürmisch angreift, lässt hinten die Tür offen. Erst verteidigen, Kind. Dann zurückschlagen.“","Ben hat dich beobachtet. „Was hast du da? Einen Glücksbringer?“ Du steckst den Bauern schnell weg. „Nur einen Bauern.“ – „Bauern“, sagt Ben verächtlich, „opfere ich zum Frühstück.“"],"story_en":["The forest is thicker than it looked from the village. After half a day the path ends abruptly at a gorge. An old wooden bridge sways in the wind. In front of it stands a boy with tousled blond hair, a red waistcoat and a wooden sword over his shoulder.","“Halt!” he shouts. “I’m Ben, and this is my bridge. Whoever wants to cross must survive my attack.” He grins. “So far nobody has.”","You reach into your pocket. Next to Gustav’s pawn rustles a note that Erna slipped in secretly: “Whoever attacks wildly leaves the back door open. Defend first, child. Then strike back.”","Ben has been watching you. “What’s that? A lucky charm?” You quickly put the pawn away. “Just a pawn.” – “Pawns,” Ben says scornfully, “I sacrifice for breakfast.”"],"task":{"type":"count","m":"tac","n":2,"th":["defensiveMove","hangingPiece"],"go":"taktik","goT":"Zwei Rätsel lösen","goT_en":"Solve two puzzles","say":"Zwei Rätsel, mein Schatz. Ben droht gern – und er verschenkt gern. Wer beides sieht, fällt nicht von der Brücke.","say_en":"Two puzzles, dear. Ben loves threats – and he loves giving things away. See both and you won’t fall off the bridge."},"out":"Ben wirbelt sein Holzschwert herum. „Du hast geübt? Gut. Dann wird’s wenigstens spannend.“","out_en":"Ben twirls his wooden sword. “You’ve been practising? Good. At least it’ll be exciting.”"},
  {"k":"bru2","t":"Sturm auf die Brücke","t_en":"Storming the bridge","m":"erna","story":["Ben stellt ein Brett mitten auf die Planken. Unter euch rauscht der Fluss. „Ich opfere, was ich will“, sagt er. „Bauern, Springer, egal. Hauptsache, dein König wackelt.“","Die Brücke schaukelt bei jedem seiner Züge ein wenig mehr. Du spürst den Holzbauern durch den Stoff an deinem Bein. Erste Regel: Figuren raus. Zweite Regel: König in Sicherheit."],"story_en":["Ben sets a board down in the middle of the planks. The river roars below you. “I sacrifice whatever I like,” he says. “Pawns, knights, whatever. As long as your king wobbles.”","The bridge sways a little more with each of his moves. You feel the wooden pawn through the cloth against your leg. First rule: pieces out. Second rule: king to safety."],"task":{"type":"duel","bot":"ben","need":"win","tc":"off","req":{"safe":4},"say":"Nimm seine Geschenke an, wenn sie nichts kosten – und dann mach die Tür zu.","say_en":"Accept his gifts if they cost nothing – and then shut the door."},"reward":"Brückengänger","reward_en":"Bridge Crosser","out":"Ben sitzt auf den Planken und lacht. „Du hast meinen Angriff einfach ausgehalten! Respekt.“ Er pfeift durch die Finger, und von der anderen Seite der Schlucht antwortet ein Pfiff. „Das war Theo, unten im Tal. Er trainiert alle, die zu Miras Festung wollen. Sag ihm, Ben schickt dich – dann musst du nicht erst beweisen, dass du was kannst.“","out_en":"Ben sits on the planks and laughs. “You just withstood my attack! Respect.” He whistles through his fingers, and a whistle answers from the other side of the gorge. “That was Theo, down in the valley. He trains everyone who wants to reach Mira’s fortress. Tell him Ben sent you – then you won’t have to prove yourself first.”"}]},
 {"id":"festung","act":"Akt II","act_en":"Act II","t":"Die geduldige Festung","t_en":"The patient fortress","ico":"🛡️","boss":"mira","g":["#9aa3a8","#3c4448"],"steps":[
  {"k":"fes1","t":"Der Coach im Tal","t_en":"The coach in the valley","m":"theo","story":["Der Pfad hinter der Brücke führt steil hinab ins Tal, wo der Nebel liegt wie Milch in einer Schüssel. Am Ende des Pfads, vor einer grauen Steinfestung, sitzt ein Mann im senfgelben Pullover auf einem Klappstuhl, den Bleistift hinterm Ohr, ein Notizbuch auf den Knien.","„Du bist der von der Brücke“, sagt er, ohne aufzusehen. „Ben pfeift nur, wenn jemand durchgekommen ist. Ich bin Theo.“ Er blättert eine Seite um. „Mira tauscht alles ab, bis kaum noch etwas auf dem Brett steht. Dann wartet sie. Und irgendwann machst du einen Fehler, weil dir langweilig ist.“","Er zeigt auf zwei Bretter, auf denen fast nichts steht: zwei Könige, ein paar Bauern. „Hier wird entschieden, wer gewinnt. Nicht oben im Getümmel.“","Du denkst an Ernas Worte, an Gustavs Turm. Theo bemerkt den Blick. „Du willst ganz nach oben, was? Dann lern zuerst, unten nicht auszurutschen.“"],"story_en":["The path beyond the bridge leads steeply down into the valley, where the mist lies like milk in a bowl. At its end, in front of a grey stone fortress, a man in a mustard-yellow jumper sits on a folding chair, pencil behind his ear, notebook on his knees.","“You’re the one from the bridge,” he says without looking up. “Ben only whistles when someone gets through. I’m Theo.” He turns a page. “Mira trades everything off until hardly anything is left on the board. Then she waits. And sooner or later you blunder because you’re bored.”","He points at two boards with almost nothing on them: two kings, a few pawns. “This is where games are decided. Not up there in the scramble.”","You think of Erna’s words, of Gustav’s tower. Theo notices your look. “You want to go all the way up, eh? Then first learn not to slip down here.”"],"task":{"type":"count","m":"end","n":1,"eg":"kpk","go":"endspiel","goT":"Zum Bauernendspiel","goT_en":"To the pawn endgame","say":"Ein Endspiel: Bring den Bauern durch. Mira tauscht alles ab – am Ende entscheidet genau so eine Stellung. Dann klopfen wir an.","say_en":"One endgame: get the pawn through. Mira trades everything – in the end exactly this kind of position decides. Then we knock."},"out":"Theo klappt sein Notizbuch zu. „Gut. Und denk dran: Langeweile ist ihre stärkste Figur.“","out_en":"Theo snaps his notebook shut. “Good. And remember: boredom is her strongest piece.”"},
  {"k":"fes2","t":"Vor dem Tor","t_en":"At the gate","m":"theo","story":["Das Tor öffnet sich knarrend. Mira steht dahinter, ein großer runder Holzschild an ihrem Arm, der braune Zopf über der Schulter. „Ich habe keine Eile“, sagt sie ruhig. „Du?“","Ihr spielt im Innenhof. Sie tauscht Springer gegen Springer, Läufer gegen Läufer. Der Nebel kriecht über die Mauern. Theo sitzt am Rand und schreibt nicht mit. Das ist das erste Mal."],"story_en":["The gate creaks open. Mira stands behind it, a large round wooden shield on her arm, her brown braid over her shoulder. “I’m in no hurry,” she says calmly. “Are you?”","You play in the courtyard. She trades knight for knight, bishop for bishop. The mist creeps over the walls. Theo sits at the edge and is not taking notes. That is a first."],"task":{"type":"duel","bot":"mira","need":"win","tc":"off","req":{"end":4},"say":"Nicht nervös werden. Jeder Tausch ist eine Frage: Wer steht danach besser?","say_en":"Don’t get nervous. Every trade is a question: who stands better afterwards?"},"reward":"Festungsknacker","reward_en":"Fortress Breaker","out":"Mira senkt ihren Schild. „Du warst geduldiger als ich. Das passiert selten.“ Sie zeigt auf die Berge. „Am Donnerpass wartet Kai. Und Kai ist alles, nur nicht geduldig.“ Theo steht auf und klappt den Stuhl zusammen. „Ich komm mit. Den Pass geht man nicht allein.“","out_en":"Mira lowers her shield. “You were more patient than me. That rarely happens.” She points to the mountains. “Kai waits at Thunder Pass. And Kai is anything but patient.” Theo gets up and folds his chair. “I’m coming with you. Nobody crosses the pass alone.”"}]},
 {"id":"gewitter","act":"Akt II","act_en":"Act II","t":"Das Gewitter","t_en":"The storm","ico":"⚡","boss":"kai","g":["#7d8fb3","#2c3550"],"steps":[
  {"k":"gew1","t":"Die Hütte am Pass","t_en":"The hut on the pass","m":"theo","story":["Drei Tage wandert ihr bergauf, Theo voraus, du hinterher. Abends am Feuer erzählt er von Schülern, die es weit geschafft haben – und von einem, den er nie vergessen hat: einem jungen Mann aus einem Dorf namens Bauernhain, der vor vierzig Jahren hier oben übernachtet hat. Du sagst nichts. Der Holzbauer in deiner Tasche wird plötzlich schwer.","Am Donnerpass steht eine Holzhütte, über der Tür ein verwittertes Schild: „Schachverein Gipfelsturm“. Drinnen riecht es nach Kaffee und Kreide. Theo hängt eine Tafel voller Pfeile und Diagramme an die Wand.","„Kai“, sagt er, „ist der Blitz vom Donnerpass. Er gewinnt nicht durch Geduld. Er gewinnt in einem einzigen Moment – mit einer Gabel, einer Fesselung, einem Schlag, den du nicht kommen siehst.“","Er dreht die Tafel um. „Wir trainieren genau diesen Moment. Bis du ihn siehst, bevor er kommt.“"],"story_en":["For three days you climb, Theo ahead, you behind. In the evenings by the fire he tells of pupils who went far – and of one he never forgot: a young man from a village called Pawnhollow who spent a night up here forty years ago. You say nothing. The wooden pawn in your pocket suddenly feels heavy.","At Thunder Pass stands a wooden hut with a weathered sign above the door: “Summit Storm Chess Club”. Inside it smells of coffee and chalk. Theo hangs a board full of arrows and diagrams on the wall.","“Kai,” he says, “is the lightning of Thunder Pass. He doesn’t win by patience. He wins in a single moment – with a fork, a pin, a blow you don’t see coming.”","He turns the board round. “We train exactly that moment. Until you see it before it comes.”"],"task":{"type":"count","m":"tac","n":2,"th":["fork","pin"],"go":"taktik","goT":"Zwei Rätsel lösen","goT_en":"Solve two puzzles","say":"Zwei schnelle Rätsel. Kai lebt von Gabeln und Fesselungen – finde sie vor ihm. Nicht raten: erst Schachs, Schläge, Drohungen.","say_en":"Two quick puzzles. Kai lives on forks and pins – find them before he does. Don’t guess: checks, captures, threats first."},"out":"Theo klappt sein Notizbuch zu. „Gut. Morgen zieht ein Gewitter auf. Kai liebt Gewitter.“","out_en":"Theo snaps his notebook shut. “Good. A storm is coming tomorrow. Kai loves storms.”"},
  {"k":"gew2","t":"Der Blitz vom Donnerpass","t_en":"The lightning of Thunder Pass","m":"theo","story":["Der Himmel ist schwarz, als du die Passhöhe erreichst. Auf einem flachen Felsen steht ein Brett, daneben eine Schachuhr. Kai lehnt dagegen, den sturmgrauen Umhang um die Schultern.","„Du bist also der aus dem Dorf.“ Ein Blitz zuckt über den Grat. „Zehn Minuten. Wer zuerst blinzelt, verliert.“","Der Donner rollt. Kai drückt die Uhr."],"story_en":["The sky is black when you reach the top of the pass. On a flat rock stands a board, next to it a chess clock. Kai leans against it, his storm-grey cloak around his shoulders.","“So you’re the one from the village.” Lightning flickers across the ridge. “Ten minutes. Whoever blinks first loses.”","Thunder rolls. Kai presses the clock."],"task":{"type":"duel","bot":"kai","need":"win","tc":"10+5","req":{"tac":5},"say":"Prüf bei jedem seiner Züge: Was droht er? Erst dann ziehst du.","say_en":"With each of his moves, check: what is he threatening? Only then do you move."},"reward":"Herausforderer","reward_en":"Challenger","out":"Als der Regen nachlässt, kippt Kai seinen König um. „Ich hab dich unterschätzt“, murmelt er. Dann zeigt er nach Westen. „Der Weg zum Turm führt unter dem Berg hindurch.“ Theo bleibt an der Hütte stehen. „Weiter gehe ich nicht. Da unten brauchst du jemanden, der genauer hinsieht als ich. Frag in der alten Bibliothek nach Fridolin. Und erschrick nicht – er ist so freundlich, wie er aussieht.“","out_en":"When the rain eases, Kai tips over his king. “I underestimated you,” he mutters. Then he points west. “The way to the tower runs under the mountain.” Theo stops at the hut. “I won’t go further. Down there you need someone who looks more closely than I do. Ask for Fridolin in the old library. And don’t be startled – he’s exactly as friendly as he looks.”"}]},
 {"id":"hoehle","act":"Akt II","act_en":"Act II","t":"Die tiefste Höhle","t_en":"The deepest cave","ico":"🕯️","boss":"schatten","g":["#5b5470","#1b1824"],"steps":[
  {"k":"hoe1","t":"Der Prüfer","t_en":"The examiner","m":"fridolin","story":["Am Fuß der Nebelberge steht eine alte Bibliothek, halb in den Fels gebaut. Zwischen den Regalen wartet ein hagerer Herr mit Monokel und dunkelgrüner Weste: der spitzfindige Fridolin.","„Theo schickt Sie“, sagt er, ohne aufzusehen. „Er schickt mir alle, die er mag und nicht mehr weiterbringt. Sie haben Kai geschlagen. Und dennoch verlieren Sie Partien. Nicht wegen Ihrer Gegner, sondern wegen jemandem, den Sie sehr gut kennen.“","Er nimmt eine Laterne und führt dich durch eine Tür hinter dem letzten Regal. Eine Treppe, dann eine Höhle. An den Wänden schimmern Bretter – und auf jedem steht eine Stellung aus deinen eigenen Partien. Jede einzelne ein Fehler.","„Ihre Fehler“, sagt Fridolin. „Bitte sehr. Korrigieren Sie sie. Wer zum Turm will, muss zuerst an sich selbst vorbei.“"],"story_en":["At the foot of the Misty Mountains stands an old library, half built into the rock. Among the shelves waits a gaunt gentleman with a monocle and a dark green waistcoat: sharp-witted Fridolin.","“Theo sent you,” he says without looking up. “He sends me everyone he likes and can’t take any further. You beat Kai. And yet you lose games. Not because of your opponents, but because of someone you know very well.”","He takes a lantern and leads you through a door behind the last shelf. A staircase, then a cave. Boards shimmer on the walls – and on each one is a position from your own games. Every single one a mistake.","“Your mistakes,” says Fridolin. “There you are. Correct them. Whoever wants to reach the tower must first get past themselves.”"],"task":{"type":"count","m":"own","n":2,"go":"mist","goT":"Zwei eigene Fehler","goT_en":"Two of your mistakes","say":"Zwei Stellungen aus Ihren eigenen Partien – genau die, auf die Ihr Schatten wartet. Finden Sie den Zug, den Sie damals übersehen haben.","say_en":"Two positions from your own games – exactly the ones your shadow is waiting for. Find the move you missed back then.","hint":"Dafür braucht die App deine eigenen Partien: unter „Üben → Deine Partien“ importieren und analysieren.","hint_en":"This needs your own games: import and analyse them under “Practice → My games”."},"out":"Die Bretter an den Wänden werden dunkel, eins nach dem anderen. Nur im hintersten Winkel der Höhle bewegt sich noch etwas.","out_en":"The boards on the walls go dark, one after another. Only in the farthest corner of the cave does something still move."},
  {"k":"hoe2","t":"Der Schatten","t_en":"The shadow","m":"fridolin","story":["Aus dem Dunkel tritt eine Gestalt. Sie hat deine Größe, deinen Umhang, deinen Gang – nur ihr Gesicht ist aus Rauch, und die Augen leuchten weiß.","„Dein Schatten“, sagt Fridolin leise. „Er spielt wie Sie an Ihrem schlechtesten Tag. Er kennt jede Figur, die Sie je haben hängen lassen.“","Der Schatten setzt sich ans Brett. Er sagt nichts. Er wartet nur auf deinen Fehler."],"story_en":["A figure steps out of the dark. It has your height, your cloak, your walk – only its face is made of smoke, and its eyes glow white.","“Your shadow,” Fridolin says quietly. “It plays like you on your worst day. It knows every piece you have ever left hanging.”","The shadow sits down at the board. It says nothing. It just waits for your mistake."],"task":{"type":"duel","bot":"schatten","need":"win","tc":"10+5","say":"Er wartet auf Ihre alten Fehler. Machen Sie keinen davon. Das ist alles.","say_en":"It is waiting for your old mistakes. Make none of them. That is all."},"reward":"Höhlenbezwinger","reward_en":"Cave Conqueror","out":"Der Schatten zerfällt zu Rauch, und durch einen Spalt in der Decke fällt Mondlicht. Fridolin putzt sein Monokel. „Nun. Das war – akzeptabel.“ Aus seinem Mund ist das ein Orden. Dann, nach einer Pause: „Ich begleite Sie noch ein Stück. Ich möchte sehen, wie das ausgeht.“","out_en":"The shadow crumbles into smoke, and moonlight falls through a crack in the ceiling. Fridolin polishes his monocle. “Well. That was – acceptable.” From him, that is a medal. Then, after a pause: “I shall accompany you a little further. I should like to see how this ends.”"}]},
 {"id":"weg","act":"Akt II","act_en":"Act II","t":"Der lange Weg","t_en":"The long road","ico":"🧭","boss":"vera","g":["#c8b27a","#5f6b3a"],"steps":[
  {"k":"weg1","t":"Die Wanderin","t_en":"The wanderer","m":"fridolin","story":["Hinter der Höhle beginnt eine endlose Allee aus Pappeln. Ganz am Ende, winzig klein, siehst du zum ersten Mal den Turm. Er ist schwärzer, als Gustav ihn beschrieben hat.","Auf einem Meilenstein sitzt eine junge Frau mit dunklem Bob und olivgrüner Wanderjacke, eine Karte auf den Knien, einen Kompass an einer Kette. „Ich bin Vera“, sagt sie. „Den Weg zum Turm gehe ich jeden Tag. Ich bin noch nie gerannt.“","Fridolin räuspert sich. „Vera gewinnt nicht mit einem Schlag, sondern mit hundert kleinen Schritten. Kennen Sie Ihre Eröffnungen wirklich? Oder nur ungefähr?“"],"story_en":["Beyond the cave begins an endless avenue of poplars. At its very end, tiny, you see the tower for the first time. It is blacker than Gustav described.","On a milestone sits a young woman with a dark bob and an olive hiking jacket, a map on her knees, a compass on a chain. “I’m Vera,” she says. “I walk the road to the tower every day. I have never run.”","Fridolin clears his throat. “Vera does not win with one blow but with a hundred small steps. Do you really know your openings? Or only roughly?”"],"task":{"type":"count","m":"line","n":1,"rep":3,"go":"open","goT":"Zum Damengambit","goT_en":"To the Queen’s Gambit","say":"Vera eröffnet mit dem Damengambit. Spielen Sie die Abwehr einmal ganz durch – ungefähr genügt hier nicht.","say_en":"Vera opens with the Queen’s Gambit. Play the defence through once – roughly is not enough here."},"out":"Vera faltet ihre Karte zusammen. „Gut vorbereitet. Dann lass uns ein Stück gemeinsam gehen.“","out_en":"Vera folds her map. “Well prepared. Then let’s walk a little way together.”"},
  {"k":"weg2","t":"Hundert kleine Schritte","t_en":"A hundred small steps","m":"fridolin","story":["Unter der letzten Pappel stellt Vera ein Brett auf einen Baumstumpf. Die Abendsonne wirft lange Schatten. „Ich spiele nicht auf Fallen“, sagt sie. „Ich spiele auf gute Felder. Am Ende hast du einfach keine mehr.“","Neben euch tickt ihre Uhr. Hinter ihr, so nah wie nie, ragt der schwarze Turm in den Himmel."],"story_en":["Under the last poplar Vera sets a board on a tree stump. The evening sun casts long shadows. “I don’t play for traps,” she says. “I play for good squares. In the end you simply have none left.”","Her clock ticks beside you. Behind her, closer than ever, the black tower rises into the sky."],"task":{"type":"duel","bot":"vera","need":"win","tc":"10+5","req":{"open":5,"mid":5},"say":"Machen Sie einen Plan. Und dann noch einen. Wer keinen Plan hat, gehört Vera.","say_en":"Make a plan. And then another. Whoever has no plan belongs to Vera."},"reward":"Wegfinder","reward_en":"Pathfinder","out":"Vera lächelt und legt dir ihren Kompass in die Hand. „Du brauchst ihn nicht mehr – aber nimm ihn trotzdem.“ Fridolin verabschiedet sich mit einer knappen Verbeugung. „Ab hier zählt nur noch, was Sie gelernt haben.“ Am Tor des Turms wartet jemand in einem dunkelblauen Mantel – mit einem Brief in der Hand.","out_en":"Vera smiles and places her compass in your hand. “You don’t need it any more – but take it anyway.” Fridolin takes his leave with a curt bow. “From here on, only what you have learned counts.” At the gate of the tower someone in a dark blue coat is waiting – with a letter in her hand."}]},
 {"id":"turm","act":"Akt III","act_en":"Act III","t":"Der Turm","t_en":"The tower","ico":"🏰","boss":"turm","g":["#3a4a6b","#0d1220"],"steps":[
  {"k":"turm1","t":"Die eiserne Irina","t_en":"Iron Irina","m":"irina","story":["Der Turm ist höher, als Gustav erzählt hat. Schwarzer Stein, kein Fenster auf den ersten hundert Metern. Vor dem Tor steht eine Frau im dunkelblauen Mantel, silberne Brosche am Kragen.","„Irina“, sagt sie. Sie hält dir den Brief hin. Die Schrift ist krakelig, wie von jemandem, der nicht sieht, was er schreibt. „Von Gustav“, sagt Irina. „Er kam vor einer Woche an. Er schreibt, ein Kind aus Bauernhain trägt seinen Bauern. Und dass ich es diesmal besser machen soll als damals bei ihm.“","Du starrst sie an. Irina verzieht keine Miene. „Ich war seine Trainerin. Er war gut. Er hat im Endspiel gegen Turmalin einen einzigen Bauern hängen lassen – und ist nie wieder hier heraufgekommen.“","„Turmalin verliert nicht im Mittelspiel. Er verliert, wenn überhaupt, im Endspiel. Also lernst du Endspiele.“ Sie dreht sich um und geht die Treppe hinauf. Auf jedem Absatz steht ein Brett mit nur wenigen Figuren."],"story_en":["The tower is taller than Gustav said. Black stone, no window for the first hundred metres. At the gate stands a woman in a dark blue coat, a silver brooch at her collar.","“Irina,” she says. She holds out the letter. The handwriting is scrawly, like someone who cannot see what they write. “From Gustav,” says Irina. “It arrived a week ago. He writes that a child from Pawnhollow carries his pawn. And that this time I should do better than I did with him.”","You stare at her. Irina doesn’t move a muscle. “I was his coach. He was good. In the endgame against Turmalin he left a single pawn hanging – and never came up here again.”","“Turmalin does not lose in the middlegame. He loses, if ever, in the endgame. So you learn endgames.” She turns and climbs the stairs. On every landing stands a board with only a few pieces."],"task":{"type":"count","m":"end","n":1,"eg":"lucena","go":"endspiel","goT":"Zur Lucena-Stellung","goT_en":"To the Lucena position","say":"Lucena. Einmal. Sauber. Wer die Brücke nicht bauen kann, kommt nicht nach oben.","say_en":"Lucena. Once. Clean. Whoever cannot build the bridge will not reach the top."},"out":"Irina sieht auf das letzte Brett. Für einen Moment glaubst du, sie lächelt. „Morgen“, sagt sie. „Schlaf. Und nimm den Bauern mit nach oben.“","out_en":"Irina looks at the last board. For a moment you think she smiles. “Tomorrow,” she says. “Sleep. And take the pawn with you upstairs.”"},
  {"k":"turm2","t":"Die entscheidende Prüfung","t_en":"The final trial","m":"irina","story":["Ganz oben im Turm ist es still. Ein einziger Raum, ein einziges Brett, und dahinter eine Gestalt in nachtblauer Kapuzenrobe. Am Finger ein Ring mit dunkelrotem Stein.","Du stellst Gustavs Holzbauern neben das Brett. Turmalin sieht ihn lange an. „Die Kerbe“, sagt er leise. „Die hat er sich damals mit dem Fingernagel gemacht, während er nachgedacht hat. Vierzig Jahre.“","„Du bist weit gekommen, {n}“, sagt Turmalin. Seine Stimme ist ruhig, fast freundlich. „Von Bauernhain bis hierher. Das haben nicht viele geschafft.“ Irina stellt die Uhr auf den Tisch. Fünfzehn Minuten.","Alles um dich herum wird dunkel und still – nur das Brett bleibt. „Du musst nicht gewinnen“, sagt Turmalin. „Du musst nur alles zeigen, was du gelernt hast. Und keinen Bauern hängen lassen.“"],"story_en":["At the very top of the tower it is silent. A single room, a single board, and behind it a figure in a midnight-blue hooded robe. On one finger, a ring with a dark red stone.","You place Gustav’s wooden pawn beside the board. Turmalin looks at it for a long time. “The notch,” he says quietly. “He made it with his thumbnail back then, while he was thinking. Forty years.”","“You have come a long way, {n},” says Turmalin. His voice is calm, almost kind. “From Pawnhollow to here. Not many have made it.” Irina sets the clock on the table. Fifteen minutes.","Everything around you grows dark and still – only the board remains. “You don’t have to win,” says Turmalin. “You only have to show everything you have learned. And leave no pawn hanging.”"],"task":{"type":"duel","bot":"turm","need":"face","tc":"15+10","req":{"open":6,"mid":6,"end":6,"tac":6,"safe":6},"say":"Spiel. Jeder Zug zählt.","say_en":"Play. Every move counts."},"reward":"Meister","reward_en":"Master","out":"Turmalin legt den König sanft aufs Brett. Lange sagt niemand etwas. Dann nimmt er Gustavs Bauern, dreht ihn zwischen den Fingern und gibt ihn dir zurück. „Bring ihn heim. Sag ihm, es ist zu Ende gespielt.“ Den Ring legt er daneben. „Der Turm gehört jetzt auch dir.“","out_en":"Turmalin gently lays his king on the board. For a long time nobody speaks. Then he picks up Gustav’s pawn, turns it between his fingers and hands it back to you. “Take it home. Tell him it has been played to the end.” He lays the ring beside it. “The tower belongs to you now, too.”","outLose":"Turmalin setzt matt, ruhig wie immer. Aber er steht auf und verbeugt sich – vor dir und vor dem kleinen Holzbauern. „Du hast keinen hängen lassen, den man nicht verteidigen konnte. Komm wieder, wann immer du willst – die Tür bleibt offen.“ Irina legt dir die Hand auf die Schulter. „Gut gespielt“, sagt sie. Es ist das erste Mal.","outLose_en":"Turmalin delivers mate, calm as ever. But he rises and bows – to you and to the little wooden pawn. “You left nothing hanging that could have been defended. Come back whenever you like – the door stays open.” Irina puts her hand on your shoulder. “Well played,” she says. It is the first time."}]},
 {"id":"heim","act":"Akt III","act_en":"Act III","t":"Heimkehr","t_en":"Homecoming","ico":"🌅","boss":null,"g":["#f0b87a","#a35a3a"],"steps":[
  {"k":"heim1","t":"Die Rückkehr","t_en":"The return","m":"gustav","story":["Als du über den letzten Hügel kommst, läuten in Bauernhain die Glocken. Lotte rennt dir entgegen und fragt schon von Weitem, wie der Turm von innen aussieht. Erna wischt sich die Hände an der Schürze ab.","Gustav steht vor dem Wirtshaus, als hätte er die ganze Zeit dort gewartet. „Ich hab dich schon am Schritt erkannt“, sagt er. „Du gehst jetzt anders.“","Du legst ihm den Holzbauern in die Hand. Seine Finger finden die Kerbe sofort. Er sagt nichts. Aber am Abend, zum ersten Mal seit vierzig Jahren, setzt sich Gustav an einen der Holztische und sagt: „Wer spielt gegen mich?“","Und neben dir sitzen die Kinder des Dorfes und fragen, wie man eine Gabel sieht, bevor sie kommt. Jetzt bist du der Mentor. Fordere andere aus deiner Cloud heraus – und gib weiter, was du gelernt hast."],"story_en":["As you crest the last hill, the bells ring in Pawnhollow. Lotte runs to meet you, already shouting from afar to ask what the tower looks like inside. Erna wipes her hands on her apron.","Gustav stands in front of the inn as if he had been waiting there all along. “I knew you by your step,” he says. “You walk differently now.”","You place the wooden pawn in his hand. His fingers find the notch at once. He says nothing. But that evening, for the first time in forty years, Gustav sits down at one of the wooden tables and says: “Who’ll play me?”","And beside you sit the village children, asking how to see a fork before it comes. Now you are the mentor. Challenge others in your cloud – and pass on what you have learned."],"task":{"type":"read","btn":"Jemanden herausfordern","btn_en":"Challenge someone","go":"friends","say":"Jeder Meister war mal Schüler. Und jeder gute Meister hat einen Schüler.","say_en":"Every master was once a student. And every good master has a student."},"out":"Die Reise ist zu Ende – vorerst. Man erzählt sich, dass die alten Gegner geübt haben und stärker geworden sind. Und dass Gustav seitdem jeden Abend spielt. Sie alle warten auf eine zweite Reise …","out_en":"The journey is over – for now. People say your old opponents have practised and grown stronger. And that Gustav has played every evening since. They are all waiting for a second journey …"}]}
];
const HSTEPS=HCH.flatMap(c=>c.steps.map(s=>Object.assign(s,{ch:c.id})));
const hjStep=k=>HSTEPS.find(s=>s.k==k);
const hjChDone=c=>c.steps.every(s=>HJ.s.done[s.k]);
function hjActive(){for(const c of HCH){for(const s of c.steps)if(!HJ.s.done[s.k])return s}return null}
const hjChOpen=c=>{const i=HCH.indexOf(c);return i==0||hjChDone(HCH[i-1])};
/* Neue Kapitel: wer schon weiter war, bekommt frühere Schritte als übersprungen angerechnet */
function hjFix(){let later=false;const M=HCH.flatMap(c=>c.steps);for(let i=M.length-1;i>=0;i--){const s=M[i];if(HJ.s.done[s.k])later=true;else if(later){HJ.s.done[s.k]=Date.now();HJ.s.skip[s.k]=1}}}
hjFix();

/* ---------- Spielerstärke, Werte-Schwellen ---------- */
function hjRating(){const R=(typeof TV!='undefined'&&TV.rt)||{},v=[];[R.li&&R.li.rapid,R.li&&R.li.blitz,R.li&&R.li.classical,R.cc&&R.cc.rapid,R.cc&&R.cc.blitz].forEach(x=>{if(x&&x.r&&x.n>=10)v.push(x.r)});return v.length?Math.max(...v):null}
function hjCanSkip(c){if(!c.boss||hjChDone(c)||!hjChOpen(c)||HJ.s.ngp)return false;const b=CHARS.find(x=>x.id==c.boss),r=Math.max(hjRating()||0,(HJ.s.eloN||0)>=5?HJ.s.elo||0:0);return!!(b&&r&&r>=b.elo+150)}
function hjSk(){try{if(!TV.data)return null;return TV.sk||tvSkills()}catch(e){return null}}
function hjReq(s){const q=s.task.req;if(!q)return null;const sk=hjSk(),miss=[];let unk=0;
 Object.entries(q).forEach(([k,need])=>{const o=sk&&sk[k];if(!o||o.v==null||o.n<3){unk++;return}if(o.v<need)miss.push(`${o.l} ≥ ${need} (${NF(o.v)})`)});
 return{miss,unk,all:Object.keys(q).length}}

/* ---------- Fortschritt, Tagesziel ---------- */
function hjDone(s,xp,note){if(HJ.s.done[s.k])return;HJ.s.done[s.k]=Date.now();if(s.nar){(HJ.s.nar=HJ.s.nar||{})[s.nar]=Date.now()}if(s.badge){(HJ.s.badges=HJ.s.badges||[]).unshift({wk:'season',lbl:HJ_WLBL(),type:s.badge,ts:Date.now()})}HJ.s.xp=(HJ.s.xp||0)+(xp||0);if(s.reward&&s.task.need!='face')HJ.s.title=HL(s,'reward');hjArm();hjSave();if(note)hjToast(note,xp)}
function hjArm(){[hjActive(),...(typeof hjSideAll=='function'?hjSideAll():[])].forEach(a=>{if(a&&a.task.type=='count'&&HJ.s.base[a.k]==null){HJ.s.base[a.k]=HJ.s.cnt[a.task.m]||0}})}
function hjProg(s){if(s.task.type!='count')return null;const b=HJ.s.base[s.k];return Math.max(0,Math.min(s.task.n,(HJ.s.cnt[s.task.m]||0)-(b==null?(HJ.s.cnt[s.task.m]||0):b)))}
function hjTick(){const t=hjToday(),D=HJ.s.day;if(D.d!=t){D.d=t;D.n=0}D.n++;
 if(D.n==HJ_GOAL){const S=HJ.s.streak;if(S.last==t)return;S.n=S.last==hjToday(1)?S.n+1:1;S.last=t;try{hjBest()}catch(e){stErr(e)}HJ.s.xp+=25;setTimeout(()=>hjToast(HJT('goaldone')+' '+HJT(S.n==1?'streak':'streaks',{n:S.n}),25),1200)}}
function hjStreak(){const S=HJ.s.streak;return S.last==hjToday()||S.last==hjToday(1)?S.n:0}
function hjCount(k){try{if(k=='end'&&HJ.s.wm&&HJ.s.wm.type=='endg')wmAdd(1,'endgame')}catch(e){stErr(e)}
 HJ.s.cnt[k]=(HJ.s.cnt[k]||0)+1;HJ.s.xp=(HJ.s.xp||0)+(HJ_XP[k]||0);hjTick();hjArm();
 let fin=[];[hjActive(),...(typeof hjSideAll=='function'?hjSideAll():[])].forEach(a=>{if(a&&a.task.type=='count'&&a.task.m==k&&hjProg(a)>=a.task.n&&(!HJ.train||a.k==HJ.train)){hjDone(a,20);fin.push(a)}});
 if(fin.length)hjBackShow(fin.find(a=>a.k==HJ.train)||fin[0]);
 hjSave();if(view=='held')hjRender();
}
function hjSkip(c){if(!hjCanSkip(c))return;c.steps.forEach(s=>{if(!HJ.s.done[s.k]){HJ.s.done[s.k]=Date.now();HJ.s.skip[s.k]=1;if(s.reward&&s.task.need!='face')HJ.s.title=HL(s,'reward')}});HJ.s.xp+=50;hjArm();hjSave();hjRender()}

/* ---------- Revanche und Neue Reise ---------- */
function hjRevs(){const now=Date.now();return HSTEPS.filter(s=>s.task.type=='duel'&&s.task.need=='win'&&HJ.s.done[s.k]&&!HJ.s.skip[s.k]&&(HJ.s.stars[s.k]||0)>0&&now-Math.max(HJ.s.done[s.k],HJ.s.rev[s.k]||0)>7*HJ_DAY)}
function hjBoost(id){try{const d=HJ.s.duel;return d&&d.bot==id?150*(HJ.s.ngp||0)+(d.rev?100:0):0}catch(e){return 0}}
function hjNgp(){const el=$('hview');const n=(HJ.s.ngp||0)+1;
 el.querySelector('#hjngp').innerHTML=`<p class="hint">${esc(HJT('ngpq'))}</p><div class="cobtns"><button class="btn pri" id="hjngpy">${esc(HJT('ngpgo'))}</button><button class="btn" id="hjngpn">${esc(HJT('ngpx'))}</button></div>`;
 $('hjngpy').onclick=()=>{Object.assign(HJ.s,{ngp:n,done:{},stars:{},base:{},res:{},skip:{},rev:{},duel:null});hjArm();hjSave();HJ.open=null;hjRender();window.scrollTo({top:0,behavior:'smooth'})};
 $('hjngpn').onclick=()=>hjRender()}

/* ---------- Duelle ---------- */
function hjDuel(s,rev,again){
 const c=allOpp().find(x=>x.id==s.task.bot)||CHARS.find(x=>x.id==s.task.bot);if(!c)return;
 const prev=CK.tc;CK.tc=s.task.tc||'off';
 ngOpen({title:`${rev?HJT('rev'):HL(s,'t')} – ${c.n}`,noTime:true,btn:HJT('duelto'),hint:s.task.tc&&s.task.tc!='off'?HJT('tc',{t:s.task.tc.replace('+',' + ')}):HJT('notc'),
  go:col=>guard(()=>{HJ.s.duel={k:s.k,bot:c.id,prevTc:prev,rev:!!rev,again:!!again};hjSave();hjUseMentor(s);SP.c=c.id;ls.set('ot-char',c.id);side=col;if(view!='spiel')setView('spiel');setMode('play',true);hjCoachStart();window.scrollTo({top:0,behavior:'smooth'})})});
 CK.tc=prev;
}
function hjEnd(){
 const d=HJ.s.duel;if(!d||view!='spiel'||SP.c!=d.bot||!game)return;
 let res=PG.over&&PG.over.res;if(!res){if(game.in_checkmate())res=game.turn()=='w'?'0-1':'1-0';else if(game.game_over())res='1/2-1/2';else return}
 HJ.s.duel=null;if(d.prevTc&&d.prevTc!=CK.tc){CK.tc=d.prevTc;ls.set('ot-tc',CK.tc)}
 const s=hjStep(d.k);if(!s){hjSave();return}
 const won=res==(side=='w'?'1-0':'0-1'),draw=res=='1/2-1/2',need=s.task.need,nm=curChar().n;hjTick();HJ.lastEnd={s,won,draw};
 if(s.task.cond&&!d.rev&&(won||need=='play'||need=='face')&&!narCondOk(s.task.cond)){HJ.s.xp=(HJ.s.xp||0)+10;hjSave();hjToast(stT(['Fast!','Almost!'])+' '+HL(s.task,'cf'),10);return}
 if(d.rev){HJ.s.rev[s.k]=Date.now();const xp=won?60:draw?30:15;HJ.s.xp+=xp;hjSave();hjToast(won?HJT('revwin'):draw?HJT('drawm'):HJT('lost'),xp);return}
 if(HJ.s.done[s.k]&&!d.again){hjSave();return}
 let st=won?1+((CO.used||0)==0?1:0)+(coachOn()&&CO.stats&&CO.stats.blun==0?1:0):draw&&need=='face'?1:0;
 {const R=hjReq(s);if(R&&R.miss.length)st=Math.min(st,2)}
 if(HJ.s.done[s.k]){const old=HJ.s.stars[s.k]||0,de=HJ_DE();if(st>old){HJ.s.stars[s.k]=st;HJ.s.xp+=20*(st-old);hjSave();hjToast((de?'Verbessert: ':'Improved: ')+'★'.repeat(st)+(de?' (vorher ':' (before ')+'★'.repeat(old)+')',20*(st-old))}else{HJ.s.xp+=10;hjSave();hjToast((de?'Diesmal ':'This time ')+(st?'★'.repeat(st):(de?'kein Stern':'no star'))+(de?' – dein Bestwert bleibt ':' – your best stays ')+'★'.repeat(old),10)}return}
 if(st>(HJ.s.stars[s.k]||0))HJ.s.stars[s.k]=st;
 const xp=won?100+20*st:draw?60:30;
 if(need=='play'||(need=='win'&&won)||need=='face'){
  if(need=='face'){HJ.s.res[s.k]=won?'win':draw?'draw':'loss';if((won||draw)&&s.reward)HJ.s.title=HL(s,'reward')}
  hjDone(s,xp,won?HJT('win',{n:nm}):need=='face'?HJT('faced'):HJT('played'));
 }else{HJ.s.xp=(HJ.s.xp||0)+xp;hjSave();hjToast(draw?HJT('drawm'):HJT('lost'),xp)}
}
function hjToast(t,b){let el=$('hjtoast');if(!el){el=document.createElement('div');el.id='hjtoast';el.className='hjtoast';document.body.appendChild(el)}
 if(typeof b!='string'){b=HJ.eloT&&Date.now()-HJ.eloT.ts<5000?HJ.eloT.s:'';HJ.eloT=null}
 if(!el.classList.contains('on'))HJ.tq=[];HJ.tq=(HJ.tq||[]).filter(x=>x.t!=t);HJ.tq.push({t,b});if(HJ.tq.length>3)HJ.tq.shift();
 el.innerHTML=`<span>${HJ.tq.map(x=>`${esc(x.t)}${x.b?` <b class="${x.b[0]=='−'?'neg':''}">${esc(x.b)}</b>`:''}`).join('<br>')}</span>${view!='held'?`<button class="btn pri" id="hjtgo">${esc(HJT('toj'))}</button>`:''}<button class="btn" id="hjtx" aria-label="${esc(HJT('close'))}">✕</button>`;
 const off=()=>{el.classList.remove('on');HJ.tq=[];clearTimeout(el.t)};
 el.classList.add('on');const g=$('hjtgo');if(g)g.onclick=()=>{off();try{zenOff()}catch(e){stErr(e)}goTab('held')};
 const x=$('hjtx');x.onclick=e=>{e.stopPropagation();off()};x.addEventListener('pointerup',e=>{e.stopPropagation();off()});el.onclick=e=>{if(!e.target.closest('#hjtgo'))off()};if(!HJ.tdoc){HJ.tdoc=1;document.addEventListener('pointerdown',e=>{const t=$('hjtoast');if(t&&t.classList.contains('on')&&!t.contains(e.target)){t.classList.remove('on');HJ.tq=[];clearTimeout(t.t)}},true)}
 clearTimeout(el.t);el.t=setTimeout(off,7000)}
/* ---------- Elo: jede Partie gegen einen Gegner zählt, Sieg gibt Punkte, Niederlage kostet Punkte ---------- */
function hjEloInit(){if(HJ.s.elo)return;const r=hjRating();HJ.s.elo=r?Math.round(r):800;HJ.s.eloN=0;HJ.s.eloH=[];HJ.s.eloBest=HJ.s.elo}
function hjEloRes(){let res=PG.over&&PG.over.res;if(!res){if(game.in_checkmate())res=game.turn()=='w'?'0-1':'1-0';else if(game.game_over())res='1/2-1/2'}return res}
function hjEloGame(){
 if(view!='spiel'||mode!='play'||!game||game.__elo)return null;const c=curChar();if(!c||!c.elo)return null;
 const res=hjEloRes();if(!res)return null;game.__elo=1;hjEloInit();
 const won=res==(side=='w'?'1-0':'0-1'),draw=res=='1/2-1/2',sc=won?1:draw?.5:0,R=HJ.s.elo,E=1/(1+Math.pow(10,(c.elo-R)/400)),K=(HJ.s.eloN||0)<20?40:24;
 let d=Math.round(K*(sc-E));if(!d&&sc!=E)d=sc>E?1:-1;
 HJ.s.elo=Math.max(100,R+d);HJ.s.eloN=(HJ.s.eloN||0)+1;HJ.s.eloBest=Math.max(HJ.s.eloBest||0,HJ.s.elo);
 (HJ.s.eloH=HJ.s.eloH||[]).push({t:Date.now(),r:HJ.s.elo,d,o:c.id,s:sc});if(HJ.s.eloH.length>60)HJ.s.eloH.splice(0,HJ.s.eloH.length-60);
 try{hjGameAch(won,draw,c,R)}catch(x){}
 const txt=(d>=0?'+':'−')+Math.abs(d)+' Elo → '+HJ.s.elo;HJ.eloT={s:txt,ts:Date.now()};hjSave();return{d,won,draw,n:c.n,txt}}
function hjGameEnd(){const dl=HJ.s.duel;let e=null;try{e=hjEloGame()}catch(x){}try{hjEnd()}catch(x){}
 if(e&&!dl){HJ.eloT=null;hjToast(HJT(e.won?'elowin':e.draw?'elodraw':'eloloss',{n:e.n}),e.txt)}}
function hjEloD(d){return d==null?'':(d>=0?'+':'−')+Math.abs(d)}

/* ---------- Ansicht ---------- */
function hjImg(id,ico,g,cls){return`<div class="hjimg ${cls||''}" style="background:linear-gradient(160deg,${g[0]},${g[1]})"><svg class="hjmt" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 L0 80 L60 40 L110 75 L170 20 L240 85 L300 45 L360 80 L400 60 L400 120Z" fill="#00000026"/><path d="M0 120 L0 100 L80 70 L150 95 L230 65 L320 100 L400 85 L400 120Z" fill="#00000033"/></svg><span class="hjico">${ico}</span>${id?`<img alt="" data-src="${HJ_IMG}${id}.jpg">`:''}</div>`}
function hjImgs(root){root.querySelectorAll('img[data-src]').forEach(i=>{i.onerror=()=>{const p=i.parentNode;if(p.classList.contains('hjscn'))p.remove();else i.remove()};i.onload=()=>i.parentNode.classList.add('pic');i.src=i.dataset.src;i.removeAttribute('data-src')})}
function hjStars(n,max){return'<span class="hjst">'+'★'.repeat(n||0)+'<i>'+'★'.repeat(Math.max(0,(max||3)-(n||0)))+'</i></span>'}
async function hjOpen(){hjArm();hjRender();
 const ins=(async()=>{try{if(!TV.data&&window.__SERVER&&typeof api=='function'){TV.data=await api('/api/insights');TV.sk=null}}catch(e){stErr(e)}})();
 await Promise.all([hjSync(),tvRatings().catch(()=>{}),ins]);try{if(TV.data)TV.sk=tvSkills()}catch(e){stErr(e)}try{wmEnsure()}catch(e){stErr(e)}hjArm();if(view=='held')hjRender();hjBoard()}
function hjAgo(ts){if(!ts)return'–';const d=Math.floor((Date.now()-ts)/HJ_DAY);return d<=0?HJT('today'):d==1?HJT('yday'):HJT('daysago',{n:d})}

/* ================= Prolog „Der Brief“: kurzes Onboarding vor Kapitel 1 =================
   Fünf kurze Szenen mit Gustav: Brief → erster Zug → Rundgang durch die Reiter → Werkzeuge → eigene Konten (freiwillig).
   Erscheint beim ersten Öffnen der Reise (nur wenn noch nichts geschafft ist), jederzeit überspringbar,
   nochmal ansehen über den Link unten in der Reise. */
const HJP={i:0,el:null,g:null,sel:null};
function hjProT(de,en){return HJ_DE()?de:trRaw(en)}
function hjProScenes(){const n=esc(hjName());return[
 {img:'prolog',t:hjProT('Der Brief','The letter'),p:[hjProT(`Es ist ein ganz gewöhnlicher Abend im „Schwarzen Springer“. Doch auf deinem Platz liegt ein Brief, versiegelt mit rotem Wachs. Darauf: ein Turm. Und dein Name – <b>${n}</b>.`,`An ordinary evening at the “Black Knight”. But on your seat lies a letter, sealed with red wax. On it: a tower. And your name – <b>${n}</b>.`),
   hjProT('„Lies ihn ruhig später“, brummt der blinde Gustav. „Erst will ich sehen, wie du ziehst.“','“Read it later,” grumbles blind Gustav. “First I want to see how you move.”')],btn:hjProT('Zum Brett ›','To the board ›')},
 {board:true,t:hjProT('Der erste Zug','The first move'),p:[hjProT('Zieh deinen Königsbauern zwei Felder nach vorn – von <b>e2</b> nach <b>e4</b>. Tippe erst die Figur, dann das Zielfeld. Oder schieb sie mit dem Finger.','Move your king’s pawn two squares – from <b>e2</b> to <b>e4</b>. Tap the piece, then the target square. Or slide it with your finger.')],btn:hjProT('Weiter ›','Next ›')},
 {spot:'#sw',t:hjProT('Der Weg durchs Dorf','The way through the village'),tour:[['held',hjProT('<strong>Reise</strong> – hier bist du. Kapitel für Kapitel, Gegner für Gegner.','<strong>Journey</strong> – you are here. Chapter by chapter, opponent by opponent.')],
   ['lernen',hjProT('<strong>Lernen</strong> – Eröffnungen, Taktik-Rätsel und Endspiele. In Ruhe, mit Erklärung.','<strong>Learn</strong> – openings, tactics puzzles and endgames. Calmly, with explanations.')],
   ['ueben',hjProT('<strong>Üben</strong> – deine eigenen Partien und deine Fehler daraus. Und Gegner zum Vorbereiten.','<strong>Practise</strong> – your own games and the mistakes in them. And opponents to prepare for.')],
   ['spielen',hjProT('<strong>Spielen</strong> – richtige Partien gegen Gegner mit Charakter. Ein Trainer schaut dir über die Schulter.','<strong>Play</strong> – real games against opponents with character. A coach watches over your shoulder.')]]},
 {spot:'#zentop',t:hjProT('Deine Werkzeuge','Your tools'),p:[hjProT('Mit diesem Knopf wird es still: Nur noch das Brett bleibt. Und wenn dein Trainer mitten im Spiel zu dir ans Feld kommt – hör ihm zu, er meint es gut.','This button makes it quiet: only the board stays. And when your coach comes to the square mid-game – listen, he means well.')]},
 {acc:true,t:hjProT('Deine Spuren','Your tracks'),p:[hjProT('„Hast du schon irgendwo gespielt?“ Gustav legt den Kopf schief. „Dann verrat mir deine Namen – ich lerne deine Partien kennen, und dein Schatten auch.“','“Have you played anywhere before?” Gustav tilts his head. “Tell me your names – I’ll get to know your games, and so will your shadow.”')],btn:hjProT('Weiter ›','Next ›'),later:hjProT('Später','Later')},
 {img:'dorf1',t:hjProT('Die Tür geht auf','The door opens'),p:[hjProT('Gustav lächelt. „Du hast eine gute Hand. Und jetzt – Lotte wartet schon am Fenstertisch.“','Gustav smiles. “You have a good hand. And now – Lotte is already waiting at the window table.”'),hjProT('Den Brief steckst du ein. Er wird dich noch weit führen.','You pocket the letter. It will take you far.')],btn:hjProT('Kapitel 1 beginnen ›','Begin chapter 1 ›'),fin:true}]}
function hjProClose(done){try{const e=$('hjpro');if(e)e.remove();const sp=$('hjpspot');if(sp)sp.remove()}catch(e){}if(done){HJ.s.pro=Date.now();if(done=='fin')HJ.s.xp=(HJ.s.xp||0)+25;hjSave()}}
function hjProlog(i){HJP.i=i||0;hjProClose();hjProShow()}
function hjProShow(){
 const S=hjProScenes(),sc=S[HJP.i];if(!sc){hjProClose('fin');return}
 const sp=$('hjpspot');if(sp)sp.remove();let ov=$('hjpro');
 if(!ov){ov=document.createElement('div');ov.id='hjpro';ov.className='hjpro';document.body.appendChild(ov)}
 if(sc.spot){ov.classList.add('hide');hjProSpot(sc);return}
 ov.classList.remove('hide');
 const dots=S.map((_,k)=>`<i class="${k==HJP.i?'on':k<HJP.i?'ok':''}"></i>`).join('');
 let h=`<div class="hjpcard"><button class="hjpskip" id="hjpskip">${hjProT('Überspringen','Skip')} ✕</button>`;
 if(sc.img)h+=`<div class="hjpimg" style="background-image:url(${HJ_IMG}${sc.img}.jpg)"></div>`;
 h+=`<div class="hjpbody"><small class="hjpact">${hjProT('Prolog','Prologue')} · ${HJP.i+1}/${S.length}</small><h2>${esc(sc.t)}</h2>${(sc.p||[]).map(x=>`<p>${x}</p>`).join('')}`;
 if(sc.board)h+=`<div class="hjpbw"><div class="hjpboard board" id="hjpboard"></div></div><div class="cobub mini hjpsay hide" id="hjpsay"><span class="coav"${hjAv('gustav')}>🕶️</span><div class="cotx"><b>Gustav</b><p id="hjpsayt"></p></div></div>`;
 if(sc.acc)h+=`<div class="hjpacc"><label>Lichess<input id="hjpli" maxlength="30" autocomplete="off" placeholder="${hjProT('Benutzername','username')}"></label><label>Chess.com<input id="hjpcc" maxlength="30" autocomplete="off" placeholder="${hjProT('Benutzername','username')}"></label></div>`;
 h+=`<div class="hjpbtns">${sc.later?`<button class="btn" id="hjplater">${esc(sc.later)}</button>`:''}${sc.btn?`<button class="btn pri" id="hjpnext"${sc.board?' disabled':''}>${esc(sc.btn)}</button>`:''}</div><div class="hjpdots">${dots}</div></div></div>`;
 ov.innerHTML=h;
 $('hjpskip').onclick=()=>{hjProClose(true);hjRender()};
 const nx=$('hjpnext');if(nx)nx.onclick=()=>{if(sc.acc)hjProAcc();if(sc.fin){hjProClose('fin');HJ.open=HCH[0].id;HJ.read=null;hjRender();window.scrollTo({top:0});return}HJP.i++;hjProShow()};
 const lt=$('hjplater');if(lt)lt.onclick=()=>{HJP.i++;hjProShow()};
 if(sc.board)hjProBoard();
 if(sc.acc){try{$('hjpli').value=$('gli').value||'';$('hjpcc').value=$('gcc').value||''}catch(e){}}
}
function hjProAcc(){const li=$('hjpli').value.trim(),cc=$('hjpcc').value.trim();if(!li&&!cc)return;
 try{$('gli').value=li;$('gcc').value=cc;if(window.__SERVER&&typeof api=='function')api('api/settings',{method:'PUT',body:JSON.stringify({lichess:li,chesscom:cc})}).catch(e=>stErr(e,'Prolog-Konten'))}catch(e){stErr(e)}}
function hjProBoard(){
 HJP.g=new Chess();HJP.sel=null;const el=$('hjpboard');
 const R=()=>{const h=HJP.g.history({verbose:true}),l=h[h.length-1];cgRender(el,{fen:HJP.g.fen(),flip:false,last:l?[l.from,l.to]:null,sel:HJP.sel,onTap:tap})};
 const say=(t,mood)=>{$('hjpsay').classList.remove('hide');$('hjpsayt').textContent=t;const av=$('hjpsay').querySelector('.coav');if(av&&mood){const im=new Image();im.onload=()=>{av.style.backgroundImage=`url(${HJ_IMG}p-gustav-${mood}.jpg)`};im.src=`${HJ_IMG}p-gustav-${mood}.jpg`}};
 const tap=n=>{if(HJP.g.history().length)return;const p=HJP.g.get(n);
  if(p&&p.color=='w'){HJP.sel=n;R();return}
  if(!HJP.sel)return;const m=HJP.g.move({from:HJP.sel,to:n,promotion:'q'});HJP.sel=null;
  if(!m){R();return}R();
  if(m.from=='e2'&&m.to=='e4')say(hjProT('„Ha! Genau so. Mitte besetzen – das hätte mein Lehrer auch gesagt.“','“Ha! Exactly. Take the centre – my teacher would have said the same.”'),'begeistert');
  else say(hjProT(`„${de(m.san)}? Auch ein Zug. Aber merk dir: Wer früh die Mitte nimmt, hat es später leichter.“`,`“${m.san}? A move too. But remember: whoever takes the centre early has it easier later.”`),'nachdenklich');
  $('hjpnext').disabled=false};
 R();
}
function hjProSpot(sc){
 const steps=sc.tour||[[null,sc.p[0]]];let k=0;
 const show=()=>{const old=$('hjpspot');if(old)old.remove();const [tab,txt]=steps[k];
  let tg=document.querySelector(sc.spot);if(tab){const b=document.querySelector(`#sw [data-v="${tab}"]`);if(b)tg=b}
  if(!tg||!tg.offsetParent){HJP.i++;hjProShow();return}
  tg.scrollIntoView({block:'nearest'});const r=tg.getBoundingClientRect(),pad=6;
  const d=document.createElement('div');d.id='hjpspot';d.className='hjpspot';
  const last=k==steps.length-1,S=hjProScenes();
  d.innerHTML=`<div class="hjphole" style="left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+2*pad}px;height:${r.height+2*pad}px"></div>
   <div class="hjptip" style="top:${r.bottom+14}px"><div class="hjptb"><span class="hjptav"${hjAv('gustav')}></span><div class="hjpttx"><small>${esc(sc.t)}</small><p>${txt}</p>
   <div class="hjptbt"><button class="btn" id="hjpsk2">${hjProT('Überspringen','Skip')}</button><button class="btn pri" id="hjpn2">${last?hjProT('Weiter ›','Next ›'):hjProT('Und weiter ›','Go on ›')}</button></div>
   <div class="hjpdots">${S.map((_,q)=>`<i class="${q==HJP.i?'on':q<HJP.i?'ok':''}"></i>`).join('')}</div></div></div></div>`;
  document.body.appendChild(d);
  $('hjpsk2').onclick=()=>{hjProClose(true);hjRender()};
  $('hjpn2').onclick=()=>{if(++k<steps.length)show();else{d.remove();HJP.i++;hjProShow()}}};
 show();
}

function hjRender(){try{hjBackHide()}catch(e){}
 if(view=='held'&&!HJ.open&&!HJ.s.pro&&!Object.keys(HJ.s.done||{}).length&&!$('hjpro')&&!$('hjpspot')){setTimeout(()=>{if(view=='held'&&!HJ.s.pro&&!$('hjpro'))hjProlog(0)},300)}
 const el=$('hview');if(!el)return;
 if(HJ.open){hjRenderCh(el,HCH.find(c=>c.id==HJ.open)||(typeof HSIDE!='undefined'?HSIDE.find(c=>c.id==HJ.open):null));return}
 hjEloInit();const a=hjActive(),EL=HJ.s.elo,lastE=(HJ.s.eloH||[]).slice(-1)[0],eh=(HJ.s.eloH||[]).slice(-20),ini=hjName().trim().slice(0,1).toUpperCase();
 const D=HJ.s.day,dn=D.d==hjToday()?D.n:0,sn=hjStreak();
 const chN=HCH.length,chD=HCH.filter(hjChDone).length,chC=Math.min(chN,(a?Math.max(0,HCH.findIndex(c=>c.id==a.ch)):chN-1)+1),prog=chN?chD/chN:0,best=HJ.s.eloBest||EL,de0=HJ_DE();
 const ring=`<svg class="hhring" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="33" class="hhrb"/><circle cx="36" cy="36" r="33" class="hhrf" stroke-dasharray="${(prog*207.3).toFixed(1)} 207.3" transform="rotate(-90 36 36)"/></svg>`;
 let h=`<div class="hhcard"><div class="hhtop"><span class="hhav">${ring}<span class="hjav"${hjAv('held')}>${esc(ini)}</span></span><div class="hhname"><b>${esc(hjName())}</b><small>${esc(HJ.s.title||HJT('appr'))}${HJ.s.ngp?' · '+HJT('ngptag',{n:HJ.s.ngp+1}):''}</small></div>${sn?`<span class="hhstreak" title="${de0?'Tagesziel-Serie':'Daily goal streak'}">🔥 ${sn}<small>${de0?(sn==1?'Tag':'Tage'):(sn==1?'day':'days')}</small></span>`:''}</div>
 <div class="hhmid"><div class="hhelo"><b>${EL}</b> <span>${HJT('elo')}</span><small class="${lastE&&lastE.d<0?'neg':lastE?'pos':''}">${lastE?(lastE.d<0?'↘ ':'↗ ')+hjEloD(lastE.d)+' '+(de0?'letzte Partie':'last game'):HJT('elostart')}</small></div>${eh.length>=3?hjSpark2(eh,best):`<div class="hhnochart">${de0?'Die Kurve erscheint nach 3 Partien.':'The trend appears after 3 games.'}</div>`}</div>
 <div class="hhfoot"><div><span>${de0?'Kapitel':'Chapter'} ${chC} ${de0?'von':'of'} ${chN}</span><i class="hhbar"><i style="width:${Math.round(prog*100)}%"></i></i></div><div><span>${HJT('goal')} ${Math.min(dn,HJ_GOAL)}/${HJ_GOAL}${dn>=HJ_GOAL?' ✓':''}</span><span class="hhdots">${[...Array(HJ_GOAL)].map((x,k)=>`<i class="${k<dn?'on':''}"></i>`).join('')}</span></div></div></div>`;
 const rv=hjRevs()[0],de=HJ_DE();
 if(a){const m=hjMentor(a.m);h+=`<div class="cobub mini hjsay"><span class="coav"${hjAv(m.id)}>${m.e}</span><div class="cotx"><b>${esc(m.n)}</b><p>${hjNm(esc(HL(a.task,'say')))}</p><div class="cobtns"><button class="btn pri" data-hjch="${a.ch}">${esc(HJT('next',{t:HL(a,'t')}))}</button></div></div></div>`}
 else h+=`<div class="cobub mini hjsay"><span class="coav"${hjAv('gustav')}>🕶️</span><div class="cotx"><b>${esc(hjMentor('gustav').n)}</b><p>${esc(HJT('fin'))}</p><div id="hjngp"><div class="cobtns"><button class="btn pri" id="hjngpb">${esc(HJT('ngp',{n:(HJ.s.ngp||0)+2}))}</button></div></div></div></div>`;
 let L='<div class="hjmap">';
 HCH.forEach((c,i)=>{const done=hjChDone(c),open=hjChOpen(c),cur=a&&a.ch==c.id,st=c.steps.reduce((x,s)=>x+(HJ.s.stars[s.k]||0),0),duels=c.steps.filter(s=>s.task.type=='duel'&&s.task.need!='play').length;
  L+=`<button class="hjch${done?' done':''}${cur?' cur':''}${open?'':' lock'}" data-hjch="${c.id}"${open?'':' disabled'}>${hjImg(open?c.steps[0].k:null,open?c.ico:'🔒',open?c.g:['#9a948a','#4a4640'],'sm')}<span class="hjcht"><small>${esc(HL(c,'act'))} · ${HJT('chapter')} ${i+1}</small><b>${esc(HL(c,'t'))}</b><small>${done?(HJ.s.skip[c.steps[0].k]?HJT('skipped'):HJT('done')+' '+(duels?hjStars(st,3*duels):'✓')):cur?HJT('here'):open?HJT('open'):HJT('locked')}</small></span></button>`});
 L+='</div>';
 const sk=HCH.find(hjCanSkip);if(sk)L+=`<p class="hint">${esc(HJT('canskip',{t:HL(sk,'t')}))} <button class="btn" data-hjskip="${sk.id}">${esc(HJT('skip'))}</button></p>`;
 let R='';
 if(typeof HSIDE!='undefined')hjSideOpen().forEach(c=>{const done=hjChDone(c);R+=`<button class="hjch hjside${done?' done':''}" data-hjch="${c.id}">${hjImg(c.steps[0].k,c.ico,c.g,'sm')}<span class="hjcht"><small>${esc(HL(c,'act'))} · ${esc(hjSideLbl(c))}</small><b>${esc(HL(c,'t'))}</b><small>${c.nar?(done?'✓ '+esc(stT(['gesammelt','collected'])):'<span>'+esc(stT(['offen bis','open until']))+'</span> '+esc(narFmt(new Date((narStart(c)||new Date()).getTime()+(NAR_DAYS-1)*HJ_DAY)))):done?(de?'geschafft – Wappen erhalten ❄️':'done – crest earned ❄️'):(de?'nur bis Ende Februar':'until the end of February')}</small></span></button>`});
 if(rv){const b=CHARS.find(x=>x.id==rv.task.bot)||{n:rv.task.bot};R+=`<button class="hjch hjspec" data-hjrev="${rv.k}"><span class="hjimg sm hjav2"${hjAv(b.id)}><span class="hjico">${b.e||'⚔️'}</span></span><span class="hjcht"><small>${esc(HJT('rev'))}</small><b>${esc(b.n)}</b><small>${esc(de?'fordert dich heraus →':'challenges you →')}</small></span></button>`}
 if(HJ.s.ngp)R+=`<div class="hjch hjspec hjinfo"><span class="hjimg sm" style="background:linear-gradient(160deg,#c9a25a,#5b4220)"><span class="hjico">♾️</span></span><span class="hjcht"><small>${de?'Neues Spiel +':'New Game +'}</small><b>${HJT('ngptag',{n:HJ.s.ngp+1})}</b><small>${de?'Gegner sind stärker':'opponents are stronger'}</small></span></div>`;
 R+=`<button class="hjch hjspec" id="hjfigb"><span class="hjimg sm" style="background:linear-gradient(160deg,#9c8fc4,#3e3366)"><img alt="" data-src="${HJ_IMG}figuren.jpg"><span class="hjico">👥</span></span><span class="hjcht"><small>${de?'Galerie':'Gallery'}</small><b>${esc(HJT('figs'))}</b><small>${de?'ansehen →':'view →'}</small></span></button>`;
 if(!(typeof HSIDE!='undefined'&&hjSideOpen().length)&&!rv)R+=`<p class="hint">${de?'Hier erscheinen Saison-Kapitel (Winter: Dezember bis Februar) und Revanchen deiner Gegner.':'Seasonal chapters and rematches appear here.'}</p>`;
 h+=`<div class="hjcols"><div class="hjcol"><p class="gl-h">📖 ${de?'Story':'Story'}</p>${L}</div><div class="hjcol"><p class="gl-h">✨ ${de?'Spezial':'Special'}</p><div class="hjmap hjmap2">${R}</div></div></div>`;
 h+=`<h3 class="hjh3">${esc(HJT('board'))}</h3><div id="hjboard">${hjBoardHTML()}</div>`;
 if(window.__SERVER)h+=`<label class="hjpub"><input type="checkbox" id="hjpub"${HJ.s.pub!==false?' checked':''}> ${esc(HJT('pub'))}</label><label class="hjpub"><input type="checkbox" id="hjprof"${HJ.s.prof?' checked':''}> ${de?'Meine Charakterseite für andere zeigen':'Show my character page to others'}</label>`;
 h+=`<p class="hjprol"><button class="btn sm" id="hjprolb">📜 ${hjProT('Prolog nochmal ansehen','Watch the prologue again')}</button></p>`;
 el.innerHTML=h;hjImgs(el);hjBind(el);{const b=$('hjprolb');if(b)b.onclick=()=>hjProlog(0)}
 el.querySelectorAll('[data-hjskip]').forEach(b=>b.onclick=()=>hjSkip(HCH.find(c=>c.id==b.dataset.hjskip)));
 el.querySelectorAll('[data-hjrev]').forEach(b=>b.onclick=()=>hjDuel(hjStep(b.dataset.hjrev),true));
 const nb=$('hjngpb');if(nb)nb.onclick=hjNgp;const fg=$('hjfigb');if(fg)fg.onclick=()=>{const w=hjModal('figw',esc(HJT('figs')),`<div class="hjscn"><img alt="" data-src="${HJ_IMG}figuren.jpg"></div>`);hjImgs(w)};
 const p=$('hjpub');if(p)p.onchange=()=>{HJ.s.pub=p.checked;hjSave();setTimeout(hjBoard,900)};const pf=$('hjprof');if(pf)pf.onchange=()=>{HJ.s.prof=pf.checked;hjSave();setTimeout(hjBoard,900)};
}
function hjBind(el){
 el.querySelectorAll('[data-hjch]').forEach(b=>b.onclick=()=>{HJ.open=b.dataset.hjch;HJ.read=null;hjRender();window.scrollTo({top:0,behavior:'smooth'})});
 el.querySelectorAll('[data-hjrow]').forEach(b=>b.onclick=()=>{const i=+b.dataset.hjrow;HJ.det=HJ.det===i?null:i;const x=$('hjboard');if(x){x.innerHTML=hjBoardHTML();hjBind(x)}});
}
function hjRenderCh(el,c){
 if(!c){HJ.open=null;hjRender();return}
 const a=c.side?hjSideActive(c):hjActive();let h=`<button class="btn hjback" id="hjback">${esc(HJT('back'))}</button>${hjImg(c.steps[0].k,c.ico,c.g,'big')}<p class="hjact">${esc(HL(c,'act'))} · ${c.side?esc(hjSideLbl(c)):HJT('chapter')+' '+(HCH.indexOf(c)+1)}</p><h2 class="hjtitle">${esc(HL(c,'t'))}</h2>`;
 c.steps.forEach(s=>{const done=HJ.s.done[s.k],cur=a&&a.k==s.k,show=cur||HJ.read==s.k,m=hjMentor(s.m);
  if(!done&&!cur){h+=`<div class="hjsc lock"><b>🔒 ${esc(HL(s,'t'))}</b></div>`;return}
  h+=`<div class="hjsc${cur?' cur':''}"><button class="hjsct" data-hjread="${s.k}"><b>${done?'✓ ':''}${esc(HL(s,'t'))}</b>${s.task.type=='duel'&&done?hjStars(HJ.s.stars[s.k]):''}<span>${show?'▴':'▾'}</span></button>`;
  if(show){if(s!==c.steps[0])h+=`<div class="hjscn"><img alt="" data-src="${HJ_IMG}${s.k}.jpg"></div>`;h+=HL(s,'story').map(p=>`<p class="hjp">${hjNm(esc(p))}</p>`).join('');
   if(done){const o=s.task.need=='face'&&HJ.s.res[s.k]=='loss'?HL(s,'outLose'):HL(s,'out');if(o)h+=`<p class="hjp hjout">${hjNm(esc(o))}</p>`;
    if(s.task.type=='duel'&&s.task.need!='face'&&!HJ.s.skip[s.k]&&(HJ.s.stars[s.k]||0)<3){const de=HJ_DE();h+=`<div class="hjagain"><button class="btn" data-hjagain="${s.k}">↻ ${de?'Nochmal':'Again'}</button><small>${de?'3 Sterne: gewinnen · ohne den Trainer zu fragen · ohne Patzer (Trainer an). Dein Bestwert zählt.':'3 stars: win · without asking the coach · no blunders (coach on). Your best counts.'}</small></div>`}}
   if(cur){const t=s.task,pr=hjProg(s);let btn='',rq='';
    if(t.type=='duel'){const b=allOpp().find(x=>x.id==t.bot)||{};const R=hjReq(s);
     if(R){rq=R.miss.length?`<p class="hint hjreq">${esc(HJT('req',{m:m.n,l:R.miss.join(', ')}))}</p>`:R.unk==R.all?`<p class="hint">${esc(HJT('requnk'))}</p>`:`<p class="hint">✓ ${esc(HJT('reqok'))}</p>`}
     btn=`<button class="btn pri" data-hjduel="${s.k}">${esc(HJT('duel',{n:b.n||t.bot}))}</button>`}
    else if(t.type=='count')btn=`<div class="hjpr"><i style="width:${Math.round(pr/t.n*100)}%"></i></div><small>${pr} / ${t.n}</small><button class="btn pri" data-hjgo="${t.go}">${esc(HL(t,'goT'))}</button>`;
    else btn=`<button class="btn pri" data-hjrd="${s.k}">${esc(HL(t,'btn'))}</button>`;
    h+=`<div class="cobub mini"><span class="coav"${hjAv(m.id)}>${m.e}</span><div class="cotx"><b>${esc(m.n)}</b><p>${hjNm(esc(HL(t,'say')))}</p>${t.hint?`<p class="hint">${esc(HL(t,'hint'))}</p>`:''}${rq}<div class="cobtns hjbtns">${btn}</div></div></div>`}}
  h+='</div>'});
 if(hjChDone(c)&&!c.side){const i=HCH.indexOf(c),n=HCH[i+1];h+=n?`<button class="btn pri hjnext" data-hjch="${n.id}">${esc(HJT('nextch',{t:HL(n,'t')}))}</button>`:`<p class="hint">${esc(HJT('fin'))}</p>`}
 el.innerHTML=h;hjImgs(el);hjBind(el);
 $('hjback').onclick=()=>{HJ.open=null;hjRender()};
 el.querySelectorAll('[data-hjread]').forEach(b=>b.onclick=()=>{const k=b.dataset.hjread;HJ.read=HJ.read==k?null:k;hjRender()});
 el.querySelectorAll('[data-hjduel]').forEach(b=>b.onclick=()=>hjDuel(hjStep(b.dataset.hjduel)));
 el.querySelectorAll('[data-hjagain]').forEach(b=>b.onclick=e=>{e.stopPropagation();hjDuel(hjStep(b.dataset.hjagain),false,true)});
 el.querySelectorAll('[data-hjrd]').forEach(b=>b.onclick=()=>{const s=hjStep(b.dataset.hjrd);hjDone(s,10);if(s.task.go=='friends'){goTab('spielen');setTimeout(()=>{try{oTab('spiel','friends')}catch(e){stErr(e)}},200)}else hjRender()});
 el.querySelectorAll('[data-hjgo]').forEach(b=>b.onclick=()=>{const a=c.side?hjSideActive(c):hjActive();hjUseMentor(a);HJ.train=a&&a.k;hjGo(b.dataset.hjgo)});
}
/* Story-Training: kurze Aufgaben passend zum nächsten Gegner, Hinweis des Mentors, danach zurück in die Geschichte */
const HJ_TH={defensiveMove:['Erst fragen: Was droht er? Dann verteidigen.','First ask: what is he threatening? Then defend.'],
 hangingPiece:['Was steht ungedeckt – bei ihm und bei dir?','What is undefended – his pieces and yours?'],
 fork:['Welcher Zug greift zwei Dinge auf einmal an?','Which move attacks two things at once?'],
 pin:['Steht etwas Wertvolles hinter einer Figur auf derselben Linie?','Is something valuable behind a piece on the same line?'],
 mateIn1:['Schachs zuerst – so findet man das Matt.','Checks first – that is how you find the mate.']};
const HJ_MN={gustav:'Gustav',erna:'Erna',theo:'Theo',fridolin:'Fridolin',irina:'Irina'};
function hjMis(m){try{const k=HJ.train;if(!k||HJ.s.done[k])return null;const s=hjStep(k);return s&&s.task.type=='count'&&s.task.m==m?s:null}catch(e){return null}}
function hjMisTheme(){const s=hjMis('tac');if(!s||!s.task.th)return null;const th=s.task.th;return th[(hjProg(s)||0)%th.length]}
function hjMisHint(th){const h=HJ_TH[th];return h?hjI(h):''}
function hjMisWho(){const s=hjMis('tac');return s?(HJ_MN[s.m]||''):''}
function hjMisChip(m){const s=hjMis(m);return s?`${HJ_MN[s.m]||'📖'} ${hjProg(s)||0}/${s.task.n}`:''}
function hjBackShow(s){try{zenOff()}catch(e){}if(view=='held')return;let b=$('hjcont');
 if(!b){b=document.createElement('button');b.id='hjcont';b.type='button';b.className='hjcont';document.body.appendChild(b)}
 b.textContent=HJ_DE()?'📖 Weiter in der Reise ›':'📖 Continue the journey ›';b.classList.remove('hide');
 b.onclick=()=>{b.classList.add('hide');HJ.train=null;HJ.open=s.ch;goTab('held');setTimeout(()=>{try{hjRender()}catch(e){stErr(e)}},50)}}
function hjBackHide(){const b=$('hjcont');if(b)b.classList.add('hide')}
function hjGo(g){
 const st=HJ.train&&hjStep(HJ.train),tk=(st&&st.task)||{};
 if(g=='open'&&tk.rep!=null){tvGo('repi:'+tk.rep);setTimeout(()=>{try{setMode(tk.mode||'drill')}catch(e){stErr(e)}},150);return}
 if(g=='endspiel'&&tk.eg){const i=ENDG.findIndex(e=>e.id==tk.eg);if(i>=0){EG.i=i;ls.set('ot-egi',String(i))}}
 if(g=='open'){ls.set('ot-lsub','open');goTab('lernen');return}
 if(g=='mist'){tvGo('mist:hang');return}
 tvGo(g=='taktik'?'tac':g=='endspiel'?'end':g);
}
async function hjBoard(){if(!window.__SERVER||typeof api!='function')return;try{HJ.board=await api('/api/hero/board')}catch(e){HJ.board=null}const b=$('hjboard');if(b&&view=='held'&&!HJ.open){b.innerHTML=hjBoardHTML();hjBind(b)}}
function hjBoardHTML(){
 const L=(HJ.board&&HJ.board.list)||null;
 if(!window.__SERVER)return`<p class="hint">${esc(HJT('rlonly'))}</p>`;
 if(!L)return`<p class="hint">${esc(HJT('load'))}</p>`;
 if(L.length<2)return`<p class="hint">${esc(HJT('alone'))}</p>`;
 return'<ol class="hjrank">'+L.map((r,i)=>{const cs=r.cur&&hjStep(r.cur),cc=cs&&HCH.find(c=>c.id==cs.ch),st=r.streak||0,c=r.cnt||{};
  const where=cs?`${HL(cc,'t')} – ${HL(cs,'t')}`:(r.ch>=HCH.length?HJT('finished'):'–');
  return`<li class="${r.me?'me':''}${HJ.det===i?' open':''}" data-hjrow="${i}"><div class="hjrl"><span class="hjrk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span>${cpNcAv(r,i)}<span class="hjrn"><b>${esc(r.name)}</b><small>${esc(r.title||HJT('appr2'))} ${r.ngp?' · ✦'+(r.ngp+1):''}${st?' · 🔥'+st:''}</small></span><span class="hjrx">${r.elo||'–'} ${HJT('elo')}${r.stars?`<small>★ ${r.stars}</small>`:''}</span></div>`+
   (HJ.det===i?`<div class="hjdet"><p><b>${esc(HJT('now'))}:</b> ${esc(where)}</p><p>${esc(HJT('stats',{t:c.tac||0,o:c.own||0,e:c.end||0,l:c.line||0}))}</p><p><b>${esc(HJT('last'))}:</b> ${esc(hjAgo(r.last))}${r.dayn!=null?` · ${esc(HJT('goalx',{n:Math.min(r.dayn,HJ_GOAL),g:HJ_GOAL}))}`:''}</p></div>`:'')+'</li>'}).join('')+'</ol>';
}

/* ---------- Porträts und Freischaltung über die Reise ---------- */
const HJ_PORT=['held','gustav','erna','theo','fridolin','irina','lotte','ben','mira','kai','vera','turm'];
const HJ_GATE={erna:'dorf2',ben:'dorf4',theo:'bru2',mira:'bru2',kai:'fes2',fridolin:'gew2',vera:'hoe2',irina:'weg2',turm:'weg2'};
function hjGateOn(){return ls.get('ot-hjlock','1')!='0'}
function hjLocked(id){try{if(!hjGateOn())return false;const k=HJ_GATE[id];return!!k&&!HJ.s.done[k]}catch(e){return false}}
function hjLockTx(id){try{const s=hjStep(HJ_GATE[id]),c=HCH.find(x=>x.id==s.ch),i=HCH.indexOf(c)+1,last=c.steps[c.steps.length-1]===s,nm=`${HJT('chapter')} ${i} · ${HL(c,'t')}`;return HJT('lockedby',{w:last?HJT('after',{c:nm}):nm})}catch(e){return HJT('lockedby',{w:HJT('later')})}}
/* Porträt nur zeigen, wenn es geladen werden kann – sonst bleibt das Emoji */
HJ_PORT.forEach(id=>{const i=new Image();i.onload=()=>document.documentElement.classList.add('av-'+id);i.src=HJ_IMG+'p-'+id+'.jpg'});
function hjAvEl(el,id){const p=id=='schatten'?'held':id;if(el&&HJ_PORT.includes(p)){el.dataset.av=p;el.style.backgroundImage=`url(${HJ_IMG}p-${p}.jpg)`;el.style.filter=id=='schatten'?'grayscale(1) brightness(.4) contrast(1.2)':''}else if(el){delete el.dataset.av;el.style.backgroundImage='';el.style.filter=''}}
/* Mentor der aktuellen Szene berät auch im Training und im Duell */
function hjUseMentor(s){try{if(!s||!s.m||hjLocked(s.m))return;CO.id=s.m;CO.on=true;ls.set('ot-coach',CO.id);ls.set('ot-coach-on','1');coMenu();coUi()}catch(e){stErr(e)}}
function hjAv(id){const p=id=='schatten'?'held':id,cp=` data-cp="${esc(String(id))}"`;if(!HJ_PORT.includes(p))return cp;return cp+` data-av="${p}" style="background-image:url(${HJ_IMG}p-${p}.jpg)${id=='schatten'?';filter:grayscale(1) brightness(.4) contrast(1.2)':''}"`}
{const st=document.createElement('style');st.textContent=HJ_PORT.map(id=>`html:not(.av-${id}) [data-av="${id}"]{background-image:none!important;color:inherit!important;font-size:revert!important}`).join('');document.head.appendChild(st)}
{const c=$('zhjlock');if(c){c.checked=hjGateOn();c.onchange=()=>{ls.set('ot-hjlock',c.checked?'1':'0');try{renderChars();coMenu();coUi()}catch(e){stErr(e)}}}}
[['lotte','Eine Runde am Fenstertisch? Ich bin heute unschlagbar!'],['ben','Willkommen an der Gambit-Brücke. Hier wird angegriffen!'],['mira','Meine Festung ist noch nie gefallen. Versuch es ruhig.'],['kai','Zehn Minuten. Wer zuerst blinzelt, verliert.'],['vera','Der lange Weg belohnt die Geduldigen.'],['turm','Du musst nicht gewinnen. Zeig mir nur, was du gelernt hast.']].forEach(([k,t])=>{try{const o=SAY_CHAR[k];if(o&&HJ_DE()){(o.start=o.start||[]).unshift(t)}}catch(e){stErr(e)}});

/* ---------- Fortschritt geräteübergreifend: Eröffnungs-Wiederholung und Endspiele ---------- */
const stPushT={};
function stPush(k){if(!window.__SERVER||typeof api!='function')return;clearTimeout(stPushT[k]);stPushT[k]=setTimeout(()=>{let v={};try{v=JSON.parse(ls.get(k=='lm'?'ot-lm':'ot-endg','{}'))||{}}catch(e){stErr(e)}api('/api/state',{method:'PUT',body:JSON.stringify({k,v})}).catch(()=>{})},800)}
async function stPull(){
 if(!window.__SERVER||typeof api!='function')return;
 let j;try{j=await api('/api/state')}catch(e){return}if(!j)return;
 const lm=lmGet(),sl=j.lm||{};let chg=false,up=false;
 Object.entries(sl).forEach(([k,e])=>{const m=lm[k];if(!m||(e.n||0)>(m.n||0)||((e.n||0)==(m.n||0)&&(e.due||0)>(m.due||0))){lm[k]=e;chg=true}});
 Object.keys(lm).forEach(k=>{const e=sl[k];if(!e||(lm[k].n||0)>(e.n||0))up=true});
 if(chg){ls.set('ot-lm',JSON.stringify(lm));try{renderRepList()}catch(e){stErr(e)}}if(up)stPush('lm');
 const R=egRes(),sr=j.endg||{};let ch2=false,up2=false;
 Object.entries(sr).forEach(([k,e])=>{if(!R[k]||(R[k].help&&!e.help)){R[k]=e;ch2=true}});
 Object.keys(R).forEach(k=>{if(!sr[k]||(sr[k].help&&!R[k].help))up2=true});
 if(ch2){ls.set('ot-endg',JSON.stringify(R));try{if(view=='endspiel')renderEnd()}catch(e){stErr(e)}}if(up2)stPush('endg');
}
setTimeout(stPull,1500);

/* ---------- Geschichte im Spielchat: Gegner und Trainer beziehen sich auf die Reise ---------- */
const HJ_PLACE={dorf:['das Wirtshaus','the inn'],bruecke:['die Brücke','the bridge'],festung:['die Festung','the fortress'],gewitter:['der Donnerpass','Thunder Pass'],hoehle:['die Höhle','the cave'],weg:['der lange Weg','the long road'],turm:['der Turm','the tower'],heim:['Bauernhain','Pawnhollow']};
const HJ_DS={
 dorf1:{start:['Na, {n}? Eine Runde am Fenstertisch? Ich bin heute unschlagbar!'],win:['Ha! Das ganze Wirtshaus hat’s gesehen!'],lose:['Huch. Hat Gustav dir was eingeflüstert?'],
  start_en:['Well, {n}? A game at the window table? I’m unbeatable today!'],win_en:['Ha! The whole inn saw that!'],lose_en:['Whoa. Did Gustav whisper something to you?']},
 dorf4:{start:['Du willst also zum Turm? Dann zeig mal, was Oma Erna dir beigebracht hat.'],win:['Zum Turm? So nicht! Erst mal an mir vorbei.'],lose:['Okay … du darfst gehen. Grüß den Meister von mir!'],
  start_en:['So you want to go to the tower? Show me what Granny Erna taught you.'],win_en:['To the tower? Not like that! Get past me first.'],lose_en:['Okay … you may go. Say hello to the master for me!']},
 bru2:{start:['Halt! Über meine Brücke kommt nur, wer meinen Angriff übersteht!'],win:['Und runter von der Brücke! Nächstes Mal vielleicht.'],lose:['Du hast meinen Angriff einfach ausgehalten?! Na gut – geh rüber.'],
  start_en:['Halt! Only those who survive my attack may cross my bridge!'],win_en:['And off the bridge you go! Maybe next time.'],lose_en:['You just withstood my attack?! Fine – cross.']},
 fes2:{start:['Ich habe keine Eile. Du?'],win:['Geduld schlägt Eile. Die Festung bleibt zu.'],lose:['Du warst geduldiger als ich. Das Tor ist offen.'],
  start_en:['I’m in no hurry. Are you?'],win_en:['Patience beats haste. The fortress stays shut.'],lose_en:['You were more patient than me. The gate is open.']},
 gew2:{start:['Zehn Minuten. Wer zuerst blinzelt, verliert.'],win:['Der Blitz schlägt zu, wenn du nicht hinsiehst.'],lose:['Ich hab dich unterschätzt. Der Pass gehört dir.'],
  start_en:['Ten minutes. Whoever blinks first loses.'],win_en:['Lightning strikes when you’re not looking.'],lose_en:['I underestimated you. The pass is yours.']},
 hoe2:{start:['(Der Schatten sagt nichts. Er wartet auf deinen Fehler.)'],win:['(Der Schatten flüstert: Diesen Fehler kanntest du doch.)'],lose:['(Der Schatten zerfällt zu Rauch.)'],
  start_en:['(The shadow says nothing. It waits for your mistake.)'],win_en:['(The shadow whispers: you knew that mistake.)'],lose_en:['(The shadow dissolves into smoke.)']},
 weg2:{start:['Ich spiele nicht auf Fallen. Ich spiele auf gute Felder.'],win:['Hundert kleine Schritte – und du hattest keine guten Felder mehr.'],lose:['Du findest deinen Weg. Nimm meinen Kompass trotzdem.'],
  start_en:['I don’t play for traps. I play for good squares.'],win_en:['A hundred small steps – and you had no good squares left.'],lose_en:['You find your way. Take my compass anyway.']},
 turm2:{start:['Du bist weit gekommen, {n}. Zeig mir alles, was du gelernt hast.'],win:['Du hast gekämpft. Komm wieder – die Tür bleibt offen.'],lose:['Der Turm gehört jetzt auch dir.'],
  start_en:['You have come far, {n}. Show me everything you have learned.'],win_en:['You fought. Come back – the door stays open.'],lose_en:['The tower belongs to you now as well.']}};
const HJ_MS={
 gustav:{p:['Gut gemacht! Noch {left}, dann geht’s weiter mit der Geschichte.','Good job! {left} to go, then the story continues.'],d:['Das war’s! Zurück in die Reise – die Geschichte geht weiter.','That’s it! Back to the journey – the story continues.'],
  w:['Hab ich’s doch gehört! {opp} ist geschlagen.','I knew it by the sound! {opp} is beaten.'],l:['Jeder Meister hat mal verloren. {opp} läuft dir nicht weg.','Every master has lost. {opp} isn’t going anywhere.']},
 erna:{p:['Schön, Kind! Noch {left} – dann ist {opp} dran.','Lovely, child! {left} to go – then it’s {opp}’s turn.'],d:['Fertig, mein Schatz! Jetzt zeig {opp}, was du kannst.','Done, dear! Now show {opp} what you can do.'],
  w:['Siehst du, Kind! {opp} hat gestaunt – {place} liegt hinter dir.','You see, child! {opp} was amazed – {place} is behind you.'],l:['Nicht schlimm, Kind. {opp} wartet – versuch es gleich nochmal.','Never mind, child. {opp} is waiting – try again.']},
 theo:{p:['Sauber. Noch {left}, dann bist du bereit für {opp}.','Clean. {left} to go, then you’re ready for {opp}.'],d:['Training erledigt. {opp} kann kommen.','Training done. Bring on {opp}.'],
  w:['Genau so. {place} ist geschafft.','Exactly like that. {place} is done.'],l:['Schau dir die Fehler an, dann nimmst du dir {opp} nochmal vor.','Look at the mistakes, then take on {opp} again.']},
 fridolin:{p:['Akzeptabel. Noch {left}. {opp} wartet nicht ewig.','Acceptable. {left} to go. {opp} won’t wait forever.'],d:['Bemerkenswert. Sie dürfen nun zu {opp}.','Remarkable. You may now face {opp}.'],
  w:['Nun. {opp} ist besiegt. Akzeptabel.','Well. {opp} is beaten. Acceptable.'],l:['Bedauerlich. {opp} hat Ihre Schwäche gefunden. Analysieren Sie sie.','Regrettable. {opp} found your weakness. Analyse it.']},
 irina:{p:['Gut. Noch {left}.','Good. {left} to go.'],d:['Genug. Zum Duell.','Enough. To the duel.'],w:['Gut gespielt.','Well played.'],l:['Noch einmal.','Again.']}};
const hjI=a=>a[HJ_DE()?0:1];
function hjDuelCtx(){try{const d=HJ.s.duel;if(!d||view!='spiel'||SP.c!=d.bot)return null;return hjStep(d.k)}catch(e){return null}}
function hjBossOf(s){const c=HCH.find(x=>x.id==s.ch),d=c&&c.steps.find(x=>x.task.type=='duel'),b=d&&CHARS.find(x=>x.id==d.task.bot);return b?b.n:''}
function hjFillM(t,s,left){const c=HCH.find(x=>x.id==s.ch);return t.replace(/\{left\}/g,left).replace(/\{opp\}/g,hjBossOf(s)).replace(/\{place\}/g,hjI(HJ_PLACE[s.ch]||['',''])).replace(/^./,x=>x.toUpperCase())}
/* Gegnersprüche zu Spielbeginn und Spielende aus der Geschichte */
function hjSay(c,k,sub){if(sub||!['start','win','lose'].includes(k))return null;const s=hjDuelCtx();if(!s)return null;const d=HJ_DS[s.k];if(!d)return null;const v=d[HJ_DE()?k:k+'_en']||d[k];return v?v.map(t=>t.replace(/\{n\}/g,hjName())):null}
/* Trainer bei Spielbeginn und Spielende */
function hjCoachStart(){const s=hjDuelCtx();if(!s)return;const m=hjMentor(s.m);setTimeout(()=>{try{if(hjDuelCtx()===s&&!game.history().length)coSay(hjNm(HL(s.task,'say')),'',[],{force:true})}catch(e){stErr(e)}},600)}
function hjCoachEnd(){const e=HJ.lastEnd;HJ.lastEnd=null;if(!e)return'';const M=HJ_MS[e.s.m];if(!M)return'';return hjFillM(hjI(e.won?M.w:M.l),e.s,0)}
/* Training aus der Geschichte: Fortschritt im Ton des Mentors */
function hjTrainSay(m){try{const k=HJ.train;if(!k)return'';const s=hjStep(k);if(!s||s.task.type!='count'||s.task.m!=m)return'';const M=HJ_MS[s.m];if(!M)return'';
 if(HJ.s.done[k]){HJ.train=null;return hjFillM(hjI(M.d),s,0)}const left=s.task.n-(hjProg(s)||0);return hjFillM(hjI(M.p),s,left)}catch(e){return''}}
/* Für die KI-Fragen an den Trainer */
function hjAiCtx(){try{const s=hjDuelCtx()||(HJ.train&&hjStep(HJ.train));if(!s)return'';const c=HCH.find(x=>x.id==s.ch);
 return `\n--- Heldenreise ---\nDer Spieler ist auf der Heldenreise: Kapitel „${c.t}“, Szene „${s.t}“${hjBossOf(s)?`, Gegner ${hjBossOf(s)}`:''}. Ort: ${HJ_PLACE[s.ch][0]}. Du bist in dieser Geschichte sein Mentor. Beziehe dich in einem kurzen Halbsatz auf die Geschichte, bleib aber sachlich beim Schach.`}catch(e){return''}}

/* ================= Weekly Mission, Errungenschaften, Gegner-Steckbrief ================= */
const WM_T={
 hang:{ico:'🛡️',col:['#d9a85b','#7a5230'],de:['Figurenretter','Rette {n}-mal eine angegriffene Figur.','Letzte Woche hast du {c}-mal eine Figur hängen lassen.','Typisch um {e}: Figuren bleiben ungedeckt stehen.'],en:['Piece Saver','Save an attacked piece {n} times.','Last week you left a piece hanging {c} times.','Typical around {e}: pieces are left undefended.']},
 mated:{ico:'🏰',col:['#7896c4','#2c3e66'],de:['Königswächter','Wehre {n}-mal eine Mattdrohung ab.','Letzte Woche hast du {c}-mal eine Mattdrohung übersehen.','Typisch um {e}: Mattdrohungen werden übersehen.'],en:['King’s Guard','Parry a mate threat {n} times.','Last week you missed a mate threat {c} times.','Typical around {e}: mate threats are missed.']},
 mate:{ico:'👑',col:['#e0b43a','#8a5a00'],de:['Mattjäger','Setze {n}-mal matt.','Letzte Woche hast du {c}-mal ein Matt verpasst.','Typisch um {e}: Mattchancen werden nicht genutzt.'],en:['Mate Hunter','Deliver mate {n} times.','Last week you missed a mate {c} times.','Typical around {e}: mating chances are missed.']},
 other:{ico:'⚔️',col:['#c46a6a','#6b2424'],de:['Taktiker','Schlage {n}-mal eine ungedeckte Figur.','Letzte Woche hast du {c}-mal eine taktische Chance übersehen.','Typisch um {e}: Geschenkte Figuren werden nicht genommen.'],en:['Tactician','Win an undefended piece {n} times.','Last week you missed a tactical chance {c} times.','Typical around {e}: free pieces are not taken.']},
 dev:{ico:'🐎',col:['#b59a6a','#5a4524'],de:['Entwickler','Entwickle in {n} Partien bis zum 10. Zug mindestens drei Leichtfiguren.','Letzte Woche kamen deine Figuren zu langsam ins Spiel.','Typisch um {e}: Figuren bleiben zu lange zu Hause.'],en:['Developer','In {n} games, develop at least three minor pieces by move 10.','Last week your pieces came out too slowly.','Typical around {e}: pieces stay home too long.']},
 castle:{ico:'🏯',col:['#9c8fc4','#3e3366'],de:['Burgherr','Rochiere in {n} Partien spätestens im 12. Zug.','Letzte Woche stand dein König zu lange in der Mitte.','Typisch um {e}: Der König bleibt in der Mitte stehen.'],en:['Castle Lord','Castle by move 12 in {n} games.','Last week your king stayed in the centre too long.','Typical around {e}: the king stays in the centre.']},
 fork:{ico:'🍴',col:['#6fa3b3','#1f4c5c'],de:['Gabelmeister','Greife {n}-mal mit einem Zug zwei wertvolle Figuren gleichzeitig an.','Letzte Woche hast du {c}-mal eine Doppeldrohung verpasst.','Typisch um {e}: Doppelangriffe werden übersehen.'],en:['Fork Master','Attack two valuable pieces with one move {n} times.','Last week you missed a double attack {c} times.','Typical around {e}: double attacks are overlooked.']},
 endg:{ico:'♚',col:['#8aa0b3','#34495e'],de:['Endspiel-Profi','Spiele {n} Endspiele zu Ende – in Partien oder im Endspiel-Training.','Letzte Woche gingen Partien im Endspiel verloren.','Typisch um {e}: Gute Stellungen werden im Endspiel verschenkt.'],en:['Endgame Pro','Play {n} endgames to the end – in games or endgame training.','Last week games slipped away in the endgame.','Typical around {e}: good positions are thrown away in the endgame.']},
 clean:{ico:'✨',col:['#c9b25a','#6b5a10'],de:['Saubermann','Spiele {n} Partien ohne eine Figur hängen zu lassen.','Letzte Woche hast du {c}-mal eine Figur eingestellt.','Typisch um {e}: Eine einzige eingestellte Figur entscheidet die Partie.'],en:['Clean Sheet','Play {n} games without leaving a piece hanging.','Last week you dropped a piece {c} times.','Typical around {e}: a single dropped piece decides the game.']},
 play:{ico:'♟️',col:['#8fb386','#3d5c39'],de:['Spieler','Spiele {n} Partien zu Ende.','Letzte Woche gab es kaum analysierte Partien – diese Woche wird gespielt.'],en:['Player','Finish {n} games.','Hardly any analysed games last week – this week is for playing.']}};
const wmL=(t,i)=>(WM_T[t]||WM_T.play)[HJ_DE()?'de':'en'][i]||'';
/* Elo-Stufen mit typischen Fehlern */
const WM_BAND=[{max:1000,t:['hang','dev','castle','mated']},{max:1400,t:['other','castle','fork','mate']},{max:1800,t:['fork','clean','endg','other']},{max:9999,t:['clean','endg','fork','mated']}];
function wmElo(){let e=0;try{e=Math.max((HJ.s.eloN||0)>=3?HJ.s.elo||0:0,hjRating()||0)}catch(x){}return e||((HJ.s&&HJ.s.elo)||800)}
function wmBand(){const e=wmElo(),i=WM_BAND.findIndex(b=>e<b.max);return Object.assign({i,e},WM_BAND[i])}
function wmWhy(M){return M.c?wmL(M.type,2).replace('{c}',M.c):(wmL(M.type,3)||wmL(M.type,2)).replace('{e}',Math.round(wmBand().e/100)*100).replace('{c}',M.c)}
function wmWeek(ts){const d=new Date(ts||Date.now());d.setHours(0,0,0,0);d.setDate(d.getDate()+3-(d.getDay()+6)%7);const w1=new Date(d.getFullYear(),0,4);return{y:d.getFullYear(),w:1+Math.round(((d-w1)/864e5-3+(w1.getDay()+6)%7)/7)}}
function wmKey(ts){const k=wmWeek(ts);return k.y+'-W'+String(k.w).padStart(2,'0')}
function wmStart(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()}
/* Mission der Woche aus den Fehlern der letzten 7 Tage (Stockfish-Analyse der Partien) */
function wmEnsure(){
 const wk=wmKey();let M=HJ.s.wm;if(M&&M.wk==wk&&!(M.type=='play'&&!M.p&&!M.v))return M;if(M&&M.wk==wk)HJ.s.wm=null;
 const D=TV.data;if(!D||!D.games){if(M&&M.wk==wk)HJ.s.wm=M;return M&&M.wk==wk?M:null}
 const since=Date.now()-7*HJ_DAY,mot={hang:0,mated:0,mate:0,other:0};let g=0;
 D.games.forEach(x=>{if(!x.summary||!x.summary.mot||!x.played_at||x.played_at*1000<since)return;g++;for(const k in mot)mot[k]+=x.summary.mot[k]||0});
 let type='play',c=0;const top=Object.entries(mot).sort((a,b)=>b[1]-a[1])[0],band=wmBand(),wn=+wk.split('-W')[1];
 if(g>=2&&top[1]>=2){type=top[0];c=top[1];if(type=='hang'&&band.i>=2)type='clean'}
 else if(g>=1||HJ.s.eloN>0||hjRating()){const L=band.t,prev=(HJ.s.wmPrev||'');type=L[wn%L.length];if(type==prev)type=L[(wn+1)%L.length]}
 HJ.s.wmPrev=type;
 const target={play:3,dev:3,castle:3,clean:3,endg:4,fork:5}[type]||Math.max(5,Math.min(12,Math.round((c||4)*1.2)));
 HJ.s.wm={wk,type,c,target,p:0,start:wmStart(),seen:[],done:false,txt:'',v:2};hjSave();wmAi();return HJ.s.wm}
/* Mit KI: Text im Ton des Trainers (sonst feste Vorlage) */
async function wmAi(){const M=HJ.s.wm;if(!M||M.txt||typeof SAMPLE!='function')return;
 try{const c=coach();const r=await SAMPLE([{role:'user',content:`Du bist der Schachtrainer „${c.n}“ (${c.d}). Formuliere in höchstens zwei kurzen Sätzen auf ${LANG=='de'?'Deutsch':(AILN[LANG]||'Englisch')} die Wochenmission für deinen Schüler: ${wmWhy(M)} Aufgabe: ${wmL(M.type,1).replace('{n}',M.target)} Sprich ihn direkt an, in deinem Ton, ohne Anführungszeichen.`}],{cache:false,modelTier:'default'});
  const t=(r&&r.text||'').replace(/\s+/g,' ').trim().slice(0,260);if(t&&HJ.s.wm===M){M.txt=t;hjSave();if(view=='coach')wmTiles()}}catch(e){stErr(e)}}
function wmAdd(n,src){const M=HJ.s.wm;if(!M||M.wk!=wmKey()||M.done||!n)return;M.p=Math.min(M.target,M.p+n);
 if(M.p>=M.target){M.done=true;(HJ.s.badges=HJ.s.badges||[]).unshift({wk:M.wk,type:M.type,ts:Date.now()});HJ.s.xp+=100;setTimeout(()=>hjToast((HJ_DE()?'Weekly Mission geschafft – Wappen „':'Weekly mission complete – crest “')+wmL(M.type,0)+(HJ_DE()?'“ – KW ':'” – W')+(+M.wk.split('-W')[1]),100),800)}
 hjSave();if(view=='coach')wmTiles()}
/* Ereignisse in einer Partie zählen – ohne Engine, nur mit den Schachregeln */
const WM_V={p:1,n:3,b:3,r:5,q:9,k:0};
function wmFlip(g){const f=g.fen().split(' ');f[1]=f[1]=='w'?'b':'w';f[3]='-';const t=new Chess();return t.load(f.join(' '))?t:null}
function wmHang(t,victim){let h=0;const seen=new Set();for(const m of t.moves({verbose:true})){if(!m.captured||m.captured=='k'||m.color==victim||seen.has(m.to))continue;const cv=WM_V[m.captured],av=WM_V[m.piece];if(cv<3)continue;let bad=cv>av;if(!bad){t.move(m);bad=!t.moves({verbose:true}).some(x=>x.to==m.to);t.undo()}if(bad){seen.add(m.to);h++}}return h}
function wmMateIn1(t){for(const m of t.moves({verbose:true})){t.move(m);const x=t.in_checkmate();t.undo();if(x)return true}return false}
function wmScan(moves,my,type){if(['dev','castle','endg','fork','clean'].includes(type))return wmScan2(moves,my,type);const g=new Chess();let n=0,ply=0;
 for(const u of moves){const mv=typeof u=='string'?{from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}:u;const mine=g.turn()==my;
  if(mine&&type!='play'){
   if(type=='hang'){const f=wmFlip(g),b=f?wmHang(f,my==='w'?'w':'b'):0;const r=g.move(mv);if(!r)break;ply++;if(b>0&&wmHang(g,my)<b)n++;continue}
   if(type=='mated'){const f=wmFlip(g),th=f?wmMateIn1(f):false;const r=g.move(mv);if(!r)break;ply++;if(th&&!g.in_checkmate()&&!wmMateIn1(g))n++;continue}
   if(type=='other'){const opp=my=='w'?'b':'w',f=g.fen();const r=g.move(mv);if(!r)break;ply++;if(r.captured&&WM_V[r.captured]>=3){const cv=WM_V[r.captured],av=WM_V[r.piece];if(cv>av||!g.moves({verbose:true}).some(x=>x.to==r.to))n++}void f;void opp;continue}
   if(type=='mate'){const r=g.move(mv);if(!r)break;ply++;if(g.in_checkmate())n++;continue}}
  if(!g.move(mv))break;ply++}
 if(type=='play')return ply>=10?1:0;return n}
function wmScan2(moves,my,type){const g=new Chess(),mv=[];for(const u of moves){const m=typeof u=='string'?{from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}:u;const r=g.move(m);if(!r)break;mv.push(r)}
 const mine=mv.filter(r=>r.color==my);
 if(type=='castle')return mine.slice(0,12).some(r=>r.flags.includes('k')||r.flags.includes('q'))?1:0;
 if(type=='dev'){const home=my=='w'?['b1','g1','c1','f1']:['b8','g8','c8','f8'],out=new Set();mine.slice(0,10).forEach(r=>{if(home.includes(r.from)&&'nb'.includes(r.piece))out.add(r.from)});return out.size>=3?1:0}
 if(type=='endg'){const t=new Chess();let k=0;for(const r of mv){t.move(r);const b=t.board().flat().filter(x=>x&&x.type!='p'&&x.type!='k');const big=b.reduce((a,x)=>a+WM_V[x.type],0);if(big<=14)k++}return k>=10?1:0}
 if(type=='fork'){const t=new Chess();let n=0;for(const r of mv){t.move(r);if(r.color!=my)continue;const f=wmFlip(t);if(!f)continue;const tg=new Set();f.moves({verbose:true}).forEach(x=>{if(x.from==r.to&&x.captured&&(WM_V[x.captured]>=3||x.captured=='k'))tg.add(x.to)});if(t.in_check()&&tg.size>=1)tg.add('K');if(tg.size>=2)n++}return n}
 if(type=='clean'){if(mv.length<20)return 0;const t=new Chess();for(const r of mv){const before=r.color==my?wmHang(wmFlip(t)||t,my):0;t.move(r);if(r.color==my&&wmHang(t,my)>before)return 0}return 1}
 return 0}
/* Ende einer Partie gegen einen Bot: Mission und Gegner-Statistik */
function wmGameEnd(){try{if(view!='spiel'||!game)return;const h=game.history({verbose:true});if(h.length<4)return;
 const M=wmEnsure();if(M)wmAdd(wmScan(h,side,M.type),'game');
 const c=curChar();let res=PG.over&&PG.over.res;if(!res)res=game.in_checkmate()?(game.turn()=='w'?'0-1':'1-0'):'1/2-1/2';
 const me=side=='w'?'1-0':'0-1',O=(HJ.s.opp=HJ.s.opp||{}),o=O[c.id]||(O[c.id]={w:0,d:0,l:0,g:0,acc:[],blun:0,last:0});
 o.g++;if(res==me)o.w++;else if(res=='1/2-1/2')o.d++;else o.l++;o.last=Date.now();
 const s=CO.stats;if(coachOn()&&s){if(s.acc.length)o.acc=[...o.acc,Math.round(s.acc.reduce((a,b)=>a+b,0)/s.acc.length)].slice(-10);o.blun+=s.blun||0;o.cg=(o.cg||0)+1}
 if(res==me)hjBest();hjSave()}catch(e){stErr(e)}}
/* Importierte Partien dieser Woche nachzählen */
async function wmScanImported(){const M=wmEnsure();if(!M||M.done||!TV.data||typeof api!='function')return;
 const L=(TV.data.games||[]).filter(g=>g.played_at&&g.played_at*1000>=M.start&&g.my_color&&!M.seen.includes(g.id)).slice(0,20);let n=0;
 for(const g of L){try{const d=await api('/api/games/'+g.id);M.seen.push(g.id);if(d&&d.uci)n+=wmScan(d.uci.split(' ').filter(Boolean),d.my_color||g.my_color,M.type)}catch(e){stErr(e)}}
 if(L.length){if(n)wmAdd(n,'import');else hjSave()}}
/* Puzzles zählen mit */
function wmPuzzle(own,t,themes){const M=HJ.s.wm;if(!M||M.wk!=wmKey())return;if(own){if(t==M.type)wmAdd(1,'puzzle');return}
 const th=String(themes||'').split(/[ ,]+/),map={other:['hangingPiece','trappedPiece','attraction','deflection'],fork:['fork','doubleCheck'],mate:['mateIn1','mateIn2','mateIn3','backRankMate'],mated:['defensiveMove'],hang:['defensiveMove'],clean:['defensiveMove','hangingPiece'],endg:['endgame','promotion']};
 if(M.type=='other'&&!themes)wmAdd(1,'puzzle');else if((map[M.type]||[]).some(x=>th.includes(x)))wmAdd(1,'puzzle')}

/* ---------- Errungenschaften ---------- */
function hjBest(){const s=hjStreak();if(s>(HJ.s.bestStreak||0))HJ.s.bestStreak=s}
/* Taktik-Motive: lokal gezählt (ohne Hilfe gelöst) + Auswertung vom Server */
const HJ_MOT=[['fork',10,'🍴',['Gabeln','forks'],'Gabelmeister','Fork master'],['pin',10,'📌',['Fesselungen','pins'],'Fesselkünstler','Pin artist'],
 ['skewer',10,'🗡️',['Spieße','skewers'],'Spießgeselle','Skewer expert'],['discoveredAttack',10,'💥',['Abzüge','discovered attacks'],'Abzugs-Ass','Discovery ace'],
 ['defensiveMove',10,'🛡️',['Verteidigungen','defences'],'Gut gedeckt','Well defended'],['hangingPiece',15,'🎣',['hängende Figuren geschnappt','hanging pieces grabbed'],'Figurenfänger','Piece catcher'],
 ['sacrifice',10,'🎁',['Opfer','sacrifices'],'Opfergabe – schlag dich selbst','Sacrifice master'],['mateIn1',25,'♚',['Matt in 1','mates in 1'],'Mattsetzer','Mate finder'],
 ['mateIn2',10,'⚔️',['Matt in 2','mates in 2'],'Mattkombinierer','Mate combiner'],['backRankMate',5,'🧱',['Grundreihenmatts','back-rank mates'],'Grundreihen-Wächter','Back-rank guard'],
 ['promotion',5,'👸',['Umwandlungen','promotions'],'Bauer wird Dame','Pawn to queen'],['doubleCheck',3,'⚡',['Doppelschachs','double checks'],'Doppelschlag','Double strike']];
function hjThN(k){const a=(HJ.s.th||{})[k]||0;let b=0;try{const t=TV.data&&TV.data.tac&&TV.data.tac.themes&&TV.data.tac.themes[k];b=t?(t.ok||0):0}catch(e){stErr(e)}return Math.max(a,b)}
function hjTh(themes){if(!themes)return;HJ.s.th=HJ.s.th||{};String(themes).split(/[ ,]+/).forEach(t=>{if(HJ_MOT.some(m=>m[0]==t))HJ.s.th[t]=(HJ.s.th[t]||0)+1});hjSave()}
/* ================= Errungenschaften: mehrfach freischaltbar, mit Erklärung ================= */
function hjAcc(k,n){const S=HJ.s;S.ac=S.ac||{};S.ac[k]=(S.ac[k]||0)+(n||1);hjSave();clearTimeout(HJ.achT);HJ.achT=setTimeout(hjAchCheck,600)}
function hjAcN(k){return(HJ.s.ac||{})[k]||0}
function hjGameAch(won,draw,c,R){const hv=game.history({verbose:true}),my=hv.filter(m=>m.color==side),pl=hv.length;
 {const O=HJ.s.opp=HJ.s.opp||{},o=O[c.id]=O[c.id]||{};if(o.w===true)o.w=1;if(won)o.w=(o.w||0)+1;else if(draw)o.d=(o.d||0)+1;else o.l=(o.l||0)+1}
 hjAcc(won?'win':draw?'draw':'loss');if(won&&c.elo-R>=200)hjAcc('upset');if(won&&pl<=50)hjAcc('fast');if(pl>=120)hjAcc('long');
 if(won&&game.in_checkmate()){const l=hv[hv.length-1];if(l&&l.color==side)hjAcc('mate_'+l.piece)}
 const pr=my.filter(m=>m.flags.includes('p')).length;if(pr)hjAcc('promo',pr);
 if(my.slice(0,12).some(m=>m.flags.includes('k')||m.flags.includes('q')))hjAcc('castle');
 try{if(pl>=20&&wmScan2(hv,side,'clean'))hjAcc('clean')}catch(e){stErr(e)}}
/* [id, Bereich, Zeichen, Farben, Titel de, Titel en, Erklärung de, Erklärung en, Schritt, Zählung] */
const HJ_RA=[
 ['line','open','📚',['#c9a25a','#5b4220'],'Linienläufer','Line runner','Spiele Eröffnungs-Linien aus deinem Repertoire unter „Lernen“ bis zum Ende durch. Alle 10 Linien gibt es eine Stufe mehr.','Play repertoire lines to the end under “Learn”. Every 10 lines earns another level.',10,()=>(HJ.s.cnt||{}).line||0],
 ['castle','open','🏯',['#9c8fc4','#3e3366'],'Burgherr','Castle lord','Rochiere in einer Partie spätestens im 12. Zug – so steht dein König früh sicher. Alle 5 Partien eine Stufe.','Castle by move 12 in a game. Every 5 games a level.',5,()=>hjAcN('castle')],
 ['konter','mid','↩️',['#d9705a','#7a2410'],'Konterkönig','Counter king','Schlage sofort auf dem Feld zurück, auf dem der Gegner gerade geschlagen hat – das Brett wird rot. Alle 5 Konter eine Stufe.','Recapture immediately on the square your opponent just captured on. Every 5 a level.',5,()=>hjAcN('konter')],
 ['q_b','mid','❗',['#6fb37f','#1f5c33'],'Scharfschütze','Sharpshooter','Ein Schlag, den Stockfish mit „!“ bewertet: der beste Zug und deutlich besser als alles andere. Alle 10 eine Stufe.','A capture Stockfish rates “!”. Every 10 a level.',10,()=>hjAcN('q_b')],
 ['q_bb','mid','‼️',['#5dcaa5','#085041'],'Geniestreich','Stroke of genius','Ein brillanter Schlag „!!“: Du gibst Material her und stehst trotzdem besser – oder setzt mit dem Schlag matt. Jeder einzelne zählt.','A brilliant capture “!!”: you give up material and are still better. Every single one counts.',1,()=>hjAcN('q_bb')],
 ['end','end','♜',['#8aa0b3','#34495e'],'Endspiel-Profi','Endgame pro','Spiele Endspiele im Training sauber zu Ende. Alle 10 eine Stufe.','Finish endgame drills cleanly. Every 10 a level.',10,()=>(HJ.s.cnt||{}).end||0],
 ['promo','end','👸',['#e0b43a','#7a4d00'],'Bauer wird Dame','Pawn to queen','Wandle in einer Partie einen Bauern um. Alle 3 Umwandlungen eine Stufe.','Promote a pawn in a game. Every 3 a level.',3,()=>hjAcN('promo')],
 ['tac','tac','🧩',['#6fb3a8','#1f5c53'],'Rätselknacker','Puzzle cracker','Löse Taktik-Aufgaben. Alle 50 eine Stufe.','Solve tactics puzzles. Every 50 a level.',50,()=>((HJ.s.cnt||{}).tac||0)+((HJ.s.cnt||{}).own||0)],
 ['daily','tac','🌅',['#e98a3a','#8a3a10'],'Früher Vogel','Early bird','Löse das Tagesrätsel – für alle in deiner Cloud dasselbe. Alle 7 eine Stufe.','Solve the daily puzzle. Every 7 a level.',7,()=>hjAcN('daily')],
 ['clean','safe','✨',['#c9b25a','#6b5a10'],'Saubere Weste','Clean sheet','Spiele eine Partie (ab 10 Zügen), ohne eine Figur hängen zu lassen. Alle 3 Partien eine Stufe.','Play a game (10+ moves) without leaving a piece hanging. Every 3 a level.',3,()=>hjAcN('clean')],
 ['q_xx','safe','🙈',['#a3a3a3','#4a4a4a'],'Patzer-Sammler','Blunder collector','Jeder Meister hat gepatzt. Diese Errungenschaft zählt deine „??“-Schläge – nicht als Strafe, sondern als Beweis, dass du spielst. Alle 10 eine Stufe.','Every master has blundered. Counts your “??” captures. Every 10 a level.',10,()=>hjAcN('q_xx')],
 ['dramaLoss','safe','🎭',['#9b6bb3','#3e1f52'],'Drama-Queen','Drama queen','Deine Dame oder dein Turm ist in einer Drama-Szene gefallen. Leiden gehört dazu. Alle 3 eine Stufe.','Your queen or rook fell in a drama scene. Every 3 a level.',3,()=>hjAcN('dramaLoss')],
 ['dramaWin','tac','🗡️',['#d4537e','#72243e'],'Damenjäger','Queen hunter','Du hast dem Gegner mit einem starken Schlag die Dame abgenommen – er hat seine letzten Worte gesprochen. Jede zählt.','You took the opponent’s queen with a strong capture. Each one counts.',1,()=>hjAcN('dramaWin')],
 ['win','game','🏆',['#e0b43a','#7a4d00'],'Sieger','Winner','Gewinne Partien gegen deine Gegner. Alle 10 Siege eine Stufe.','Win games against your opponents. Every 10 wins a level.',10,()=>hjAcN('win')],
 ['upset','game','🪨',['#b8a27a','#4f3d22'],'Riesentöter','Giant slayer','Besiege einen Gegner, der mindestens 200 Elo stärker ist als du. Jeder Sieg zählt.','Beat an opponent at least 200 Elo stronger. Each win counts.',1,()=>hjAcN('upset')],
 ['draw','game','🤝',['#8aa0b3','#34495e'],'Friedensstifter','Peacemaker','Spiele Remis. Alle 5 eine Stufe.','Draw games. Every 5 a level.',5,()=>hjAcN('draw')],
 ['loss','game','🌱',['#7fb069','#2f5a1e'],'Steh wieder auf','Get back up','Jede Niederlage ist eine Lektion. Alle 10 Niederlagen eine Stufe – Hauptsache, du spielst weiter.','Every loss is a lesson. Every 10 a level.',10,()=>hjAcN('loss')],
 ['fast','game','⚡',['#efa027','#854f0b'],'Blitzsieg','Lightning win','Gewinne in höchstens 25 Zügen. Alle 3 eine Stufe.','Win in 25 moves or fewer. Every 3 a level.',3,()=>hjAcN('fast')],
 ['long','game','🏃',['#9c8fc4','#3e3366'],'Marathon','Marathon','Spiele eine Partie mit mindestens 60 Zügen. Alle 3 eine Stufe.','Play a game of 60+ moves. Every 3 a level.',3,()=>hjAcN('long')],
 ['mate_p','game','♟',['#b4b2a9','#444441'],'Bauernmatt','Pawn mate','Setze mit einem Bauernzug matt – selten und wunderschön.','Deliver mate with a pawn move.',1,()=>hjAcN('mate_p')],
 ['mate_n','game','♞',['#b4b2a9','#444441'],'Springermatt','Knight mate','Setze mit dem Springer matt.','Deliver mate with a knight.',1,()=>hjAcN('mate_n')],
 ['mate_b','game','♝',['#b4b2a9','#444441'],'Läufermatt','Bishop mate','Setze mit dem Läufer matt.','Deliver mate with a bishop.',1,()=>hjAcN('mate_b')],
 ['mate_r','game','♜',['#b4b2a9','#444441'],'Turmmatt','Rook mate','Setze mit dem Turm matt.','Deliver mate with a rook.',1,()=>hjAcN('mate_r')],
 ['mate_q','game','♛',['#b4b2a9','#444441'],'Damenmatt','Queen mate','Setze mit der Dame matt.','Deliver mate with the queen.',1,()=>hjAcN('mate_q')],
 ['mate_k','game','♚',['#e0b43a','#7a4d00'],'Königsmatt','King mate','Setze matt, indem dein König zieht – eine echte Rarität (meist per Abzugsschach oder Rochade).','Deliver mate with a king move – a real rarity.',1,()=>hjAcN('mate_k')],
 ['share','social','✉️',['#c9a25a','#5b4220'],'Rätselbote','Puzzle messenger','Schicke Freunden eine Stellung als „Löse meine Stellung“. Alle 5 eine Stufe.','Send friends a “solve my position” puzzle. Every 5 a level.',5,()=>hjAcN('share')],
 ['crest','social','🛡️',['#a3c47a','#3d5a1e'],'Wappenträger','Crest bearer','Schaffe eine Weekly Mission – jede Woche gibt es ein neues Wappen.','Complete a weekly mission – a new crest every week.',1,()=>(HJ.s.badges||[]).length]];
const HJ_CAT={open:['Eröffnung','Opening'],mid:['Mittelspiel','Middlegame'],end:['Endspiel','Endgame'],tac:['Taktik','Tactics'],safe:['Sicherheit','Safety'],game:['Partien','Games'],social:['Gemeinsam','Together'],story:['Reise und Meilensteine','Journey and milestones'],opp:['Siege gegen Gegner','Wins against opponents']};
function hjAch(){const S=HJ.s,de=HJ_DE(),A=[];
 HJ_RA.forEach(([id,cat,ico,col,td,te,xd,xe,step,src])=>{const c=src()||0,n=Math.floor(c/step);A.push({id,cat,ico,col,t:de?td:te,info:de?xd:xe,n,c,step,ok:n>0,p:step>1?c%step/step:0,d:n?(step>1?`${c%step} / ${step} ${de?'zur nächsten Stufe':'to next level'}`:(de?'erreicht':'earned')):(step>1?`${c} / ${step}`:(de?'noch offen':'not yet'))})});
 HJ_MOT.forEach(([k,n,ico,dt,de1,en1])=>{const c=hjThN(k),t=Math.floor(c/n);A.push({id:'mot_'+k,cat:'tac',ico,t:de?de1:en1,info:de?`Löse ${n} Aufgaben zum Motiv „${dt[0]}“ ohne Hilfe. Jede weitere ${n} gibt eine Stufe mehr.`:`Solve ${n} ${dt[1]} puzzles without help. Every ${n} more is another level.`,n:t,c,step:n,ok:t>0,p:c%n/n,d:`${c%n} / ${n} ${de?dt[0]:dt[1]}`,col:['#7fa7c9','#23405e']})});
 HSTEPS.filter(s=>s.reward&&s.task.need!='face').forEach(s=>{const ch=HCH.find(c=>c.id==s.ch);A.push({id:'st_'+s.k,cat:'story',ico:ch.ico,t:HL(s,'reward'),info:(de?'Kapitel der Heldenreise: ':'Journey chapter: ')+HL(ch,'t'),d:HL(ch,'t'),ok:!!S.done[s.k]&&!S.skip[s.k],n:S.done[s.k]&&!S.skip[s.k]?1:0,col:['#c9a25a','#5b4220']})});
 A.push({id:'master',cat:'story',ico:'🏆',t:de?'Meister':'Master',info:de?'Besiege Turmalin im Turm oder spiele Remis gegen ihn.':'Beat or draw Turmalin.',d:de?'Turmalin geschlagen oder Remis':'Beat or drew Turmalin',ok:!!(S.res&&['win','draw'].includes(S.res.turm2)),n:S.res&&['win','draw'].includes(S.res.turm2)?1:0,col:['#e0b43a','#7a4d00']});
 const st=Math.max(S.bestStreak||0,hjStreak());[[7,'🔥'],[30,'☄️']].forEach(([n,i])=>A.push({id:'streak'+n,cat:'story',ico:i,t:de?`${n} Tage Serie`:`${n}-day streak`,info:de?`Schaffe dein Tagesziel (${HJ_GOAL} Aufgaben) an ${n} Tagen in Folge.`:`Reach your daily goal on ${n} days in a row.`,d:`${Math.min(st,n)} / ${n}`,ok:st>=n,n:st>=n?1:0,col:['#e98a3a','#8a3a10']}));
 [[1000,'⭐'],[1500,'🌟'],[2000,'💫']].forEach(([n,i])=>A.push({id:'elo'+n,cat:'story',ico:i,t:'Elo '+n,info:de?`Erreiche ${n} Elo in Partien gegen deine Gegner in der App.`:`Reach ${n} Elo in games against the app's opponents.`,d:`${HJ.s.eloBest||HJ.s.elo||0} / ${n}`,ok:(HJ.s.eloBest||0)>=n,n:(HJ.s.eloBest||0)>=n?1:0,col:['#9a86d8','#3d2f7a']}));
 CHARS.filter(c=>!c.hid).forEach(c=>{const o=(S.opp||{})[c.id],w=o?(o.w||0):0;A.push({id:'opp_'+c.id,cat:'opp',av:c.id,ico:c.e,t:(de?'Sieg gegen ':'Win vs ')+c.n,info:(de?`Gewinne eine Partie gegen ${c.n} (≈ ${c.elo}). Jeder weitere Sieg zählt mit.`:`Win a game against ${c.n} (≈ ${c.elo}). Every further win counts.`),d:'≈ '+c.elo,ok:w>0,n:typeof w=='number'?w:(w?1:0),col:['#b8a27a','#4f3d22']})});
 return A}
function hjAchCheck(){const seen=HJ.s.acSeen=HJ.s.acSeen||{},de=HJ_DE();let first=!Object.keys(seen).length;
 hjAch().forEach(a=>{const was=seen[a.id]||0;if(a.n>was){if(!first)hjToast((de?'Errungenschaft: ':'Achievement: ')+a.t+(a.n>1?' ×'+a.n:''),'🏅');seen[a.id]=a.n}});hjSave()}
function hjCrest(o,small){const g='g'+Math.random().toString(36).slice(2,8),c=o.ok?o.col:['#8a8a8a','#3a3a3a'];
 return`<svg viewBox="0 0 100 116" class="crest${o.ok?'':' off'}${small?' sm':''}" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><path d="M50 4 L92 18 V58 C92 84 72 102 50 112 C28 102 8 84 8 58 V18 Z" fill="url(#${g})" stroke="#fff6" stroke-width="2"/><path d="M50 12 L84 23 V58 C84 79 68 94 50 103 C32 94 16 79 16 58 V23 Z" fill="none" stroke="#fff3" stroke-width="1.5"/>${o.wk?`<rect x="14" y="80" width="72" height="16" rx="4" fill="#0006"/><text x="50" y="92" text-anchor="middle" font-size="${o.lbl?9:11}" font-weight="700" fill="#fff" font-family="system-ui">${o.lbl||((HJ_DE()?'KW ':'W')+(+o.wk.split('-W')[1]))}</text>`:''}<text x="50" y="${o.wk?62:66}" text-anchor="middle" font-size="34" font-family="system-ui">${o.ok?o.ico:'🔒'}</text></svg>`}
/* ---------- Kacheln auf der Trainerseite ---------- */
function wmWeekStreak(){const B=(HJ.s.badges||[]).map(b=>b.wk);let n=0,d=Date.now()-7*HJ_DAY;for(let k=0;k<60;k++){const wk=wmKey(d);if(B.includes(wk)){n++;d-=7*HJ_DAY}else break}if(HJ.s.wm&&HJ.s.wm.done&&B.includes(HJ.s.wm.wk))n++;return n}
function wmMisHTML(M){const de=HJ_DE();if(!M)return`<p class="hint">${de?'Die Mission entsteht aus deinen analysierten Partien – lade die Trainerseite, sobald sie ausgewertet sind.':'The mission is built from your analysed games.'}</p>`;
 const T=WM_T[M.type]||WM_T.play,left=Math.max(0,Math.ceil((M.start+7*HJ_DAY-Date.now())/HJ_DAY)),pr=Math.round(M.p/M.target*100),co=coach(),txt=M.txt||(wmWhy(M)+' '+wmL(M.type,1).replace('{n}',M.target)),ws=wmWeekStreak();
 return`<div class="wmt wmmis${M.done?' done':''}"><div class="wmh">${hjCrest({ico:T.ico,col:T.col,ok:true,wk:M.wk},true)}<div><small>Weekly Mission · ${de?'KW':'W'} ${+M.wk.split('-W')[1]}</small><b>${esc(wmL(M.type,0))}</b><small>${M.done?(de?'Geschafft – Wappen erhalten!':'Done – crest earned!'):(de?`noch ${left} ${left==1?'Tag':'Tage'}`:`${left} day${left==1?'':'s'} left`)}${ws?` · 🛡️ ${ws} ${de?(ws==1?'Woche':'Wochen')+' in Folge':'week'+(ws==1?'':'s')+' in a row'}`:''}</small></div></div>
  <div class="cobub mini"><span class="coav"${hjAv(co.id)}>${co.e}</span><div class="cotx"><b>${esc(co.n)}</b><p>${esc(txt)}</p></div></div>
  <div class="hjpr"><i style="width:${pr}%"></i></div><small class="wmc">${M.p} / ${M.target} · ${de?'zählt in Partien gegen Bots, importierten Partien und Puzzles':'counts in bot games, imported games and puzzles'}</small></div>`}
function wmMini(id,crest,lbl,val,sub,pr){return`<button class="tvmt" id="${id}">${crest}<span class="tvmtx"><small>${lbl}</small><b>${val}</b>${pr!=null?`<span class="tvmpr"><i style="width:${pr}%"></i></span>`:''}<small>${sub}</small></span></button>`}
function wmTiles(){const el=$('tvtiles');if(!el)return;const de=HJ_DE(),M=wmEnsure(),B=HJ.s.badges||[],A=hjAch(),aok=A.filter(a=>a.ok).length;
 let h=`<p class="gl-h tvmh">${de?'Aufgaben':'Tasks'}</p>`;
 const Dg=HJ.s.day||{},dn=Dg.d==hjToday()?Dg.n:0,sn=hjStreak(),ws=wmWeekStreak();
 let m='';
 m+=wmMini('tvm-goal',hjCrest({ico:'🔥',col:['#e0874a','#7a3410'],ok:sn>0||dn>0},true),HJT('goal'),`${Math.min(dn,HJ_GOAL)} / ${HJ_GOAL}`,sn?`🔥 ${sn} ${de?(sn==1?'Tag':'Tage'):(sn==1?'day':'days')}`:(de?'heute starten':'start today'),Math.round(Math.min(dn,HJ_GOAL)/HJ_GOAL*100));
 if(M){const T=WM_T[M.type]||WM_T.play;m+=wmMini('tvm-mis',hjCrest({ico:T.ico,col:T.col,ok:true,wk:M.wk},true),`Mission · ${de?'KW':'W'} ${+M.wk.split('-W')[1]}`,esc(wmL(M.type,0)),`${M.p} / ${M.target}${ws?` · 🛡️ ${ws}`:''}`,Math.round(M.p/M.target*100))}
 else m+=wmMini('tvm-mis',hjCrest({ico:'🛡️',col:['#9c8fc4','#3e3366'],ok:false},true),'Weekly Mission','–',de?'entsteht bald':'coming soon');
 const D=SO.daily,I=SO.inbox;
 if(D&&D.p){const me=D.me;m+=wmMini('tvm-day',hjCrest({ico:'🧩',col:['#6fb3a8','#1f5c53'],ok:true},true),de?'Tagesrätsel':'Daily puzzle',me?(me.ok?soFmt(me.ms):(de?'nicht gelöst':'not solved')):(de?'offen':'open'),D.streak?`🔥 ${D.streak} ${de?(D.streak==1?'Tag':'Tage'):(D.streak==1?'day':'days')}`:'≈ '+D.p.rating)}
 if(I){const open=(I.in||[]).filter(x=>x.res==null).length;m+=wmMini('tvm-in',hjCrest({ico:'✉️',col:['#c9a25a','#5b4220'],ok:true},true),de?'Löse meine Stellung':'Solve my position',open?`${open} ${de?'neu':'new'}`:(de?'Freunde':'Friends'),de?'öffnen →':'open →')}
 el.innerHTML=h+`<div class="tvmini">${m}</div>`;try{tvCompact()}catch(e){stErr(e)}
 const g=$('tvm-goal');if(g)g.onclick=()=>{const best=Math.max(HJ.s.bestStreak||0,sn);hjModal('tvmw',esc(HJT('goal')),`<div class="hjgoal"><span>${HJT('goal')}: ${HJT('goalx',{n:Math.min(dn,HJ_GOAL),g:HJ_GOAL})}</span><span class="hjdots">${[...Array(HJ_GOAL)].map((x,i)=>`<i class="${i<dn?'on':''}"></i>`).join('')}</span></div>
  <table class="tvmtab"><tr><td>🔥 ${de?"Tagesziel-Serie":"Daily goal streak"}</td><td>${sn} ${de?'Tage':'days'}</td></tr><tr><td>🏆 ${de?'Beste Serie':'Best streak'}</td><td>${best} ${de?'Tage':'days'}</td></tr><tr><td>🧩 ${de?'Tagesrätsel-Serie':'Daily puzzle streak'}</td><td>${(SO.daily&&SO.daily.streak)||0} ${de?'Tage':'days'}</td></tr><tr><td>🛡️ ${de?'Missionen in Folge':'Missions in a row'}</td><td>${ws} ${de?'Wochen':'weeks'}</td></tr></table>
  <p class="hint">${de?`Jeden Tag ${HJ_GOAL} Dinge erledigen – Aufgaben, Partien, Eröffnungen oder Endspiele. Wer einen Tag auslässt, beginnt die Serie von vorn.`:`Do ${HJ_GOAL} things every day – puzzles, games, openings or endgames.`}</p>`)};
 const mi=$('tvm-mis');if(mi)mi.onclick=()=>hjModal('tvmw','Weekly Mission',wmMisHTML(M));
 const dy=$('tvm-day');if(dy)dy.onclick=()=>{const w=hjModal('tvmw',de?'Tagesrätsel':'Daily puzzle',soTilesHTML().split('<button class="wmt wma" id="soinbox"')[0]);try{soBind()}catch(e){stErr(e)};w.querySelectorAll('.cobtns .btn').forEach(b=>b.addEventListener('click',()=>{w.classList.add('hide');document.body.classList.remove('modal-on')}))};
 const ib=$('tvm-in');if(ib)ib.onclick=()=>soInbox();
}
function hjModal(id,title,body){let w=$(id);if(!w){w=document.createElement('div');w.id=id;w.className='cedw';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');document.body.appendChild(w)}
 w.innerHTML=`<div class="ced hjmod"><div class="ced-h"><b>${title}</b><button class="btn" data-x="1" aria-label="${esc(HJT('close'))}">✕</button></div><div class="ced-b">${body}</div></div>`;
 w.classList.remove('hide');document.body.classList.add('modal-on');const close=()=>{w.classList.add('hide');document.body.classList.remove('modal-on')};w.querySelector('[data-x]').onclick=close;w.onclick=e=>{if(e.target===w)close()};return w}
function hjAchOpen(){const de=HJ_DE(),B=HJ.s.badges||[],A=hjAch();
 let b=`<h4 class="ach-h">${de?'Wappen der Weekly Missions':'Weekly mission crests'}</h4>`;
 b+=B.length?`<div class="achg">${B.map(x=>{const T=WM_T[x.type]||WM_T.play;return`<div class="ach">${hjCrest({ico:T.ico,col:T.col,ok:true,wk:x.wk,lbl:x.lbl})}<b>${esc(wmL(x.type,0))}</b><small>${esc(x.lbl||x.wk.replace('-W',' · '+(de?'KW ':'W')))}</small></div>`}).join('')}</div>`:`<p class="hint">${de?'Noch kein Wappen – schaffe deine erste Weekly Mission.':'No crest yet – complete your first weekly mission.'}</p>`;
 const tot=A.reduce((x,a)=>x+(a.n||0),0);b=`<p class="hint">${de?`${A.filter(a=>a.ok).length} von ${A.length} freigeschaltet · insgesamt ${tot}-mal erreicht. Tippe auf eine Errungenschaft für die Erklärung.`:`${A.filter(a=>a.ok).length} of ${A.length} unlocked · ${tot} times in total. Tap one for details.`}</p>`+b;
 const grp=(h,L)=>L.length?`<h4 class="ach-h">${h} <small>${L.filter(x=>x.ok).length} / ${L.length}</small></h4><div class="achg">${L.map(a=>`<button class="ach${a.ok?'':' off'}" data-ach="${esc(a.id)}"><span class="achc">${hjCrest(a)}${a.n>1?`<i class="achn">×${a.n}</i>`:''}</span><b>${esc(a.t)}</b>${a.step>1?`<span class="achp"><i style="width:${Math.round((a.p||0)*100)}%"></i></span>`:''}<small>${esc(a.d||'')}</small></button>`).join('')}</div>`:'';
 ['open','mid','end','tac','safe','game','social','story','opp'].forEach(k=>{b+=grp(HJ_CAT[k][de?0:1],A.filter(a=>a.cat==k))});
 const w=hjModal('achw',de?'Errungenschaften':'Achievements',b);
 w.querySelectorAll('[data-ach]').forEach(el=>el.onclick=()=>{const a=A.find(x=>x.id==el.dataset.ach);if(!a)return;const box=w.querySelector('.achdet')||document.createElement('div');box.className='achdet';
  box.innerHTML=`<div class="achdh"><span class="achc">${hjCrest(a)}${a.n>1?`<i class="achn">×${a.n}</i>`:''}</span><div><b>${esc(a.t)}</b><small>${a.n?(de?`${a.n}-mal erreicht`:`earned ${a.n}×`):(de?'noch nicht erreicht':'not yet earned')}${a.step>1?` · ${de?'Stufe alle':'level every'} ${a.step}`:''}</small></div><button class="btn" data-cl="1" aria-label="close">✕</button></div><p>${esc(a.info||a.d||'')}</p>${a.step>1?`<div class="achp big"><i style="width:${Math.round((a.p||0)*100)}%"></i></div><small>${esc(a.d)}</small>`:''}`;
  const bd=w.querySelector('.ced-b');bd.insertBefore(box,bd.firstChild);box.querySelector('[data-cl]').onclick=()=>box.remove();bd.scrollTo({top:0,behavior:'smooth'})});
 }

/* ---------- Gegner-Steckbrief (Üben → Gegner → Erkunden) ---------- */
async function oppProfile(c){const de=HJ_DE();if(!c)return;
 const render=()=>{const D=TV.data||{},nm=c.n.toLowerCase(),G=(D.games||[]).filter(g=>{const o=(g.my_color=='w'?g.black:g.white)||'';return g.my_color&&o.split(' (≈')[0].replace(/-Bot$/,'').toLowerCase()==nm});
  const loc=(HJ.s.opp||{})[c.id]||{w:0,d:0,l:0,g:0,acc:[],blun:0};let w=loc.w,d=loc.d,l=loc.l;
  G.forEach(g=>{const me=g.my_color=='w'?'1-0':'0-1';if(g.result==me)w++;else if(g.result=='1/2-1/2')d++;else if(g.result&&g.result!='*')l++});
  const n=w+d+l,accs=[...loc.acc,...G.map(g=>g.summary&&g.summary.acc).filter(x=>x!=null)],acc=accs.length?Math.round(accs.reduce((a,b)=>a+b,0)/accs.length):null;
  const sg=G.filter(g=>g.summary),bl=sg.reduce((a,g)=>a+(g.summary.blun||0),0)+loc.blun,bn=sg.length+(loc.cg||0),mot={hang:0,mated:0,mate:0,other:0};
  sg.forEach(g=>{for(const k in mot)mot[k]+=(g.summary.mot&&g.summary.mot[k])||0});const mt=Object.values(mot).reduce((a,b)=>a+b,0);
  const op={};G.forEach(g=>{if(g.opening){const k=g.opening.split(':')[0].trim();op[k]=(op[k]||0)+1}});
  const fav=(c.fav&&c.fav.length?c.fav:[...(c.ow||[]),...(c.ob||[])]).slice(0,8);
  const meet=HJ_GATE[c.id]?hjLockTx(c.id).replace(/^🔒 /,''):'';const ch=HCH.find(x=>x.boss==c.id);
  const kpi=(v,l)=>`<div class="opk"><b>${v}</b><small>${l}</small></div>`;
  let b=`<div class="ophead"><span class="opav"${hjAv(c.id)}>${esc(c.e)}</span><div><b>${esc(c.n)}</b> <span class="elo">≈ ${c.elo}</span><p>${esc(c.d||c.sub||'')}</p>${ch?`<small>${esc(HJT('chapter'))} ${HCH.indexOf(ch)+1} · ${esc(HL(ch,'t'))}</small>`:''}</div></div>`;
  b+=`<div class="opks">${kpi(n,de?'Partien':'Games')}${kpi(`${w}–${d}–${l}`,de?'S–R–N':'W–D–L')}${kpi(acc!=null?acc+' %':'–',de?'Ø Genauigkeit':'Avg. accuracy')}${kpi(bn?(bl/bn).toFixed(1).replace('.',de?',':'.'):'–',de?'Patzer/Partie':'Blunders/game')}</div>`;
  if(n){const pw=Math.round(w/n*100),pd=Math.round(d/n*100);b+=`<div class="opbar"><i class="w" style="width:${pw}%"></i><i class="d" style="width:${pd}%"></i><i class="l" style="width:${100-pw-pd}%"></i></div>`}
  b+=`<h4 class="ach-h">${de?'Seine Lieblingseröffnungen':'Favourite openings'}</h4><div class="chips">${fav.map(x=>`<span class="chip">${esc(x)}</span>`).join('')||'–'}</div>`;
  if(Object.keys(op).length)b+=`<h4 class="ach-h">${de?'Gegen dich gespielt':'Played against you'}</h4><div class="chips">${Object.entries(op).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>`<span class="chip">${esc(k)} · ${v}</span>`).join('')}</div>`;
  if(mt){b+=`<h4 class="ach-h">${de?'Deine Fehler gegen ihn':'Your mistakes against them'}</h4>`+['hang','mated','mate','other'].map(k=>`<div class="opm"><span>${esc(T('tv.l.mot.'+k))}</span><span class="bar"><i style="width:${Math.round(mot[k]/mt*100)}%"></i></span><b>${mot[k]}</b></div>`).join('')}
  if(G.length)b+=`<h4 class="ach-h">${de?'Letzte Partien':'Recent games'}</h4>`+G.slice(0,5).map(g=>{const me=g.my_color=='w'?'1-0':'0-1',r=g.result==me?'✓':g.result=='1/2-1/2'?'½':'✗';return`<div class="opg"><b>${r}</b><span>${esc((g.opening||'').split(':')[0]||'–')}</span><small>${g.played_at?new Date(g.played_at*1000).toLocaleDateString(de?'de-DE':'en-GB'):''}${g.summary&&g.summary.acc!=null?' · '+g.summary.acc+' %':''}</small></div>`}).join('');
  if(!n)b+=`<p class="hint">${de?`Noch keine Partien gegen ${esc(c.n)}. Spiel eine – die Statistik füllt sich von selbst.`:`No games against ${esc(c.n)} yet. Play one – the stats fill up by themselves.`}</p>`;
  if(meet)b+=`<p class="hint">${esc(meet)}</p>`;
  b+=`<div class="cobtns opbtns"><button class="btn pri" id="opplay">${de?'Spielen':'Play'}</button><button class="btn" id="opexp">${de?'Eröffnungen erkunden':'Explore openings'}</button></div>`;
  const w0=hjModal('opw',(de?'Steckbrief: ':'Profile: ')+esc(c.n),b);
  $('opplay').onclick=()=>{w0.querySelector('[data-x]').click();try{newBotGame(c)}catch(e){stErr(e)}};
  $('opexp').onclick=()=>{w0.querySelector('[data-x]').click();prepExplore();renderGegner();window.scrollTo({top:0,behavior:'smooth'})}};
 render();
 if(!TV.data&&window.__SERVER&&typeof api=='function'){try{TV.data=await api('/api/insights');TV.sk=null;if(!$('opw').classList.contains('hide'))render()}catch(e){stErr(e)}}}

/* ================= Tagesrätsel, „Löse meine Stellung“, Saison-Kapitel ================= */
const SO={daily:null,inbox:null};
async function soLoad(){if(!window.__SERVER||typeof api!='function')return;
 await Promise.all([api('/api/daily').then(j=>SO.daily=j).catch(()=>{}),api('/api/inbox').then(j=>SO.inbox=j).catch(()=>{})]);
 if(view=='coach')try{wmTiles()}catch(e){stErr(e)}}
function soFmt(ms){const s=Math.round(ms/1000);return s<60?s+' s':Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' min'}
/* Rätsel im Taktik-Bildschirm starten */
function soPlay(p){TC.own=null;TC.inject=p;ls.set('ot-lsub','taktik');if(view=='taktik')tacNext();else guard(()=>setView('taktik'))}
function soReview(){const D=SO.daily;if(!D||!D.p)return;soPlay(Object.assign({},D.p,{review:1,themes_de:[HJ_DE()?'Tagesrätsel – nochmal ansehen':'Daily puzzle – review',...(D.p.themes_de||[])]}))}
function soDaily(){const D=SO.daily;if(!D||!D.p)return;soPlay(Object.assign({},D.p,{daily:D.date,themes_de:[HJ_DE()?'Tagesrätsel':'Daily puzzle',...(D.p.themes_de||[])]}))}
/* Nach dem Lösen: Ergebnis melden */
async function soDone(ok){const p=TC.p;if(!p||p.sent||p.review)return;p.sent=1;
 if(p.daily){const ms=TC.t0?Date.now()-TC.t0:0;try{const r=await api('/api/daily',{method:'POST',body:JSON.stringify({ok,ms,help:!!(TC.help||TC.hinted)})});
   if(!r.already)hjToast(ok?(HJ_DE()?`Tagesrätsel gelöst in ${soFmt(ms)}!`:`Daily puzzle solved in ${soFmt(ms)}!`)+(r.streak>1?' 🔥 '+r.streak:''):(HJ_DE()?'Tagesrätsel nicht gelöst – morgen gibt’s ein neues.':'Daily puzzle missed – a new one tomorrow.'),ok?15:0);if(ok){HJ.s.xp+=15;try{if(!r.already)hjAcc('daily')}catch(x){}}hjSave()}catch(e){stErr(e)}soLoad()}
 if(p.share){try{await api('/api/inbox/'+p.share+'/result',{method:'POST',body:JSON.stringify({ok})})}catch(e){stErr(e)}soLoad()}}
function soTilesHTML(){const de=HJ_DE(),D=SO.daily,I=SO.inbox;let h='';
 if(D&&D.p){const me=D.me,top=(D.board||[]).slice(0,3),dt=new Date(D.date+'T12:00').toLocaleDateString(de?'de-DE':'en-GB',{day:'numeric',month:'short'});
  h+=`<div class="wmt sodaily"><div class="wmh">${hjCrest({ico:'🧩',col:['#6fb3a8','#1f5c53'],ok:true},true)}<div><small>${de?'Tagesrätsel':'Daily puzzle'} · ${esc(dt)} · ≈ ${D.p.rating}</small><b>${me?(me.ok?(de?'Gelöst in ':'Solved in ')+soFmt(me.ms)+(me.help?(de?' (mit Hilfe)':' (with help)'):''):(de?'Nicht gelöst':'Not solved')):(de?'Für alle in der Cloud gleich':'Same for everyone in the cloud')}</b><small>${D.streak?'🔥 '+D.streak+(de?(D.streak==1?' Tag':' Tage')+' in Folge':(D.streak==1?' day':' days')+' in a row'):(de?'Jeden Tag ein neues':'A new one every day')}</small></div></div>`+
   (top.length?`<ol class="sorank">${top.map((r,i)=>`<li class="${r.me?'me':''}"><span>${['🥇','🥈','🥉'][i]}</span><b>${esc(r.name)}</b><small>${r.ok?soFmt(r.ms)+(r.help?' *':''):'✗'}</small></li>`).join('')}</ol>`:'')+
   `<div class="cobtns">${me?`<button class="btn pri" id="soreview">${de?'Nochmal ansehen':'Review again'}</button>`:`<button class="btn pri" id="sodaily">${de?'Jetzt lösen':'Solve now'}</button>`}${(D.board||[]).length>3?`<button class="btn" id="soboard">${de?'Ganze Rangliste':'Full leaderboard'}</button>`:''}</div></div>`}
 if(I){const open=(I.in||[]).filter(x=>x.res==null).length;
  h+=`<button class="wmt wma" id="soinbox"><div class="wmh">${hjCrest({ico:'✉️',col:['#c9a25a','#5b4220'],ok:true},true)}<div><small>${de?'Löse meine Stellung':'Solve my position'}</small><b>${open?(de?`${open} ${open==1?'Rätsel wartet':'Rätsel warten'} auf dich`:`${open} puzzle${open==1?'':'s'} waiting`):(de?'Rätsel von und für Freunde':'Puzzles from and for friends')}</b><small>${de?'Öffnen →':'Open →'}</small></div></div></button>`}
 return h}
function soBind(){const a=$('sodaily');if(a)a.onclick=soDaily;const rv=$('soreview');if(rv)rv.onclick=soReview;const b=$('soboard');if(b)b.onclick=soBoard;const c=$('soinbox');if(c)c.onclick=soInbox}
function soBoard(){const de=HJ_DE(),L=(SO.daily&&SO.daily.board)||[];
 hjModal('sow',de?'Tagesrätsel – Rangliste':'Daily puzzle – leaderboard',`<ol class="hjrank">${L.map((r,i)=>`<li class="${r.me?'me':''}"><div class="hjrl"><span class="hjrk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="hjrn"><b>${esc(r.name)}</b><small>${r.streak?'🔥 '+r.streak:''}</small></span><span class="hjrx">${r.ok?soFmt(r.ms):'✗'}${r.help?`<small>${de?'mit Hilfe':'with help'}</small>`:''}</span></div></li>`).join('')}</ol><p class="hint">${de?'Gewertet wird der erste Versuch des Tages. Schneller ist besser, ohne Hilfe vor mit Hilfe.':'Only the first attempt counts. Faster is better; without help ranks above with help.'}</p>`)}
function soInbox(){const de=HJ_DE(),I=SO.inbox||{in:[],sent:[]},d=ts=>new Date(ts*1000).toLocaleDateString(de?'de-DE':'en-GB');
 let b=`<h4 class="ach-h">${de?'Für dich':'For you'}</h4>`;
 b+=(I.in||[]).length?(I.in||[]).map(x=>`<div class="opg"><b>${x.res==null?'🧩':x.res?'✓':'✗'}</b><span>${esc(x.fromName)}${x.note?` – „${esc(x.note)}“`:''}</span><small>${d(x.ts)}</small>${x.res==null?`<button class="btn pri" data-sop="${x.id}">${de?'Lösen':'Solve'}</button>`:''}</div>`).join(''):`<p class="hint">${de?'Noch keine Rätsel für dich.':'No puzzles for you yet.'}</p>`;
 b+=`<h4 class="ach-h">${de?'Von dir verschickt':'Sent by you'}</h4>`;
 b+=(I.sent||[]).length?(I.sent||[]).map(x=>{const r=x.res||{};return`<div class="opg"><b>📤</b><span>${(x.toNames||[]).map(n=>esc(n)+(r[n]===true?' ✓':r[n]===false?' ✗':' …')).join(', ')}</span><small>${d(x.ts)}</small></div>`}).join(''):'';
 b+=`<p class="hint">${de?'So verschickst du ein Rätsel: Öffne eine Partie in der Analyse, geh zu einer spannenden Stellung und tippe auf „🧩 Teilen“. Stockfish sucht die Lösung, du wählst, wer es lösen soll.':'To send a puzzle: open a game in the analysis, go to an interesting position and tap “🧩 Share”. Stockfish finds the solution, you choose who should solve it.'}</p>`;
 const w=hjModal('sow',de?'Löse meine Stellung':'Solve my position',b);
 w.querySelectorAll('[data-sop]').forEach(btn=>btn.onclick=()=>{const x=(I.in||[]).find(y=>y.id==btn.dataset.sop);if(!x)return;w.querySelector('[data-x]').click();
  soPlay({id:null,fen:x.fen,moves:x.moves,rating:'',themes_de:[(de?'Von ':'From ')+x.fromName],share:x.id})})}
/* Aus der Analyse: aktuelle Stellung als Rätsel verschicken */
async function soShareOpen(){const de=HJ_DE();
 if(!window.__SERVER){alert(de?'Das geht nur in der Nextcloud.':'Only available in Nextcloud.');return}
 if(mode=='tactic'&&TC.p&&TC.p.fen&&TC.p.moves)return soShareTac();
 if(Z.fen||!(Z.i>0)){msg(de?'Wähle eine Stellung aus der Partie (nicht aus einer eigenen Variante).':'Pick a position from the game.');return}
 const fen=GV.fens[Z.i],base=GV.fens[Z.i-1],g=new Chess(base);let pre=null;
 for(const m of g.moves({verbose:true})){g.move(m);if(g.fen().split(' ')[0]==fen.split(' ')[0]){pre=m.from+m.to+(m.promotion||'')}g.undo();if(pre)break}
 if(!pre){msg('?');return}
 const w=hjModal('sow',de?'🧩 Stellung als Rätsel schicken':'🧩 Send position as a puzzle',`<p class="hint">${de?'Stockfish sucht die Lösung …':'Stockfish is looking for the solution …'}</p>`);
 const e=await evalPos(fen,1500);const pv=(e.pv||[]).filter(Boolean);let n=1;if(e.mate&&e.mate>0&&e.mate<=3)n=Math.min(pv.length,2*e.mate-1);
 const sol=pv.slice(0,Math.max(1,n));if(!sol.length){w.querySelector('.ced-b').innerHTML=`<p class="hint">${de?'Hier gibt es keinen Zug zu finden.':'Nothing to find here.'}</p>`;return}
 const sg=new Chess(fen);const sans=sol.map(u=>{const m=sg.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});return m?de2(m.san):u});
 function de2(s){try{return de(s)}catch(x){return s}}
 soShareDlg(w,base,[pre,...sol],sans)}
function soShareDlg(w,base,moves,sans){const de=HJ_DE();
 const sel=new Map();
 w.querySelector('.ced-b').innerHTML=`<p>${de?'Lösung':'Solution'}: <b>${esc(sans.join(' '))}</b></p><label>${de?'An wen?':'To whom?'}<input id="soq" placeholder="${de?'Name suchen …':'Search name …'}" autocomplete="off"></label><div id="sores" class="chips"></div><div id="sosel" class="chips"></div><label>${de?'Nachricht (optional)':'Message (optional)'}<input id="sonote" maxlength="200" placeholder="${de?'Findest du den Zug, den ich übersehen habe?':'Can you find the move I missed?'}"></label><div class="cobtns opbtns"><button class="btn pri" id="sogo" disabled>${de?'Verschicken':'Send'}</button></div><p class="hint" id="somsg"></p>`;
 const draw2=()=>{$('sosel').innerHTML=[...sel].map(([id,n])=>`<button class="chip on" data-rm="${esc(id)}">${esc(n)} ✕</button>`).join('');$('sosel').querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{sel.delete(b.dataset.rm);draw2()});$('sogo').disabled=!sel.size};
 let qt=0;$('soq').oninput=()=>{clearTimeout(qt);qt=setTimeout(async()=>{const q=$('soq').value.trim();if(q.length<2){$('sores').innerHTML='';return}let L=[];try{L=await api('/api/players?q='+encodeURIComponent(q))}catch(x){}
  $('sores').innerHTML=L.map(u=>`<button class="chip" data-u="${esc(u.id)}" data-n="${esc(u.name)}">+ ${esc(u.name)}</button>`).join('');$('sores').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{sel.set(b.dataset.u,b.dataset.n);$('soq').value='';$('sores').innerHTML='';draw2()})},300)};
 $('sogo').onclick=async()=>{$('sogo').disabled=true;try{await api('/api/share',{method:'POST',body:JSON.stringify({to:[...sel.keys()],fen:base,moves:moves.join(' '),note:$('sonote').value})});try{hjAcc('share')}catch(x){}$('somsg').textContent=de?'Verschickt ✓ – du bekommst Bescheid, wenn es gelöst ist.':'Sent ✓';soLoad();setTimeout(()=>{const x=w.querySelector('[data-x]');if(x)x.click()},1200)}catch(x){$('somsg').textContent=x.message;$('sogo').disabled=false}};
}

/* ---------- Saison-Kapitel: Winter ---------- */
const HJ_SEASON=()=>[11,0,1].includes(new Date().getMonth());
const HJ_WLBL=()=>{const d=new Date(),y=d.getMonth()==11?d.getFullYear():d.getFullYear()-1;return'Winter '+y+'/'+String((y+1)%100).padStart(2,'0')};
CHARS.push({id:'frost',e:'❄️',n:'Frostine',elo:1100,d:'Die Eisläuferin vom gefrorenen See. Spielt kühl, geduldig und verzeiht keinen Fehler.',ow:['Damengambit','London-System'],ob:['Caro-Kann','Slawisch'],bl:.08,ms:600,hid:true});
HJ_PORT.push('frost');{const i=new Image();i.onload=()=>document.documentElement.classList.add('av-frost');i.src=HJ_IMG+'p-frost.jpg'}
{const st=document.createElement('style');st.textContent='html:not(.av-frost) [data-av="frost"]{background-image:none!important;color:inherit!important;font-size:revert!important}';document.head.appendChild(st)}
WM_T.winter={ico:'❄️',col:['#cfe3f2','#3d6a91'],de:['Eisläufer','Frostine auf dem gefrorenen See besiegt.',''],en:['Ice Skater','Beat Frostine on the frozen lake.','']};
HJ_PLACE.winter=['der gefrorene See','the frozen lake'];
HJ_DS.win2={start:['Wer auf dem Eis einen Fehler macht, rutscht bis ans Ufer!'],win:['Ausgerutscht! Komm wieder, wenn du festen Stand hast.'],lose:['Du stehst sicher auf dem Eis. Nächsten Winter komme ich wieder – stärker!'],
 start_en:['Whoever makes a mistake on the ice slides all the way to the shore!'],win_en:['Slipped! Come back when you have a firm footing.'],lose_en:['You stand firm on the ice. Next winter I’ll be back – stronger!']};
const HSIDE=[{id:'winter',side:true,act:'Saison',act_en:'Season',t:'Der gefrorene See',t_en:'The frozen lake',ico:'❄️',boss:'frost',g:['#d8e8f3','#4f7396'],steps:[
 {k:'win1',t:'Eis auf dem See',t_en:'Ice on the lake',m:'gustav',story:[
  'Der Winter ist über Bauernhain gekommen. Die Dächer tragen dicke Schneemützen, und der See am Dorfrand ist so fest gefroren, dass die Kinder darauf Schlittschuh laufen.',
  'Eines Abends steht mitten auf dem Eis ein Schachbrett – ganz aus Eis geschnitzt, mit Figuren, die im Laternenlicht funkeln. Daneben eine junge Frau im hellblauen Mantel, Eiskristalle im Haar. „Ich bin Frostine“, ruft sie. „Ich komme nur, wenn der See zufriert. Und ich spiele nur gegen die Besten.“',
  'Gustav zieht seinen Schal fester. „Auf Eis rutscht man leicht aus, {n}. Frostine wartet nur darauf. Wärm dich auf – mit Taktik.“'],
  story_en:[
  'Winter has come to Pawnhollow. The roofs wear thick caps of snow, and the lake at the edge of the village is frozen so hard that the children skate on it.',
  'One evening a chessboard stands in the middle of the ice – carved entirely from ice, its pieces sparkling in the lantern light. Beside it a young woman in a pale blue coat, ice crystals in her hair. “I’m Frostine,” she calls. “I only come when the lake freezes. And I only play the best.”',
  'Gustav pulls his scarf tighter. “It’s easy to slip on ice, {n}. Frostine is waiting for exactly that. Warm up – with tactics.”'],
  task:{type:'count',m:'tac',n:2,th:['hangingPiece','defensiveMove'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Zwei Rätsel zum Aufwärmen. Frostine verzeiht keinen ungedeckten Stein – auf dem Eis zählt jeder Schritt.',say_en:'Two puzzles to warm up. Frostine forgives no undefended piece – on the ice every step counts.'},
  out:'Deine Finger sind warm, dein Blick ist klar. Frostine winkt dich aufs Eis.',out_en:'Your fingers are warm, your eyes are clear. Frostine waves you onto the ice.'},
 {k:'win2',t:'Das Eisschach',t_en:'Ice chess',m:'gustav',story:[
  'Das Eis knackt leise unter deinen Füßen. Frostine stellt die letzte Figur auf, ihr Atem bildet kleine Wolken. „Wer auf dem Eis einen Fehler macht“, sagt sie, „der rutscht bis ans Ufer.“',
  'Das halbe Dorf steht am Ufer, eingewickelt in Decken. Gustav hält die Laterne hoch.'],
  story_en:[
  'The ice creaks softly under your feet. Frostine places the last piece, her breath forming little clouds. “Whoever makes a mistake on the ice,” she says, “slides all the way to the shore.”',
  'Half the village stands on the shore, wrapped in blankets. Gustav holds the lantern high.'],
  task:{type:'duel',bot:'frost',need:'win',tc:'10+5',say:'Langsam und sicher, {n}. Nicht rutschen – erst schauen, dann ziehen.',say_en:'Slow and steady, {n}. Don’t slip – look first, then move.'},
  badge:'winter',
  out:'Frostine lacht, und ihre Figuren schmelzen zu kleinen Pfützen. „Du stehst sicher auf dem Eis. Nächsten Winter komme ich wieder – stärker.“ Sie schenkt dir einen Eiskristall, der nicht schmilzt.',
  out_en:'Frostine laughs, and her pieces melt into little puddles. “You stand firm on the ice. Next winter I’ll be back – stronger.” She gives you an ice crystal that never melts.'}
]}];
HSIDE.forEach(c=>c.steps.forEach(s=>{s.ch=c.id;HSTEPS.push(s)}));
function hjSideActive(c){const L=c?[c]:hjSideOpen();for(const x of L){if(x.nar?!narOpen(x):!HJ_SEASON())continue;for(const s of x.steps)if(!HJ.s.done[s.k])return s}return null}
function hjSideAll(){return hjSideOpen().map(c=>hjSideActive(c)).filter(Boolean)}
/* ---------- Gustavs Narrenkalender: kuriose Tage als Mini-Kapitel ----------
   Alle 12 Blätter liegen fertig im Code. Jedes geht an seinem Tag auf und bleibt 7 Tage offen; danach wieder im nächsten Jahr.
   Große Blätter (big) haben eine eigene Gastfigur. Duelle können eine Bedingung haben (cond), die beim Partieende geprüft wird. */
CHARS.push(
 {id:'paul',e:'🧶',n:'Pullunder-Paul',elo:900,d:'Holzfäller aus den Bergen im dicksten Pullover der Welt. Spielt gemütlich und solide.',ow:['London-System','Italienisch'],ob:['Caro-Kann','Slawisch'],bl:.12,ms:500,hid:true},
 {id:'kasi',e:'🤹',n:'Gaukler Kasimir',elo:1000,d:'Jongliert mit Läufern und spielt nur Eröffnungen, die in keinem Buch stehen.',ow:['Grob (1.g4)','Polnisch (1.b4)','Van-Geet (1.Sc3)'],ob:['Owen-Verteidigung','Nimzowitsch-Verteidigung','Albin-Gegengambit'],bl:.1,ms:500,hid:true},
 {id:'kapt',e:'🏴‍☠️',n:'Käpt’n Krummbein',elo:1150,d:'Pirat mit Holzbein. Entert jedes Brett mit Gambits.',ow:['Königsgambit','Wiener Partie'],ob:['Albin-Gegengambit','Benko-Gambit'],bl:.09,ms:600,hid:true});
['paul','kasi','kapt'].forEach(id=>{HJ_PORT.push(id);const i=new Image();i.onload=()=>document.documentElement.classList.add('av-'+id);i.src=HJ_IMG+'p-'+id+'.jpg'});
{const st=document.createElement('style');st.textContent=['paul','kasi','kapt'].map(id=>`html:not(.av-${id}) [data-av="${id}"]{background-image:none!important;color:inherit!important;font-size:revert!important}`).join('');document.head.appendChild(st)}
const NAR_DAYS=7;
const narFri2=y=>{const d=new Date(y,1,1);d.setDate(1+((5-d.getDay()+7)%7)+7);return d};
const N_=(k,t,t_en,m,story,story_en,task,out,out_en,x)=>Object.assign({k,t,t_en,m,story:[story],story_en:[story_en],task,out,out_en},x||{});
const HNAR=[
 {id:'quak',d:y=>new Date(y,0,13),ico:'🦆',g:['#ffe27a','#c9971a'],t:'Tag des Quietscheentchens',t_en:'Rubber Duck Day',steps:[
  N_('nq1','Enten im Wirtshaus','Ducks in the inn','erna','Gustav reißt ein Blatt vom Kalender: „Tag des Quietscheentchens.“ Kaum gesagt, quietscht es am Fenstertisch. Lotte hat sämtliche Figuren gegen Gummienten getauscht – und ist mächtig stolz darauf.','Gustav tears a sheet off the calendar: “Rubber Duck Day.” No sooner said than something squeaks at the window table. Lotte has swapped all her pieces for rubber ducks – and is very proud of it.',
   {type:'count',m:'tac',n:2,th:['hangingPiece'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Enten schwimmen gern ungeschützt herum, Kind. Such zweimal die, die keiner bewacht.',say_en:'Ducks like to swim around unprotected, child. Twice, find the one nobody is guarding.'},
   'Erna nickt. „Jetzt weißt du, wo die Enten schwimmen.“','Erna nods. “Now you know where the ducks swim.”'),
  N_('nq2','Das Quietsch-Duell','The squeak duel','erna','Lotte drückt auf ihre Dame-Ente. QUIETSCH. „Wer mehr Enten fängt, gewinnt!“','Lotte squeezes her queen duck. SQUEAK. “Whoever catches more ducks wins!”',
   {type:'duel',bot:'lotte',need:'win',cond:{caps:4},say:'Gewinn gegen Lotte und fang dabei mindestens vier Enten – also vier Schlagzüge.',say_en:'Beat Lotte and catch at least four ducks on the way – that is, four captures.',cf:'Gewinnen und mindestens viermal schlagen.',cf_en:'Win and capture at least four times.'},
   'Lotte quietscht beleidigt mit allen Enten gleichzeitig. Du bekommst den Quietsch-Sticker.','Lotte squeaks all her ducks at once, offended. You get the squeak sticker.',{nar:'quak'})]},
 {id:'pulli',big:true,d:narFri2,ico:'🧶',g:['#e8a3a3','#8a2f3c'],boss:'paul',t:'Dicker-Pulli-Tag',t_en:'Thick Sweater Day',steps:[
  N_('np1','Die Heizung bleibt aus','The heating stays off','gustav','Heute bleibt die Heizung im Wirtshaus aus – Dicker-Pulli-Tag. Durch die Tür stapft ein Riese von Mann in einem Pullover, so dick wie eine Matratze: Pullunder-Paul, Holzfäller aus den Bergen. „Wer bei mir friert“, brummt er, „hat seinen König nicht warm eingepackt.“','Today the heating in the inn stays off – Thick Sweater Day. A giant of a man stomps through the door in a sweater as thick as a mattress: Pullunder Paul, woodcutter from the mountains. “Whoever freezes against me,” he growls, “didn’t wrap their king up warm.”',
   {type:'count',m:'line',n:1,go:'open',rep:0,goT:'Eine Eröffnung spielen',goT_en:'Play an opening',say:'Wärm dich mit einer Eröffnung auf, {n}. Entwickeln, Rochade – dann wird dir warm.',say_en:'Warm up with an opening, {n}. Develop, castle – then you’ll be warm.'},
   'Dir ist warm. Paul klopft auf den Stuhl gegenüber.','You’re warm now. Paul pats the chair opposite him.'),
  N_('np2','Warm eingepackt','Wrapped up warm','gustav','Paul setzt sich, dass der Stuhl ächzt. Erna hat dir einen Schal umgelegt. „Pack ihn ein“, flüstert Gustav, „bevor der Wind kommt.“','Paul sits down and the chair groans. Erna has put a scarf around you. “Wrap him up,” Gustav whispers, “before the wind comes.”',
   {type:'duel',bot:'paul',need:'win',cond:{castle:10},say:'Gewinn gegen Paul – und rochier spätestens im 10. Zug. Ein König ohne Pulli erkältet sich.',say_en:'Beat Paul – and castle by move 10 at the latest. A king without a sweater catches a cold.',cf:'Gewinnen und spätestens im 10. Zug rochieren.',cf_en:'Win and castle by move 10 at the latest.'},
   'Paul zieht sich einen seiner Pullover aus und schenkt ihn dir. Er ist riesig. Du bekommst den Pulli-Sticker.','Paul pulls off one of his sweaters and gives it to you. It’s enormous. You get the sweater sticker.',{nar:'pulli'})]},
 {id:'narr',big:true,d:y=>new Date(y,2,29),ico:'🤹',g:['#c9a2e8','#5a2f8a'],boss:'kasi',t:'Einmal-am-Tag-etwas-Verrücktes-tun-Tag',t_en:'Do Something Crazy Day',steps:[
  N_('nv1','Der Gaukler','The juggler','fridolin','Am Brunnen steht ein Mann mit Schellenkappe und jongliert mit drei Läufern. „Gaukler Kasimir!“, ruft er. „Heute tut man etwas Verrücktes. Ich spiele nur Eröffnungen, die in keinem Buch stehen!“ Fridolin rückt sein Monokel zurecht: „Absurd. Aber gefährlich.“','At the well stands a man in a jester’s cap, juggling three bishops. “Kasimir the juggler!” he cries. “Today you do something crazy. I only play openings that are in no book!” Fridolin adjusts his monocle: “Absurd. But dangerous.”',
   {type:'count',m:'tac',n:2,th:['mateIn1','fork'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Gegen das Unerwartete hilft nur Genauigkeit. Lösen Sie zwei kurze Aufgaben.',say_en:'Only precision helps against the unexpected. Solve two short puzzles.'},
   'Fridolin nickt knapp. „Nun gut. Gehen wir zum Narren.“','Fridolin gives a curt nod. “Very well. Let us go to the fool.”'),
  N_('nv2','Unfug auf dem Brett','Mischief on the board','fridolin','Kasimir zieht 1.g4 und verbeugt sich, als hätte er einen Preis gewonnen. Das halbe Dorf lacht. Fridolin lacht nicht.','Kasimir plays 1.g4 and bows as if he had won a prize. Half the village laughs. Fridolin does not.',
   {type:'duel',bot:'kasi',need:'win',say:'Lassen Sie sich nicht verwirren. Zentrum, Entwicklung, Königssicherheit – dann bestrafen Sie den Unfug.',say_en:'Do not be confused. Centre, development, king safety – then punish the mischief.'},
   'Kasimir lässt alle drei Läufer fallen und verbeugt sich trotzdem. Du bekommst den Narren-Sticker.','Kasimir drops all three bishops and bows anyway. You get the fool’s sticker.',{nar:'narr'})]},
 {id:'kissen',d:y=>new Date(y,3,2),ico:'🪶',g:['#f2e6d0','#a08a5a'],t:'Kissenschlacht-Tag',t_en:'Pillow Fight Day',steps:[
  N_('nk1','Federn im Wirtshaus','Feathers in the inn','erna','Ben stürmt mit zwei Kissen ins Wirtshaus. „Kissenschlacht! Heute wird geschlagen, was das Zeug hält!“ Erna seufzt und hebt eine Feder vom Brett.','Ben storms into the inn with two pillows. “Pillow fight! Today we capture everything we can!” Erna sighs and picks a feather off the board.',
   {type:'count',m:'tac',n:2,th:['hangingPiece'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Wer gut schlagen will, muss wissen, was ungeschützt herumliegt, Kind. Zwei Rätsel.',say_en:'If you want to capture well, you need to know what is lying around unprotected, child. Two puzzles.'},
   'Erna schüttelt die Federn aus ihrem Haar. „Jetzt du.“','Erna shakes the feathers out of her hair. “Your turn.”'),
  N_('nk2','Die große Schlacht','The great battle','erna','Ben stellt die Figuren auf, die Kissen griffbereit. „Jeder Schlagzug ein Kissen!“','Ben sets up the pieces, pillows at the ready. “One pillow for every capture!”',
   {type:'duel',bot:'ben',need:'win',cond:{caps:6},say:'Gewinn gegen Ben und schlag mindestens sechsmal. Aber nur, was sich lohnt!',say_en:'Beat Ben and capture at least six times. But only what’s worth it!',cf:'Gewinnen und mindestens sechsmal schlagen.',cf_en:'Win and capture at least six times.'},
   'Ben liegt unter einem Federberg und lacht. Du bekommst den Kissen-Sticker.','Ben lies under a mountain of feathers, laughing. You get the pillow sticker.',{nar:'kissen'})]},
 {id:'kroete',d:y=>new Date(y,4,23),ico:'🐢',g:['#a8d8a0','#2f6b3a'],t:'Weltschildkrötentag',t_en:'World Turtle Day',steps:[
  N_('ns1','Langsam ist schnell','Slow is fast','theo','Am Teich sonnt sich eine alte Schildkröte. Theo schaut ihr lange zu. „Weißt du, warum sie so alt wird? Sie hat es nie eilig. Genau wie Vera.“','An old turtle is sunning itself by the pond. Theo watches it for a long time. “Do you know why it gets so old? It’s never in a hurry. Just like Vera.”',
   {type:'count',m:'end',n:1,go:'endspiel',eg:'kpk',goT:'Ein Endspiel spielen',goT_en:'Play an endgame',say:'Ein Endspiel in Ruhe, Zug um Zug. Wer langsam spielt, spielt genau.',say_en:'An endgame, calmly, move by move. Whoever plays slowly plays precisely.'},
   'Die Schildkröte ist zwei Meter weitergekommen. Theo ist zufrieden.','The turtle has moved two metres. Theo is satisfied.'),
  N_('ns2','Das lange Spiel','The long game','theo','Vera kommt den Weg entlang, ohne Eile. „Heute spielen wir lang“, sagt sie. „Wer zuerst die Geduld verliert, verliert.“','Vera comes along the path, in no hurry. “Today we play long,” she says. “Whoever loses patience first, loses.”',
   {type:'duel',bot:'vera',need:'play',cond:{minMoves:40},say:'Spiel mindestens 40 Züge gegen Vera. Langsam wie die Schildkröte – das Ergebnis ist egal.',say_en:'Play at least 40 moves against Vera. Slow as the turtle – the result doesn’t matter.',cf:'Mindestens 40 Züge spielen.',cf_en:'Play at least 40 moves.'},
   'Die Schildkröte ist am Ziel – und du auch. Du bekommst den Schildkröten-Sticker.','The turtle has arrived – and so have you. You get the turtle sticker.',{nar:'kroete'})]},
 {id:'panik',d:y=>new Date(y,5,18),ico:'😱',g:['#9ecbf0','#2a5a8a'],t:'Internationaler Panik-Tag',t_en:'International Panic Day',steps:[
  N_('nn1','Keine Panik','Don’t panic','theo','Theo hängt ein Schild an die Hüttentür: „Heute ist Panik-Tag. Hier nicht.“ Drinnen wartet Kai mit der Schachuhr.','Theo hangs a sign on the hut door: “Today is Panic Day. Not in here.” Inside, Kai is waiting with the chess clock.',
   {type:'count',m:'tac',n:3,th:['defensiveMove'],go:'taktik',goT:'Drei Rätsel lösen',goT_en:'Solve three puzzles',say:'Wenn es brennt: erst atmen, dann verteidigen. Drei Verteidigungsaufgaben.',say_en:'When things are on fire: breathe first, then defend. Three defence puzzles.'},
   'Theo klopft dir auf die Schulter. „Ruhig bleiben. Jetzt kommt Kai.“','Theo pats you on the shoulder. “Stay calm. Here comes Kai.”'),
  N_('nn2','Drei Minuten','Three minutes','theo','Kai stellt die Uhr auf drei Minuten. „Panik?“, grinst er.','Kai sets the clock to three minutes. “Panicking?” he grins.',
   {type:'duel',bot:'kai',need:'play',tc:'3+2',say:'Eine Blitzpartie gegen Kai, 3 Minuten plus 2 Sekunden. Spiel sie einfach zu Ende – keine Panik.',say_en:'A blitz game against Kai, 3 minutes plus 2 seconds. Just play it to the end – don’t panic.'},
   'Du hast nicht in Panik gespielt. Kai nickt anerkennend. Du bekommst den Ruhe-Sticker.','You didn’t panic. Kai nods approvingly. You get the calm sticker.',{nar:'panik'})]},
 {id:'welt',big:true,d:y=>new Date(y,6,20),ico:'♟️',g:['#d9c08a','#3a2e1a'],boss:'turm',t:'Weltschachtag',t_en:'World Chess Day',steps:[
  N_('nw1','Besuch aus dem Turm','A visit from the tower','irina','Am Weltschachtag hält eine Kutsche vor dem Wirtshaus. Heraus steigt Turmalin, der Meister aus dem schwarzen Turm. „Einmal im Jahr“, sagt er, „spiele ich gegen jeden, der sich traut.“ Irina steht schon neben dir.','On World Chess Day a carriage stops in front of the inn. Out steps Turmalin, the master from the black tower. “Once a year,” he says, “I play anyone who dares.” Irina is already standing beside you.',
   {type:'count',m:'tac',n:2,th:['mateIn2'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Zwei Matt-in-zwei zum Aufwärmen. Gegen Turmalin brauchst du einen klaren Kopf.',say_en:'Two mate-in-two puzzles to warm up. Against Turmalin you need a clear head.'},
   'Irina nickt einmal. Das reicht.','Irina nods once. That is enough.'),
  N_('nw2','Das Dorfsimultan','The village simul','irina','Turmalin spielt an zwölf Brettern gleichzeitig. Bei dir bleibt er etwas länger stehen.','Turmalin plays twelve boards at once. At yours he stays a little longer.',
   {type:'duel',bot:'turm',need:'face',tc:'15+10',say:'Spiel gegen Turmalin. Gewinnen musst du nicht – aber gib alles.',say_en:'Play against Turmalin. You don’t have to win – but give it everything.'},
   'Turmalin reicht dir die Hand. „Bis nächstes Jahr.“ Du bekommst den Weltschachtag-Sticker.','Turmalin shakes your hand. “Until next year.” You get the World Chess Day sticker.',{nar:'welt',outLose:'Turmalin reicht dir trotzdem die Hand. „Du hast dich getraut. Bis nächstes Jahr.“ Du bekommst den Weltschachtag-Sticker.',outLose_en:'Turmalin shakes your hand anyway. “You dared. Until next year.” You get the World Chess Day sticker.'})]},
 {id:'faul',d:y=>new Date(y,7,10),ico:'🦥',g:['#c8b89a','#5a4a2a'],t:'Faulpelz-Tag',t_en:'Lazy Day',steps:[
  N_('nf1','Die Hängematte','The hammock','gustav','Gustav liegt in einer Hängematte vor dem Wirtshaus. „Faulpelz-Tag“, murmelt er. „Löse ein paar Matt-in-eins. Mehr Arbeit ist heute verboten.“','Gustav lies in a hammock outside the inn. “Lazy Day,” he mumbles. “Solve a few mate-in-ones. Any more work is forbidden today.”',
   {type:'count',m:'tac',n:3,th:['mateIn1'],go:'taktik',goT:'Drei Rätsel lösen',goT_en:'Solve three puzzles',say:'Drei Matt-in-eins. Ein Zug, fertig, Hängematte.',say_en:'Three mate-in-ones. One move, done, hammock.'},
   'Gustav schnarcht zufrieden.','Gustav snores contentedly.'),
  N_('nf2','Schnell fertig','Done quickly','gustav','Mira hat einen Liegestuhl mitgebracht. „Ich will heute früh fertig sein“, sagt sie. „Du auch?“','Mira has brought a deckchair. “I want to be done early today,” she says. “You too?”',
   {type:'duel',bot:'mira',need:'win',cond:{maxMoves:30},say:'Gewinn gegen Mira in höchstens 30 Zügen. Dann ab in die Hängematte.',say_en:'Beat Mira in at most 30 moves. Then off to the hammock.',cf:'Gewinnen in höchstens 30 Zügen.',cf_en:'Win in at most 30 moves.'},
   'Mira gähnt. „Schon vorbei? Perfekt.“ Du bekommst den Faulpelz-Sticker.','Mira yawns. “Over already? Perfect.” You get the lazybones sticker.',{nar:'faul'})]},
 {id:'pirat',big:true,d:y=>new Date(y,8,19),ico:'🏴‍☠️',g:['#7fb0c8','#1c3a4a'],boss:'kapt',t:'Sprich-wie-ein-Pirat-Tag',t_en:'Talk Like a Pirate Day',steps:[
  N_('nr1','Ahoi, Landratte!','Ahoy, landlubber!','theo','Auf dem Dorfteich schaukelt ein Floß mit Totenkopfflagge. Ein Mann mit Holzbein ruft: „Ahoi! Käpt’n Krummbein! Ich entere jedes Brett und plündere jede Figur!“ Theo seufzt: „Der spielt nur Gambits. Lern, wo die Gabeln liegen.“','A raft with a skull-and-crossbones flag bobs on the village pond. A man with a wooden leg calls out: “Ahoy! Captain Crookleg! I board every board and plunder every piece!” Theo sighs: “He only plays gambits. Learn where the forks are.”',
   {type:'count',m:'tac',n:2,th:['fork'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Zwei Gabeln finden. Ein Pirat lässt immer etwas offen liegen.',say_en:'Find two forks. A pirate always leaves something lying open.'},
   '„Arrr“, sagt Theo. Du schaust ihn an. Er tut so, als hätte er nichts gesagt.','“Arrr,” says Theo. You look at him. He pretends he didn’t say anything.'),
  N_('nr2','Entern!','Board her!','theo','Krummbein stellt die Figuren auf ein Fass. „Wer verliert, schrubbt das Deck!“','Crookleg sets the pieces up on a barrel. “Whoever loses scrubs the deck!”',
   {type:'duel',bot:'kapt',need:'win',say:'Gewinn gegen den Käpt’n. Nimm seine Gambit-Bauern ruhig – aber entwickle dich dabei.',say_en:'Beat the captain. Feel free to take his gambit pawns – but keep developing.'},
   'Krummbein schrubbt fluchend das Deck. Du bekommst den Piraten-Sticker.','Crookleg scrubs the deck, cursing. You get the pirate sticker.',{nar:'pirat'})]},
 {id:'angst',d:y=>new Date(y,9,13),ico:'👻',g:['#8a8a9a','#2a2a3a'],t:'Stell-dich-deinen-Ängsten-Tag',t_en:'Face Your Fears Day',steps:[
  N_('na1','Die Höhle ruft','The cave calls','fridolin','Fridolin steht mit der Laterne am Höhleneingang. „Heute stellen wir uns dem, was wir fürchten“, sagt er. „Bei Ihnen: der eigene Schatten.“','Fridolin stands at the cave entrance with his lantern. “Today we face what we fear,” he says. “In your case: your own shadow.”',
   {type:'count',m:'tac',n:2,th:['defensiveMove','hangingPiece'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Zwei Aufgaben – genau die Art Fehler, die Ihr Schatten liebt.',say_en:'Two puzzles – exactly the kind of mistake your shadow loves.'},
   'Die Laterne flackert. Etwas bewegt sich in der Höhle.','The lantern flickers. Something moves in the cave.'),
  N_('na2','Auge in Auge','Eye to eye','fridolin','Der Schatten setzt sich dir gegenüber. Diesmal hast du keine Angst.','The shadow sits down opposite you. This time you are not afraid.',
   {type:'duel',bot:'schatten',need:'face',say:'Spielen Sie gegen Ihren Schatten. Das Ergebnis ist zweitrangig – stellen Sie sich ihm.',say_en:'Play against your shadow. The result is secondary – face it.'},
   'Der Schatten verbeugt sich und löst sich auf. Du bekommst den Mut-Sticker.','The shadow bows and dissolves. You get the courage sticker.',{nar:'angst',outLose:'Der Schatten hat gewonnen – aber du hast dich ihm gestellt. Du bekommst den Mut-Sticker.',outLose_en:'The shadow won – but you faced it. You get the courage sticker.'})]},
 {id:'einhorn',d:y=>new Date(y,10,1),ico:'🦄',g:['#f5c2e7','#8a4a9a'],t:'Tag des Einhorns',t_en:'Unicorn Day',steps:[
  N_('ne1','Pferde mit Horn','Horses with horns','gustav','Lotte hat jedem Springer ein Papierhorn aufgeklebt. „Einhörner!“, ruft sie. Gustav lacht: „Dann zeig mal, wie Einhörner gabeln.“','Lotte has stuck a paper horn on every knight. “Unicorns!” she shouts. Gustav laughs: “Then show me how unicorns fork.”',
   {type:'count',m:'tac',n:3,th:['fork'],go:'taktik',goT:'Drei Rätsel lösen',goT_en:'Solve three puzzles',say:'Drei Gabeln. Am liebsten mit dem Springer – äh, Einhorn.',say_en:'Three forks. Preferably with the knight – er, unicorn.'},
   'Gustav hört Lotte kichern. „Bereit?“','Gustav hears Lotte giggling. “Ready?”'),
  N_('ne2','Einhorn-Jagd','Unicorn hunt','gustav','Lotte stellt ihre Einhörner auf. „Meine sind die schönsten!“','Lotte sets up her unicorns. “Mine are the prettiest!”',
   {type:'duel',bot:'lotte',need:'win',cond:{ncaps:2},say:'Gewinn gegen Lotte und schlag mindestens zweimal mit einem Einhorn – also einem Springer.',say_en:'Beat Lotte and capture at least twice with a unicorn – that is, a knight.',cf:'Gewinnen und mindestens zweimal mit einem Springer schlagen.',cf_en:'Win and capture at least twice with a knight.'},
   'Lotte schenkt dir ein Papierhorn. Du bekommst den Einhorn-Sticker.','Lotte gives you a paper horn. You get the unicorn sticker.',{nar:'einhorn'})]},
 {id:'socke',d:y=>new Date(y,11,4),ico:'🧦',g:['#f0b87a','#8a4a1a'],t:'Tag der Socke',t_en:'Sock Day',steps:[
  N_('no1','Strickstunde','Knitting hour','erna','Erna strickt Socken für das ganze Dorf. „Jede Masche zählt“, sagt sie, „genau wie im Endspiel.“','Erna is knitting socks for the whole village. “Every stitch counts,” she says, “just like in the endgame.”',
   {type:'count',m:'end',n:1,go:'endspiel',eg:'kqk',goT:'Ein Endspiel spielen',goT_en:'Play an endgame',say:'Ein Endspiel, Kind: Dame gegen König. Masche für Masche zum Matt.',say_en:'An endgame, child: queen against king. Stitch by stitch to mate.'},
   'Die erste Socke ist fertig. Sie passt Ben.','The first sock is finished. It fits Ben.'),
  N_('no2','Socken für Ben','Socks for Ben','erna','Ben will die Socken – aber nur, wenn du ihn schlägst. „Sonst behalte ich meine kalten Füße!“','Ben wants the socks – but only if you beat him. “Otherwise I’ll keep my cold feet!”',
   {type:'duel',bot:'ben',need:'win',say:'Gewinn gegen Ben, dann bekommt er seine Socken. Er wird sich trotzdem freuen.',say_en:'Beat Ben, then he gets his socks. He’ll be happy anyway.'},
   'Ben trägt zwei verschiedene Socken und ist sehr glücklich. Du bekommst den Socken-Sticker.','Ben is wearing two different socks and is very happy. You get the sock sticker.',{nar:'socke'})]}
];
HNAR.forEach(c=>{c.side=true;c.nar=true;c.act='Narrenkalender';c.act_en='Fool’s calendar';if(!c.boss){const d=c.steps.find(s=>s.task.type=='duel');c.boss=d&&d.task.bot}HSIDE.push(c);c.steps.forEach(s=>{s.ch=c.id;HSTEPS.push(s)})});
Object.assign(HJ_DS,{
 np2:{start:['Na, gut eingepackt?'],win:['Brrr – dein König hat gefroren. Nächstes Jahr Schal mitbringen!'],lose:['Warm und sicher. Respekt, kleiner Holzfäller.'],start_en:['Well, wrapped up warm?'],win_en:['Brrr – your king froze. Bring a scarf next year!'],lose_en:['Warm and safe. Respect, little woodcutter.']},
 nv2:{start:['Hereinspaziert! Heute wird verrückt gespielt!'],win:['Ta-daa! Verrücktheit siegt!'],lose:['Oh! Du bist ja noch verrückter als ich – nämlich vernünftig!'],start_en:['Step right up! Today we play crazy!'],win_en:['Ta-daa! Craziness wins!'],lose_en:['Oh! You’re even crazier than me – you’re sensible!']},
 nw2:{start:['Am Weltschachtag spielt jeder gegen jeden. Auch gegen mich.'],win:['Gut gespielt. Nächstes Jahr wieder?'],lose:['Bemerkenswert. Wirklich bemerkenswert.'],start_en:['On World Chess Day everyone plays everyone. Even me.'],win_en:['Well played. Again next year?'],lose_en:['Remarkable. Truly remarkable.']},
 nr2:{start:['Arrr! Klar zum Entern!'],win:['Ho-ho! Ab ins Beiboot mit dir, Landratte!'],lose:['Bei meinem Holzbein … du bist ein echter Seebär!'],start_en:['Arrr! Ready to board!'],win_en:['Ho-ho! Into the dinghy with you, landlubber!'],lose_en:['By my wooden leg … you’re a real old sea dog!']}});
function narStart(c,now){now=now||new Date();const y=now.getFullYear();for(const yy of[y,y-1]){const s=c.d(yy);s.setHours(0,0,0,0);if(now>=s&&now<new Date(s.getTime()+NAR_DAYS*HJ_DAY))return s}return null}
function narTest(){return ls.get('ot-nartest','')}
function narOpen(c){return narTest()==c.id||!!narStart(c)}
function narNext(c){const now=new Date(),y=now.getFullYear();let s=c.d(y);s.setHours(0,0,0,0);if(s<now&&!narStart(c))s=c.d(y+1);return narStart(c)||s}
function narFmt(d){try{return d.toLocaleDateString(LANG||'de',{day:'numeric',month:'long'})}catch(e){return d.getDate()+'.'+(d.getMonth()+1)+'.'}}
function narHave(c){return!!(HJ.s.nar||{})[c.id]}
function hjSideOpen(){return HSIDE.filter(c=>c.nar?narOpen(c):HJ_SEASON())}
function hjSideLbl(c){if(!c.nar)return HJ_WLBL();const s=narStart(c)||narNext(c);return narFmt(s)}
function narCondOk(c){try{const h=game.history({verbose:true}),my=h.filter(m=>m.color==side);
 if(c.caps&&my.filter(m=>m.captured).length<c.caps)return false;
 if(c.ncaps&&my.filter(m=>m.captured&&m.piece=='n').length<c.ncaps)return false;
 if(c.castle){const i=my.findIndex(m=>m.flags.includes('k')||m.flags.includes('q'));if(i<0||i>=c.castle)return false}
 if(c.minMoves&&my.length<c.minMoves)return false;
 if(c.maxMoves&&my.length>c.maxMoves)return false;
 return true}catch(e){stErr(e);return true}}
/* Kalender-Karte für die Spezial-Spalte und das Sticker-Album */
function narCard(){const now=new Date(),open=HNAR.filter(narOpen),nx=HNAR.filter(c=>!narOpen(c)).map(c=>({c,d:narNext(c)})).sort((a,b)=>a.d-b.d)[0],have=HNAR.filter(narHave).length;
 const sub=open.length?`<small><span>${esc(stT(['Heute aufgeschlagen','Open today']))}</span>: ${esc(HL(open[0],'t'))}</small>`:nx?`<small><span>${esc(stT(['Nächstes Blatt','Next sheet']))}</span>: ${esc(narFmt(nx.d))}</small>`:'';
 return`<button class="hjch hjspec narcard${open.length?' narnow':''}" id="narb"><span class="hjimg sm narpad"><span class="narday">${now.getDate()}</span><span class="narmon">${esc(now.toLocaleDateString(LANG||'de',{month:'short'}))}</span></span><span class="hjcht"><small>📅 ${have} / ${HNAR.length} Sticker</small><b>${esc(stT(['Gustavs Narrenkalender','Gustav’s fool’s calendar']))}</b>${sub}</span></button>`}
function narAlbum(){const tiles=HNAR.map(c=>{const op=narOpen(c),hv=narHave(c),d=narStart(c)||narNext(c);
  return`<button class="nart${hv?' have':''}${op?' open':''}" data-narch="${c.id}"${op||hv?'':' disabled'}><span class="narico" style="background:linear-gradient(160deg,${c.g[0]},${c.g[1]})">${c.ico}${c.big?'<i>★</i>':''}</span><b>${esc(HL(c,'t'))}</b><small>${esc(narFmt(d))}</small><small class="narst">${hv?'✓ '+esc(stT(['gesammelt','collected'])):op?esc(stT(['jetzt offen','open now'])):'🔒'}</small></button>`}).join('');
 const w=hjModal('narw','📅 '+esc(stT(['Gustavs Narrenkalender','Gustav’s fool’s calendar'])),`<p class="hint">${esc(stT(['Jeden Monat reißt Gustav ein Blatt ab. Jedes Blatt ist eine Woche lang offen – sammle alle 12 Sticker!','Every month Gustav tears off a sheet. Each sheet is open for one week – collect all 12 stickers!']))}</p><div class="nargrid">${tiles}</div>`);
 w.querySelectorAll('[data-narch]').forEach(b=>b.onclick=()=>{if(b.disabled)return;w.classList.add('hide');document.body.classList.remove('modal-on');HJ.open=b.dataset.narch;HJ.read=null;if(view!='held')goTab('held');setTimeout(()=>{hjRender();window.scrollTo({top:0,behavior:'smooth'})},60)})}
{const st=document.createElement('style');st.textContent=`.narpad{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff!important;color:#2c2c2a;border:2px solid #b3402e;border-top-width:10px}.narday{font-size:22px;font-weight:700;line-height:1}.narmon{font-size:11px;text-transform:uppercase;color:#b3402e}.narnow .narpad{animation:stgpulse 1.6s ease-in-out infinite}.tvmt .narpad.tvmav{border-radius:7px;border-width:2px;border-top-width:8px;width:40px;height:44px;flex:0 0 40px}.tvmt .narpad .narday{font-size:17px}.tvmt .narpad .narmon{font-size:9px}.narev.narnow{box-shadow:0 0 0 2px #d8a13a inset}
.nargrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.nart{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px;border-radius:12px;border:1px solid var(--line);background:var(--card);text-align:center;cursor:pointer;color:inherit}.nart b{font-size:12px;line-height:1.2}.nart small{font-size:11px;color:var(--mute)}.nart[disabled]{cursor:default}.nart:not(.have) .narico{filter:grayscale(1);opacity:.45}.nart.open .narico{filter:none;opacity:1;animation:stgpulse 1.6s ease-in-out infinite}.nart.have{border-color:#d8a13a}.narico{position:relative;width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:28px}.narico i{position:absolute;right:-2px;top:-4px;font-style:normal;font-size:14px;color:#d8a13a}.nart .narst{font-weight:600}`;document.head.appendChild(st)}


/* ================= Schlag-Effekte und Gegner-Szenen ================= */
const FX_ID=['lotte','ben','mira','kai','vera','turm','frost'];
const FX_EMO=['mut','schreck','matt','jubel'];
const FX_V={p:1,n:3,b:3,r:5,q:9,k:0};
function fxLevel(){let v=ls.get('ot-fx','voll');if(!['voll','dezent','aus'].includes(v))v='voll';try{if(v=='voll'&&matchMedia('(prefers-reduced-motion: reduce)').matches)v='dezent'}catch(e){stErr(e)}return v}
{const st=document.createElement('style');st.textContent=`
.fxl{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:visible}
.fxp{position:absolute;pointer-events:none}
.fxp .pc{position:absolute;inset:3%}
.fxsh{position:absolute;inset:0;background:#000;border-radius:10px;opacity:0}
.fxsc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;pointer-events:auto;cursor:pointer}
.fxpo{width:min(52%,230px);aspect-ratio:1;border-radius:50%;overflow:hidden;border:4px solid #d4a017;background:#f4ead8 center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:min(22cqw,90px);line-height:1}
.fxbu{position:relative;max-width:82%;background:#fff;color:#2c2c2a;border-radius:12px;padding:10px 14px;font-size:15px;line-height:1.45;text-align:center;opacity:0}
.fxbu:before{content:"";position:absolute;top:-8px;left:50%;margin-left:-8px;border:8px solid transparent;border-top:0;border-bottom-color:#fff}
.fxbu b{display:block;font-weight:600;font-size:12px;color:#854f0b;margin-bottom:2px}
.fxmini{position:absolute;top:4%;right:4%;width:24%;aspect-ratio:1;border-radius:50%;overflow:hidden;border:3px solid #d4a017;background:#f4ead8 center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:9cqw}
`;document.head.appendChild(st)}
function fxBoard(){for(const id of['zboard','board']){const b=$(id);if(b&&b.offsetParent&&b.offsetWidth>0&&b.__cg)return b}return null}
function fxLayer(bd){const b=bd||fxBoard();if(!b||!b.offsetParent)return null;const p=b.parentElement;let l=p.querySelector(':scope>.fxl');if(!l){l=document.createElement('div');l.className='fxl';p.appendChild(l)}l.style.containerType='inline-size';return{b,l}}
function fxRect(b,l,sq){if(!b||!b.__cg||!sq)return null;const r=b.getBoundingClientRect(),o=l.getBoundingClientRect(),w=r.width/8,f=sq.charCodeAt(0)-97,k=+sq[1]-1,fl=b.__cgFlip,x=fl?7-f:f,y=fl?k:7-k;return{x:r.left-o.left+x*w,y:r.top-o.top+y*w,w}}
function fxEl(l,css,cls){const e=document.createElement('div');e.className=cls||'fxp';Object.assign(e.style,css);l.appendChild(e);return e}
function fxGhost(l,R,col,t){const g=fxEl(l,{left:R.x+'px',top:R.y+'px',width:R.w+'px',height:R.w+'px'});g.innerHTML=`<span class="pc ${col} p${t}"></span>`;return g}
const fxA=(e,k,o)=>{let a=null;try{a=e.animate(k,Object.assign({fill:'forwards'},o))}catch(x){}if(o&&o.rm){const rm=()=>{try{e.remove()}catch(x){}};if(a)a.onfinish=rm;setTimeout(rm,(o.duration||600)+(o.delay||0)+120)}return a};
function fxTheme(){const id=(curChar()||{}).id;return id=='kai'?'storm':id=='frost'?'ice':id=='schatten'?'shadow':''}
function fxShards(l,cx,cy,n,col,dist,size){for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.4,d=dist*(.6+Math.random()*.6),p=fxEl(l,{left:cx-size/2+'px',top:cy-size/2+'px',width:size+'px',height:size+'px',background:col,clipPath:'polygon(50% 0,100% 100%,0 70%)'});
 fxA(p,[{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${360+Math.random()*360}deg)`,opacity:0}],{duration:900,easing:'cubic-bezier(.2,.7,.3,1)',rm:1})}}
function fxStars(l,cx,cy,n,dist){for(let i=0;i<n;i++){const a=Math.random()*6.283,d=dist*(.5+Math.random()*.7),s=fxEl(l,{left:cx-7+'px',top:cy-7+'px',width:'14px',height:'14px',background:'#efa027',clipPath:'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)'});
 fxA(s,[{transform:'scale(0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(1.4)`,opacity:0}],{duration:1100,delay:100,rm:1})}}
function fxBolt(l,cx,cy,w){const z=fxEl(l,{left:cx-w*.35+'px',top:cy-w*1.6+'px',width:w*.7+'px',height:w*1.6+'px',background:'#efa027',clipPath:'polygon(60% 0,20% 55%,48% 55%,30% 100%,85% 38%,55% 38%,75% 0)'});fxA(z,[{opacity:0},{opacity:1,offset:.15},{opacity:.3,offset:.3},{opacity:1,offset:.45},{opacity:0}],{duration:600,rm:1})}
/* r: Ergebnis von game.move (verbose), by: 'me' | 'bot' */
function fxMove(r,by,bd,q){fxCap(r,by,bd,q)}
function fxShake(b){(b.parentElement||b).animate([{transform:'none'},{transform:'translate(-5px,2px)'},{transform:'translate(5px,-2px)'},{transform:'translate(-3px,1px)'},{transform:'none'}],{duration:400})}
function fxImg(id,emo){if(!id)return null;const base=id=='schatten'?null:id;if(!base||!FX_ID.includes(base))return HJ_PORT.includes(base)?HJ_IMG+'p-'+base+'.jpg':null;return HJ_IMG+'p-'+base+'-'+emo+'.jpg'}
function fxPort(el,c,emo){const id=c&&c.id,u=fxImg(id,emo),fb=id&&HJ_PORT.includes(id)?HJ_IMG+'p-'+id+'.jpg':null;
 const set=x=>{el.style.backgroundImage=`url(${x})`;el.textContent=''};
 if(id=='schatten'){el.style.backgroundImage=`url(${HJ_IMG}p-held.jpg)`;el.style.filter='grayscale(1) brightness(.4) contrast(1.2)';return}
 if(!u){el.textContent=(c&&c.e)||'♟';return}
 el.textContent=(c&&c.e)||'';const i=new Image();i.onload=()=>set(u);i.onerror=()=>{if(fb&&fb!=u){const j=new Image();j.onload=()=>set(fb);j.src=fb}};i.src=u}
function fxMini(emo){if(fxLevel()=='aus')return;const L=fxLayer();if(!L)return;const c=curChar();const m=fxEl(L.l,{},'fxmini');fxPort(m,c,emo);
 fxA(m,[{transform:'scale(.3)',opacity:0},{transform:'scale(1.1) rotate(-5deg)',opacity:1,offset:.25},{transform:'rotate(5deg)',offset:.4},{transform:'none',opacity:1,offset:.85},{opacity:0}],{duration:2200,rm:1})}
function fxClear(){document.querySelectorAll('.fxl').forEach(l=>l.innerHTML='')}
/* kind: start | matt | jubel; Text nur beim Start in der Blase, sonst unter dem Brett */
function fxScene(kind,txt){
 const lv=fxLevel();if(lv=='aus'||view!='spiel')return;const c=curChar();if(!c)return;
 setTimeout(()=>{const L=fxLayer();if(!L)return;const{l}=L;l.querySelectorAll('.fxsh,.fxsc').forEach(e=>e.remove());
  const sh=fxEl(l,{},'fxsh'),sc=fxEl(l,{},'fxsc');
  sc.innerHTML=`<div class="fxpo"></div>${kind=='start'&&txt?`<div class="fxbu"><b>${esc(c.n)}</b><span></span></div>`:''}`;
  const po=sc.querySelector('.fxpo'),bu=sc.querySelector('.fxbu');fxPort(po,c,kind=='start'?'mut':kind);
  const close=()=>{fxA(sh,[{opacity:.5},{opacity:0}],{duration:300,rm:1});fxA(sc,[{opacity:1},{opacity:0}],{duration:300,rm:1})};
  sc.onclick=close;if(kind!='start')sc.style.pointerEvents='none';setTimeout(()=>{try{sh.remove();sc.remove()}catch(x){}},(kind=='start'?Math.min(9000,2600+(txt||'').length*45):3800)+900);
  const dim=lv=='voll'?.5:.35;fxA(sh,[{opacity:0},{opacity:dim}],{duration:400});
  const K=lv=='dezent'?[{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}]:
   kind=='start'?[{transform:'translateY(-60%) scale(.6)',opacity:0},{transform:'translateY(4%) scale(1.05)',opacity:1,offset:.7},{transform:'none',opacity:1}]:
   kind=='matt'?[{transform:'translateX(-140%) rotate(-540deg) scale(.15)',opacity:0},{transform:'rotate(0) scale(1.12)',opacity:1,offset:.75},{transform:'none',opacity:1}]:
   [{transform:'scale(.3)',opacity:0},{transform:'scale(1.15) translateY(-6%)',opacity:1,offset:.5},{transform:'translateY(2%)',offset:.75},{transform:'none',opacity:1}];
  const dur=lv=='dezent'?400:kind=='matt'?1300:800;fxA(po,K,{duration:dur,easing:'cubic-bezier(.2,.8,.3,1)'});
  if(kind=='matt'&&lv=='voll')setTimeout(()=>{if(po.isConnected)po.animate([{transform:'none'},{transform:'rotate(-6deg)'},{transform:'rotate(6deg)'},{transform:'none'}],{duration:500,iterations:2})},dur+100);
  if(bu){setTimeout(async()=>{if(!bu.isConnected)return;fxA(bu,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300});const sp=bu.querySelector('span');for(let i=0;i<=txt.length&&sp.isConnected;i+=2){sp.textContent=txt.slice(0,i);await new Promise(r=>setTimeout(r,lv=='dezent'?5:24))}sp.textContent=txt},dur-100)}
  const stay=kind=='start'?Math.min(9000,2600+(txt||'').length*45):3800;setTimeout(()=>{if(sc.isConnected)close()},stay);
 },kind=='start'?120:350)}

/* Jedes Brett beobachten: erkennt einen einzelnen Schlagzug aus dem Vorher/Nachher der Felder (Lernen, Üben, Aufgaben, Analyse, Spiel) */
function fxSnap(b){const m={},B=(b&&b.__cgB)||{};for(const k in B){const p=B[k];m[k]=(p==p.toUpperCase()?'w':'b')+p.toLowerCase()}return m}
function fxDiff(a,b){if(!a)return null;const keys=new Set([...Object.keys(a),...Object.keys(b)]),emp=[],chg=[],fil=[];
 for(const k of keys){const x=a[k],y=b[k];if(x==y)continue;if(x&&!y)emp.push(k);else if(!x&&y)fil.push(k);else chg.push(k)}
 if(emp.length==1&&chg.length==1&&!fil.length){const f=emp[0],t=chg[0],m=a[f],v=a[t],n=b[t];if(m[0]!=v[0]&&n[0]==m[0]&&(n==m||m[1]=='p'))return{from:f,to:t,color:m[0],piece:m[1],captured:v[1],flags:''}}
 if(emp.length==2&&fil.length==1&&!chg.length){const t=fil[0],n=b[t];const f=emp.find(e=>a[e]==n),c=emp.find(e=>e!=f);if(f&&c&&n[1]=='p'&&a[c]==(n[0]=='w'?'b':'w')+'p')return{from:f,to:c,color:n[0],piece:'p',captured:'p',flags:'',ep:t}}
 return null}
function fxWatch(b){if(!b||b.__fx)return;b.__fx=1;b.__fxs=fxSnap(b);b.__fen=fxFen();
 b.__fxCb=(()=>{const nw=fxSnap(b),old=b.__fxs;if(JSON.stringify(nw)==JSON.stringify(old))return;const d=fxDiff(old,nw);b.__fxs=nw;
  const prevFen=b.__fen;b.__fen=fxFen();if(!b.offsetParent)return;
  try{if(!(view=='spiel'&&mode=='play')||game.turn()!=side)fxFinish(b)}catch(e){stErr(e)}
  if(!d){b.__lastCap=null;return}
  let by='me';try{if(view=='spiel'&&mode=='play'&&d.color!=side)by='bot'}catch(e){stErr(e)}
  d.konter=!!(b.__lastCap&&b.__lastCap==d.to);b.__lastCap=d.to;
  const run=()=>fxClassify(d,prevFen,b.__fen).then(q=>{if(b.__fxs!==nw)return;try{fxCap(d,by,b,q)}catch(e){stErr(e)}});setTimeout(run,REDUCED?0:210)});}
['board','zboard'].forEach(id=>{try{fxWatch($(id))}catch(e){stErr(e)}});

function hjSpark2(h,best){const v=h.map(x=>x.r),W=300,H=72,top=12,bot=4,mx=Math.max(best,...v),mn=Math.min(...v),sp=(mx-mn)||1,de=HJ_DE();
 const y=r=>(top+(mx-r)/sp*(H-top-bot)).toFixed(1),x=i=>(2+i/(v.length-1)*(W-8)).toFixed(1);
 const pts=v.map((r,i)=>x(i)+','+y(r)).join(' '),up=v[v.length-1]>=v[0],lx=x(v.length-1),ly=y(v[v.length-1]);
 return`<div class="hhchart ${up?'up':'down'}" title="${de?'Elo-Verlauf deiner letzten '+v.length+' Partien':'Elo trend of your last '+v.length+' games'}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="${W}" y1="${y(best)}" y2="${y(best)}" class="hhbest"/><polygon points="${x(0)},${H} ${pts} ${lx},${H}" class="hhfill"/><polyline points="${pts}" class="hhline" vector-effect="non-scaling-stroke"/></svg><span class="hhdot" style="left:${(lx/W*100).toFixed(1)}%;top:${(ly/H*100).toFixed(1)}%"></span><span class="hhbl" style="top:${(y(best)/H*100).toFixed(1)}%">Best ${best}</span><div class="hhax"><span>${de?'vor '+v.length+' Partien':v.length+' games ago'}</span><span>${de?'heute':'today'}</span></div></div>`}
function hjSpark(h){if(!h||h.length<3)return'';const v=h.map(x=>x.r),mn=Math.min(...v),mx=Math.max(...v),W=90,H=22,sp=mx-mn||1;
 const pts=v.map((r,i)=>`${(i/(v.length-1)*W).toFixed(1)},${(H-2-(r-mn)/sp*(H-4)).toFixed(1)}`).join(' ');
 return`<svg class="hjspark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
{const st=document.createElement('style');st.textContent=`.hjelo{display:flex;align-items:baseline;gap:4px;margin:4px 0 2px}.hjelo b{font-size:24px;line-height:1}.hjelo span{font-size:13px;color:var(--mute)}.hjelo em{font-style:normal;font-weight:650;color:#2e8b57;font-size:14px}.hjelo em.neg,.hjtoast b.neg{color:#e05252}.hjtoast b{color:#3cb371}.hjelo .hjspark{color:var(--mute)}.hhcard{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px;margin-bottom:10px}
.hhtop{display:flex;align-items:center;gap:12px}.hhav{position:relative;width:64px;height:64px;flex:none}.hhring{position:absolute;inset:0;width:64px;height:64px}.hhrb{fill:none;stroke:color-mix(in srgb,var(--mute) 25%,transparent);stroke-width:4}.hhrf{fill:none;stroke:#c9963f;stroke-width:4;stroke-linecap:round}
.hhav .hjav{position:absolute;inset:6px;width:auto;height:auto;margin:0}.hhname{flex:1;min-width:0}.hhname b{display:block;font-size:17px}.hhname small{color:var(--mute);font-size:13px}
.hhstreak{display:flex;flex-direction:column;align-items:center;color:#e0803a;font-weight:700;font-size:16px;line-height:1.1}.hhstreak small{font-size:11px;color:var(--mute);font-weight:500}
.hhmid{display:flex;align-items:flex-end;gap:14px;margin-top:12px}.hhelo{flex:none}.hhelo b{font-size:34px;line-height:1}.hhelo>span{font-size:13px;color:var(--mute)}.hhelo small{display:block;font-size:13px;margin-top:4px;color:var(--mute)}.hhelo small.pos{color:#2e8b57}.hhelo small.neg{color:#e05252}
.hhchart{position:relative;flex:1;min-width:0;height:72px;margin-bottom:16px;--c:#2e9e74}.hhchart.down{--c:#e05252}.hhchart svg{width:100%;height:100%;display:block;overflow:visible}.hhline{fill:none;stroke:var(--c);stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}.hhfill{fill:var(--c);opacity:.13}.hhbest{stroke:var(--mute);stroke-dasharray:3 3;opacity:.6;vector-effect:non-scaling-stroke}
.hhdot{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--c);transform:translate(-50%,-50%)}.hhbl{position:absolute;right:0;transform:translateY(-115%);font-size:10.5px;color:var(--mute)}.hhax{position:absolute;left:0;right:0;bottom:-16px;display:flex;justify-content:space-between;font-size:10.5px;color:var(--mute)}
.hhnochart{flex:1;font-size:12px;color:var(--mute);text-align:right;padding-bottom:4px}
.hhfoot{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;border-top:1px solid var(--line);margin-top:12px;padding-top:10px;font-size:12px;color:var(--mute)}.hhfoot>div{display:flex;flex-direction:column;gap:5px}
.hhbar{display:block;height:6px;border-radius:3px;background:color-mix(in srgb,var(--mute) 22%,transparent);overflow:hidden}.hhbar i{display:block;height:100%;background:#c9963f;border-radius:3px}
.hhdots{display:flex;gap:4px}.hhdots i{flex:1;height:6px;border-radius:3px;background:color-mix(in srgb,var(--mute) 22%,transparent)}.hhdots i.on{background:#c9963f}
.cobub.hjsay{flex-direction:row;margin-left:0}.cobub.hjsay .cotx{flex:1;border-radius:4px 16px 16px 16px}.cobub.hjsay .cobtns{justify-content:flex-end}.cobub.hjsay .cobtns .btn{width:auto;flex:none;padding:7px 14px;font-size:13.5px}
@media(min-width:700px){.hhcard{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);grid-template-areas:"top mid" "foot mid";column-gap:24px}.hhtop{grid-area:top}.hhmid{grid-area:mid;margin-top:0;align-items:center}.hhfoot{grid-area:foot}.hhchart{height:96px}}
.hjsparkw{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;align-self:center}.hjsparkw small{font-size:10.5px;color:var(--mute)}`;document.head.appendChild(st)}

/* Taktik-Aufgabe teilen: Ausgangsstellung + komplette Lösung aus der Aufgabe */
function soShareTac(){const de=HJ_DE(),mv=TC.p.moves.split(' '),g=new Chess(TC.p.fen),sans=[];
 mv.forEach((u,i)=>{const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});if(i>0&&m)sans.push(typeof de2s=='function'?de2s(m.san):m.san)});
 const w=hjModal('sow',de?'🧩 Aufgabe als Rätsel schicken':'🧩 Send puzzle','');soShareDlg(w,TC.p.fen,mv,sans)}
function de2s(s){try{return de(s)}catch(x){return s}}

/* ================= Zugqualität, Stufen, Signaturzüge, Sterbe-Ebene, Drama-Leiste ================= */
const FXQ={'??':['#a32d2d',1],'?':['#d85a30',1],'?!':['#ba7517',1],'':['#888780',1],'!':['#3b6d11',2],'!!':['#0f6e56',3]};
function fxFen(){try{if(view=='spiel'&&mode=='play'&&game)return game.fen();if(mode=='prep'&&PR&&PR.g)return PR.g.fen()}catch(e){stErr(e)}return null}
function fxBlitz(){try{const t=String(CK.tc||'off');if(t=='off')return false;return parseFloat(t)<5}catch(e){return false}}
function fxHeur(d){const gain=FX_V[d.captured]-FX_V[d.piece];
 try{if(mode=='tactic'&&TC.p&&TC.p.fen){const solver=TC.p.fen.split(' ')[1]=='w'?'b':'w';if(d.color==solver)return TC.done&&TC.state=='solved'?'!!':'!';return''}}catch(e){stErr(e)}
 return gain>=3?'!':gain<=-3?'?':''}
/* Stockfish bewertet den Schlag (nur im Spiel); sonst Faustregel. Höchstens ~0,8 s warten. */
async function fxClassify(d,before,after){
 if(fxLevel()=='aus')return'';
 if(!(view=='spiel'&&mode=='play')||!before||!after||typeof evalPos!='function')return fxHeur(d);
 const u=d.from+d.to;const job=(async()=>{const a=await evalPos(before,150),b=await evalPos(after,150);
  const W=e=>d.color=='w'?WC(e):-WC(e);const drop=W(a)-W(b),best=a.best&&a.best.slice(0,4)==u;
  const g=new Chess(after);if(g.in_checkmate())return'!!';
  if(drop>=.3)return'??';if(drop>=.2)return'?';if(drop>=.1)return'?!';
  const sac=FX_V[d.piece]>FX_V[d.captured]&&g.moves({verbose:true}).some(m=>m.to==d.to);
  if(best&&sac&&drop<.05)return'!!';if(best&&(FX_V[d.captured]-FX_V[d.piece]>=2||W(b)-W(a)>.15))return'!';return''})();
 return await Promise.race([job.catch(()=>fxHeur(d)),new Promise(r=>setTimeout(()=>r(fxHeur(d)),800))])}
function fxFinish(b){const l=(b.parentElement||b).querySelector(':scope>.fxl');if(!l)return;l.querySelectorAll('.fxp,.fxbad,.fxdr').forEach(e=>{try{e.getAnimations().forEach(a=>a.finish())}catch(x){}e.remove()})}
function fxBoardRect(b,l){const r=b.getBoundingClientRect(),o=l.getBoundingClientRect();return{x:r.left-o.left,y:r.top-o.top,w:r.width,h:r.height}}
function fxBadge(l,cx,cy,w,s,pulse){if(!s)return;const c=FXQ[s][0],e=fxEl(l,{left:cx+w*.22+'px',top:cy-w*.85+'px',background:c},'fxbad');e.textContent=s;
 fxA(e,[{transform:'scale(0)'},{transform:'scale(1.35)',offset:.6},{transform:'scale(1)'}],{duration:400});if(pulse)setTimeout(()=>{try{e.animate([{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:450,iterations:2})}catch(x){}},450);setTimeout(()=>{try{fxA(e,[{opacity:1},{opacity:0}],{duration:400,rm:1})}catch(x){}},2200)}
function fxParts(l,cx,cy,n,css,dist,dur){for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.5,d=dist*(.6+Math.random()*.6),e=fxEl(l,Object.assign({left:cx+'px',top:cy+'px'},css));
 fxA(e,[{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) rotate(${300+Math.random()*300}deg)`,opacity:0}],{duration:dur||700,easing:'cubic-bezier(.2,.7,.3,1)',rm:1})}}
const FX_STAR='polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)';
/* Sterbe-Ebene: Treffer, Risse, Farbe weicht, Kippen, Seele steigt auf */
function fxDie(l,vic,cx,cy,w,mine,tier,val){const f=(mine?1.4:1)*(tier==1?.7:1);
 const fl=fxEl(l,{left:cx-w*.45+'px',top:cy-w*.45+'px',width:w*.9+'px',height:w*.9+'px',borderRadius:'50%',background:'#fff'});fxA(fl,[{opacity:.9,transform:'scale(.6)'},{opacity:0,transform:'scale(1.3)'}],{duration:240,rm:1});
 const n=Math.max(1,Math.min(4,Math.round(val/3+tier)));const cr=fxEl(l,{left:cx-w*.5+'px',top:cy-w*.5+'px',width:w+'px',height:w+'px'});
 cr.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 40 40"><g stroke="#2c2c2a" stroke-width="1.6" fill="none" stroke-linecap="round">${['M20 4 L17 14 L22 20 L18 30','M20 20 L30 16 L35 22','M22 20 L12 26 L8 34','M17 14 L8 10'].slice(0,n).map(d=>`<path d="${d}"/>`).join('')}</g></svg>`;
 fxA(cr,[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.7},{opacity:0}],{duration:800*f,rm:1});
 const pc=vic.querySelector('.pc');if(pc){pc.style.transition='filter .35s';pc.style.filter='grayscale(1) brightness(1.3) opacity(.85)'}
 fxA(vic,[{transform:'rotate(0)',opacity:1},{transform:'rotate(-7deg)',offset:.3},{transform:`rotate(78deg) translate(${w*.12}px,${w*.08}px)`,opacity:0}],{duration:620*f,easing:'cubic-bezier(.5,0,.8,.5)',delay:120,rm:1});
 const so=fxEl(l,{left:cx-w*.2+'px',top:cy-w*.3+'px',width:w*.4+'px',height:w*.5+'px',borderRadius:'50% 50% 40% 40%',background:'rgba(230,241,251,.85)',border:'1px solid #85b7eb'});
 fxA(so,[{transform:'translateY(0) scale(.6)',opacity:0},{transform:`translateY(${-w*.25}px) scale(1)`,opacity:.85,offset:.3},{transform:`translate(${w*.1}px,${-w*1.1}px) scale(.9)`,opacity:0}],{duration:900*f,delay:250,rm:1})}
/* Signaturzüge: klein (Stufe 2) oder über das ganze Brett (Stufe 3) */
function fxSig(l,b,a,cx,cy,w,full){const B=fxBoardRect(b,l);
 if(a=='b'){const len=full?B.w*1.5:w*3;const ln=fxEl(l,{left:cx-len/2+'px',top:cy-2+'px',width:len+'px',height:'4px',background:'#fff',borderRadius:'2px'});
  fxA(ln,[{transform:'rotate(-45deg) scaleX(0)',opacity:1},{transform:'rotate(-45deg) scaleX(1)',opacity:1,offset:.35},{transform:'rotate(-45deg) scaleX(1)',opacity:0}],{duration:full?900:500,rm:1});
  if(full){const k=(cy-B.y)+(cx-B.x);const mk=(cl,dx)=>{const e=fxEl(l,{left:B.x+'px',top:B.y+'px',width:B.w+'px',height:B.h+'px',background:'rgba(0,0,0,.16)',clipPath:cl});fxA(e,[{transform:'none',opacity:0},{transform:`translate(${dx}px,${dx}px)`,opacity:1,offset:.45},{transform:'none',opacity:0}],{duration:900,delay:180,rm:1})};
   mk(`polygon(0 0,${Math.min(k,B.w*2)}px 0,0 ${Math.min(k,B.h*2)}px)`,-6);mk(`polygon(${Math.min(k,B.w*2)}px 0,100% 0,100% 100%,0 100%,0 ${Math.min(k,B.h*2)}px)`,6)}}
 if(a=='r'){[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy],i)=>{const ang=Math.atan2(dy,dx)*57.3,d=full?B.w*.6:w*1.4;const ar=fxEl(l,{left:cx-w*.25+'px',top:cy-w*.11+'px',width:w*.5+'px',height:w*.22+'px',background:'#ba7517',clipPath:'polygon(0 35%,65% 35%,65% 0,100% 50%,65% 100%,65% 65%,0 65%)'});
   fxA(ar,[{transform:`rotate(${ang}deg) translateX(0)`,opacity:1},{transform:`rotate(${ang}deg) translateX(${d}px)`,opacity:0}],{duration:full?600:400,delay:i*60,easing:'ease-in',rm:1})});
  if(full){const pole=fxEl(l,{left:cx+w*.1+'px',top:cy-w*.95+'px',width:'2px',height:w*.95+'px',background:'#444441',transformOrigin:'50% 100%'}),fl=fxEl(l,{left:cx+w*.1+2+'px',top:cy-w*.95+'px',width:w*.5+'px',height:w*.32+'px',background:'#a32d2d',transformOrigin:'0 50%'});
   fxA(pole,[{transform:'scaleY(0)'},{transform:'scaleY(1)',offset:.2},{transform:'scaleY(1)',offset:.85},{transform:'scaleY(1)',opacity:0}],{duration:1500,delay:500,rm:1});fxA(fl,[{transform:'scaleX(0)'},{transform:'scaleX(1)',offset:.3},{transform:'scaleX(.8)',offset:.5},{transform:'scaleX(1)',offset:.85},{opacity:0}],{duration:1400,delay:650,rm:1})}}
 if(a=='n'){const steps=full?[[0,2],[0,1],[1,1],[1,0],[0,0]]:[[0,1],[0,0]];steps.forEach((p,i)=>{const t=fxEl(l,{left:cx-w/2-p[0]*w+'px',top:cy-w/2+p[1]*w+'px',width:w+'px',height:w+'px',background:'#efa027'});fxA(t,[{opacity:0},{opacity:.5},{opacity:0}],{duration:500,delay:i*100,rm:1})});
  fxParts(l,cx,cy+w*.3,full?8:3,{width:'6px',height:'6px',borderRadius:'50%',background:'#b4b2a9'},w*(full?1.4:.6),600)}
 if(a=='q'){for(let i=0;i<8;i++){const h=full?B.w*.7:w*1.4,r=fxEl(l,{left:cx-1.5+'px',top:cy-h+'px',width:'3px',height:h+'px',background:'#efa027',transformOrigin:'50% 100%'});
  fxA(r,[{opacity:0,transform:`rotate(${i*45}deg) scaleY(.1)`},{opacity:.9,transform:`rotate(${i*45}deg) scaleY(1)`,offset:.4},{opacity:0,transform:`rotate(${i*45}deg) scaleY(1)`}],{duration:full?900:500,rm:1})}}
 if(a=='k'){const rg=fxEl(l,{left:cx-w*.55+'px',top:cy-w*.55+'px',width:w*1.1+'px',height:w*1.1+'px',borderRadius:'50%',border:'3px solid #ba7517'});fxA(rg,[{transform:'scale(.4)',opacity:1},{transform:`scale(${full?8:2})`,opacity:0}],{duration:full?900:500,rm:1});
  if(full){const me=b.querySelectorAll(`piece.${fxBoardSide(b)=='w'?'white':'black'}`);me.forEach((p,i)=>{try{p.animate([{scale:'1'},{scale:'1 .86',offset:.4},{scale:'1'}],{duration:700,delay:250+i*25})}catch(x){}})}}
 if(a=='p'){if(full){const row=Math.round((cy-B.y)/w-.5);for(let x=0;x<8;x++){const gx=B.x+x*w;if(Math.abs(gx+w/2-cx)<w/2)continue;const g=fxEl(l,{left:gx+'px',top:B.y+row*w+'px',width:w+'px',height:w+'px'});g.innerHTML=`<span class="pc w pp" style="opacity:.75;filter:brightness(1.6)"></span>`;
   fxA(g,[{transform:`translateY(${w*.5}px)`,opacity:0},{transform:'translateY(0)',opacity:1,offset:.4},{transform:`translateY(${-w*.3}px)`,opacity:0}],{duration:900,delay:Math.abs(gx-cx)/w*60,rm:1})}}
  else{const p=fxEl(l,{left:cx-w*.4+'px',top:cy-w*.4+'px',width:w*.8+'px',height:w*.8+'px',borderRadius:'50%',border:'2px solid #d3d1c7'});fxA(p,[{transform:'scale(.3)',opacity:1},{transform:'scale(1.3)',opacity:0}],{duration:400,rm:1})}}}
function fxBoardSide(b){try{if(view=='spiel'&&mode=='play')return side}catch(e){stErr(e)}return'w'}
function fxFlash(l,b,col,op,dur){const B=fxBoardRect(b,l);const e=fxEl(l,{left:B.x+'px',top:B.y+'px',width:B.w+'px',height:B.h+'px',background:col,borderRadius:'6px'});fxA(e,[{opacity:0},{opacity:op},{opacity:0}],{duration:dur,rm:1})}
/* Hauptablauf eines Schlags */
function fxCap(r,by,bd,q){
 if(!r||!r.captured)return;const lv=fxLevel();if(lv=='aus')return;const inGame=view=='spiel'&&mode=='play';
 const L=fxLayer(bd);if(!L)return;const{b,l}=L;const R=fxRect(b,l,r.to);if(!R)return;
 const w=R.w,cx=R.x+w/2,cy=R.y+w/2,col=r.color=='w'?'b':'w';q=q||'';let tier=FXQ[q]?FXQ[q][1]:1;if(lv=='dezent'||fxBlitz())tier=1;
 const mine=inGame&&by=='bot',val=FX_V[r.captured]||1;
 const vic=fxGhost(l,R,col,r.captured);
 if(r.konter)fxFlash(l,b,'#e24b4a',.38,560);else if(mine&&lv=='voll')fxFlash(l,b,'#e24b4a',.16,480);
 if(q=='??')fxFlash(l,b,'#5f5e5a',.28,800);
 fxDie(l,vic,cx,cy,w,mine,tier,val);
 const th=inGame&&!mine?fxTheme():'',sc=th=='ice'?'#b5d4f4':th=='shadow'?'#2c2c2a':col=='w'?'#f4f1ea':'#1a1a1a';
 if(tier>=2){fxSig(l,b,r.piece,cx,cy,w,tier==3);fxParts(l,cx,cy,tier==3?10:7,{width:w*.28+'px',height:w*.28+'px',background:sc,clipPath:'polygon(50% 0,100% 100%,0 70%)'},w*(tier==3?2:1.4));
  fxParts(l,cx,cy,tier==3?9:5,{width:'13px',height:'13px',background:'#efa027',clipPath:FX_STAR},w*(tier==3?1.8:1.2),1000);if(th=='storm')fxBolt(l,cx,cy,w);if(lv=='voll')fxShake(b);
  if(inGame&&!mine&&val>=5)fxMini('schreck')}
 else if(q=='?'&&lv=='voll'){try{(b.parentElement||b).animate([{transform:'none'},{transform:'translate(-2px,1px)'},{transform:'translate(2px,-1px)'},{transform:'none'}],{duration:300})}catch(x){}}
 fxBadge(l,cx,cy,w,q,q=='!!');
 if(inGame&&by=='me'){const qm={'!!':'q_bb','!':'q_b','??':'q_xx','?':'q_x'}[q];try{if(qm)hjAcc(qm);if(r.konter)hjAcc('konter')}catch(x){}}
 if(inGame&&lv=='voll'&&!fxBlitz()&&!game.__fxdr&&((mine&&val>=5&&['','!','!!'].includes(q))||(!mine&&r.captured=='q'&&['!','!!'].includes(q)))){game.__fxdr=1;setTimeout(()=>fxDrama(l,b,r.captured,mine),tier==3?350:150)}}
/* Drama-Leiste unter dem Brett: letzte Worte, Herzmonitor fällt auf Rot */
const FX_LAST={de:{me:{q:['Ich habe dich bis hierher beschützt … pass auf den König auf.','Ohne mich … musst du jetzt stark sein.','Es war mir eine Ehre … an deiner Seite.'],r:['Meine Mauern … haben gehalten, solange sie konnten.','Die Linie … gehört jetzt dir allein.','Ich falle … aber die Burg steht noch.'],n:['Ich bin gesprungen … aber nicht weit genug.','Mein Pferd … reitet ohne mich weiter.'],b:['Ich sah die Diagonale … nur nicht diese.','Mein Licht … geht aus.'],p:['Ich wollte nur … einmal Dame werden.','Für die Reihe!']},
 opp:{q:['Nein! Meine Dame!','Das … das kann nicht sein!'],r:['Mein Turm … das tut weh.'],n:['Mein Springer!'],b:['Mein Läufer!'],p:['Na und – ein Bauer.']},
 ch:{lotte:'Meine Dame! Die war doch erst unterwegs!',ben:'Das war ein Opfer! … oder?',mira:'Das … war nicht eingeplant.',kai:'Blitz und Donner – meine Dame!',vera:'Hm. Ein Umweg mehr.',turm:'Bemerkenswert.',frost:'Mein Eis … bricht.',schatten:'…'}},
 en:{me:{q:['I protected you this far … now guard the king.','Without me … you must be strong now.','It was an honour … at your side.'],r:['My walls … held as long as they could.','The file … is yours alone now.','I fall … but the castle still stands.'],n:['I jumped … just not far enough.','My horse … rides on without me.'],b:['I saw the diagonal … just not this one.','My light … goes out.'],p:['I only wanted … to become a queen once.','For the rank!']},
 opp:{q:['No! My queen!','That … that can’t be!'],r:['My rook … that hurts.'],n:['My knight!'],b:['My bishop!'],p:['So what – a pawn.']},
 ch:{lotte:'My queen! She had only just set off!',ben:'That was a sacrifice! … wasn’t it?',mira:'That … was not planned.',kai:'Thunder and lightning – my queen!',vera:'Hm. One more detour.',turm:'Remarkable.',frost:'My ice … is breaking.',schatten:'…'}}};
function fxDrama(l,b,v,mine){try{hjAcc(mine?'dramaLoss':'dramaWin')}catch(x){}const T=FX_LAST[HJ_DE()?'de':'en'],pick=a=>a[Math.floor(Math.random()*a.length)];let txt,who='';
 if(mine){txt='„'+pick(T.me[v]||T.me.p)+'“'}else{const c=curChar()||{};txt='„'+((v=='q'&&T.ch[c.id])||pick(T.opp[v]||T.opp.p))+'“';who=c.n||''}
 const B=fxBoardRect(b,l),el=fxEl(l,{left:B.x+'px',top:B.y+B.h+4+'px',width:B.w+'px'},'fxdr');
 el.innerHTML=`<span class="fxdri"><span class="pc ${mine?fxBoardSide(b):(fxBoardSide(b)=='w'?'b':'w')} p${v}"></span></span><span class="fxdrt">${who?`<b>${esc(who)}</b> `:''}${esc(txt)}</span><svg width="46" height="20" viewBox="0 0 46 20" aria-hidden="true"><path d="M0 10 L10 10 L13 3 L16 17 L19 10 L46 10" stroke="#5dcaa5" stroke-width="2" fill="none"/></svg>`;
 fxA(el,[{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none',offset:.12},{opacity:1,transform:'none',offset:.85},{opacity:0}],{duration:2400,rm:1});
 setTimeout(()=>{const p=el.querySelector('path');if(p){p.setAttribute('d','M0 10 L46 10');p.setAttribute('stroke','#e24b4a')}},900)}
{const st=document.createElement('style');st.textContent=`.fxbad{position:absolute;min-width:22px;height:22px;padding:0 5px;border-radius:11px;font:600 13px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;color:#fff;border:2px solid #fff;pointer-events:none;z-index:2}
.fxdr{position:absolute;display:flex;align-items:center;gap:10px;height:40px;padding:0 10px;box-sizing:border-box;border-radius:10px;background:#2c2c2a;color:#f1efe8;pointer-events:none;z-index:3}
.fxdri{position:relative;width:28px;height:28px;flex:0 0 28px;filter:grayscale(1)}.fxdri .pc{position:absolute;inset:0}
.fxdrt{flex:1;min-width:0;font-style:italic;font-size:13px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.fxdrt b{font-style:normal;color:#fac775}`;document.head.appendChild(st)}

{const st=document.createElement('style');st.textContent=`.tvmini{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}
.tvmt{display:flex;align-items:center;gap:10px;text-align:left;background:var(--surf,var(--card));border:0;border-radius:16px;padding:10px 12px;cursor:pointer;color:var(--ink);font:inherit;min-width:0}
.tvmt .crest{width:40px;height:46px;flex:0 0 40px}.tvmtx{display:flex;flex-direction:column;min-width:0;flex:1}.tvmtx small{font-size:11.5px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tvmtx b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tvmpr{display:block;height:4px;border-radius:2px;background:var(--line);margin:4px 0 2px;overflow:hidden}.tvmpr i{display:block;height:100%;background:var(--ok,#5a9e6f)}
.tvmtab{width:100%;border-collapse:collapse;margin:10px 0}.tvmtab td{padding:7px 4px;border-bottom:1px solid var(--line)}.tvmtab td:last-child{text-align:right;font-weight:650}
#tview .tvmini{order:8}.hjmap2:before{display:none}
.hjcols{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:14px;margin-top:10px}.hjcol>.gl-h{margin:4px 0 0}.hjcol .hjmap{margin-top:8px}
.hjspec{width:100%}.hjinfo{cursor:default}.hjav2{background-size:cover;background-position:center}
@media(max-width:699px){.hjcols{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:8px}.hjcols .hjmap{gap:6px}.hjcols .hjch{gap:8px;padding:5px;border-radius:12px}.hjcols .hjimg.sm{width:44px;height:44px;border-radius:9px}.hjcols .hjimg .hjico{font-size:20px}
 .hjcols .hjcht{min-width:0}.hjcols .hjcht b{font-size:13px;line-height:1.2;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hjcols .hjcht small{font-size:10.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hjcols .hjmap:not(.hjmap2):before{left:26px}}`;document.head.appendChild(st)}

/* ================= Trainer-Seite: alles als kompakte Kacheln mit Popup ================= */
function tvPop(title,nodes,after){let w=$('tvpw');if(!w){w=document.createElement('div');w.id='tvpw';w.className='cedw';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');document.body.appendChild(w)}
 w.innerHTML=`<div class="ced hjmod tvpop"><div class="ced-h"><b>${title}</b><button class="btn" data-x="1" aria-label="${esc(HJT('close'))}">✕</button></div><div class="ced-b"></div></div>`;
 const body=w.querySelector('.ced-b'),back=[];nodes.filter(Boolean).forEach(n=>{const ph=document.createComment('tvpop');n.parentNode.insertBefore(ph,n);back.push([n,ph]);body.appendChild(n)});
 w.classList.remove('hide');document.body.classList.add('modal-on');
 const close=()=>{back.forEach(([n,ph])=>{try{ph.parentNode.insertBefore(n,ph);ph.remove()}catch(e){stErr(e)}});w.classList.add('hide');document.body.classList.remove('modal-on')};
 w.querySelector('[data-x]').onclick=close;w.onclick=e=>{if(e.target===w)close()};body.addEventListener('click',e=>{if(e.target.closest('[data-tvgo],.cobtns .btn'))setTimeout(close,0)});if(after)after(body);return w}
function tvMini(id,ico,lbl,val,sub,extra){return`<button class="tvmt" id="${id}">${ico}<span class="tvmtx"><small>${lbl}</small><b>${val}</b>${extra||''}<small>${sub}</small></span></button>`}
function tvCompact(){const tv=$('tview');if(!tv)return;const de=HJ_DE();let g=$('tvgrid');if(!g){g=document.createElement('div');g.id='tvgrid';tv.insertBefore(g,tv.firstChild)}
 ['tvrate','tvprog','tvnet','tvnote','tvcosel','tvhello'].forEach(id=>{const e=$(id);if(e)e.classList.add('tvbig')});
 /* Du */
 try{hjEloInit()}catch(e){stErr(e)}const rt=(TV.rt)||{},li=rt.li&&(rt.li.rapid||rt.li.blitz||rt.li.classical),cc=rt.cc&&(rt.cc.rapid||rt.cc.blitz),lE=((HJ.s.eloH||[]).slice(-1)[0]);
 const ext=[li?'Lichess '+(li.r||li):'',cc?'Chess.com '+(cc.r||cc):''].filter(Boolean).join(' · ')||(de?'nur Schachtrainer':'Schachtrainer only');
 const co=coach(),A=hjAch(),aok=A.filter(a=>a.ok).length,B=HJ.s.badges||[];
 const rec=(()=>{const b=$('tvhello')&&$('tvhello').querySelector('[data-tvgo]');return b?b.textContent:(de?'Kommentar lesen':'Read comment')})();
 let h=`<p class="gl-h">${de?'Du':'You'}</p><div class="tvmini">`;
 h+=tvMini('tvc-elo',hjCrest({ico:'♞',col:['#c9a25a','#5b4220'],ok:true},true),'Elo',`${HJ.s.elo||'–'}${lE&&lE.d?` <em class="${lE.d<0?'neg':'pos'}">${lE.d>0?'+':'−'}${Math.abs(lE.d)}</em>`:''}`,esc(ext));
 h+=`<button class="tvmt" id="tvc-co"><span class="coav tvmav"${hjAv(co.id)}>${co.e}</span><span class="tvmtx"><small>${de?'Dein Trainer':'Your coach'}</small><b>${esc(co.n)}</b><small>${esc(rec)}</small></span></button>`;
 h+='</div>';
 /* Trophäen: Errungenschaften, Wappen, Narrenkalender – ein offenes Kalenderblatt erscheint nur in seiner Woche */
 let tr='';try{const op=HNAR.filter(narOpen),hv=HNAR.filter(narHave).length,nx=HNAR.filter(c=>!narOpen(c)).map(c=>({c,d:narNext(c)})).sort((a,b)=>a.d-b.d)[0];
  op.forEach(c=>{const st=narStart(c)||new Date(),en=new Date(st.getTime()+(NAR_DAYS-1)*HJ_DAY);tr+=`<button class="tvmt narev${narHave(c)?'':' narnow'}" data-narev="${c.id}"><span class="narico tvmav" style="background:linear-gradient(160deg,${c.g[0]},${c.g[1]})">${c.ico}</span><span class="tvmtx"><small>📅 <span>${esc(stT(['Heute aufgeschlagen','Open today']))}</span></small><b>${esc(HL(c,'t'))}</b><small>${narHave(c)?'✓ '+esc(stT(['gesammelt','collected'])):'<span>'+esc(stT(['offen bis','open until']))+'</span> '+esc(narFmt(en))}</small></span></button>`});
  tr+=tvMini('tvc-ach',hjCrest({ico:'🏅',col:['#c9a25a','#5b4220'],ok:aok>0},true),de?'Errungenschaften':'Achievements',`${aok} / ${A.length}`,de?'alle ansehen →':'view all →');
  tr+=tvMini('tvc-crest',hjCrest(B.length?{ico:(WM_T[B[0].type]||WM_T.play).ico,col:(WM_T[B[0].type]||WM_T.play).col,ok:true,wk:B[0].wk}:{ico:'🛡️',col:['#9c8fc4','#3e3366'],ok:false},true),de?'Wappen':'Crests',String(B.length),de?'Weekly Missions & Saison':'Weekly missions & season');
  const now=new Date();tr+=`<button class="tvmt" id="tvc-nar"><span class="hjimg sm narpad tvmav"><span class="narday">${now.getDate()}</span><span class="narmon">${esc(now.toLocaleDateString(LANG||'de',{month:'short'}))}</span></span><span class="tvmtx"><small>${esc(stT(['Gustavs Narrenkalender','Gustav’s fool’s calendar']))}</small><b>${hv} / ${HNAR.length} Sticker</b><small>${op.length?esc(stT(['jetzt offen','open now'])):nx?'<span>'+esc(stT(['Nächstes Blatt','Next sheet']))+'</span>: '+esc(narFmt(nx.d)):''}</small></span></button>`}catch(e){stErr(e)}
 let tro=$('tvtro');if(!tro){tro=document.createElement('div');tro.id='tvtro'}const tt=$('tvtiles');if(tt&&tt.parentNode&&tro.previousElementSibling!==tt)tt.parentNode.insertBefore(tro,tt.nextSibling);else if(!tro.parentNode)tv.appendChild(tro);
 tro.innerHTML=`<p class="gl-h">🏆 <span>${de?'Trophäen':'Trophies'}</span></p><div class="tvmini">${tr}</div>`;
 /* Verlauf */
 const cards=[...(($('tvprog')||{}).querySelectorAll?$('tvprog').querySelectorAll('.tvpg'):[])];let v='';
 cards.forEach((c,i)=>{c.dataset.tvi=i;const t=(c.querySelector('.tvpgh span')||{}).textContent||'',b=(c.querySelector('.tvpgh b')||{}).textContent||'',d=c.querySelector('.tvpgh small'),sv=c.querySelector('svg');
  v+=`<button class="tvmt tvmc" data-tvc="${i}"><span class="tvmtx"><small>${esc(t)}</small><b>${esc(b)}${d?` <em class="${d.className=='dn'?'neg':'pos'}">${esc(d.textContent)}</em>`:''}</b>${sv?`<span class="tvmsv">${sv.outerHTML}</span>`:''}</span></button>`});
 const net=$('tvnet')&&$('tvnet').childElementCount?{outerHTML:$('tvnet').outerHTML.replace('id="tvnet"','class="tvmnetsvg"')}:null;let best='';try{const sk=TV.sk;const ok=TVK.filter(k=>sk&&sk[k]&&sk[k].v!=null);if(ok.length){const b=ok.sort((a,c)=>sk[c].v-sk[a].v)[0];best=(de?'stärkste: ':'best: ')+sk[b].l+' '+Math.round(sk[b].v*10)+' %'}}catch(e){stErr(e)}
 v+=`<button class="tvmt tvmc" id="tvc-net"><span class="tvmtx"><small>${de?'Fähigkeiten':'Skills'}</small><b>${esc(best||(de?'Skill-Netz':'Skill web'))}</b>${net?`<span class="tvmnet">${net.outerHTML}</span>`:''}</span></button>`;
 h+=`<p class="gl-h">${de?'Verlauf':'Progress'}</p><div class="tvmini">${v}</div>`;
 g.innerHTML=h;
 $('tvc-elo').onclick=()=>tvPop('Elo',[$('tvrate')]);
 $('tvc-co').onclick=()=>tvPop(esc(de?'Dein Trainer':'Your coach'),[$('tvcosel'),$('tvhello')]);
 $('tvc-ach').onclick=hjAchOpen;{const c=$('tvc-crest');if(c)c.onclick=hjAchOpen;const n=$('tvc-nar');if(n)n.onclick=narAlbum;document.querySelectorAll('#tvtro [data-narev]').forEach(b=>b.onclick=()=>{HJ.open=b.dataset.narev;HJ.read=null;goTab('held');setTimeout(()=>{hjRender();window.scrollTo({top:0,behavior:'smooth'})},60)})}
 g.querySelectorAll('[data-tvc]').forEach(b=>b.onclick=()=>{const c=cards[+b.dataset.tvc];tvPop(esc((c.querySelector('.tvpgh span')||{}).textContent||''),[c])});
 $('tvc-net').onclick=()=>tvPop(esc(de?'Fähigkeiten':'Skills'),[$('tvnet'),$('tvnote')]);
}
{const st=document.createElement('style');st.textContent=`#tview .tvbig{display:none!important}#tview #wmach{display:none}.tvpop .tvbig{display:block!important}.tvpop #tvprog .tvpg,.tvpop .tvpg{display:block}
#tview #tvgrid{order:1}#tview .tvmh{order:2}#tview .tvmini{order:3}#tview #tvtro{order:4}
.tvmt .tvmav{width:40px;height:40px;flex:0 0 40px;font-size:22px;border-radius:50%;background-size:cover;background-position:center;display:inline-flex;align-items:center;justify-content:center}
.tvmtx b em{font-style:normal;font-size:12px;font-weight:650}.tvmtx b em.neg{color:#e05252}.tvmtx b em.pos{color:#3cb371}
.tvmc{align-items:stretch}.tvmsv{display:block;height:30px;margin-top:4px}.tvmsv svg{width:100%;height:30px}.tvmsv .ar{fill:var(--line)}.tvmsv .ln{fill:none;stroke:#c9a06a;stroke-width:3}.tvmsv .pt{display:none}
.tvmnet{display:block;height:70px;margin-top:2px}.tvmnet svg{width:100%;height:70px}.tvmnet text{display:none}.tvmnet .g{fill:none;stroke:var(--mute);stroke-width:2;opacity:.45}.tvmnet .poly{fill:color-mix(in srgb,var(--ok) 22%,transparent);stroke:var(--ok);stroke-width:3}.tvmnet .pt{fill:var(--ok)}
.tvpop .ced-b>#tvnet svg{max-width:420px;margin:0 auto;display:block}`;document.head.appendChild(st)}

{const st=document.createElement('style');st.textContent=`button.ach{background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:4px;border-radius:12px}button.ach:hover{background:var(--surf,var(--card))}
.achc{position:relative;display:inline-block}.achn{position:absolute;right:-4px;bottom:2px;background:#d4a017;color:#2c2c2a;font:700 11px/1 system-ui,sans-serif;font-style:normal;padding:3px 5px;border-radius:9px;border:2px solid var(--bg,#fff)}
.achp{display:block;width:80%;height:4px;border-radius:2px;background:var(--line);overflow:hidden;margin:2px auto}.achp i{display:block;height:100%;background:var(--ok,#5a9e6f)}.achp.big{width:100%;height:6px;margin:8px 0 4px}
.achdet{background:var(--surf,var(--card));border-radius:14px;padding:12px 14px;margin:0 0 12px}.achdh{display:flex;align-items:center;gap:12px}.achdh .crest{width:52px;height:60px}.achdh>div{flex:1;display:flex;flex-direction:column}.achdh b{font-size:16px}.achdh small{color:var(--mute)}.achdet p{margin:10px 0 0;line-height:1.5}`;document.head.appendChild(st)}

/* ---------- Charakterseite: ein Popup für dich, Trainer, Bots, nachgebaute Spieler und Nextcloud-Spieler ---------- */
const CP_SK={open:['Eröffnung','Opening'],mid:['Mittelspiel','Middlegame'],end:['Endspiel','Endgame'],tac:['Taktik','Tactics'],safe:['Sicherheit','Safety']};
function cpBase(){return(location.pathname.split('/index.php')[0]||'')}
function cpNcAv(r,i){const ini=esc(String(r.name||'?').trim().slice(0,1).toUpperCase());
 if(r.me)return`<span class="cprav hjav"${hjAv('held')}>${ini}</span>`;
 return`<span class="cprav" data-cp="nc:${i}">${r.uid?`<img alt="" src="${cpBase()}/index.php/avatar/${encodeURIComponent(r.uid)}/64">`:ini}</span>`}
function cpAchTop(S,max){const de=HJ_DE(),ac=S.ac||{},cn=S.cnt||{};
 return HJ_RA.map(a=>{const n=(ac[a[0]]!=null?ac[a[0]]:cn[a[0]])||0;return{ico:a[2],t:de?a[4]:a[5],lv:Math.floor(n/a[8]),n}}).filter(x=>x.lv>0).sort((x,y)=>y.lv-x.lv||y.n-x.n).slice(0,max||3)}
function cpSpark(v,best){if(!v||v.length<3)return'';const W=300,H=60,mx=Math.max(best||0,...v),mn=Math.min(...v),sp=(mx-mn)||1,y=r=>(8+(mx-r)/sp*(H-12)).toFixed(1),x=i=>(2+i/(v.length-1)*(W-8)).toFixed(1),pts=v.map((r,i)=>x(i)+','+y(r)).join(' '),up=v[v.length-1]>=v[0];
 return`<div class="hhchart cpch ${up?'up':'down'}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${best?`<line x1="0" x2="${W}" y1="${y(best)}" y2="${y(best)}" class="hhbest"/>`:''}<polygon points="${x(0)},${H} ${pts} ${x(v.length-1)},${H}" class="hhfill"/><polyline points="${pts}" class="hhline" vector-effect="non-scaling-stroke"/></svg><div class="hhax"><span>${HJ_DE()?'vor '+v.length+' Partien':v.length+' games ago'}</span><span>${HJ_DE()?'heute':'today'}</span></div></div>`}
function cpWdl(w,d,l){const t=w+d+l;if(!t)return'';const P=x=>Math.round(x/t*100);return`<i class="cpwdl"><i style="width:${P(w)}%;background:#2e9e74"></i><i style="width:${P(d)}%;background:color-mix(in srgb,var(--mute) 45%,transparent)"></i><i style="width:${P(l)}%;background:#e05252"></i></i><small>${w} S · ${d} R · ${l} N</small>`}
function cpData(key){const de=HJ_DE(),B=(HJ.board&&HJ.board.list)||[];
 if(key=='held'){const S=HJ.s,o=Object.values(S.opp||{}),w=o.reduce((a,x)=>a+(x.w||0),0),d=o.reduce((a,x)=>a+(x.d||0),0),l=o.reduce((a,x)=>a+(x.l||0),0),ri=B.findIndex(r=>r.me),sk=(typeof TV!='undefined')&&TV.sk,tg=[];
  if(sk){const L=Object.keys(CP_SK).filter(k=>sk[k]&&sk[k].v!=null).sort((a,b)=>sk[b].v-sk[a].v);if(L.length){tg.push(['ok',(de?'stark: ':'strong: ')+CP_SK[L[0]][de?0:1]]);if(L.length>1)tg.push(['bad',(de?'übt noch: ':'working on: ')+CP_SK[L[L.length-1]][de?0:1]])}}
  if(hjStreak())tg.push(['hot','🔥 '+hjStreak()+(de?' Tage Serie':'-day streak')]);
  return{kind:'me',badge:de?'Du':'You',av:`<span class="cpav hjav"${hjAv('held')}>${esc(hjName().trim().slice(0,1).toUpperCase())}</span>`,n:hjName(),sub:(S.title||HJT('appr'))+(S.ngp?' · '+HJT('ngptag',{n:S.ngp+1}):''),q:S.q||'',edit:1,
   elo:S.elo,rank:ri>=0&&B.length>1?[ri+1,B.length]:null,eh:(S.eloH||[]).slice(-20).map(x=>x.r),best:S.eloBest,tot:[w,d,l],tags:tg,ach:cpAchTop(S),acts:[['ach',de?'Alle Errungenschaften':'All achievements']]}}
 if(key.startsWith('nc:')){const r=B[+key.slice(3)];if(!r)return null;if(r.me)return cpData('held');const P=r.prof,tg=[];
  if(r.streak)tg.push(['hot','🔥 '+r.streak+(de?' Tage Serie':'-day streak')]);if(r.ch)tg.push(['',(de?'Kapitel ':'Chapter ')+Math.min(r.ch+1,HCH.length)]);
  return{kind:'nc',badge:de?'Spieler':'Player',av:`<span class="cpav">${r.uid?`<img alt="" src="${cpBase()}/index.php/avatar/${encodeURIComponent(r.uid)}/128">`:esc(String(r.name).slice(0,1))}</span>`,n:r.name,sub:r.title||HJT('appr2'),q:P?P.q:'',
   elo:r.elo,rank:[+key.slice(3)+1,B.length],eh:P?P.eh:null,best:P?P.best:0,tot:P?P.wdl:null,tags:tg,ach:P?cpAchTop({ac:P.ac,cnt:r.cnt}):null,priv:!P,acts:[]}}
 const co=(typeof COACHES!='undefined')&&COACHES.find(c=>c.id==key);
 if(co)return{kind:'coach',badge:de?'Trainer':'Coach',av:`<span class="cpav coav"${hjAv(co.id)}>${co.e}</span>`,n:co.n,sub:co.lv||'',q:String(co.q||'').replace(/^[„"]|[“"]$/g,''),desc:co.d,
   tags:[[co.crit>.6?'bad':co.crit<.3?'ok':'',co.crit>.6?(de?'streng':'strict'):co.crit<.3?(de?'lobt viel':'praises a lot'):(de?'ausgewogen':'balanced')]],acts:hjLocked(co.id)?[]:[['coach',de?'Als Trainer wählen':'Choose as coach']],lock:hjLocked(co.id)?hjLockTx(co.id):''};
 const c=allOpp().find(x=>x.id==key)||CHARS.find(x=>x.id==key);if(!c)return null;
 const o=(HJ.s.opp||{})[c.id]||{},tg=[];(c.ow||[]).slice(0,1).forEach(x=>tg.push(['',(de?'Weiß: ':'White: ')+x]));(c.ob||[]).slice(0,1).forEach(x=>tg.push(['',(de?'Schwarz: ':'Black: ')+x]));(c.fav||[]).slice(0,3).forEach(x=>tg.push(['',x]));
 if(c.sf>=15)tg.push(['bad',de?'fast fehlerfrei':'nearly flawless']);else if(c.bl>=.2)tg.push(['ok',de?'patzt oft':'blunders often']);else if(c.bl>=.08)tg.push(['',de?'macht Fehler':'makes mistakes']);else if(c.bl!=null||c.sf!=null)tg.push(['',de?'solide':'solid']);
 const kind=c.bot?'imp':c.custom?'cust':'bot',lk=hjLocked(c.id),st=HCH.find(ch=>ch.steps.some(s=>s.task&&s.task.bot==c.id));
 return{kind,badge:kind=='imp'?(c.site=='lichess'?'Lichess':'Chess.com'):kind=='cust'?(de?'Eigener Gegner':'Custom'):'Bot',av:`<span class="cpav oav"${hjAv(c.id)}>${esc(c.e)}</span>`,n:c.n,sub:kind=='imp'?(c.sub||''):st?(HL(st,'act')+' · '+HL(st,'t')):'',desc:c.d,
  elo:c.elo,vs:[o.w||0,o.d||0,o.l||0],tags:tg,acts:lk||(c.bot&&c.status!='ready')?[]:[['prep',de?'Vorbereiten':'Prepare'],['play',de?'Spielen':'Play']],lock:lk?hjLockTx(c.id):'',id:c.id}}
function cpOpen(key){const D=cpData(key);if(!D)return;const de=HJ_DE();
 const blk=(t,b)=>b?`<div class="cpblk"><div class="cph">${t}</div>${b}</div>`:'';
 let h=`<div class="cphero cp-${D.kind}"><span class="cpbadge">${esc(D.badge)}</span>${D.av}<b class="cpname">${esc(D.n)}</b>${D.sub?`<small>${esc(D.sub)}</small>`:''}${D.q?`<q class="cpq">${esc(D.q)}</q>`:D.edit?`<small class="cpq0">${de?'Noch kein Spruch – tippe auf „Spruch ändern“.':'No motto yet.'}</small>`:''}${D.lock?`<small class="cplock">🔒 ${esc(D.lock)}</small>`:''}</div>`;
 if(D.desc)h+=`<p class="cpdesc">${esc(D.desc)}</p>`;
 if(D.elo!=null)h+=`<div class="cpelo"><div><b>${D.elo||'–'}</b> <span>Elo</span>${D.rank?`<small>${de?'Rang':'Rank'} ${D.rank[0]} ${de?'von':'of'} ${D.rank[1]}</small>`:D.kind!='me'&&D.kind!='nc'?`<small>${de?'Spielstärke':'Strength'}</small>`:''}</div>${D.eh&&D.eh.length>=3?cpSpark(D.eh,D.best):''}</div>`;
 let st='';
 if(D.tot&&D.tot[0]+D.tot[1]+D.tot[2])st+=`<div class="cpst"><span>${de?'Partien gegen Bots':'Games vs bots'}</span><b>${D.tot[0]+D.tot[1]+D.tot[2]}</b>${cpWdl(...D.tot)}</div>`;
 if(D.vs){const t=D.vs[0]+D.vs[1]+D.vs[2];st+=`<div class="cpst"><span>${de?'Deine Bilanz (du : '+D.n+')':'Your record (you : '+D.n+')'}</span><b>${t?D.vs[0]+' : '+D.vs[2]:'–'}</b>${t?cpWdl(D.vs[0],D.vs[1],D.vs[2]):`<small>${de?'noch keine Partie':'no game yet'}</small>`}</div>`}
 if(st)h+=`<div class="cpstats">${st}</div>`;
 if(D.priv)h+=`<p class="hint">${de?'Mehr zeigt dieser Spieler nicht – er hat seine Charakterseite nicht freigegeben.':'This player keeps their character page private.'}</p>`;
 if(D.tags&&D.tags.length)h+=blk(de?'Spielstil':'Style',`<div class="cptags">${D.tags.map(([c,t])=>`<span class="cptag ${c}">${esc(t)}</span>`).join('')}</div>`);
 if(D.ach)h+=blk(de?'Top-Errungenschaften':'Top achievements',D.ach.length?`<div class="cpach">${D.ach.map(a=>`<span><i>${a.ico}</i><small>${esc(a.t)}${a.lv>1?' ×'+a.lv:''}</small></span>`).join('')}</div>`:`<small class="hint">${de?'Noch keine.':'None yet.'}</small>`);
 if(D.edit)h+=`<div class="cpedit hide" id="cpedit"><input id="cpq" maxlength="80" placeholder="${de?'Dein Spruch, z. B. „Ich opfere gern.“':'Your motto'}" value="${esc(D.q||'')}"><button class="btn pri" id="cpqs">${de?'Speichern':'Save'}</button></div>`;
 const A=[...(D.edit?[['quote',de?'Spruch ändern':'Edit motto']]:[]),...D.acts];
 if(A.length)h+=`<div class="cpacts">${A.map(([k,t],i)=>`<button class="btn${i==A.length-1&&k!='quote'?' pri':''}" data-cpa="${k}">${esc(t)}</button>`).join('')}</div>`;
 const w=hjModal('cpw',esc(de?'Charakter':'Character'),h);
 const close=()=>{w.classList.add('hide');document.body.classList.remove('modal-on')};
 w.querySelectorAll('[data-cpa]').forEach(b=>b.onclick=()=>{const k=b.dataset.cpa;
  if(k=='quote'){$('cpedit').classList.toggle('hide');const i=$('cpq');i&&i.focus();return}
  if(k=='ach'){close();hjAchOpen();return}
  if(k=='coach'){close();CO.id=key;CO.on=true;ls.set('ot-coach',key);ls.set('ot-coach-on','1');try{if(window.__SERVER&&typeof api=='function')api('/api/ui',{method:'PUT',body:JSON.stringify({coach:key,coachOn:'1'})}).catch(()=>{})}catch(e){stErr(e)}try{tvCoSel()}catch(e){stErr(e)}hjToast((de?'Dein Trainer: ':'Your coach: ')+D.n);return}
  if(k=='play'){close();try{closePicker()}catch(e){stErr(e)}try{ls.set('ot-spsave','')}catch(e){stErr(e)}goTab('spielen');SP.c=D.id;ls.set('ot-char',D.id);renderChars();setMode('play',true);window.scrollTo({top:0,behavior:'smooth'});return}
  if(k=='prep'){close();try{closePicker()}catch(e){stErr(e)}goTab('ueben');openPrep(D.id);window.scrollTo({top:0,behavior:'smooth'});return}});
 const sv=$('cpqs');if(sv)sv.onclick=()=>{HJ.s.q=String($('cpq').value||'').trim().slice(0,80);hjSave();cpOpen('held')}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-cp]');if(!t||t.closest('#cpw,.fxsc,#hjtoast'))return;e.preventDefault();e.stopPropagation();cpOpen(t.dataset.cp)},true);
{const st=document.createElement('style');st.textContent=`[data-cp]{cursor:pointer}
.cprav{flex:0 0 32px;width:32px;height:32px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:var(--line);font-weight:700;font-size:14px;margin-right:8px;background-size:cover;background-position:center}.cprav img{width:100%;height:100%;object-fit:cover}.cprav.hjav[data-av]{font-size:0}
#cpw .ced{max-width:440px}.cphero{position:relative;text-align:center;padding:18px 12px 14px;margin:0 0 10px;border-radius:16px;background:color-mix(in srgb,#c9963f 14%,var(--card))}.cphero.cp-nc,.cphero.cp-imp{background:color-mix(in srgb,#4a8fd0 14%,var(--card))}.cphero.cp-coach{background:color-mix(in srgb,#8f7bc8 16%,var(--card))}.cphero.cp-me{background:color-mix(in srgb,#2e9e74 14%,var(--card))}
.cpbadge{position:absolute;top:10px;right:10px;font-size:11px;padding:3px 9px;border-radius:9px;background:var(--card);color:var(--mute)}
.cphero .cpav{width:92px;height:92px;margin:0 auto;border-radius:50%;display:grid;place-items:center;font-size:40px;border:3px solid #c9963f;background-color:var(--card);background-size:cover;background-position:center;overflow:hidden;flex:none}.cpav img{width:100%;height:100%;object-fit:cover}.cphero .cpav[data-av]{font-size:0}.cphero .cpav.hjav{font-size:34px;color:#fff}
.cpname{display:block;font-size:20px;margin-top:8px}.cphero>small{display:block;color:var(--mute);font-size:13px}.cpq{display:block;margin-top:8px;font-style:italic;font-size:14.5px}.cpq0{display:block;margin-top:8px;color:var(--mute);font-size:12px}.cplock{display:block;margin-top:6px;color:var(--mute);font-size:12px}
.cpdesc{margin:0 0 10px;line-height:1.5;font-size:14px}.cpelo{display:flex;align-items:flex-end;gap:14px;margin:4px 0 20px}.cpelo>div:first-child{flex:none}.cpelo b{font-size:30px;line-height:1}.cpelo span{font-size:12px;color:var(--mute)}.cpelo small{display:block;font-size:12px;color:var(--mute);margin-top:3px}.cpch{height:60px;margin-bottom:0}
.cpstats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:10px}.cpst{background:color-mix(in srgb,var(--mute) 10%,transparent);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:3px}.cpst span{font-size:11.5px;color:var(--mute)}.cpst b{font-size:18px}.cpst small{font-size:11px;color:var(--mute)}
.cpwdl{display:flex;height:6px;border-radius:3px;overflow:hidden}.cpwdl>i{display:block;height:100%}
.cpblk{margin:10px 0}.cph{font-size:12px;color:var(--mute);margin-bottom:6px}.cptags{display:flex;flex-wrap:wrap;gap:6px}.cptag{font-size:12.5px;padding:4px 10px;border-radius:10px;background:color-mix(in srgb,#4a8fd0 16%,transparent)}.cptag.ok{background:color-mix(in srgb,#2e9e74 18%,transparent)}.cptag.bad{background:color-mix(in srgb,#e05252 18%,transparent)}.cptag.hot{background:color-mix(in srgb,#e0803a 20%,transparent)}
.cpach{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.cpach span{text-align:center;background:color-mix(in srgb,var(--mute) 10%,transparent);border-radius:12px;padding:8px 4px}.cpach i{display:block;font-style:normal;font-size:22px}.cpach small{font-size:11.5px;line-height:1.2;display:block}
.cpedit{display:flex;gap:6px;margin:10px 0}.cpedit input{flex:1;min-width:0}.cpacts{display:flex;gap:8px;margin-top:14px}.cpacts .btn{flex:1}`;document.head.appendChild(st)}

/* ================= Stufen: schrittweise Heranführung neuer Spieler =================
   Nichts Gespieltes wird gesperrt – nur Zusatzbereiche erscheinen nach und nach, jeweils mit einer kurzen Szene.
   Stufe steigt durch Partien oder Reise-Fortschritt; nach 5 Partien ohne Fortschritt gibt es die nächste Stufe trotzdem. */
const STG=[null,
 {m:'gustav',k:'dorf1',g:1,go:()=>{if(view=='spiel'&&game&&!thinking&&game.history().length>=4){$('playan').click();return}ls.set('ot-usub','game');goTab('ueben')},
  t:['Lass uns ansehen, was eben passiert ist. Unter „Üben“ findest du jetzt deine Partien – mit Analyse und der Suche nach dem besseren Zug.','Let’s look at what just happened. Under “Practice” you now find your games – with analysis and the hunt for the better move.'],
  f:[['🔍','Analyse deiner Partien','Analysis of your games'],['🎯','Finde den besseren Zug','Find the better move']],
  l:['Kommt nach deiner ersten Partie – Gustav zeigt es dir.','Unlocks after your first game – Gustav will show you.']},
 {m:'erna',k:'dorf4',g:3,go:()=>{ls.set('ot-lsub','taktik');goTab('lernen')},
  t:['Du spielst fleißig, Kind. Jetzt kommen kleine Rätsel dazu – und ein Tagesziel, damit du dranbleibst.','You play diligently, child. Now come little puzzles – and a daily goal to keep you going.'],
  f:[['🧩','Taktik-Aufgaben','Tactics puzzles'],['🔥','Tagesziel und Serie','Daily goal and streak']],
  l:['Kommt nach drei Partien oder Kapitel 1 – Erna zeigt es dir.','Unlocks after three games or chapter 1 – Erna will show you.']},
 {m:'ben',k:'bru1',go:()=>goTab('trainer'),
  t:['Du willst über meine Brücke? Dann such dir einen Trainer aus – und sammle Erfolge, damit alle sehen, was du draufhast!','You want to cross my bridge? Then pick a coach – and collect achievements so everyone sees what you can do!'],
  f:[['👵','Trainer-Auswahl','Choice of coach'],['🏅','Erfolge','Achievements']],
  l:['Kommt in Kapitel 2 – Ben zeigt es dir.','Unlocks in chapter 2 – Ben will show you.']},
 {m:'theo',k:'bru2',go:()=>{ls.set('ot-lsub','endspiel');goTab('lernen')},
  t:['Partien entscheiden sich im Endspiel. Ab jetzt trainieren wir das – und jede Woche gibt es eine Mission für dich.','Games are decided in the endgame. From now on we train that – and every week there is a mission for you.'],
  f:[['♟️','Endspiele','Endgames'],['🛡️','Wochenmission','Weekly mission']],
  l:['Kommt mit Kapitel 3 – Theo zeigt es dir.','Unlocks with chapter 3 – Theo will show you.']},
 {m:'fridolin',k:'gew2',go:()=>{try{$('zimp').click()}catch(e){stErr(e)}},
  t:['Ihre eigenen Partien verraten am meisten. Importieren Sie sie – Ihr Schatten wartet schon.','Your own games reveal the most. Import them – your shadow is already waiting.'],
  f:[['📥','Partien importieren (Lichess, Chess.com, PGN)','Import games (Lichess, Chess.com, PGN)'],['👤','Dein Schatten als Gegner','Your shadow as an opponent']],
  l:['Kommt mit Kapitel 5 – Fridolin zeigt es dir.','Unlocks with chapter 5 – Fridolin will show you.']},
 {m:'vera',k:'hoe2',go:()=>{ls.set('ot-usub','gegner');goTab('ueben')},
  t:['Gute Vorbereitung ist der halbe Weg. Bereite dich auf echte Spieler vor – und schick Freunden Rätsel.','Good preparation is half the way. Prepare for real players – and send puzzles to friends.'],
  f:[['🎯','Gegner-Vorbereitung und Spieler nachbauen','Opponent preparation and rebuilding players'],['✉️','Freunde und Rätsel verschicken','Friends and sending puzzles'],['🧩','Tagesrätsel','Daily puzzle']],
  l:['Kommt mit Kapitel 6 – Vera zeigt es dir.','Unlocks with chapter 6 – Vera will show you.']}];
/* Welche Bedienelemente zu welcher Stufe gehören */
const STG_EL={'#sw [data-v="ueben"]':1,'.usub [data-u="game"]':1,'.lsub [data-l="taktik"]':2,'.hhfoot>div:nth-child(2)':2,'#tvm-goal':2,
 '#swtr':3,'#tvc-ach':3,'#tvc-crest':3,'#tvc-nar':2,'.lsub [data-l="endspiel"]':4,'#tvm-mis':4,'#zimp':5,'.usub [data-u="gegner"]':6,'#sotabs [data-t="friends"]':6,'#tvm-day':6,'#tvm-in':6};
const stT=a=>HJ_DE()?a[0]:trRaw(a[1]);
HJ_GATE.schatten='gew2';
function stgInit(){const S=HJ.s;if(!S||S.stgV!=null)return;S.stgV=1;
 const old=!!(S.pro||Object.keys(S.done||{}).length||(S.xp||0)>0||(S.eloN||0)>0);
 S.stg=old?6:0;S.stgG=S.eloN||0;S.stgQ=[];ls.set('ot-hero',JSON.stringify(S))}
function stgAllOn(){return ls.get('ot-stgall','0')=='1'}
function stgAllSet(v){ls.set('ot-stgall',v?'1':'0');if(v&&HJ.s)HJ.s.stgQ=[]}
function stgCur(){const S=HJ.s;if(!S||S.stgV==null||stgAllOn())return 6;let r=0;try{r=hjRating()||0}catch(e){}return r>=1400?6:Math.max(0,Math.min(6,S.stg||0))}
function stgCalc(){const S=HJ.s;if(!S||S.stgV==null||(S.stg||0)>=6)return;const g=S.eloN||0,s0=S.stg||0;let s=s0;
 while(s<6){const n=STG[s+1];if((S.done||{})[n.k]||(n.g&&g>=n.g))s++;else break}
 if(S.stgG==null)S.stgG=g;
 if(s==s0&&g-S.stgG>=5)s++;
 if(s>s0){S.stg=s;S.stgG=g;if(!stgAllOn()){const nw=S.stgNew||[];for(const q in STG_EL)if(STG_EL[q]>s0&&STG_EL[q]<=s&&!nw.includes(q))nw.push(q);S.stgNew=nw}if(!stgAllOn()){const q=S.stgQ||[];for(let i=s0+1;i<=s;i++)if(!q.includes(i))q.push(i);S.stgQ=q}setTimeout(()=>{stgApply();stgTick()},300)}}
function stgMark(){for(const q in STG_EL)document.querySelectorAll(q).forEach(el=>{if(el.dataset.stg!=String(STG_EL[q])){el.dataset.stg=STG_EL[q];el.dataset.stgk=q}})}
function stgApply(){stgMark();const s=stgCur();document.querySelectorAll('[data-stg]').forEach(el=>{const lk=+el.dataset.stg>s;if(el.classList.contains('stgl')!=lk)el.classList.toggle('stgl',lk);const nw=!lk&&!stgAllOn()&&(HJ.s.stgNew||[]).includes(el.dataset.stgk);if(el.classList.contains('stgnew')!=nw)el.classList.toggle('stgnew',nw)});
 const z=$('zstgall');if(z)z.checked=stgAllOn()}
let stgT=0;
function stgBusy(){try{if(document.body.classList.contains('modal-on')||$('hjpro')||$('hjpspot'))return true;if(view=='spiel'&&game&&!game.game_over()&&game.history().length)return true}catch(e){}return false}
function stgTick(){clearTimeout(stgT);const S=HJ.s,q=S&&S.stgQ;if(!q||!q.length)return;
 if(stgCur()>=6&&S.stg<6){S.stgQ=[];hjSave();return}
 if(stgBusy()){stgT=setTimeout(stgTick,3000);return}
 const i=q.shift();hjSave();stgShow(i)}
function stgWho(id){const c=(typeof COACHES!='undefined'&&COACHES.find(x=>x.id==id))||CHARS.find(x=>x.id==id)||{n:id,e:'🙂'};return c}
function stgToastOff(){const t=$('hjtoast');if(t){t.classList.remove('on');HJ.tq=[];clearTimeout(t.t)}}
function stgShow(i){const st=STG[i];if(!st)return;stgToastOff();const w=stgWho(st.m),de=HJ_DE();
 const body=`<div class="cobub mini hjsay"><span class="coav"${hjAv(st.m)}>${esc(w.e||'')}</span><div class="cotx"><b>${esc(w.n)}</b><p>${esc(stT(st.t))}</p></div></div>
 <ul class="stglist">${st.f.map(f=>`<li><span>${f[0]}</span> ${esc(stT([f[1],f[2]]))}</li>`).join('')}</ul>
 <div class="cobtns"><button class="btn pri" id="stggo">${esc(stT(['Zeig’s mir','Show me']))}</button><button class="btn" id="stglater">${esc(stT(['Später','Later']))}</button></div>
 ${i==1?`<p class="hint stgallp"><button class="btn sm" id="stgall">${esc(stT(['Ich kenne Schach schon – alles freischalten','I already know chess – unlock everything']))}</button></p>`:''}`;
 const m=hjModal('stgw','✨ '+esc(stT(['Neu für dich','New for you'])),body);
 const close=()=>{m.classList.add('hide');document.body.classList.remove('modal-on');stgT=setTimeout(stgTick,1500)};
 m.querySelector('[data-x]').addEventListener('click',()=>{stgT=setTimeout(stgTick,1500)});
 $('stglater').onclick=close;
 $('stggo').onclick=()=>{close();stgToastOff();try{zenOff()}catch(e){}try{st.go()}catch(e){stErr(e)}};
 const a=$('stgall');if(a)a.onclick=()=>{stgAllSet(true);hjSave();stgApply();close()}}
/* Gesperrte Bereiche bleiben sichtbar; ein Tipp erklärt, wann sie kommen */
window.addEventListener('click',e=>{const nw=e.target.closest&&e.target.closest('.stgnew[data-stgk]');if(nw){HJ.s.stgNew=(HJ.s.stgNew||[]).filter(k=>k!=nw.dataset.stgk);nw.classList.remove('stgnew');hjSave()}const el=e.target.closest&&e.target.closest('.stgl[data-stg]');if(!el)return;e.preventDefault();e.stopImmediatePropagation();
 const st=STG[+el.dataset.stg];if(st)hjToast('🔒 '+stT(st.l),'')},true);
{let raf=0;new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;try{stgApply()}catch(e){}})}).observe(document.body,{childList:true,subtree:true})}
{const z=$('zstgall');if(z)z.onchange=()=>{stgAllSet(z.checked);hjSave();stgApply()}}
{const st=document.createElement('style');st.textContent=`.stgl{opacity:.42;filter:saturate(.3)}.stgl::after{content:' 🔒';font-size:.75em}.stgnew{animation:stgpulse 1.6s ease-in-out infinite;box-shadow:0 0 0 2px #d8a13a inset;border-radius:10px}.stgnew::after{content:' ✨';font-size:.8em}@keyframes stgpulse{0%,100%{background-color:color-mix(in srgb,#d8a13a 10%,transparent)}50%{background-color:color-mix(in srgb,#d8a13a 32%,transparent)}}@media (prefers-reduced-motion:reduce){.stgnew{animation:none;background-color:color-mix(in srgb,#d8a13a 22%,transparent)}}.stglist{list-style:none;margin:10px 0 12px;padding:0;display:flex;flex-direction:column;gap:6px}.stglist li{display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:12px;background:color-mix(in srgb,var(--mute) 10%,transparent)}.stglist li span{font-size:20px}.stgallp{text-align:center;margin-top:10px}`;document.head.appendChild(st)}
try{stgInit();stgCalc();stgApply();setTimeout(stgTick,2500)}catch(e){stErr(e)}

/* Fortschritt zurücksetzen (⚙️-Menü): Reise, Elo, Erfolge, Serien, Lernfortschritt – gespeicherte Partien bleiben */
function stgResetAsk(){const de=HJ_DE();
 const m=hjModal('rstw','⚠️ '+esc(stT(['Fortschritt zurücksetzen','Reset progress'])),`<p>${esc(stT(['Reise, Elo, Erfolge, Serien und Lernfortschritt werden gelöscht – auf allen Geräten. Deine gespeicherten Partien bleiben. Das lässt sich nicht rückgängig machen.','Journey, Elo, achievements, streaks and learning progress will be deleted – on all devices. Your saved games stay. This cannot be undone.']))}</p>
 <div class="cobtns"><button class="btn" id="rstno">${esc(stT(['Abbrechen','Cancel']))}</button><button class="btn pri rstyes" id="rstyes">${esc(stT(['Zurücksetzen','Reset']))}</button></div>`);
 $('rstno').onclick=()=>{m.classList.add('hide');document.body.classList.remove('modal-on')};
 $('rstyes').onclick=async()=>{$('rstyes').disabled=true;clearTimeout(hjSaveT);
  const n=hjDef();n.stgV=1;n.stg=0;n.stgG=0;n.stgQ=[];n.rst=Date.now();HJ.s=n;
  ls.set('ot-hero',JSON.stringify(n));ls.set('ot-stgall','0');ls.set('ot-lm','{}');ls.set('ot-endg','{}');
  if(window.__SERVER&&typeof api=='function'){try{await Promise.all([api('/api/hero',{method:'PUT',body:JSON.stringify(n)}),api('/api/state',{method:'PUT',body:JSON.stringify({k:'lm',v:{}})}),api('/api/state',{method:'PUT',body:JSON.stringify({k:'endg',v:{}})})])}catch(e){stErr(e)}}
  location.reload()}}
{const b=$('zreset');if(b)b.addEventListener('click',()=>{try{$('zmenu').classList.add('hide')}catch(e){}stgResetAsk()})}
{const st=document.createElement('style');st.textContent=`#zreset{color:#b3402e}.rstyes{background:#b3402e!important;border-color:#b3402e!important}`;document.head.appendChild(st)}
